import { useEffect, useState } from "react";
import { claimInviteForUser, DEFAULT_ORG_ID, subscribeMember } from "./rotaDb";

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

    const unsub = subscribeMember(
      orgId,
      currentUser.uid,
      async (found) => {
        if (found) {
          if (!cancelled) {
            setMember(found);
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
