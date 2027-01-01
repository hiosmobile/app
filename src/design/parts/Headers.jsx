// The top of a page, and the older ways of switching between its tabs
import { useNavigate } from "react-router-dom";
import { RippleButton } from "./Buttons";
import { Card } from "./Cards";

export const PageHeader = ({ icon, title, subtitle, className = "" }) => {
  return (
    // Matches the Pivot header, for pages with nothing to switch between
    // Pages pass pb-3 for the old, taller header, so it's dropped here
    <Card
      className={className.replace(/\bpb-3\b/, "")}
      bodyClass="py-3"
    >
      <h1 className="hios-page-title">
        {icon && (
          <span className="material-symbols-sharp" aria-hidden="true">
            {icon}
          </span>
        )}
        {title}
      </h1>
      {subtitle && (
        <p className="hios-pivot-description is-changing">{subtitle}</p>
      )}
    </Card>
  );
};

export const PageNavHeader = ({
  backPath,
  tabs,
  activeTab,
  setActiveTab,
  className = "",
}) => {
  const navigate = useNavigate();

  return (
    <Card
      // We merge joinTop with any other classes passed in
      className={`joinTop ${className}`.trim()}
      bodyClass="d-flex align-items-center justify-content-between p-2"
    >
      <RippleButton
        delay={150}
        // Added metro-tile-btn to the back button
        className="nav-icon-btn metro-tile-btn"
        onClick={() => navigate(backPath)}
        style={{ width: "40px", height: "40px", padding: 0 }}
      >
        <span className="material-symbols-sharp">arrow_back_ios</span>
      </RippleButton>

      <div className="nav-pills-header">
        {tabs.map((tab) => (
          <RippleButton
            key={tab.id}
            // Added metro-tile-btn here for the 3D click effect
            className={`header-tab metro-tile-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="material-symbols-sharp">{tab.icon}</span>
            <span className="tab-text">{tab.label}</span>
          </RippleButton>
        ))}
      </div>
    </Card>
  );
};

export const SubNavPills = ({ tabs, activeTab, setActiveTab }) => {
  return (
    <div className="sub-nav-pills-header">
      {tabs.map((tab) => (
        <RippleButton
          key={tab.id}
          className={`sub-header-tab ${activeTab === tab.id ? "active" : ""}`}
          onClick={() => setActiveTab(tab.id)}
        >
          {tab.label}
        </RippleButton>
      ))}
    </div>
  );
};

export const Back = ({ backPath }) => {
  const navigate = useNavigate();

  return (
    <Card className="joinTop" bodyClass="d-flex align-items-center p-2">
      <RippleButton
        delay={150}
        className="nav-icon-btn"
        onClick={() => navigate(backPath)}
        style={{ width: "40px", height: "40px", padding: 0 }}
      >
        <span className="material-symbols-sharp">arrow_back_ios</span>
      </RippleButton>
    </Card>
  );
};
