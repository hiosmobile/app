import { db } from "../../shared/firebase";
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  orderBy,
  limit,
} from "firebase/firestore";

export const DEFAULT_ORG_ID = "highland-cafe-default";

export function toIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function getMondayOfWeek(isoDate = toIsoDate()) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay(); // 0 = Sun
  const diff = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diff);
  return dt.toISOString().slice(0, 10);
}

export function getWeekDates(mondayIso) {
  return Array.from({ length: 7 }, (_, i) => addDays(mondayIso, i));
}

export function getWeekKey(mondayIso) {
  const [y, m, d] = mondayIso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt - yearStart) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function calcShiftHours(startTime, endTime, breakMinutes = 0) {
  const [sh, sm] = (startTime || "09:00").split(":").map(Number);
  const [eh, em] = (endTime || "17:00").split(":").map(Number);
  let startMins = sh * 60 + sm;
  let endMins = eh * 60 + em;
  if (endMins <= startMins) endMins += 24 * 60; // overnight support
  const netMins = Math.max(0, endMins - startMins - (Number(breakMinutes) || 0));
  return Number((netMins / 60).toFixed(2));
}

export function hasShiftOverlap(existingShifts, candidate, ignoreShiftId = null) {
  if (!candidate.userId) return false;
  const toMins = (t) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const cStart = toMins(candidate.startTime);
  let cEnd = toMins(candidate.endTime);
  if (cEnd <= cStart) cEnd += 24 * 60;

  return existingShifts.some((s) => {
    if (s.id === ignoreShiftId) return false;
    if (s.userId !== candidate.userId || s.date !== candidate.date) return false;
    const sStart = toMins(s.startTime);
    let sEnd = toMins(s.endTime);
    if (sEnd <= sStart) sEnd += 24 * 60;
    return cStart < sEnd && cEnd > sStart;
  });
}

function orgCol(orgId, name) {
  return collection(db, "orgs", orgId, name);
}

async function writeAuditLog(orgId, actorUid, action, targetType, targetId, summary) {
  const ref = doc(orgCol(orgId, "auditLog"));
  await setDoc(ref, {
    actorUid,
    action,
    targetType,
    targetId,
    summary,
    createdAt: serverTimestamp(),
  });
}

// Null for someone who isn't on the team yet
export function subscribeMember(orgId, uid, cb, onError) {
  return onSnapshot(
    doc(orgCol(orgId, "members"), uid),
    (snap) => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError
  );
}

