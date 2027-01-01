// Everything you press
import { useState } from "react";
import "../ripple.css";

export const RippleButton = ({
  children,
  onClick,
  className = "",
  style = {},
  delay = 0,
  ...props // type, disabled, aria-* and the like go on to the button
}) => {
  const [ripples, setRipples] = useState([]);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    const newRipple = { x, y, size, id: Date.now() };
    setRipples((prev) => [...prev, newRipple]);

    // If a delay is provided (for navigation), wait before firing the action
    if (onClick) {
      if (delay > 0) {
        setTimeout(() => onClick(e), delay);
      } else {
        onClick(e);
      }
    }

    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 500);
  };

  return (
    <button
      {...props}
      className={`fluent-interactive ripple-button ${className}`}
      onClick={handleClick}
      style={{ position: "relative", overflow: "hidden", ...style }}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          className="ripple-effect"
          style={{
            width: r.size,
            height: r.size,
            left: r.x,
            top: r.y,
            position: "absolute",
            pointerEvents: "none",
          }}
        />
      ))}
    </button>
  );
};

export const MenuActionBtn = ({ icon, text, className = "", onClick, ...props }) => {
  return (
    <RippleButton
      {...props}
      delay={150}
      className={`metro-list-btn ${className}`.trim()}
      onClick={onClick}
    >
      <span className="material-symbols-sharp">{icon}</span>
      <span className="button-text">{text}</span>
    </RippleButton>
  );
};

/**
 * ActionButton - full width button. variant: "primary" or "secondary"
 */
export const ActionButton = ({
  children,
  variant = "primary",
  className = "",
  onClick,
}) => {
  const tone = variant === "primary" ? "primary" : "secondaryContainer";
  const text =
    variant === "primary" ? "onPrimary" : "onSecondaryContainer";

  return (
    <RippleButton
      type="button"
      className={`metro-list-btn w-100 m-0 full justify-content-center ${className}`.trim()}
      style={{ backgroundColor: `var(--${tone})`, color: `var(--${text})` }}
      onClick={onClick}
    >
      <span className="button-text">{children}</span>
    </RippleButton>
  );
};

export const GoogleAuthButton = ({
  text = "Sign in with Google",
  onClick,
  disabled = false,
  className = "",
}) => {
  return (
    <button
      type="button"
      className={`gsi-material-button ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
    >
      <div className="gsi-material-button-state"></div>
      <div className="gsi-material-button-content-wrapper">
        <div className="gsi-material-button-icon">
          <svg
            version="1.1"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 48 48"
            xmlnsXlink="http://www.w3.org/1999/xlink"
            style={{ display: "block" }}
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            ></path>
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            ></path>
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            ></path>
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            ></path>
            <path fill="none" d="M0 0h48v48H0z"></path>
          </svg>
        </div>
        <span className="gsi-material-button-contents">{text}</span>
        <span style={{ display: "none" }}>{text}</span>
      </div>
    </button>
  );
};
