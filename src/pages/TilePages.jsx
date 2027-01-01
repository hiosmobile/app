// src/pages/TilePages.jsx
// Pages for the tiles that used to open in a pop-up
import React from "react";
import { Col, Row } from "../../components/HiMaterial";
import { UsualWidget } from "../../components/Widgets";
import BookingsCalendar from "../../components/BookingsCalendar";

export const CalendarPage = () => (
  <main className="container mt-4 mb-5">
    <BookingsCalendar />
  </main>
);

export const UsualPage = () => (
  <main className="container mt-4 mb-5">
    <Row>
      <Col size={12}>
        <UsualWidget className="metro-anim-list-item delay-1" />
      </Col>
    </Row>
  </main>
);
