// Everyone's bookings and orders, for the admin page. Only the Firestore
// rules can stop other people using these, as hiding the page doesn't.
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../shared/firebase";

// Newest first
export const watchRecords = (name, onRecords, onError) =>
  onSnapshot(
    query(collection(db, name), orderBy("createdAt", "desc")),
    (snapshot) =>
      onRecords(snapshot.docs.map((record) => ({ id: record.id, ...record.data() }))),
    onError
  );

export const setStatus = (name, id, status) => updateDoc(doc(db, name, id), { status });

export const deleteRecord = (name, id) => deleteDoc(doc(db, name, id));
