// The greeting above the cards, which turns into buttons while customising
import { Card, Col, RippleButton, Row } from "../../../design/HiMaterial";

const greeting = () => {
  const hrs = new Date().getHours();
  if (hrs < 12) return "Good Morning";
  if (hrs <= 17) return "Good Afternoon";
  return "Good Evening";
};

const message = () => {
  const hrs = new Date().getHours();
  if (hrs < 12) return "Have a good day ahead.";
  if (hrs <= 17) return "Hope you have a nice afternoon.";
  return "Have a nice night.";
};

const TEXT_ON = {
  primary: "onPrimary",
  primaryContainer: "onPrimaryContainer",
  secondaryContainer: "onSecondaryContainer",
};

const HeaderButton = ({
  icon,
  text,
  join = "joinMiddle",
  tone = "secondaryContainer",
  padding = "0 16px",
  onClick,
}) => (
  <RippleButton
    type="button"
    className={`metro-list-btn m-0 ${join} justify-content-center`}
    style={{
      backgroundColor: `var(--${tone})`,
      color: `var(--${TEXT_ON[tone]})`,
      padding,
      height: "42px",
    }}
    onClick={onClick}
  >
    <span className="material-symbols-sharp" style={{ fontSize: "var(--icon-small)" }}>
      {icon}
    </span>
    <span className="button-text" style={{ fontSize: "var(--text-note)" }}>
      {text}
    </span>
  </RippleButton>
);

// `canAdd` is how many widgets are left to add
export default function CardsHeader({
  name,
  isEditing,
  canAdd,
  onMode,
  onAdd,
  onReset,
  onDone,
}) {
  return (
    <Row>
      <Col size={12}>
        <Card
          className={`metro-anim-list-item delay-1 ${
            !isEditing ? "joinTop pb-3" : "joinTop pb-3 mb-1"
          }`}
          bodyClass="d-flex flex-wrap justify-content-between align-items-center gap-3"
        >
          <div
            className="top-container m-0 text-start"
            style={{ minWidth: "auto", flex: 1 }}
          >
            <h1 className="gradientHeading mb-0">
              {isEditing
                ? "customise dashboard"
                : `${greeting()}, ${name}!`}
            </h1>
            <p id="para" className="subtitle mb-0 mt-0">
              {isEditing
                ? "drag any widget handle to reorder your dashboard."
                : message()}
            </p>
          </div>

          {isEditing && (
            <div className="d-flex flex-wrap align-items-center gap-1">
              <HeaderButton
                icon="dashboard_customize"
                text="mode"
                join="joinLeft"
                padding="0 14px"
                onClick={onMode}
              />
              {canAdd > 0 && (
                <HeaderButton
                  icon="add_circle"
                  text={`add (${canAdd})`}
                  tone="primaryContainer"
                  onClick={onAdd}
                />
              )}
              <HeaderButton icon="restart_alt" text="reset" onClick={onReset} />
              <HeaderButton
                icon="check"
                text="done"
                join="joinRight"
                tone="primary"
                padding="0 18px"
                onClick={onDone}
              />
            </div>
          )}
        </Card>
      </Col>
    </Row>
  );
}
