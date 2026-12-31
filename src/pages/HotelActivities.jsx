import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Card,
  Pivot,
  Row,
  Col,
  MenuActionBtn,
  InfoBubble,
} from "../../components/HiMaterial";

import BookRoom from "../../components/forms/hotel/BookRoom";

import ScrollTop from "../assets/buttons/scrolltop.bmp";
import MyActivity from "../../components/forms/restaurant/MyActivity";
import HotelCheckin from "../../components/forms/hotel/HotelCheckin";
import HotelCheckout from "../../components/forms/hotel/HotelCheckout";

export default function HotelActivities() {
  const location = useLocation();
  const [activeMainTab, setActiveMainTab] = useState(
    location.state?.initialTab || "book"
  );

  const mainTabs = [
    {
      id: "book",
      label: "Book",
      description: "Wanting to stay with us? Please book a room below.",
    },
    {
      id: "checkin",
      label: "Check-in",
      description: "Check-in to your hotel room below.",
    },
    {
      id: "checkout",
      label: "Check-out",
      description:
        "Thanks for staying with us! Check-out of your hotel room below.",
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
                    <BookRoom />
                  </Card>
                </Col>

                <Col size={12} md={6}>
                  <MyActivity targetCollection="hotel_bookings" />
                </Col>
          </Row>
        </div>
        )}

        {activeMainTab === "checkin" && (
          <div className="fade show ">
            <Row className="g-1">
              <Col size={12} md={6}>
                <Card className="joinBottomLeft metro-anim-list-item delay-3">
                  <HotelCheckin />
                </Card>
              </Col>

              <Col size={12} md={6}>
                <MyActivity targetCollection="hotel_checkin" />
              </Col>
            </Row>
          </div>
        )}

          {activeMainTab === "checkout" && (
            <div className="fade show">
              <Row className="g-1">
                <Col size={12} md={6}>
                  <Card className="joinBottomLeft metro-anim-list-item delay-3">
                    <HotelCheckout />
                  </Card>
                </Col>

                <Col size={12} md={6}>
                  <MyActivity targetCollection="hotel_checkout" />
                </Col>
              </Row>
            </div>
          )}
        </Pivot>
      </main>
    </>
  );
}