export function subscribeMembers(orgId, cb) {
  return onSnapshot(orgCol(orgId, "members"), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export function subscribeInvites(orgId, cb) {
  return onSnapshot(orgCol(orgId, "invites"), (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export function subscribeWeekShifts(orgId, weekKey, cb) {
  const q = query(orgCol(orgId, "shifts"), where("weekKey", "==", weekKey));
  return onSnapshot(q, (snap) => {
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    rows.sort((a, b) =>
      a.date === b.date
        ? (a.startTime || "").localeCompare(b.startTime || "")
        : a.date.localeCompare(b.date)
    );
    cb(rows);
  });
}

export function subscribeUserPunches(orgId, userId, cb) {
  const q = query(
    orgCol(orgId, "punches"),
    where("userId", "==", userId),
    orderBy("timestamp", "desc"),
    limit(20)
  );
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  });
}

export async function inviteStaffMember(orgId, actorUid, payload) {
  const normalizedEmail = payload.email.trim().toLowerCase();
  const code = `HR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const ref = doc(orgCol(orgId, "invites"), code);

  await setDoc(ref, {
    code,
    displayName: payload.displayName.trim(),
    email: normalizedEmail,
    role: payload.role || "staff",
    locationId: payload.locationId || "montrose",
    jobTitle: payload.jobTitle.trim() || "barista",
    status: "invited",
    invitedBy: actorUid,
    invitedAt: serverTimestamp(),
  });

  await writeAuditLog(
    orgId,
    actorUid,
    "invite_staff",
    "invite",
    code,
    `Invited ${normalizedEmail} as ${payload.role || "staff"}`
  );

  return code;
}

export async function claimInviteForUser(orgId, user) {
  if (!user?.email) return null;
  const normalizedEmail = user.email.trim().toLowerCase();
  const memberRef = doc(orgCol(orgId, "members"), user.uid);

  const invitesSnap = await getDocs(
    query(orgCol(orgId, "invites"), where("email", "==", normalizedEmail))
  );
  if (invitesSnap.empty) return null;

  const inviteDoc = invitesSnap.docs[0];
  const invite = inviteDoc.data();

  await setDoc(
    memberRef,
    {
      uid: user.uid,
      displayName: user.displayName || invite.displayName || normalizedEmail,
      email: normalizedEmail,
      role: invite.role || "staff",
      locationId: invite.locationId || "montrose",
      jobTitle: invite.jobTitle || "barista",
      status: "active",
      joinedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await updateDoc(inviteDoc.ref, {
    status: "claimed",
    claimedBy: user.uid,
    claimedAt: serverTimestamp(),
  });

  await writeAuditLog(
    orgId,
    user.uid,
    "claim_invite",
    "member",
    user.uid,
    `Claimed invite ${inviteDoc.id}`
  );

  return invite;
}

export async function setMemberStatus(orgId, actorUid, memberId, status) {
  await updateDoc(doc(orgCol(orgId, "members"), memberId), { status });
  await writeAuditLog(
    orgId,
    actorUid,
    "member_status",
    "member",
    memberId,
    `Set status to ${status}`
  );
}

export async function upsertShift(orgId, actorUid, shift, existingId = null) {
  const weekKey = getWeekKey(getMondayOfWeek(shift.date));
  const ref = existingId
    ? doc(orgCol(orgId, "shifts"), existingId)
    : doc(orgCol(orgId, "shifts"));

  const data = {
    locationId: shift.locationId || "montrose",
    userId: shift.userId || null,
    userName: shift.userName || "open shift",
    date: shift.date,
    weekKey,
    startTime: shift.startTime,
    endTime: shift.endTime,
    breakMinutes: Number(shift.breakMinutes) || 0,
    status: shift.status || "draft",
    notes: (shift.notes || "").trim(),
    updatedBy: actorUid,
    updatedAt: serverTimestamp(),
  };

  await setDoc(ref, data, { merge: true });
  await writeAuditLog(
    orgId,
    actorUid,
    existingId ? "update_shift" : "create_shift",
    "shift",
    ref.id,
    `${shift.date} ${shift.startTime}-${shift.endTime} (${data.status})`
  );
  return ref.id;
}

export async function publishWeekShifts(orgId, actorUid, shifts) {
  const drafts = shifts.filter((s) => s.status !== "published");
  await Promise.all(
    drafts.map((s) =>
      updateDoc(doc(orgCol(orgId, "shifts"), s.id), {
        status: "published",
        updatedBy: actorUid,
        updatedAt: serverTimestamp(),
      })
    )
  );
  if (drafts.length > 0) {
    await writeAuditLog(
      orgId,
      actorUid,
      "publish_week",
      "shift_week",
      drafts[0].weekKey,
      `Published ${drafts.length} shifts`
    );
  }
}

export async function duplicateWeekShifts(orgId, actorUid, sourceShifts, targetMondayIso) {
  const targetWeekKey = getWeekKey(targetMondayIso);
  const sourceMonday = sourceShifts.length
    ? getMondayOfWeek(sourceShifts[0].date)
    : targetMondayIso;

  await Promise.all(
    sourceShifts.map((s) => {
      const [sy, sm, sd] = sourceMonday.split("-").map(Number);
      const [ty, tm, td] = targetMondayIso.split("-").map(Number);
      const dayOffset = Math.round(
        (Date.UTC(ty, tm - 1, td) - Date.UTC(sy, sm - 1, sd)) / 86400000
      );
      const nextDate = addDays(s.date, dayOffset);
      const ref = doc(orgCol(orgId, "shifts"));
      return setDoc(ref, {
        locationId: s.locationId,
        userId: s.userId || null,
        userName: s.userName || "open shift",
        date: nextDate,
        weekKey: targetWeekKey,
        startTime: s.startTime,
        endTime: s.endTime,
        breakMinutes: s.breakMinutes || 0,
        status: "draft",
        notes: s.notes || "",
        updatedBy: actorUid,
        updatedAt: serverTimestamp(),
      });
    })
  );

  await writeAuditLog(
    orgId,
    actorUid,
    "duplicate_week",
    "shift_week",
    targetWeekKey,
    `Duplicated ${sourceShifts.length} shifts into ${targetWeekKey}`
  );
}

export async function claimOpenShift(orgId, shiftId, user) {
  await updateDoc(doc(orgCol(orgId, "shifts"), shiftId), {
    userId: user.uid,
    userName: user.displayName || user.email || "staff member",
    updatedBy: user.uid,
    updatedAt: serverTimestamp(),
  });
}

export async function recordPunch(orgId, userId, type, shiftId = null, note = "") {
  const ref = doc(orgCol(orgId, "punches"));
  await setDoc(ref, {
    userId,
    shiftId: shiftId || null,
    type, // clock_in | break_start | break_end | clock_out
    source: "web",
    note: note.trim(),
    timestamp: serverTimestamp(),
  });
}
