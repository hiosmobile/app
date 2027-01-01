// Keeps one group of settings the same as the copy in the HiAccount.
// The account always wins when the app opens or sync is turned on. A device
// only ever saves over it after reading it, so one that was offline can't
// put its old settings back onto everything else.
import { useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../../firebase";

// Only the settings this version knows about, always in the same order
export const pickKnown = (value, saved) =>
  Object.fromEntries(
    Object.keys(value).map((key) => [key, saved?.[key] ?? value[key]])
  );

// `read` finds the settings in the account's data, and `apply` uses them
export function useAccountCopy({ uid, on, field, value, read, apply }) {
  const [loadedFor, setLoadedFor] = useState(null);
  const inAccount = useRef("");
  const latest = useRef({ value, read, apply });
  useEffect(() => {
    latest.current = { value, read, apply };
  });

  useEffect(() => {
    if (!uid || !on) return;
    let active = true;
    getDoc(doc(db, "users", uid))
      .then((snap) => {
        if (!active) return;
        const saved = latest.current.read(snap.data() || {});
        inAccount.current = "";
        if (saved) {
          const next = pickKnown(latest.current.value, saved);
          inAccount.current = JSON.stringify(next);
          latest.current.apply(next);
        }
        setLoadedFor(uid);
      })
      .catch((err) => console.error(`Couldn't load ${field} from the account:`, err));
    return () => {
      active = false;
      setLoadedFor(null);
    };
  }, [uid, on, field]);

  const json = JSON.stringify(value);
  useEffect(() => {
    if (!uid || !on || loadedFor !== uid || json === inAccount.current) return;
    inAccount.current = json;
    setDoc(doc(db, "users", uid), { [field]: JSON.parse(json) }, { merge: true }).catch(
      (err) => console.error(`Couldn't save ${field} to the account:`, err)
    );
  }, [uid, on, loadedFor, field, json]);
}
