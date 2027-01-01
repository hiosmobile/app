import React, { useState } from "react";
import {
  Card,
  Pivot,
  Row,
  Col,
} from "../../components/HiMaterial";

import { useStartTab } from "../hooks/useStartTab";
import BookRoom from "../../components/forms/hotel/BookRoom";

import MyActivity from "../../components/forms/restaurant/MyActivity";
import HotelCheckin from "../../components/forms/hotel/HotelCheckin";
import HotelCheckout from "../../components/forms/hotel/HotelCheckout";

export default function HotelActivities() {
  const startTab = useStartTab(["book", "checkin", "checkout"]);
  const [activeMainTab, setActiveMainTab] = useState(startTab || "book");

  const [historyKey, setHistoryKey] = useState(0);
  const refreshHistory = () => setHistoryKey((key) => key + 1);

  const mainTabs = [
    {
      id: "book",
      label: "Book",
      description: "Pick a weB&B and we'll keep a bed warm.",
    },
    {
      id: "checkin",
      label: "Check-in",
      description: "Tell us when you're arriving, so your room's ready.",
    },
    {
      id: "checkout",
      label: "Check-out",
      description:
        "Thanks for staying with us! Let us know you're off.",
    },
  ];

  return (
    <>
    <main className="container mt-4 mb-5">
      <Pivot
        tabs={mainTabs}
        value={activeMainTab}
        onChange={setActiveMainTab}
        className="mt-1 joinTop metro-anim-list-item delay-1"
      >
        {activeMainTab === "book" && (
        <div className="fade show active">
          <Row className="g-1">
                <Col size={12} md={6}>
                  <Card className="joinBottomLeft metro-anim-list-item delay-3">
                    <BookRoom onSent={refreshHistory} />
                  </Card>
                </Col>

                <Col size={12} md={6}>
                  <MyActivity key={historyKey} targetCollection="hotel_bookings" />
                </Col>
          </Row>
        </div>
        )}

        {activeMainTab === "checkin" && (
          <div className="fade show ">
            <Row className="g-1">
              <Col size={12} md={6}>
                <Card className="joinBottomLeft metro-anim-list-item delay-3">
                  <HotelCheckin onSent={refreshHistory} />
                </Card>
              </Col>

              <Col size={12} md={6}>
                <MyActivity key={historyKey} targetCollection="hotel_checkin" />
              </Col>
            </Row>
          </div>
        )}

          {activeMainTab === "checkout" && (
            <div className="fade show">
              <Row className="g-1">
                <Col size={12} md={6}>
                  <Card className="joinBottomLeft metro-anim-list-item delay-3">
                    <HotelCheckout onSent={refreshHistory} />
                  </Card>
                </Col>

                <Col size={12} md={6}>
                  <MyActivity key={historyKey} targetCollection="hotel_checkout" />
                </Col>
              </Row>
            </div>
          )}
        </Pivot>
      </main>
    </>
  );
}
