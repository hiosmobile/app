// Everything a guest sends us: bookings, orders, check-ins and check-outs.
// Each kind has its own collection, named in ordering, stays and here.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../shared/firebase";
import { nightsBetween } from "../../shared/dates";

const ownedBy = (name, email) => query(collection(db, name), where("email", "==", email));

const toRecords = (snapshot) =>
  snapshot.docs.map((record) => ({ id: record.id, ...record.data() }));

// Every new record waits for the admin page to approve it
export const addRecord = (name, fields) =>
  addDoc(collection(db, name), {
    ...fields,
    createdAt: serverTimestamp(),
    status: "pending",
  });

export const readMine = async (name, email) =>
  toRecords(await getDocs(ownedBy(name, email)));

export const watchMine = (name, email, onRecords, onError) =>
  onSnapshot(
    ownedBy(name, email),
    (snapshot) => onRecords(toRecords(snapshot)),
    onError
  );

// What the edit form saves for each kind of record
const CHANGES = {
  // Both sets of names, so every screen shows the change
  restaurant_bookings: (form) => ({
    date: form.dateBooked,
    dateBooked: form.dateBooked,
    time: form.timeBooked,
    timeBooked: form.timeBooked,
    partySize: Number(form.peopleCount),
    peopleCount: Number(form.peopleCount),
  }),
  restaurant_orders: (form) => ({
    menu: form.menu,
    foodItems: form.foodItems,
    drinkItems: form.drinkItems,
    tableNumber: form.tableNumber,
  }),
  breakfast_checkin: (form) => ({
    date: form.dateBooked,
    time: form.timeBooked,
    roomNumber: form.roomNo,
    breakfastType: form.breakfastType,
    additionalNotes: form.breakfastType.includes("Other") ? form.specialRequest : "",
  }),
  hotel_bookings: (form) => ({
    location: form.location,
    startDate: form.checkIn,
    endDate: form.checkOut,
    nights: nightsBetween(form.checkIn, form.checkOut),
    adults: Number(form.adults),
    children: Number(form.children),
    roomType: form.roomType,
    accessibleRoom: form.accessible,
    additionalNotes: form.specialRequest,
  }),
  hotel_checkin: (form) => ({
    location: form.location,
    date: form.dateBooked,
    time: form.timeBooked,
    additionalNotes: form.specialRequest,
  }),
  hotel_checkout: (form) => ({
    location: form.location,
    roomNumber: form.roomNo,
    time: form.timeBooked,
    additionalNotes: form.specialRequest,
  }),
};

export const changeRecord = (name, id, form) =>
  updateDoc(doc(db, name, id), CHANGES[name](form));

export const cancelRecord = (name, id) => deleteDoc(doc(db, name, id));
