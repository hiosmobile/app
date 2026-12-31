import React, { useMemo, useState } from "react";
import { Card, Modal } from "../../../../components/HiMaterial";
import {
  addDays,
  calcShiftHours,
  duplicateWeekShifts,
  getWeekDates,
  hasShiftOverlap,
  publishWeekShifts,
  upsertShift,
} from "../rotaService";

const EMPTY_FORM = {
  id: null,
  userId: "",
  locationId: "montrose",
  date: "",
  startTime: "08:00",
  endTime: "16:00",
  breakMinutes: 30,
  status: "draft",
  notes: "",
};

const SEED_PRESETS = [
  { dayOffset: 0, startTime: "07:00", endTime: "15:00", breakMinutes: 30 },
  { dayOffset: 1, startTime: "09:00", endTime: "17:00", breakMinutes: 30 },
  { dayOffset: 2, startTime: "11:00", endTime: "19:00", breakMinutes: 30 },
  { dayOffset: 4, startTime: "08:00", endTime: "16:00", breakMinutes: 30 },
  { dayOffset: 5, startTime: "10:00", endTime: "18:00", breakMinutes: 30 },
];

export default function RotaBuilder({
  orgId,
  actorUid,
  mondayIso,
  onChangeWeek,
  members,
  shifts,
  onToast,
}) {
  const [selectedDate, setSelectedDate] = useState(mondayIso);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const weekDates = useMemo(() => getWeekDates(mondayIso), [mondayIso]);

  const rosterRows = useMemo(() => {
    if (members.length > 0) return members;
    return [{ id: actorUid, displayName: "you (admin)", email: "" }];
  }, [members, actorUid]);

  const openCellShift = (userId, date, existingShift) => {
    if (existingShift) {
      setForm({
        id: existingShift.id,
        userId: existingShift.userId || "",
        locationId: existingShift.locationId || "montrose",
        date: existingShift.date,
        startTime: existingShift.startTime,
        endTime: existingShift.endTime,
        breakMinutes: existingShift.breakMinutes ?? 0,
        status: existingShift.status || "draft",
        notes: existingShift.notes || "",
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        userId: userId || "",
        date,
      });
    }
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (hasShiftOverlap(shifts, form, form.id)) {
      onToast?.("overlap detected for this staff member");
      return;
    }

    const member = rosterRows.find((m) => m.id === form.userId);
    setSaving(true);
    try {
      await upsertShift(
        orgId,
        actorUid,
        {
          ...form,
          userName: member?.displayName || member?.email || "open shift",
        },
        form.id
      );
      setModalOpen(false);
      onToast?.(form.id ? "shift updated" : "shift added");
    } catch (err) {
      console.error(err);
      onToast?.("failed to save shift");
    } finally {
      setSaving(false);
    }
  };

  const handleSeedWeek = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      let created = 0;
      for (let i = 0; i < rosterRows.length; i++) {
        const member = rosterRows[i];
        const preset = SEED_PRESETS[i % SEED_PRESETS.length];
        const date = addDays(mondayIso, preset.dayOffset);
        const exists = shifts.some((s) => s.userId === member.id && s.date === date);
        if (exists) continue;
        await upsertShift(orgId, actorUid, {
          userId: member.id,
          userName: member.displayName || member.email || "staff",
          locationId: member.locationId || "montrose",
          date,
          startTime: preset.startTime,
          endTime: preset.endTime,
          breakMinutes: preset.breakMinutes,
          status: "draft",
          notes: "sample rota shift",
        });
        created += 1;
      }
      onToast?.(created ? `seeded ${created} draft shifts` : "week already has shifts");
    } catch (err) {
      console.error(err);
      onToast?.("seed failed");
    } finally {
      setSeeding(false);
    }
  };

  const handlePublish = async () => {
    try {
      await publishWeekShifts(orgId, actorUid, shifts);
      onToast?.("rota published");
    } catch (err) {
      console.error(err);
      onToast?.("publish failed");
    }
  };

  const handleDuplicateNextWeek = async () => {
    try {
      const nextMonday = addDays(mondayIso, 7);
      await duplicateWeekShifts(orgId, actorUid, shifts, nextMonday);
      onChangeWeek(nextMonday);
      onToast?.("duplicated week as draft");
    } catch (err) {
      console.error(err);
      onToast?.("duplicate failed");
    }
  };

  const totalHours = shifts.reduce(
    (sum, s) => sum + calcShiftHours(s.startTime, s.endTime, s.breakMinutes),
    0
  );
  const draftCount = shifts.filter((s) => s.status !== "published").length;

  return (
    <div className="rota-shell">
      <Card className="joinTop" bodyClass="card-body">
        <div className="rota-toolbar">
          <div>
            <div className="rota-week-label">week of {mondayIso}</div>
            <div className="rota-row-meta">
              {shifts.length} shifts · {draftCount} drafts · {totalHours.toFixed(1)} hrs
            </div>
          </div>
          <div className="rota-pill-row">
            <button
              type="button"
              className="rota-mini-btn"
              onClick={() => onChangeWeek(addDays(mondayIso, -7))}
            >
              prev
            </button>
            <button
              type="button"
              className="rota-mini-btn"
              onClick={() => onChangeWeek(addDays(mondayIso, 7))}
            >
              next
            </button>
          </div>
        </div>

        <div className="rota-pill-row mt-3">
          <button
            type="button"
            className="rota-action-btn is-primary"
            onClick={() => openCellShift("", selectedDate, null)}
          >
            <span className="material-symbols-rounded">add</span>
            add shift
          </button>
          <button
            type="button"
            className="rota-action-btn"
            disabled={seeding}
            onClick={handleSeedWeek}
          >
            <span className="material-symbols-rounded">auto_awesome</span>
            {seeding ? "seeding..." : "seed sample week"}
          </button>
          <button
            type="button"
            className="rota-action-btn"
            onClick={handleDuplicateNextWeek}
          >
            <span className="material-symbols-rounded">content_copy</span>
            copy next week
          </button>
          <button
            type="button"
            className="rota-action-btn"
            disabled={draftCount === 0}
            onClick={handlePublish}
          >
            <span className="material-symbols-rounded">publish</span>
            publish ({draftCount})
          </button>
        </div>
      </Card>

      <Card className="joinBottom" bodyClass="card-body">
        <div className="rota-matrix-wrap">
          <table className="rota-matrix">
            <thead>
              <tr>
                <th>staff</th>
                {weekDates.map((iso) => {
                  const day = new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
                    weekday: "short",
                  });
                  return (
                    <th key={iso} onClick={() => setSelectedDate(iso)}>
                      {day} {iso.slice(-2)}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rosterRows.map((member) => (
                <tr key={member.id}>
                  <td className="rota-matrix-staff">
                    <div className="rota-row-title">{member.displayName || member.email}</div>
                    <div className="rota-row-meta">{member.locationId || "montrose"}</div>
                  </td>
                  {weekDates.map((iso) => {
                    const shift = shifts.find(
                      (s) => s.userId === member.id && s.date === iso
                    );
                    return (
                      <td key={iso}>
                        <button
                          type="button"
                          className={`rota-cell-btn ${
                            shift ? `is-${shift.status || "draft"}` : "is-empty"
                          }`}
                          onClick={() => openCellShift(member.id, iso, shift)}
                        >
                          {shift ? `${shift.startTime}–${shift.endTime}` : "+"}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        appName="hirota"
        title={form.id ? "edit shift" : "new shift"}
      >
        <form className="rota-form-grid" onSubmit={handleSave}>
          <div className="rota-field rota-form-span-2">
            <label className="rota-label">staff member</label>
            <select
              className="rota-select"
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
            >
              <option value="">open shift (unassigned)</option>
              {rosterRows.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName || m.email}
                </option>
              ))}
            </select>
          </div>
          <div className="rota-field">
            <label className="rota-label">date</label>
            <input
              className="rota-input"
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </div>
          <div className="rota-field">
            <label className="rota-label">status</label>
            <select
              className="rota-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="draft">draft</option>
              <option value="published">published</option>
            </select>
          </div>
          <div className="rota-field">
            <label className="rota-label">start</label>
            <input
              className="rota-input"
              type="time"
              required
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            />
          </div>
          <div className="rota-field">
            <label className="rota-label">end</label>
            <input
              className="rota-input"
              type="time"
              required
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            />
          </div>
          <div className="rota-field rota-form-span-2">
            <label className="rota-label">break (minutes)</label>
            <input
              className="rota-input"
              type="number"
              min="0"
              step="15"
              value={form.breakMinutes}
              onChange={(e) => setForm({ ...form, breakMinutes: e.target.value })}
            />
          </div>
          <div className="rota-form-span-2 rota-pill-row">
            <button
              type="submit"
              className="rota-action-btn is-primary"
              disabled={saving}
            >
              {saving ? "saving..." : "save shift"}
            </button>
            <button
              type="button"
              className="rota-action-btn"
              onClick={() => setModalOpen(false)}
            >
              cancel
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
