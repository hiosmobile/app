import React, { useState } from "react";
import {
  Card,
  PageHeader,
  Row,
  Col,
} from "../../../components/HiMaterial";
import BreakfastCheckin from "../../../components/forms/restaurant/BreakfastCheckin";
import MyActivity from "../../../components/forms/restaurant/MyActivity";

export default function Breakfast() {
  const [historyKey, setHistoryKey] = useState(0);

  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <PageHeader
            title="Breakfast check-in"
            subtitle="Tell us when you're coming down, and what you'd like."
            className="joinTop pb-3 metro-anim-list-item delay-1"
          />
        </Col>
      </Row>

      <Row className="g-1">
        <Col size={12} md={6}>
          <Card className="joinBottomLeft metro-anim-list-item delay-2">
            <BreakfastCheckin onSent={() => setHistoryKey(historyKey + 1)} />
          </Card>
        </Col>

        <Col size={12} md={6}>
          <MyActivity key={historyKey} targetCollection="breakfast_checkin" />
        </Col>
      </Row>
    </main>
  );
}
