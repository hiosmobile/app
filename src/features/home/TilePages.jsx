// Pages for the tiles that used to open in a pop-up
import React from "react";
import { Col, Row } from "../../design/HiMaterial";
import UsualWidget from "./widgets/UsualWidget";
import BookingsCalendar from "../bookings/BookingsCalendar";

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
