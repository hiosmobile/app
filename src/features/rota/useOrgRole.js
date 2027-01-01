import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../../shared/firebase";
import { claimInviteForUser, DEFAULT_ORG_ID } from "./rotaService";

export function useOrgRole(currentUser, orgId = DEFAULT_ORG_ID) {
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.uid) {
      setMember(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const memberRef = doc(db, "orgs", orgId, "members", currentUser.uid);

    const unsub = onSnapshot(
      memberRef,
      async (snap) => {
        if (snap.exists()) {
          if (!cancelled) {
            setMember({ id: snap.id, ...snap.data() });
            setLoading(false);
          }
          return;
        }

        try {
          await claimInviteForUser(orgId, currentUser);
        } catch (err) {
          console.error("Failed to claim rota invite:", err);
        } finally {
          if (!cancelled) setLoading(false);
        }
      },
      (err) => {
        console.error("Failed to read org member:", err);
        if (!cancelled) setLoading(false);
      }
    );

    return () => {
      cancelled = true;
      unsub();
    };
  }, [currentUser, orgId]);

  const role = member?.role || "staff";
  const isAdmin = role === "admin" || role === "manager";
  const isActive = member ? member.status !== "disabled" : true;

  return {
    member,
    role,
    isAdmin,
    isActive,
    loading,
  };
}
