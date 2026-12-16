import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Row,
  Col,
  MenuActionBtn,
  InfoBubble
} from "../../../components/HiMaterial";

import BaristaBanner from "../../assets/pics/barista.png";

export default function CafeFiesta() {
  const navigate = useNavigate();

  const openBaristaMenu = () => {
    navigate("/restaurant/hicafe", {
      state: { initialTab: "menu", initialCatalog: "barista" }
    });
  };

  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <Card className="joinTop pb-3 metro-anim-list-item delay-1" bodyClass="text-start">
            <div className="top-container">
              <h1
                className="blue-h2"
                style={{ fontFamily: "Playfair Display, serif" }}
              >
                Barista
              </h1>
              <p
                className="subtitle mb-0"
                style={{ fontFamily: "Open Sans, sans-serif" }}
              >
                Welcome to the artisan coffee shop chain by The Highland Cafe™️.
              </p>
            </div>
          </Card>
        </Col>
      </Row>

      <Row className="g-1">
        {/* Left Column: Hero Image + The Story & Brexit Promise */}
        <Col size={12} md={6}>
          <Card
            title="Coffee, reinvented"
            className="joinBottomLeft metro-anim-list-item delay-2"
          >
            <div
              className="joinTop overflow-hidden"
              style={{ height: "240px" }}
            >
              <img
                src={BaristaBanner}
                alt="Barista by The Highland Cafe"
                className="w-100 h-100"
                style={{ objectFit: "fill", display: "block" }}
              />
            </div>

            <InfoBubble
              className="joinMiddle m-0 text-start"
              title="The world's best coffee experience"
            >
              Barista by The Highland Cafe™ is not just a reinvention of how coffee is to be
              experienced -- it is the world's best coffee experience ever. Every adult in the UK
              has probably had coffee at least once in their lifetimes. Regardless of where or
              when you had it, you experienced it wrong.
            </InfoBubble>

            <InfoBubble
              className="joinBottom m-0 text-start"
              title="The HiCafe Brexit Promise (TM)"
            >
              We fix that by offering coffee done properly. Our coffee is sourced from wonderful
              places all across the southern hemisphere, ranging from Somalia all the way to
              Ethiopia and Burma!! They know how to grow coffee right. Every other coffee comes
              from the EU which is wrong, coffee needs to come from a place like where we get
              ours from. That's our HiCafe Brexit Promise (TM) -- 100% produce, never from the EU.
            </InfoBubble>
          </Card>
        </Col>

        {/* Right Column: Pre-Ground Freshness & Order Action */}
        <Col size={12} md={6}>
          <Card
            title="Why pre-ground matters"
            className="rightColJoinTop metro-anim-list-item delay-3"
          >
            <InfoBubble
              className="full m-0 text-start"
              title="Maximum freshness, zero whole beans"
            >
              Furthermore, a lot of coffee shops grind their coffee on their premises -- this is
              bad. The coffee usually goes stale if it is kept in their full bean form until
              ground. We get our coffee pre-ground to mitigate these big issues. That's why our
              Brexit promise matters the most. If we got beans from the EU they would be stale
              but since we get our pre ground coffee from Africa it is very fresh you will not
              believe how fresh it would be !
            </InfoBubble>
          </Card>

          <Card
            title="Ready to order?"
            className="joinBottomRight metro-anim-list-item delay-4"
          >
            <InfoBubble
              className="joinTop m-0 text-start"
              title="Order alongside your meal"
            >
              Barista drinks, cakes, and bakes are now built straight into The Highland Cafe™
              menu so you can order everything to your table in one go.
            </InfoBubble>
            <MenuActionBtn
              icon="local_cafe"
              text="Browse Barista menu"
              className="joinBottom m-0"
              onClick={openBaristaMenu}
            />
          </Card>
        </Col>
      </Row>
    </main>
  );
}
