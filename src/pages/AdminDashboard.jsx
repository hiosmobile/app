import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";
import {
  Card,
  Modal,
  PageHeader,
  Pivot,
  ProgressDots,
  RippleButton,
  SubNavPills,
} from "../../components/HiMaterial";
import { Field } from "../../components/forms/FormKit";
import { showMessage } from "../../components/MessageDialog";
import { useAuth } from "../AuthContext";
import { pounds } from "../features/ordering/cart";
import { shortDate, timeNow, todayIso } from "../utils/dates";
import "./adminDashboard.css";

const ADMIN_EMAIL = "jefaar80@gmail.com";

const STATS = [
  { id: "pending", label: "waiting" },
  { id: "approved", label: "approved" },
  { id: "closed", label: "closed" },
];

// Completed and denied records both count as closed
const groupOf = (item) =>
  item.status === "completed" || item.status === "denied"
    ? "closed"
    : item.status === "approved"
      ? "approved"
      : "pending";

const count = (n, one, many) => `${n} ${Number(n) === 1 ? one : many}`;

const nameOf = (item) =>
  item.firstName && item.lastName
    ? `${item.firstName} ${item.lastName}`
    : item.lastName || item.customerName || "Submission";

function whenOf(item, tab) {
  if (tab === "hotel_bookings") {
    const dates = `${shortDate(item.startDate) || "?"} to ${shortDate(item.endDate) || "?"}`;
    return `${dates} (${count(item.nights || 0, "night", "nights")})`;
  }
  // Orders have no date of their own, so they show when they were sent
  const sent = item.createdAt?.toDate?.();
  const booked = item.dateBooked || item.date;
  const day = booked || (sent && todayIso(sent));
  const time = item.timeBooked || item.time || (!booked && sent && timeNow(sent));
  return [shortDate(day), time].filter(Boolean).join(" at ") || "no date";
}

function spaceOf(item, tab) {
  if (tab === "hotel_bookings") {
    const rooms = item.roomCount > 1 ? `${item.roomCount}x ` : "";
    const access = item.accessibleRoom === "Yes" ? " (accessible)" : "";
    return `${rooms}${item.roomType || "room"}${access}`;
  }
  const guests = item.peopleCount ?? item.partySize;
  return [
    item.roomNumber && `room ${item.roomNumber}`,
    item.tableNumber && `table ${item.tableNumber}`,
    guests && count(guests, "guest", "guests"),
  ]
    .filter(Boolean)
    .join(", ");
}

// Table bookings save the branch and notes under their own names
const branchOf = (item) => item.restaurant || item.location || item.branch;
const notesOf = (item) =>
  item.additionalNotes || item.tellUs || (item.notes !== "None" ? item.notes : "");

const allergyOf = (item) =>
  item.allergens && item.allergens !== "No" && item.allergens !== "None"
    ? String(item.allergens)
    : "";

// Only what the row above doesn't already say
function detailsOf(item) {
  return [
    ["food", item.foodItems !== "None" && item.foodItems],
    ["drinks", item.drinkItems !== "None" && item.drinkItems],
    [
      "total",
      typeof item.totalPrice === "number" &&
        `${pounds(item.totalPrice)}${
          item.discountApplied > 0 ? ` (${pounds(item.discountApplied)} off with points)` : ""
        }`,
    ],
    [
      "choices",
      Array.isArray(item.breakfastType) ? item.breakfastType.join(", ") : item.breakfastType,
    ],
    [
      "staying",
      item.adults &&
        [
          count(item.adults, "adult", "adults"),
          item.children > 0 && count(item.children, "child", "children"),
        ]
          .filter(Boolean)
          .join(", "),
    ],
    ["notes", notesOf(item)],
    ["phone", item.phone && <a href={`tel:${item.phone}`}>{item.phone}</a>],
    [
      "email",
      item.email?.includes("@") ? <a href={`mailto:${item.email}`}>{item.email}</a> : item.email,
    ],
  ].filter(([, value]) => value);
}

function Action({ icon, label, tone = "", ...props }) {
  return (
    <RippleButton
      type="button"
      className={`metro-list-btn hios-admin-action ${tone}`}
      {...props}
    >
      {icon && <span className="material-symbols-sharp" aria-hidden="true">{icon}</span>}
      <span className="button-text">{label}</span>
    </RippleButton>
  );
}

