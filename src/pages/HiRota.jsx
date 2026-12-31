import React, { useEffect, useState } from "react";
import {
  Card,
  InfoBubble,
  PageHeader,
  RippleButton,
  SubNavPills,
} from "../../components/HiMaterial";
import { useAuth } from "../AuthContext";
import {
  DEFAULT_ORG_ID,
  getMondayOfWeek,
  getWeekKey,
  subscribeInvites,
  subscribeMembers,
  subscribeUserPunches,
  subscribeWeekShifts,
  toIsoDate,
} from "../features/rota/rotaService";
import { useOrgRole } from "../features/rota/useOrgRole";
import RotaBuilder from "../features/rota/components/RotaBuilder";
import MyRotaView from "../features/rota/components/MyRotaView";
import ClockWidget from "../features/rota/components/ClockWidget";
import StaffRosterManager from "../features/rota/StaffRosterManager";
import "../features/rota/rota.css";

export default function HiRota() {
  const { currentUser } = useAuth();
  const orgId = DEFAULT_ORG_ID;
  const { isAdmin, isActive, role, loading } = useOrgRole(currentUser, orgId);

  const [tab, setTab] = useState("my-rota");
  const [mondayIso, setMondayIso] = useState(() => getMondayOfWeek(toIsoDate()));
  const [shifts, setShifts] = useState([]);
  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [punches, setPunches] = useState([]);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? "" : curr)), 2800);
  };

  useEffect(() => {
    const weekKey = getWeekKey(mondayIso);
    const unsubShifts = subscribeWeekShifts(orgId, weekKey, setShifts);
    return () => unsubShifts();
  }, [orgId, mondayIso]);

  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsubPunches = subscribeUserPunches(orgId, currentUser.uid, setPunches);
    return () => unsubPunches();
  }, [orgId, currentUser?.uid]);

  useEffect(() => {
    if (!isAdmin) return;
    const unsubMembers = subscribeMembers(orgId, setMembers);
    const unsubInvites = subscribeInvites(orgId, setInvites);
    return () => {
      unsubMembers();
      unsubInvites();
    };
  }, [orgId, isAdmin]);

  const tabs = [
    { id: "my-rota", label: "my rota" },
    { id: "clock", label: "clock" },
    ...(isAdmin
      ? [
          { id: "builder", label: "rota builder" },
          { id: "staff", label: "staff" },
        ]
      : []),
  ];

  if (!currentUser) {
    return (
      <main className="container mt-4 mb-5">
        <PageHeader
          icon="schedule"
          title="hirota"
          subtitle="shifts, punches, and team access"
          className="mb-3"
        />
        <InfoBubble icon="lock" title="sign in required" className="full">
          sign in to view your rota, clock in, or manage staff.
        </InfoBubble>
      </main>
    );
  }

  if (loading) {
    return (
      <main className="container mt-4 mb-5">
        <PageHeader
          icon="schedule"
          title="hirota"
          subtitle={`loading ${role || "rota"} access...`}
          className="mb-3"
        />
        <Card bodyClass="card-body">loading rota access...</Card>
      </main>
    );
  }

  if (!isActive) {
    return (
      <main className="container mt-4 mb-5">
        <PageHeader
          icon="schedule"
          title="hirota"
          subtitle={`role: ${role}`}
          className="mb-3"
        />
        <InfoBubble icon="block" title="access disabled" className="full">
          your rota account has been disabled by an administrator.
        </InfoBubble>
      </main>
    );
  }

  return (
    <main className="container mt-4 mb-5">
      <PageHeader
        title="hirota"
        subtitle={`${role} · shifts, punches, and team access`}
        className="pb-3 joinTop"
      />

      <Card className="joinMiddle" bodyClass="p-2">
        <SubNavPills tabs={tabs} activeTab={tab} setActiveTab={setTab} />
      </Card>

      {toast && (
        <InfoBubble icon="check_circle" title="updated" className="full mb-3">
          {toast}
        </InfoBubble>
      )}

      {tab === "my-rota" && (
        <MyRotaView
          orgId={orgId}
          user={currentUser}
          shifts={shifts}
          onToast={showToast}
        />
      )}

      {tab === "clock" && (
        <ClockWidget
          orgId={orgId}
          userId={currentUser.uid}
          punches={punches}
          onToast={showToast}
        />
      )}

      {isAdmin && tab === "builder" && (
        <RotaBuilder
          orgId={orgId}
          actorUid={currentUser.uid}
          mondayIso={mondayIso}
          onChangeWeek={setMondayIso}
          members={members}
          shifts={shifts}
          onToast={showToast}
        />
      )}

      {isAdmin && tab === "staff" && (
        <StaffRosterManager
          orgId={orgId}
          actorUid={currentUser.uid}
          members={members}
          invites={invites}
          onToast={showToast}
        />
      )}
    </main>
  );
}
