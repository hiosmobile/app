// src/components/forms/restaurant/MyActivity.jsx
import { showMessage } from "../../MessageDialog";
import React, { useState, useEffect } from "react";
import "./myActivity.css";
import { createPortal } from "react-dom";
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../../../src/firebase";
import { useAuth } from "../../../src/AuthContext";
import {
  Card,
  ProgressDots,
  Row,
  Col,
  RippleButton,
  InfoBubble,
  Modal,
  TextInput,
  Dropdown
} from "../../../components/HiMaterial";

const PAST_PAGE = 3;

// Table bookings are saved as branch, partySize and notes; older records and
// other forms use the second set of names, so both are read
const branchOf = (item) => item.branch || item.restaurant || item.location || "";
const guestsOf = (item) => item.peopleCount ?? item.partySize;
const notesOf = (item) =>
  item.additionalNotes || (item.notes !== "None" ? item.notes : "") || "";

const localDay = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

// The day a record belongs to. Orders have no date of their own.
const dayOf = (item) =>
  item.endDate ||
  item.dateBooked ||
  item.date ||
  (item.createdAt?.toDate ? localDay(item.createdAt.toDate()) : "");

const niceDay = (value) => {
  const [y, m, d] = String(value || "").split("-").map(Number);
  if (!y || !m || !d) return value || "";
  return new Date(y, m - 1, d)
    .toLocaleDateString("en-GB", { day: "numeric", month: "short" })
    .toLowerCase();
};

const NOUNS = {
  restaurant_bookings: "bookings",
  restaurant_orders: "orders",
  breakfast_checkin: "breakfast check-ins",
  hotel_bookings: "stays",
  hotel_checkin: "hotel check-ins",
  hotel_checkout: "hotel check-outs",
};

// The title, one line summary and full details for a record
function describe(item, type) {
  const time = item.timeBooked || item.time;
  const when = [niceDay(item.dateBooked || item.date || dayOf(item)), time]
    .filter(Boolean)
    .join(", ");
  const branch = branchOf(item);
  const notes = ["notes", notesOf(item)];

  if (type === "restaurant_bookings") {
    const guests = guestsOf(item);
    return {
      icon: "table_restaurant",
      title: `table at ${branch || "the highland cafe"}`,
      summary: [when, guests && `${guests} ${Number(guests) === 1 ? "person" : "people"}`],
      details: [notes],
    };
  }
  if (type === "restaurant_orders") {
    return {
      icon: "room_service",
      title: `order${branch ? ` at ${branch}` : ""}`,
      summary: [
        niceDay(dayOf(item)),
        typeof item.totalPrice === "number" && `£${item.totalPrice.toFixed(2)}`,
      ],
      details: [
        ["table", item.tableNumber],
        ["menu", item.menu],
        ["food", item.foodItems !== "None" && item.foodItems],
        ["drinks", item.drinkItems !== "None" && item.drinkItems],
        notes,
      ],
    };
  }
  if (type === "breakfast_checkin") {
    return {
      icon: "free_breakfast",
      title: "breakfast",
      summary: [when, item.roomNumber && `room ${item.roomNumber}`],
      details: [
        [
          "choices",
          Array.isArray(item.breakfastType)
            ? item.breakfastType.join(", ")
            : item.breakfastType,
        ],
        notes,
      ],
    };
  }
  if (type === "hotel_bookings") {
    return {
      icon: "bed",
      title: `web&b ${branch}`,
      summary: [
        `${niceDay(item.startDate)} to ${niceDay(item.endDate)}`,
        item.nights && `${item.nights} nights`,
      ],
      details: [
        ["room", item.roomType],
        ["guests", `${item.adults ?? 0} adults, ${item.children ?? 0} children`],
        notes,
      ],
    };
  }
  const checkin = type === "hotel_checkin";
  return {
    icon: checkin ? "how_to_reg" : "logout",
    title: `web&b ${branch}`,
    summary: [checkin ? "check-in" : "check-out", when],
    details: [
      checkin ? ["guest", item.lastName] : ["room", item.roomNumber],
      notes,
    ],
  };
}

