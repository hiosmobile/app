import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function TopBarWrapper({ title, children }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Opened straight from a link, there is no page to go back to
  const goBack = () =>
    location.key === "default" ? navigate("/", { replace: true }) : navigate(-1);

  return (
    <div className="top-bar-wrapper-container">
      {/* Top App Bar */}
      <div className="top-app-bar">
        <button className="back-button" aria-label="Back" onClick={goBack}>
          <i className="material-symbols-sharp">arrow_back_ios</i>
        </button>
        <h1 className="top-bar-title">{title}</h1>
      </div>

      {/* Your React Page Content goes here */}
      <div className="main-content">{children}</div>
    </div>
  );
}
