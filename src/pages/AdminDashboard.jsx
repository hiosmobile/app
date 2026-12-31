import { showMessage } from "../../components/MessageDialog";
import React, { useState, useEffect } from "react";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase";
import { Card, Pivot, SubNavPills, Row, Col, RippleButton, Dropdown, Modal, ProgressDots } from "../../components/HiMaterial";
import { useAuth } from "../AuthContext";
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

const nameOf = (item) =>
  item.firstName && item.lastName
    ? `${item.firstName} ${item.lastName}`
    : item.lastName || item.customerName || "Submission";

function whenOf(item, tab) {
  if (tab === "hotel_bookings") {
    return `${item.startDate || "?"} to ${item.endDate || "?"} (${item.nights || 0} nights)`;
  }
  const date =
    item.dateBooked ||
    item.date ||
    (item.createdAt ? new Date(item.createdAt.toDate()).toLocaleDateString() : "N/A");
  const time = item.timeBooked || item.time;
  return time ? `${date} at ${time}` : date;
}

function spaceOf(item, tab) {
  if (tab === "hotel_bookings") {
    return {
      label: "room",
      text: `${item.roomCount || 1}x ${item.roomType || "Room"}${
        item.accessibleRoom === "Yes" ? " (Accessible)" : ""
      }`,
    };
  }
  if (item.roomNumber) {
    return {
      label: "room",
      text: `Room ${item.roomNumber} (${item.peopleCount ? `${item.peopleCount} pax` : "1+ pax"})`,
    };
  }
  if (item.tableNumber) {
    return {
      label: "table",
      text: `Table ${item.tableNumber} (${item.peopleCount ? `${item.peopleCount} pax` : "Size unknown"})`,
    };
  }
  const guests = item.peopleCount ?? item.partySize;
  if (guests) {
    return { label: "guests", text: `${guests} ${Number(guests) === 1 ? "guest" : "guests"}` };
  }
  return null;
}

// Table bookings save the branch and notes under their own names
const branchOf = (item) => item.restaurant || item.location || item.branch;
const notesOf = (item) =>
  item.additionalNotes || item.tellUs || (item.notes !== "None" ? item.notes : "");

const allergyOf = (item) =>
  item.allergens && item.allergens !== "No" && item.allergens !== "None"
    ? String(item.allergens)
    : "";

function detailsOf(item, tab) {
  const space = spaceOf(item, tab);
  return [
    ["when", whenOf(item, tab)],
    space && [space.label, space.text],
    ["contact", [item.phone, item.email].filter(Boolean).join(" · ")],
    ["choices", Array.isArray(item.breakfastType) && item.breakfastType.join(", ")],
    ["menu", item.menu],
    ["food", item.foodItems !== "None" && item.foodItems],
    ["drinks", item.drinkItems !== "None" && item.drinkItems],
    ["notes", notesOf(item)],
  ].filter((row) => row && row[1]);
}

function Action({ icon, label, tone, onClick }) {
  return (
    <RippleButton
      type="button"
      className={`metro-list-btn hios-admin-action is-${tone}`}
      onClick={onClick}
    >
      <span className="material-symbols-sharp" aria-hidden="true">{icon}</span>
      <span className="button-text">{label}</span>
    </RippleButton>
  );
}

