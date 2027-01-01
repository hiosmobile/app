import React, { useContext } from "react";
import {
  PageHeader,
  InfoBubble,
  Card,
  Switch,
  Dropdown,
  Row,
  Col,
} from "../../../components/HiMaterial";
import { ThemeContext } from "../../../components/ThemeContext";
import { TEXT_SIZES } from "../../utils/accessibility";

export default function Accessibility() {
  const { access, setAccess, setBackgroundEnabled, setAcrylicEnabled } =
    useContext(ThemeContext);

  const change = (setting) => (value) =>
    setAccess((now) => ({ ...now, [setting]: value }));

  const changeContrast = (on) => {
    change("highContrast")(on);
    // High contrast used to turn the wallpaper and glass off itself. Give them
    // back to anyone who turned it on before that changed.
    if (!on && localStorage.getItem("hiosBackupBackground") !== null) {
      setBackgroundEnabled(localStorage.getItem("hiosBackupBackground") !== "false");
      setAcrylicEnabled(localStorage.getItem("hiosBackupAcrylic") !== "false");
      localStorage.removeItem("hiosBackupBackground");
      localStorage.removeItem("hiosBackupAcrylic");
    }
  };

  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <PageHeader
            title="Ease of access"
            subtitle="Make HiOSMobile easier to see and use."
            className="pb-3 joinTop metro-anim-list-item delay-1"
          />
        </Col>
      </Row>

      <Row className="g-1">
        <Col size={12} md={6}>
          <Card title="Text" className="joinMiddle metro-anim-list-item delay-2">
            <Dropdown
              label="Text size"
              value={access.textSize}
              onChange={change("textSize")}
              options={TEXT_SIZES}
              className="joinTop"
            />
            <Switch
              label="Bold text"
              checked={access.boldText}
              onChange={change("boldText")}
              className="joinMiddle"
            />
            <Switch
              label="Underline links"
              checked={access.underlineLinks}
              onChange={change("underlineLinks")}
              className="joinMiddle"
            />
            <InfoBubble icon="format_size" title="Easier to read." className="joinBottom">
              Text size changes everything in the app. Bold text thickens the thin
              letters used in titles and tiles.
            </InfoBubble>
          </Card>
        </Col>

        <Col size={12} md={6}>
          <Card title="Contrast" className="joinMiddle metro-anim-list-item delay-3">
            <Switch
              label="High-contrast UI"
              checked={access.highContrast}
              onChange={changeContrast}
              className="joinTop"
            />
            <InfoBubble icon="contrast" title="Stronger colours." className="joinBottom">
              Uses high-contrast colours and thicker borders, and hides your
              wallpaper and glass until you turn it off.
            </InfoBubble>
          </Card>

          <Card title="Movement" className="joinBottom mt-1 metro-anim-list-item delay-4">
            <Switch
              label="Reduce motion"
              checked={access.reduceMotion}
              onChange={change("reduceMotion")}
              className="joinTop"
            />
            <InfoBubble icon="animation" title="Less moving about." className="joinBottom">
              Stops live tiles turning over, and pages sliding and growing. If your
              device already asks for less motion, this happens anyway.
            </InfoBubble>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
