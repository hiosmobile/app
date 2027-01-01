import React, { useMemo, useState } from "react";
import { Card } from "../../../../components/HiMaterial";
import { claimOpenShift } from "../rotaService";

function formatDuration(startTime, endTime, breakMinutes = 0) {
  if (!startTime || !endTime) return null;
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return null;

  let mins = eh * 60 + em - (sh * 60 + sm);
  if (mins < 0) mins += 24 * 60;
  const net = Math.max(0, mins - (Number(breakMinutes) || 0));
  const hrs = (net / 60).toFixed(net % 60 === 0 ? 0 : 1);
  return `${hrs}h net`;
}

function sortShifts(list) {
  return [...list].sort((a, b) =>
    `${a.date || ""} ${a.startTime || ""}`.localeCompare(
      `${b.date || ""} ${b.startTime || ""}`
    )
  );
}

export default function MyRotaView({ orgId, user, shifts = [], onToast }) {
  const [claimingId, setClaimingId] = useState(null);

  const { mine, openShifts } = useMemo(() => {
    const published = shifts.filter((s) => s.status === "published");
    return {
      mine: sortShifts(published.filter((s) => user?.uid && s.userId === user.uid)),
      openShifts: sortShifts(published.filter((s) => !s.userId)),
    };
  }, [shifts, user?.uid]);

  const handleClaim = async (shiftId) => {
    if (!orgId || !user?.uid || claimingId) return;
    setClaimingId(shiftId);
    try {
      await claimOpenShift(orgId, shiftId, user);
      onToast?.("shift claimed");
    } catch (err) {
      console.error(err);
      onToast?.("could not claim shift");
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="rota-shell">
      <Card className="joinTop rota-card" bodyClass="card-body rota-card-body">
        <div className="rota-card-head">
          <h2 className="card-title">my shifts</h2>
          <span className="rota-badge is-published">{mine.length}</span>
        </div>

        <div className="rota-list" role="list">
          {mine.length === 0 ? (
            <div className="rota-empty">no published shifts this week.</div>
          ) : (
            mine.map((s) => {
              const duration = formatDuration(s.startTime, s.endTime, s.breakMinutes);
              return (
                <div key={s.id} className="rota-row-card" role="listitem">
                  <div className="rota-row-main">
                    <div className="rota-row-title">
                      {s.date} · {s.startTime}–{s.endTime}
                    </div>
                    <div className="rota-row-meta">
                      {[s.locationName || s.locationId, `${s.breakMinutes || 0}m break`, duration]
                        .filter(Boolean)
                        .join(" · ")}
                    </div>
                  </div>
                  <span className="rota-badge is-published">scheduled</span>
                </div>
              );
            })
          )}
        </div>
      </Card>

      <Card className="joinBottom rota-card" bodyClass="card-body rota-card-body">
        <div className="rota-card-head">
          <h2 className="card-title">open shifts</h2>
          <span className="rota-badge">{openShifts.length}</span>
        </div>

        <div className="rota-list" role="list">
          {openShifts.length === 0 ? (
            <div className="rota-empty">no open shifts available.</div>
          ) : (
            openShifts.map((s) => {
              const isClaiming = claimingId === s.id;
              const duration = formatDuration(s.startTime, s.endTime, s.breakMinutes);
              return (
                <div key={s.id} className="rota-row-card" role="listitem">
                  <div className="rota-row-main">
                    <div className="rota-row-title">
                      {s.date} · {s.startTime}–{s.endTime}
                    </div>
                    <div className="rota-row-meta">
                      {[s.locationName || s.locationId, duration].filter(Boolean).join(" · ")}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="rota-mini-btn is-primary"
                    disabled={Boolean(claimingId)}
                    onClick={() => handleClaim(s.id)}
                  >
                    {isClaiming ? "claiming…" : "pick up"}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </Card>
    </div>
  );
}
