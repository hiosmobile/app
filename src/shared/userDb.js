// The signed in person's own record, users/{uid}. Every feature keeps its
// settings in here, so they all read and save it through this file.
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";

const userRef = (uid) => doc(db, "users", uid);

// Undefined for someone with no record yet
export const readUser = async (uid) => (await getDoc(userRef(uid))).data();

// Calls `onData` now and after every change, until the returned function is
// called. `fromCache` means the server hasn't answered yet.
export const watchUser = (uid, onData, onError) =>
  onSnapshot(
    userRef(uid),
    (snap) => onData(snap.data() || {}, { fromCache: snap.metadata.fromCache }),
    onError
  );

// Only changes the fields it's given
export const saveUser = (uid, fields) => setDoc(userRef(uid), fields, { merge: true });