export default function MyActivity({ targetCollection, onReorder }) {
  const { currentUser } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingItem, setEditingItem] = useState(null);
  const [cancelingItem, setCancelingItem] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [showPast, setShowPast] = useState(false);
  const [pastShown, setPastShown] = useState(PAST_PAGE);

  const [editForm, setEditForm] = useState({
    dateBooked: "",
    timeBooked: "",
    peopleCount: "",
    menu: "",
    foodItems: "",
    drinkItems: "",
    tableNumber: "",
    roomNo: "",
    breakfastType: [],
    specialRequest: "",
    location: "",
    checkIn: "",
    checkOut: "",
    adults: "",
    children: "",
    roomType: "",
    accessible: ""
  });

  const locationOptions = [
    { label: "Select Location *", value: "" },
    ...[
      "Aberdeen", "Manchester", "Edinburgh", "Glasgow", "Southampton", "Northampton",
      "Lancaster", "Inverness", "Mojácar", "Pyongyang", "Las Vegas", "Los Angeles", "Phoenix", "New York"
    ].map((loc) => ({ label: loc, value: loc }))
  ];

  const menuOptions = [
    { label: "Select Menu *", value: "" },
    ...[
      "regular",
      "barista",
      "worldwide",
      "pizza",
      "gastro",
      "Breakfast",
      "Lunch",
      "Dinner",
      "Eat Economy - Lunch/Dinner",
      "Desserts",
      "Children's",
      "Specials",
      "Gourmet"
    ].map((m) => ({ label: m, value: m }))
  ];

  const breakfastOptions = ["Continental breakfast", "Cooked breakfast", "Breakfast rolls", "Other"];
  const roomOptions = [
    { label: "Select Room Type *", value: "" },
    ...["Single En-suite", "Double En-suite", "Twin En-suite", "Family En-suite"].map((type) => ({
      label: type,
      value: type
    }))
  ];
  const yesNoOptions = [
    { label: "Require Accessible Room? *", value: "" },
    { label: "No", value: "No" },
    { label: "Yes", value: "Yes" }
  ];

  const today = new Date().toISOString().split("T")[0];

  const fetchMyActivity = async () => {
    if (!currentUser || !targetCollection) return;
    setLoading(true);
    try {
      const q = query(collection(db, targetCollection), where("email", "==", currentUser.email));
      const snapshot = await getDocs(q);
      const fetched = [];
      snapshot.forEach((document) => {
        fetched.push({ id: document.id, type: targetCollection, ...document.data() });
      });
      fetched.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
      setActivities(fetched);
    } catch (err) {
      console.error("Error fetching activity: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyActivity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, targetCollection]);

  const confirmCancel = async () => {
    if (!cancelingItem) return;
    try {
      await deleteDoc(doc(db, targetCollection, cancelingItem.id));
      setActivities((prev) => prev.filter((a) => a.id !== cancelingItem.id));
      setCancelingItem(null);
    } catch {
      showMessage("Could not cancel item. Please check your connection.");
      setCancelingItem(null);
    }
  };

  const handleCheckboxChange = (option) => {
    setEditForm((prev) => {
      const currentTypes = prev.breakfastType;
      if (currentTypes.includes(option)) {
        return { ...prev, breakfastType: currentTypes.filter((item) => item !== option) };
      }
      return { ...prev, breakfastType: [...currentTypes, option] };
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const docRef = doc(db, targetCollection, editingItem.id);
      let payload = {};

      if (targetCollection === "restaurant_bookings") {
        // Both sets of names, so every screen shows the change
        payload = {
          date: editForm.dateBooked,
          dateBooked: editForm.dateBooked,
          time: editForm.timeBooked,
          timeBooked: editForm.timeBooked,
          partySize: Number(editForm.peopleCount),
          peopleCount: Number(editForm.peopleCount)
        };
      } else if (targetCollection === "restaurant_orders") {
        payload = {
          menu: editForm.menu,
          foodItems: editForm.foodItems,
          drinkItems: editForm.drinkItems,
          tableNumber: editForm.tableNumber
        };
      } else if (targetCollection === "breakfast_checkin") {
        payload = {
          date: editForm.dateBooked,
          time: editForm.timeBooked,
          roomNumber: editForm.roomNo,
          breakfastType: editForm.breakfastType,
          additionalNotes: editForm.breakfastType.includes("Other") ? editForm.specialRequest : ""
        };
      } else if (targetCollection === "hotel_bookings") {
        const start = new Date(editForm.checkIn);
        const end = new Date(editForm.checkOut);
        const calculatedNights = Math.round((end - start) / (1000 * 60 * 60 * 24));

        payload = {
          location: editForm.location,
          startDate: editForm.checkIn,
          endDate: editForm.checkOut,
          nights: calculatedNights,
          adults: Number(editForm.adults),
          children: Number(editForm.children),
          roomType: editForm.roomType,
          accessibleRoom: editForm.accessible,
          additionalNotes: editForm.specialRequest
        };
      } else if (targetCollection === "hotel_checkin") {
        payload = {
          location: editForm.location,
          date: editForm.dateBooked,
          time: editForm.timeBooked,
          additionalNotes: editForm.specialRequest
        };
      } else if (targetCollection === "hotel_checkout") {
        payload = {
          location: editForm.location,
          roomNumber: editForm.roomNo,
          time: editForm.timeBooked,
          additionalNotes: editForm.specialRequest
        };
      }

      await updateDoc(docRef, payload);
      setEditingItem(null);
      fetchMyActivity();
    } catch {
      showMessage("Could not update details.");
    }
  };

  const openEditModal = (item) => {
    setEditForm({
      dateBooked: item.dateBooked || item.date || "",
      timeBooked: item.timeBooked || item.time || "",
      peopleCount: guestsOf(item) || "",
      menu: item.menu || "",
      foodItems: item.foodItems || "",
      drinkItems: item.drinkItems || "",
      tableNumber: item.tableNumber || "",
      roomNo: item.roomNumber || "",
      breakfastType: item.breakfastType || [],
      specialRequest: item.additionalNotes || "",
      location: item.location || "",
      checkIn: item.startDate || "",
      checkOut: item.endDate || "",
      adults: item.adults || "",
      children: item.children !== undefined ? item.children : "",
      roomType: item.roomType || "",
      accessible: item.accessibleRoom || ""
    });
    setEditingItem(item);
  };

  const isPastBooking = (dateStr, timeStr) => {
    if (!dateStr || !timeStr) return false;
    return new Date(`${dateStr}T${timeStr}`) < new Date();
  };

  if (loading) {
    return <ProgressDots label="Loading your activity" />;
  }

  if (activities.length === 0) {
    const emptyNoun = NOUNS[targetCollection] || "records";

    return (
      <Card
        className="rightColJoinTop joinBottomRight-mobile text-center py-5 m-0 metro-anim-list-item delay-1"
        bodyClass="d-flex flex-column align-items-center justify-content-center"
      >
        <span className="material-symbols-sharp imageIcon opacity-50 mb-2">inbox</span>
        <p className="opacity-75 mb-0">You have no recent {emptyNoun}.</p>
      </Card>
    );
  }

  const todayKey = localDay(new Date());
  const isOver = (item) =>
    item.status === "completed" ||
    item.status === "denied" ||
    (dayOf(item) !== "" && dayOf(item) < todayKey);

  // Soonest first for what's coming, newest first for what's been
  const byDay = (a, b) => dayOf(a).localeCompare(dayOf(b));
  const current = activities.filter((item) => !isOver(item)).sort(byDay);
  const past = activities.filter(isOver).sort((a, b) => byDay(b, a));
  const noun = NOUNS[targetCollection] || "records";

  const renderRecord = (item) => {
    const { icon, title, summary, details } = describe(item, targetCollection);
    const open = openId === item.id;
    const status = item.status || "pending";
    const canChange =
      !isOver(item) &&
      status === "pending" &&
      (targetCollection === "hotel_bookings" ||
        !isPastBooking(item.dateBooked || item.date, item.timeBooked || item.time));
    const canReorder =
      onReorder && Array.isArray(item.items) && item.items.length > 0;
    const rows = details.filter(([, value]) => value);

    return (
      <li key={item.id}>
        <button
          type="button"
          className="hios-history-row"
          aria-expanded={open}
          onClick={() => setOpenId(open ? null : item.id)}
        >
          <span className="material-symbols-sharp" aria-hidden="true">
            {icon}
          </span>
          <span className="hios-history-main">
            <strong>{title}</strong>
            <span>{summary.filter(Boolean).join(" · ")}</span>
          </span>
          <span className={`hios-history-status is-${status}`}>{status}</span>
        </button>

        {open && (
          <div className="hios-history-details">
            <dl>
              {rows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>

            {canChange && (
              <div className="hios-history-actions">
                <RippleButton
                  type="button"
                  className="metro-list-btn"
                  onClick={() => setCancelingItem(item)}
                >
                  <span className="button-text">cancel</span>
                </RippleButton>
                <RippleButton
                  type="button"
                  className="metro-list-btn"
                  onClick={() => openEditModal(item)}
                >
                  <span className="button-text">edit</span>
                </RippleButton>
              </div>
            )}

            {canReorder && (
              <div className="hios-history-actions mt-1">
                <RippleButton
                  type="button"
                  className="metro-list-btn"
                  onClick={() => onReorder(item.items)}
                >
                  <span className="button-text">order again</span>
                </RippleButton>
              </div>
            )}

            {!canChange && !canReorder && rows.length === 0 && (
              <p className="mb-0 small opacity-75">Nothing more to show.</p>
            )}
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="d-flex flex-column m-0 p-0">
      <Card
        title={`your ${noun}`}
        className="rightColJoinTop joinBottomRight-mobile text-start m-0 metro-anim-list-item delay-2"
        bodyClass="p-3"
      >
        {current.length > 0 ? (
          <ul className="hios-history">{current.map(renderRecord)}</ul>
        ) : (
          <p className="mb-0 opacity-75">Nothing coming up.</p>
        )}

        {past.length > 0 && (
          <>
            <button
              type="button"
              className="hios-history-toggle"
              aria-expanded={showPast}
              onClick={() => {
                setShowPast(!showPast);
                setPastShown(PAST_PAGE);
              }}
            >
              <span>past {noun} ({past.length})</span>
              <span className="material-symbols-sharp" aria-hidden="true">
                {showPast ? "expand_less" : "expand_more"}
              </span>
            </button>
            {showPast && (
              <>
                <ul className="hios-history">
                  {past.slice(0, pastShown).map(renderRecord)}
                </ul>
                {past.length > pastShown && (
                  <button
                    type="button"
                    className="hios-history-toggle"
                    onClick={() => setPastShown(pastShown + 5)}
                  >
                    show more
                  </button>
                )}
              </>
            )}
          </>
        )}
      </Card>

      {typeof document !== "undefined" &&
        createPortal(
          <Modal
            isOpen={!!editingItem}
            onClose={() => setEditingItem(null)}
            appName="hi cafe"
            title={
              targetCollection === "restaurant_bookings"
                ? "Edit Booking"
                : targetCollection === "breakfast_checkin"
                ? "Edit Breakfast"
                : targetCollection === "hotel_bookings"
                ? "Edit Stay Details"
                : targetCollection === "hotel_checkin"
                ? "Edit Check-in"
                : targetCollection === "hotel_checkout"
                ? "Edit Check-out"
                : "Edit Order"
            }
          >
            <form onSubmit={handleSaveEdit} className="settings-group m-0 p-0 text-start mt-2">
              {targetCollection === "restaurant_bookings" && (
                <div className="mb-4">
                  <TextInput
                    className="joinTop"
                    type="text"
                    placeholder="Date *"
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    required
                    min={today}
                    value={editForm.dateBooked}
                    onChange={(e) => setEditForm({ ...editForm, dateBooked: e.target.value })}
                  />
                  <TextInput
                    className="joinMiddle"
                    type="text"
                    placeholder="Time *"
                    onFocus={(e) => (e.target.type = "time")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    required
                    value={editForm.timeBooked}
                    onChange={(e) => setEditForm({ ...editForm, timeBooked: e.target.value })}
                  />
                  <TextInput
                    className="joinBottom"
                    type="number"
                    min="1"
                    max="8"
                    placeholder="Number of Guests *"
                    required
                    value={editForm.peopleCount}
                    onChange={(e) => setEditForm({ ...editForm, peopleCount: e.target.value })}
                  />
                </div>
              )}

              {targetCollection === "breakfast_checkin" && (
                <>
                  <div className="mb-3">
                    <TextInput
                      className="joinTop"
                      type="text"
                      placeholder="Room Number *"
                      required
                      value={editForm.roomNo}
                      onChange={(e) => setEditForm({ ...editForm, roomNo: e.target.value })}
                    />
                    <TextInput
                      className="joinMiddle"
                      type="text"
                      placeholder="Date *"
                      onFocus={(e) => (e.target.type = "date")}
                      onBlur={(e) => {
                        if (!e.target.value) e.target.type = "text";
                      }}
                      required
                      min={today}
                      value={editForm.dateBooked}
                      onChange={(e) => setEditForm({ ...editForm, dateBooked: e.target.value })}
                    />
                    <TextInput
                      className="joinBottom"
                      type="text"
                      placeholder="Time *"
                      onFocus={(e) => (e.target.type = "time")}
                      onBlur={(e) => {
                        if (!e.target.value) e.target.type = "text";
                      }}
                      required
                      value={editForm.timeBooked}
                      onChange={(e) => setEditForm({ ...editForm, timeBooked: e.target.value })}
                    />
                  </div>
                  <InfoBubble className="full m-0 mb-4 p-3 border-0">
                    <label className="form-check-label mb-3 fw-bold">Breakfast Type *</label>
                    <div className="d-flex flex-column gap-3 ms-1">
                      {breakfastOptions.map((option) => (
                        <div key={option} className="d-flex flex-column gap-1">
                          <label className="d-flex align-items-center gap-2 m-0" style={{ cursor: "pointer" }}>
                            <input
                              type="checkbox"
                              value={option}
                              checked={editForm.breakfastType.includes(option)}
                              onChange={() => handleCheckboxChange(option)}
                              style={{ width: "20px", height: "20px", accentColor: "var(--primary)" }}
                            />
                            <span style={{ fontSize: "var(--text-body)" }}>{option}</span>
                          </label>
                          {option === "Other" && editForm.breakfastType.includes("Other") && (
                            <TextInput
                              className="full mt-2"
                              type="text"
                              placeholder="Specify request..."
                              required
                              value={editForm.specialRequest}
                              onChange={(e) => setEditForm({ ...editForm, specialRequest: e.target.value })}
                              style={{ width: "calc(100% - 30px)", marginLeft: "30px" }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </InfoBubble>
                </>
              )}

              {targetCollection === "hotel_bookings" && (
                <div className="mb-4">
                  <Dropdown
                    className="joinTop"
                    options={locationOptions}
                    value={editForm.location}
                    onChange={(val) => setEditForm({ ...editForm, location: val })}
                  />
                  <TextInput
                    className="joinMiddle"
                    type="text"
                    placeholder="Check-in Date *"
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    required
                    min={today}
                    value={editForm.checkIn}
                    onChange={(e) => setEditForm({ ...editForm, checkIn: e.target.value })}
                  />
                  <TextInput
                    className="joinMiddle"
                    type="text"
                    placeholder="Check-out Date *"
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    required
                    min={editForm.checkIn || today}
                    value={editForm.checkOut}
                    onChange={(e) => setEditForm({ ...editForm, checkOut: e.target.value })}
                  />
                  <Dropdown
                    className="joinMiddle"
                    options={roomOptions}
                    value={editForm.roomType}
                    onChange={(val) => setEditForm({ ...editForm, roomType: val })}
                  />
                  <Dropdown
                    className="joinMiddle"
                    options={yesNoOptions}
                    value={editForm.accessible}
                    onChange={(val) => setEditForm({ ...editForm, accessible: val })}
                  />
                  <TextInput
                    className="joinBottom"
                    type="text"
                    placeholder="Special Requests"
                    value={editForm.specialRequest}
                    onChange={(e) => setEditForm({ ...editForm, specialRequest: e.target.value })}
                  />
                </div>
              )}

              {targetCollection === "hotel_checkin" && (
                <div className="mb-4">
                  <Dropdown
                    className="joinTop"
                    options={locationOptions}
                    value={editForm.location}
                    onChange={(val) => setEditForm({ ...editForm, location: val })}
                  />
                  <TextInput
                    className="joinMiddle"
                    type="text"
                    placeholder="Arrival Date *"
                    onFocus={(e) => (e.target.type = "date")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    required
                    min={today}
                    value={editForm.dateBooked}
                    onChange={(e) => setEditForm({ ...editForm, dateBooked: e.target.value })}
                  />
                  <TextInput
                    className="joinMiddle"
                    type="text"
                    placeholder="Arrival Time *"
                    onFocus={(e) => (e.target.type = "time")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    required
                    value={editForm.timeBooked}
                    onChange={(e) => setEditForm({ ...editForm, timeBooked: e.target.value })}
                  />
                  <TextInput
                    className="joinBottom"
                    type="text"
                    placeholder="Notes & Requests"
                    value={editForm.specialRequest}
                    onChange={(e) => setEditForm({ ...editForm, specialRequest: e.target.value })}
                  />
                </div>
              )}

              {targetCollection === "hotel_checkout" && (
                <div className="mb-4">
                  <Dropdown
                    className="joinTop"
                    options={locationOptions}
                    value={editForm.location}
                    onChange={(val) => setEditForm({ ...editForm, location: val })}
                  />
                  <TextInput
                    className="joinMiddle"
                    type="text"
                    placeholder="Room Number *"
                    required
                    value={editForm.roomNo}
                    onChange={(e) => setEditForm({ ...editForm, roomNo: e.target.value })}
                  />
                  <TextInput
                    className="joinMiddle"
                    type="text"
                    placeholder="Departure Time *"
                    onFocus={(e) => (e.target.type = "time")}
                    onBlur={(e) => {
                      if (!e.target.value) e.target.type = "text";
                    }}
                    required
                    value={editForm.timeBooked}
                    onChange={(e) => setEditForm({ ...editForm, timeBooked: e.target.value })}
                  />
                  <TextInput
                    className="joinBottom"
                    type="text"
                    placeholder="Comments"
                    value={editForm.specialRequest}
                    onChange={(e) => setEditForm({ ...editForm, specialRequest: e.target.value })}
                  />
                </div>
              )}

              {targetCollection === "restaurant_orders" && (
                <div className="mb-4">
                  <TextInput
                    className="joinTop"
                    type="number"
                    placeholder="Table Number *"
                    required
                    value={editForm.tableNumber}
                    onChange={(e) => setEditForm({ ...editForm, tableNumber: e.target.value })}
                  />
                  <Dropdown
                    className="joinMiddle"
                    options={menuOptions}
                    value={editForm.menu}
                    onChange={(val) => setEditForm({ ...editForm, menu: val })}
                  />
                  <TextInput
                    className="joinMiddle"
                    type="text"
                    placeholder="Food Items"
                    value={editForm.foodItems}
                    onChange={(e) => setEditForm({ ...editForm, foodItems: e.target.value })}
                  />
                  <TextInput
                    className="joinBottom"
                    type="text"
                    placeholder="Drink Items"
                    value={editForm.drinkItems}
                    onChange={(e) => setEditForm({ ...editForm, drinkItems: e.target.value })}
                  />
                </div>
              )}

              <div className="d-flex gap-2 mt-2">
                <RippleButton
                  type="button"
                  className="metro-list-btn flex-grow-1 m-0 joinLeft justify-content-center"
                  style={{
                    backgroundColor: "var(--secondaryContainer)",
                    color: "var(--onSecondaryContainer)"
                  }}
                  onClick={() => setEditingItem(null)}
                >
                  <span className="button-text">Discard</span>
                </RippleButton>
                <RippleButton
                  type="submit"
                  className="metro-list-btn flex-grow-1 m-0 joinRight justify-content-center"
                >
                  <span className="button-text">Save</span>
                </RippleButton>
              </div>
            </form>
          </Modal>,
          document.body
        )}

      {typeof document !== "undefined" &&
        createPortal(
          <Modal
            isOpen={!!cancelingItem}
            onClose={() => setCancelingItem(null)}
            appName="hi cafe"
            title="Cancel Reservation"
            color="var(--error)"
          >
            <p className="text-start mb-4" style={{ fontSize: "var(--text-title)" }}>
              Are you sure you want to cancel this{" "}
              {targetCollection === "restaurant_bookings"
                ? "booking"
                : targetCollection === "restaurant_orders"
                ? "order"
                : targetCollection === "hotel_checkin"
                ? "check-in"
                : targetCollection === "hotel_checkout"
                ? "check-out"
                : targetCollection === "hotel_bookings"
                ? "hotel stay"
                : "request"}
              ? This action cannot be undone.
            </p>
            <div className="d-flex gap-2 mt-4">
              <RippleButton
                type="button"
                className="metro-list-btn m-0 joinLeft flex-grow-1 justify-content-center"
                style={{
                  backgroundColor: "var(--secondaryContainer)",
                  color: "var(--onSecondaryContainer)"
                }}
                onClick={() => setCancelingItem(null)}
              >
                <span className="button-text">Nevermind</span>
              </RippleButton>
              <RippleButton
                type="button"
                className="metro-list-btn m-0 joinRight flex-grow-1 justify-content-center"
                style={{ backgroundColor: "var(--error)", color: "var(--onError)" }}
                onClick={confirmCancel}
              >
                <span className="material-symbols-sharp">delete_forever</span>
                <span className="button-text">Cancel It</span>
              </RippleButton>
            </div>
          </Modal>,
          document.body
        )}
    </div>
  );
}
