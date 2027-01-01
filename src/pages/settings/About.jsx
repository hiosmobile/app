import React from "react";
import { PageHeader, Card, Row, Col, InfoBubble } from "../../../components/HiMaterial";
import logoNew from "../../assets/pics/logos/logo_new.png";
import { APP_VERSION } from "../../utils/version";

export default function About() {
  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <PageHeader
            title="About"
            subtitle="Find out the technical details about HiOSMobile below."
            className="pb-3 joinTop"
          />
        </Col>
      </Row>

      <Row className="g-1">
        <Col size={12}>
          <Card className="joinMiddle">
            <img
              src={logoNew}
              width="300"
              className="img-fluid roundedImage"
              alt="New Logo"
            />
          </Card>
          <Card className="joinBottom">
            <InfoBubble className="full" title="HiOSMobile by The Highland Cafe™">
              <h5 className="card-title mb-0">Version</h5>
              <p className="card-text">{APP_VERSION}</p>
              <hr></hr>
              <h5 className="card-title mb-0">HiMaterial Version</h5>
              <p className="card-text">9</p>
            </InfoBubble>
            <p className="mt-4 small mb-0">
              This app was made with ReactJS. It runs on the web, and you can install it on Android, iOS and desktop.
            </p>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
