import React from "react";
import {
  Card,
  PageHeader,
  Row,
  Col,
  Switch,
  InfoBubble,
} from "../../../components/HiMaterial";
import { useSynced } from "../../features/sync/syncPrefs";

function SyncCard({ id, title, label, icon, heading, className = "", children }) {
  const [on, setOn] = useSynced(id);
  return (
    <Card title={title} className={`metro-anim-list-item ${className}`}>
      <Switch label={label} checked={on} onChange={setOn} className="joinTop" />
      <InfoBubble icon={icon} title={heading} className="joinBottom">
        {children}
      </InfoBubble>
    </Card>
  );
}

export default function Sync() {
  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <PageHeader
            title="Backup and sync"
            subtitle="Choose what this device shares with your HiAccount."
            className="joinTop pb-3 metro-anim-list-item delay-1"
          />
        </Col>
      </Row>

      <Row className="g-1">
        <Col size={12} md={6}>
          <SyncCard
            id="appearance"
            title="Appearance"
            label="Sync appearance"
            icon="palette"
            heading="Your theme, everywhere."
            className="joinMiddle delay-2"
          >
            Your wallpaper, colours and glass.
          </SyncCard>
          <SyncCard
            id="home"
            title="Home page"
            label="Sync home page"
            icon="dashboard"
            heading="Your tiles and cards."
            className="joinMiddle mt-1 delay-3"
          >
            What's on your home page and where it goes. Turn this off to give this
            device a layout of its own.
          </SyncCard>
        </Col>

        <Col size={12} md={6}>
          <SyncCard
            id="weather"
            title="Weather"
            label="Sync weather place"
            icon="partly_cloudy_day"
            heading="The place you choose."
            className="joinMiddle delay-4"
          >
            Only a place you've searched for is shared. A device that follows its
            own location keeps that to itself.
          </SyncCard>
          <SyncCard
            id="accessibility"
            title="Ease of access"
            label="Sync ease of access"
            icon="accessibility"
            heading="Text, contrast and movement."
            className="joinMiddle mt-1 delay-5"
          >
            Turn this off if one device needs different settings, like larger text
            on your phone.
          </SyncCard>
        </Col>

        <Col size={12}>
          <Card className="joinBottom metro-anim-list-item delay-6">
            <InfoBubble icon="cloud_sync" title="Your account comes first." className="full">
              When you turn something on, this device switches to what's saved in your
              HiAccount. Other devices pick up changes the next time they open the app.
            </InfoBubble>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
