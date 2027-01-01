import React, { Suspense } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ProgressDots } from "../design/HiMaterial";

// The nav bar's mirror image: a square to go back, then where you are
export default function TopBarWrapper({ icon, title, children }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Opened straight from a link, there is no page to go back to
  const goBack = () =>
    location.key === "default" ? navigate("/", { replace: true }) : navigate(-1);

  return (
    <div className="top-bar-wrapper-container">
      <header className="top-bar-dock">
        <button
          type="button"
          className="top-app-bar back-button"
          aria-label="Back"
          onClick={goBack}
        >
          <span className="material-symbols-sharp" aria-hidden="true">
            arrow_back
          </span>
        </button>
        <div className="top-app-bar">
          {icon && (
            <span className="material-symbols-sharp" aria-hidden="true">
              {icon}
            </span>
          )}
          <h1 className="top-bar-title">{title}</h1>
        </div>
      </header>

      <div className="main-content">
        <Suspense fallback={<ProgressDots />}>{children}</Suspense>
      </div>
    </div>
  );
}