function Record({ item, tab, place, open, onToggle, onStatus, onDelete }) {
  const status = item.status || "pending";
  const allergy = allergyOf(item);

  return (
    <li className={`hios-admin-record is-${status}`}>
      <button type="button" className="hios-admin-row" aria-expanded={open} onClick={onToggle}>
        <span className="hios-admin-row-main">
          <strong>{nameOf(item)}</strong>
          <span>{whenOf(item, tab)}</span>
          <span>{[spaceOf(item, tab), place].filter(Boolean).join(" · ")}</span>
          {allergy && (
            <span className="hios-admin-allergy">
              <span className="material-symbols-sharp" aria-hidden="true">warning</span>
              allergies: {allergy}
            </span>
          )}
        </span>
        <span className="hios-admin-status">{status === "pending" ? "waiting" : status}</span>
        <span className="material-symbols-sharp" aria-hidden="true">
          {open ? "expand_less" : "expand_more"}
        </span>
      </button>

      {open && (
        <div className="hios-admin-details">
          <dl>
            {detailsOf(item).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="hios-admin-actions">
            {status === "pending" && (
              <>
                <Action icon="check" label="approve" tone="hios-submit" onClick={() => onStatus("approved")} />
                <Action icon="close" label="deny" onClick={() => onStatus("denied")} />
              </>
            )}
            {status === "approved" && (
              <Action icon="done_all" label="complete" tone="hios-submit" onClick={() => onStatus("completed")} />
            )}
            <Action icon="delete" label="delete" tone="is-delete" onClick={onDelete} />
          </div>
        </div>
      )}
    </li>
  );
}

export default function AdminDashboard() {
  const { currentUser } = useAuth();

  const [adminCategory, setAdminCategory] = useState("restaurant");
  const [activeTab, setActiveTab] = useState("restaurant_bookings");

  // Records are stored with the collection they came from, so the last tab's
  // list is never shown (or acted on) under the new one
  const [result, setResult] = useState({ tab: null, items: [] });
  const [locationFilter, setLocationFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState(null); // null shows all open
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);

  const loading = result.tab !== activeTab;
  const dataList = loading ? [] : result.items;

  const mainTabs = [
    {
      id: "restaurant",
      label: "Restaurant",
      description: "Table bookings, food orders and breakfast check-ins.",
    },
    {
      id: "hotel",
      label: "Hotel",
      description: "Room bookings, check-ins and check-outs.",
    },
  ];

  const subNavTabs =
    adminCategory === "restaurant"
      ? [
          { id: "restaurant_bookings", label: "tables" },
          { id: "restaurant_orders", label: "food orders" },
          { id: "breakfast_checkin", label: "breakfast" },
        ]
      : [
          { id: "hotel_bookings", label: "bookings" },
          { id: "hotel_checkin", label: "check-in" },
          { id: "hotel_checkout", label: "check-out" },
        ];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setLocationFilter("");
    setStatusFilter(null);
    setSearch("");
    setOpenId(null);
  };

  const handleCategoryChange = (category) => {
    if (category === adminCategory) return;
    setAdminCategory(category);
    handleTabChange(category === "restaurant" ? "restaurant_bookings" : "hotel_bookings");
  };

  useEffect(() => {
    if (currentUser?.email !== ADMIN_EMAIL) {
      return;
    }

    const q = query(collection(db, activeTab), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedData = [];
        snapshot.forEach((document) => {
          fetchedData.push({ id: document.id, ...document.data() });
        });
        setResult({ tab: activeTab, items: fetchedData });
      },
      (error) => {
        console.error(`Error fetching ${activeTab}: `, error);
        setResult({ tab: activeTab, items: [], failed: true });
      }
    );

    return () => unsubscribe();
  }, [currentUser, activeTab]);

  const handleUpdateStatus = async (docId, newStatus) => {
    try {
      const docRef = doc(db, activeTab, docId);
      await updateDoc(docRef, { status: newStatus });
    } catch {
      showMessage("Network error. Could not update status.");
    }
  };

  const confirmDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteDoc(doc(db, activeTab, itemToDelete.id));
      setItemToDelete(null);
    } catch {
      showMessage("Network error. Could not delete record.");
      setItemToDelete(null);
    }
  };

  if (currentUser?.email !== ADMIN_EMAIL) {
    return (
      <main className="container mt-4 mb-5">
        <PageHeader
          title="Access denied"
          subtitle="This page is for staff."
          className="metro-anim-list-item delay-1"
        />
      </main>
    );
  }

  const placeOf = (item) =>
    branchOf(item) ||
    (adminCategory === "hotel" ? "WorstEastern Hotel" : "The Highland Cafe");

  const locations = [...new Set(dataList.map(branchOf).filter(Boolean))].sort();
  const atLocation = dataList.filter((item) => !locationFilter || branchOf(item) === locationFilter);

  const term = search.trim().toLowerCase();
  const filteredList = atLocation.filter((item) => {
    // A search looks through everything, including closed records
    if (term) {
      return [nameOf(item), item.email, item.phone, item.roomNumber, item.tableNumber]
        .join(" ")
        .toLowerCase()
        .includes(term);
    }
    const group = groupOf(item);
    return statusFilter ? group === statusFilter : group !== "closed";
  });

  const listTitle = term
    ? "search results"
    : STATS.find((stat) => stat.id === statusFilter)?.label || "waiting and approved";

  const emptyText = result.failed
    ? "These didn't load. Check your connection, then open this page again."
    : term
      ? "Nothing matches that search."
      : "Nothing here.";

  return (
    <>
      <main className="container mt-4 mb-5">
        <Pivot
          tabs={mainTabs}
          value={adminCategory}
          onChange={handleCategoryChange}
          className="mt-1 joinTop metro-anim-list-item delay-1"
        >
          <Card className="joinMiddle hios-admin-controls metro-anim-list-item delay-2">
            <SubNavPills tabs={subNavTabs} activeTab={activeTab} setActiveTab={handleTabChange} />

            <div className="hios-admin-stats">
              {STATS.map((stat) => (
                <button
                  key={stat.id}
                  type="button"
                  className="hios-admin-stat"
                  aria-pressed={statusFilter === stat.id}
                  onClick={() => {
                    setStatusFilter(statusFilter === stat.id ? null : stat.id);
                    setSearch("");
                    setOpenId(null);
                  }}
                >
                  <span className="hios-admin-count">
                    {loading || result.failed
                      ? "–"
                      : atLocation.filter((item) => groupOf(item) === stat.id).length}
                  </span>
                  {stat.label}
                </button>
              ))}
            </div>

            <div className="hios-fields m-0">
              <Field
                label="search name, contact, room or table"
                type="search"
                optional
                hideOptional
                value={search}
                onChange={setSearch}
              />
              {locations.length > 1 && (
                <Field
                  label="branch"
                  options={locations}
                  prompt="all"
                  optional
                  hideOptional
                  value={locationFilter}
                  onChange={setLocationFilter}
                />
              )}
            </div>
          </Card>

          <Card
            className="joinBottom metro-anim-list-item delay-3"
            title={
              loading
                ? "loading"
                : result.failed
                  ? "something went wrong"
                  : `${listTitle} (${filteredList.length})`
            }
          >
            {loading ? (
              <ProgressDots label="Loading records" />
            ) : filteredList.length === 0 ? (
              <p className="hios-admin-empty" role={result.failed ? "alert" : undefined}>
                {emptyText}
              </p>
            ) : (
              <ul className="hios-admin-list">
                {filteredList.map((item) => (
                  <Record
                    key={item.id}
                    item={item}
                    tab={activeTab}
                    place={placeOf(item)}
                    open={openId === item.id}
                    onToggle={() => setOpenId(openId === item.id ? null : item.id)}
                    onStatus={(status) => handleUpdateStatus(item.id, status)}
                    onDelete={() => setItemToDelete(item)}
                  />
                ))}
              </ul>
            )}
          </Card>
        </Pivot>
      </main>

      {createPortal(
        <Modal
          isOpen={!!itemToDelete}
          onClose={() => setItemToDelete(null)}
          appName="staff portal"
          title="delete record"
          color="var(--error)"
        >
          {itemToDelete && (
            <p className="text-start mb-4">
              Delete the record for <strong>{nameOf(itemToDelete)}</strong>,{" "}
              {whenOf(itemToDelete, activeTab)}? You can't get it back.
            </p>
          )}
          <div className="hios-admin-actions">
            <Action label="cancel" onClick={() => setItemToDelete(null)} />
            <Action icon="delete_forever" label="delete" tone="is-delete-now" onClick={confirmDelete} />
          </div>
        </Modal>,
        document.body
      )}
    </>
  );
}