function Record({ item, tab, place, open, onToggle, onStatus, onDelete }) {
  const status = item.status || "pending";
  const space = spaceOf(item, tab);
  const allergy = allergyOf(item);

  return (
    <Card className={`hios-admin-record is-${status}`} bodyClass="p-0">
      <button
        type="button"
        className="hios-admin-row"
        aria-expanded={open}
        onClick={onToggle}
      >
        <span className="hios-admin-row-main">
          <span className="hios-admin-name">{nameOf(item)}</span>
          <span className="hios-admin-meta">{whenOf(item, tab)}</span>
          <span className="hios-admin-meta">
            {[space?.text, place].filter(Boolean).join(" · ")}
          </span>
          {allergy && (
            <span className="hios-admin-allergy">
              <span className="material-symbols-sharp" aria-hidden="true">warning</span>
              allergies: {allergy}
            </span>
          )}
        </span>
        <span className="hios-admin-row-end">
          <span className="hios-admin-status">{status}</span>
          <span className="material-symbols-sharp" aria-hidden="true">
            {open ? "expand_less" : "expand_more"}
          </span>
        </span>
      </button>

      {open && (
        <div className="hios-admin-details">
          <dl>
            {detailsOf(item, tab).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className="hios-admin-actions">
            {status === "pending" && (
              <>
                <Action icon="close" label="deny" tone="deny" onClick={() => onStatus("denied")} />
                <Action icon="check" label="approve" tone="main" onClick={() => onStatus("approved")} />
              </>
            )}
            {status === "approved" && (
              <Action icon="done_all" label="complete" tone="main" onClick={() => onStatus("completed")} />
            )}
          </div>

          <button type="button" className="hios-admin-delete" onClick={onDelete}>
            <span className="material-symbols-sharp" aria-hidden="true">delete</span>
            delete record
          </button>
        </div>
      )}
    </Card>
  );
}

export default function AdminDashboard() {
  const { currentUser } = useAuth();

  const [adminCategory, setAdminCategory] = useState("restaurant");
  const [activeTab, setActiveTab] = useState("restaurant_bookings");

  // Records are stored with the collection they came from, so the last tab's
  // list is never shown (or acted on) under the new one
  const [result, setResult] = useState({ tab: null, items: [] });
  const [locationFilter, setLocationFilter] = useState("All Locations");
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
      description: "Manage table bookings, food orders, and breakfast check-ins.",
    },
    {
      id: "hotel",
      label: "Hotel",
      description: "Manage hotel bookings, check-ins, and check-outs.",
    },
  ];

  const subNavTabs =
    adminCategory === "restaurant"
      ? [
          { id: "restaurant_bookings", label: "Table Bookings" },
          { id: "restaurant_orders", label: "Food Orders" },
          { id: "breakfast_checkin", label: "Breakfast" },
        ]
      : [
          { id: "hotel_bookings", label: "Bookings" },
          { id: "hotel_checkin", label: "Check-in" },
          { id: "hotel_checkout", label: "Check-out" },
        ];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setLocationFilter("All Locations");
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
        setResult({ tab: activeTab, items: [] });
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
      await deleteDoc(doc(db, activeTab, itemToDelete));
      setItemToDelete(null);
    } catch {
      showMessage("Network error. Could not delete record.");
      setItemToDelete(null);
    }
  };

  if (currentUser?.email !== ADMIN_EMAIL) {
    return (
      <main className="container mt-4 mb-5">
        <Row>
          <Col size={12}>
            <Card className="text-center p-5 joinTop">
              <h3 className="blue-h2" style={{ fontSize: "var(--text-control)" }}>access denied</h3>
            </Card>
          </Col>
        </Row>
      </main>
    );
  }

  const placeOf = (item) =>
    branchOf(item) ||
    (adminCategory === "hotel" ? "WorstEastern Hotel" : "The Highland Cafe");

  const uniqueLocations = [
    "All Locations",
    ...new Set(dataList.map((item) => branchOf(item)).filter(Boolean)),
  ];
  const locationOptions = uniqueLocations.map((loc) => ({ label: loc, value: loc }));

  const atLocation = dataList.filter(
    (item) =>
      locationFilter === "All Locations" || branchOf(item) === locationFilter
  );

  const term = search.trim().toLowerCase();
  const filteredList = atLocation.filter((item) => {
    const group = groupOf(item);
    // A search looks through everything, including closed records
    if (term) {
      return [nameOf(item), item.email, item.phone, item.roomNumber, item.tableNumber]
        .join(" ")
        .toLowerCase()
        .includes(term);
    }
    return statusFilter ? group === statusFilter : group !== "closed";
  });

  return (
    <>
      <main className="container mt-4 mb-5">
        <Pivot
          tabs={mainTabs}
          value={adminCategory}
          onChange={handleCategoryChange}
          className="mt-1 metro-anim-list-item delay-1"
        >
          <div className="hios-admin fade show active">
            <Card className="metro-anim-list-item delay-2" bodyClass="p-2">
              <SubNavPills tabs={subNavTabs} activeTab={activeTab} setActiveTab={handleTabChange} />
            </Card>

            <div className="hios-admin-stats metro-anim-list-item delay-3">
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
                    {loading ? "–" : atLocation.filter((item) => groupOf(item) === stat.id).length}
                  </span>
                  {stat.label}
                </button>
              ))}
            </div>

            <div className="hios-admin-filters metro-anim-list-item delay-4">
              <input
                type="search"
                className="hios-admin-search"
                placeholder="search name, contact, room or table"
                aria-label="Search records"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {uniqueLocations.length > 2 && (
                <Dropdown
                  options={locationOptions}
                  value={locationFilter}
                  onChange={setLocationFilter}
                />
              )}
            </div>

            <Row className="g-0">
              <Col size={12}>
                {loading ? (
                  <Card className="text-center p-4">
                    <ProgressDots label="Loading records" />
                  </Card>
                ) : filteredList.length === 0 ? (
                  <Card className="text-center p-4">
                    <span className="material-symbols-sharp fs-1 opacity-50 mb-2">inbox</span>
                    <p className="mb-0">
                      {term ? "Nothing matches that search." : "No records here."}
                    </p>
                  </Card>
                ) : (
                  <div className="hios-admin-list">
                    {filteredList.map((item) => (
                      <Record
                        key={item.id}
                        item={item}
                        tab={activeTab}
                        place={placeOf(item)}
                        open={openId === item.id}
                        onToggle={() => setOpenId(openId === item.id ? null : item.id)}
                        onStatus={(status) => handleUpdateStatus(item.id, status)}
                        onDelete={() => setItemToDelete(item.id)}
                      />
                    ))}
                  </div>
                )}
              </Col>
            </Row>
          </div>
        </Pivot>
      </main>

      <Modal isOpen={!!itemToDelete} onClose={() => setItemToDelete(null)} appName="staff portal" title="Delete Record" color="var(--error)">
        <p className="text-start mb-4" style={{ fontSize: "var(--text-title)" }}>
          Are you sure you want to permanently delete this record? This action cannot be undone.
        </p>
        <div className="d-flex gap-2 mt-4">
          <RippleButton
            type="button"
            className="metro-list-btn m-0"
            style={{ backgroundColor: "var(--secondaryContainer)", color: "var(--onSecondaryContainer)", flex: 1, padding: "12px" }}
            onClick={() => setItemToDelete(null)}
          >
            <span className="button-text">Cancel</span>
          </RippleButton>
          <RippleButton
            type="button"
            className="metro-list-btn m-0"
            style={{ backgroundColor: "var(--error)", color: "var(--onError)", flex: 1, padding: "12px" }}
            onClick={confirmDelete}
          >
            <span className="material-symbols-sharp">delete_forever</span>
            <span className="button-text">Delete</span>
          </RippleButton>
        </div>
      </Modal>
    </>
  );
}
