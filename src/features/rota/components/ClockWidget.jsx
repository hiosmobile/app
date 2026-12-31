import React, { useEffect, useMemo, useState } from "react";
import { Card } from "../../../../components/HiMaterial";
import { recordPunch, toIsoDate } from "../rotaService";

function deriveState(punches) {
  const latest = punches[0]?.type;
  if (latest === "clock_in" || latest === "break_end") return "clocked_in";
  if (latest === "break_start") return "on_break";
  return "off_shift";
}

function getPunchMs(p) {
  if (!p?.timestamp) return null;
  if (typeof p.timestamp.toDate === "function") return p.timestamp.toDate().getTime();
  if (p.timestamp instanceof Date) return p.timestamp.getTime();
  if (typeof p.timestamp === "number") return p.timestamp;
  return null;
}

function calcWorkedMs(punches, nowMs) {
  const ordered = [...punches].reverse();
  let total = 0;
  let activeStart = null;

  for (const p of ordered) {
    const ts = getPunchMs(p);
    if (!ts) continue;
    if (p.type === "clock_in" || p.type === "break_end") {
      activeStart = ts;
    } else if ((p.type === "break_start" || p.type === "clock_out") && activeStart) {
      total += Math.max(0, ts - activeStart);
      activeStart = null;
    }
  }
  if (activeStart) total += Math.max(0, nowMs - activeStart);
  return total;
}

function formatDuration(ms) {
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
}

export default function ClockWidget({
  orgId,
  userId,
  shifts = [],
  punches = [],
  onToast,
}) {
  const [busy, setBusy] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [localPunches, setLocalPunches] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Merge Firestore punches with any optimistic local punches not yet echoed back
  const mergedPunches = useMemo(() => {
    const seen = new Set(punches.map((p) => p.id));
    const extras = localPunches.filter((p) => !seen.has(p.id));
    return [...extras, ...punches].sort(
      (a, b) => (getPunchMs(b) || 0) - (getPunchMs(a) || 0)
    );
  }, [punches, localPunches]);

  const todayIso = toIsoDate(new Date(nowMs));
  const todayShift = useMemo(
    () => shifts.find((s) => s.userId === userId && s.date === todayIso) || null,
    [shifts, userId, todayIso]
  );

  const state = deriveState(mergedPunches);
  const workedMs = useMemo(() => calcWorkedMs(mergedPunches, nowMs), [mergedPunches, nowMs]);

  const nowLabel = new Date(nowMs).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const handlePunch = async (type) => {
    if (busy || !userId) return;
    setBusy(true);
    setErrorMsg("");
    setStatusMsg(`recording ${type.replace("_", " ")}...`);

    const label = type.replace("_", " ");
    const timeStr = new Date().toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const note = type === "clock_in" && !todayShift ? "unscheduled clock-in" : "";

    const tempId = `local-${Date.now()}`;
    const optimistic = {
      id: tempId,
      userId,
      type,
      shiftId: todayShift?.id || null,
      note,
      timestamp: new Date(),
    };

    setLocalPunches((prev) => [optimistic, ...prev]);

    try {
      const savedId = await recordPunch(
        orgId,
        userId,
        type,
        todayShift?.id || null,
        note
      );
      if (savedId) {
        setLocalPunches((prev) =>
          prev.map((p) => (p.id === tempId ? { ...p, id: savedId } : p))
        );
      }
      const msg = `${label} saved at ${timeStr}`;
      setStatusMsg(msg);
      onToast?.(msg);
    } catch (err) {
      console.error("recordPunch failed:", err);
      setLocalPunches((prev) => prev.filter((p) => p.id !== tempId));
      const msg = err?.message || "punch failed — check firestore rules/index";
      setStatusMsg("");
      setErrorMsg(msg);
      onToast?.(msg);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rota-shell">
      <Card className="joinTop" bodyClass="card-body">
        <div className="rota-toolbar">
          <div>
            <div className="rota-row-meta">
              {todayShift
                ? `scheduled ${todayShift.startTime}–${todayShift.endTime} · ${todayShift.locationId || "montrose"}`
                : "no shift scheduled today"}
            </div>
            <div className="rota-clock-readout">{nowLabel}</div>
            <div className="rota-row-meta">worked today: {formatDuration(workedMs)}</div>
          </div>
          <span
            className={`rota-badge ${
              state === "clocked_in" ? "is-clocked-in" : "is-draft"
            }`}
          >
            {state.replace("_", " ")}
          </span>
        </div>

        {(statusMsg || errorMsg) && (
          <div
            style={{
              marginTop: "10px",
              padding: "8px 12px",
              borderRadius: 0,
              fontSize: "var(--text-note)",
              background: errorMsg
                ? "color-mix(in srgb, #dc2626 16%, transparent)"
                : "color-mix(in srgb, var(--primary) 14%, transparent)",
              color: errorMsg ? "#b91c1c" : "var(--onSurface)",
            }}
          >
            {errorMsg || statusMsg}
          </div>
        )}

        <div className="rota-clock-actions mt-3">
          <button
            type="button"
            className="rota-action-btn is-primary"
            disabled={busy || state !== "off_shift"}
            onClick={() => handlePunch("clock_in")}
          >
            clock in
          </button>
          <button
            type="button"
            className="rota-action-btn"
            disabled={busy || state !== "clocked_in"}
            onClick={() => handlePunch("break_start")}
          >
            start break
          </button>
          <button
            type="button"
            className="rota-action-btn"
            disabled={busy || state !== "on_break"}
            onClick={() => handlePunch("break_end")}
          >
            end break
          </button>
          <button
            type="button"
            className="rota-action-btn is-danger"
            disabled={busy || state === "off_shift"}
            onClick={() => handlePunch("clock_out")}
          >
            clock out
          </button>
        </div>
      </Card>

      <Card className="joinBottom" bodyClass="card-body">
        <h2 className="card-title">recent punches</h2>
        <div className="rota-list">
          {mergedPunches.length === 0 ? (
            <div className="rota-row-meta">no punches recorded yet.</div>
          ) : (
            mergedPunches.map((p) => {
              const ms = getPunchMs(p);
              return (
                <div key={p.id} className="rota-row-card">
                  <div>
                    <div className="rota-row-title">{p.type.replace("_", " ")}</div>
                    {p.note && <div className="rota-row-meta">{p.note}</div>}
                  </div>
                  <div className="rota-row-meta">
                    {ms ? new Date(ms).toLocaleString("en-GB") : "just now"}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
