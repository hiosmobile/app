import React, { useState } from "react";
import { Card } from "../../../components/HiMaterial";
import { inviteStaffMember, setMemberStatus } from "./rotaService";

export default function StaffRosterManager({
  orgId,
  actorUid,
  members,
  invites,
  onToast,
}) {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("staff");
  const [locationId, setLocationId] = useState("montrose");
  const [jobTitle, setJobTitle] = useState("barista skilled");
  const [submitting, setSubmitting] = useState(false);

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;
    setSubmitting(true);
    try {
      const code = await inviteStaffMember(orgId, actorUid, {
        displayName: displayName || email.split("@")[0],
        email,
        role,
        locationId,
        jobTitle,
      });
      setDisplayName("");
      setEmail("");
      onToast?.(`invite created (${code})`);
    } catch (err) {
      console.error(err);
      onToast?.("could not create invite");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (m) => {
    const nextStatus = m.status === "disabled" ? "active" : "disabled";
    try {
      await setMemberStatus(orgId, actorUid, m.id, nextStatus);
      onToast?.(`${m.displayName || m.email} marked ${nextStatus}`);
    } catch (err) {
      console.error(err);
      onToast?.("failed to update member status");
    }
  };

  const pendingInvites = invites.filter((i) => i.status === "invited");

  return (
    <div className="rota-shell">
      <Card className="joinTop" bodyClass="card-body">
        <h2 className="card-title">add staff member</h2>
        <form className="rota-form-grid" onSubmit={handleInvite}>
          <div className="rota-field">
            <label className="rota-label">name</label>
            <input
              className="rota-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. douglas"
            />
          </div>
          <div className="rota-field">
            <label className="rota-label">email</label>
            <input
              className="rota-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@example.com"
            />
          </div>
          <div className="rota-field">
            <label className="rota-label">role</label>
            <select
              className="rota-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="staff">staff</option>
              <option value="manager">manager</option>
              <option value="admin">admin</option>
            </select>
          </div>
          <div className="rota-field">
            <label className="rota-label">location</label>
            <select
              className="rota-select"
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
            >
              <option value="montrose">montrose</option>
              <option value="monifieth">monifieth drive-thru</option>
              <option value="dundee">dundee</option>
            </select>
          </div>
          <div className="rota-field rota-form-span-2">
            <label className="rota-label">job title</label>
            <input
              className="rota-input"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>
          <div className="rota-form-span-2">
            <button
              className="rota-action-btn is-primary"
              type="submit"
              disabled={submitting}
            >
              <span className="material-symbols-rounded">person_add</span>
              {submitting ? "sending..." : "grant rota access"}
            </button>
          </div>
        </form>
      </Card>

      <Card className="joinMiddle" bodyClass="card-body">
        <h2 className="card-title">active team ({members.length})</h2>
        <div className="rota-list">
          {members.map((m) => (
            <div key={m.id} className="rota-row-card">
              <div>
                <div className="rota-row-title">{m.displayName || m.email}</div>
                <div className="rota-row-meta">
                  {m.email} · {m.locationId} · {m.jobTitle || m.role}
                </div>
              </div>
              <div className="rota-pill-row">
                <span className={`rota-badge is-${m.status || "active"}`}>
                  {m.role} · {m.status || "active"}
                </span>
                <button
                  type="button"
                  className="rota-mini-btn"
                  onClick={() => handleToggleStatus(m)}
                >
                  {m.status === "disabled" ? "enable" : "disable"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="joinBottom" bodyClass="card-body">
        <h2 className="card-title">pending invites ({pendingInvites.length})</h2>
        <div className="rota-list">
          {pendingInvites.length === 0 ? (
            <div className="rota-row-meta">no pending invites.</div>
          ) : (
            pendingInvites.map((inv) => (
              <div key={inv.id} className="rota-row-card">
                <div>
                  <div className="rota-row-title">{inv.email}</div>
                  <div className="rota-row-meta">
                    code: {inv.code} · {inv.locationId} · {inv.role}
                  </div>
                </div>
                <span className="rota-badge is-invited">invited</span>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
