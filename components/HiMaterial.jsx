import React, { useState, useEffect, useRef, Children, cloneElement } from "react";
import { useNavigate } from "react-router-dom";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import "../src/assets/ripple.css";
import "./progressDots.css";

/**
 * ProgressDots - the Windows Phone loading animation
 */
export const ProgressDots = ({ label = "Loading" }) => (
  <div className="hios-progress" role="status" aria-label={label}>
    <span />
    <span />
    <span />
    <span />
    <span />
  </div>
);

/**
 * RippleButton
 */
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

/**
 * Card
 */
export const Card = ({ title, children, className = "", bodyClass = "", style = {}, ...props }) => {
  const isJoining =
    className.includes("joinTop") ||
    className.includes("joinBottom") ||
    className.includes("joinMiddle") ||
    className.includes("joinLeft") ||
    className.includes("joinRight");

  // If NOT joining, add "full" class.
  // If it IS joining, we only use "card" so it doesn't fight the "full" radius.
  const baseClass = isJoining ? "card" : "card full";

  return (
    <motion.div
      className={`${baseClass} ${className}`.trim()}
      style={{
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        ...style,
      }}
      {...props}
    >
      <div className={`card-body ${bodyClass}`.trim()}>
        {title && <h5 className="card-title">{title}</h5>}
        {children}
      </div>
    </motion.div>
  );
};

/**
 * Back
 */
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
        <span className="material-symbols-rounded">arrow_back_ios</span>
      </RippleButton>
    </Card>
  );
};

/**
 * Row
 */
export const Row = ({ children, className = "" }) => {
  return <div className={`row ${className}`}>{children}</div>;
};

/**
 * Col
 */
export const Col = ({ children, size, md, className = "" }) => {
  // If size is "auto", use col-auto. If no size is provided, just use "col".
  const colClass = size === "auto" ? "col-auto" : size ? `col-${size}` : "col";
  const mdClass = md === "auto" ? "col-md-auto" : md ? `col-md-${md}` : "";

  return (
    <div className={`${colClass} ${mdClass} ${className}`}>{children}</div>
  );
};

/**
 * MenuActionBtn
 */
export const MenuActionBtn = ({ icon, text, className = "", onClick, ...props }) => {
  return (
    <RippleButton
      {...props}
      delay={150}
      className={`metro-list-btn ${className}`.trim()}
      onClick={onClick}
    >
      <span className="material-symbols-rounded">{icon}</span>
      <span className="button-text">{text}</span>
    </RippleButton>
  );
};

/**
 * SubNavPills
 */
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

/**
 * Dropdown
 */
export const Dropdown = ({
  value,
  onChange,
  options,
  disabled = false,
  className = "",
}) => {
  return (
    <select
      className={`form-select ${className}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
};

/**
 * PageHeader
 */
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
          <span className="material-symbols-rounded" aria-hidden="true">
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

/**
 * PageNavHeader
 */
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
        <span className="material-symbols-rounded">arrow_back_ios</span>
      </RippleButton>

      <div className="nav-pills-header">
        {tabs.map((tab) => (
          <RippleButton
            key={tab.id}
            // Added metro-tile-btn here for the 3D click effect
            className={`header-tab metro-tile-btn ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="material-symbols-rounded">{tab.icon}</span>
            <span className="tab-text">{tab.label}</span>
          </RippleButton>
        ))}
      </div>
    </Card>
  );
};

/**
 * ProgressWidget
 */
export const ProgressWidget = ({
  icon,
  title,
  current,
  max,
  subtitle,
  className = "",
}) => {
  const percentage = Math.min((current / max) * 100, 100);

  return (
    <div
      className={`translucentAboutBox h-100 d-flex flex-column justify-content-center text-center p-2 ${className}`.trim()}
    >
      <div className="card-body p-0">
        <span
          className="material-symbols-rounded mb-1"
          style={{ fontSize: "32px", color: "var(--primary)" }}
        >
          {icon}
        </span>
        <h6 className="fw-bold mb-2">{title}</h6>

        <div
          className="progress mx-auto mb-2"
          style={{
            height: "8px",
            width: "80%",
            backgroundColor: "rgba(0,0,0,0.1)",
            borderRadius: "10px",
          }}
        >
          <div
            className="progress-bar"
            role="progressbar"
            style={{
              width: `${percentage}%`,
              backgroundColor: "var(--primary)",
              borderRadius: "10px",
            }}
          ></div>
        </div>

        <small className="d-block fw-bold mb-1">
          {current} / {max}
        </small>
        <small style={{ fontSize: "0.75rem", opacity: 0.8 }}>{subtitle}</small>
      </div>
    </div>
  );
};

/**
 * Switch
 */
export const Switch = ({
  label,
  checked,
  onChange,
  disabled = false,
  className = "",
}) => {
  // We handle the event here so the parent doesn't have to
  const handleChange = (e) => {
    if (onChange) {
      onChange(e.target.checked);
    }
  };

  return (
    <div className={`switchContainer p-3 ${className}`}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <label className="form-check-label" style={{ marginRight: "auto" }}>
          {label}
        </label>
        <label className="switch" style={{ marginLeft: "auto" }}>
          <input
            type="checkbox"
            checked={checked}
            onChange={handleChange} // Use the local handler
            disabled={disabled}
          />
          <span className="slider round"></span>
        </label>
      </div>
    </div>
  );
};

/**
 * InfoBubble
 */
export const InfoBubble = ({ icon, title, children, className = "" }) => {
  return (
    // We combine the base 'infoBubble' class with any passed-in classes
    // .trim() just makes sure there isn't a trailing space if no class is passed
    <div
      className={`infoBubble ${className}`.trim()}
      style={{ textAlign: "left" }}
    >
      {title && (
        <h4
          style={{
            margin: 0,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontWeight: 300
          }}
        >
          {icon && (
            <span className="material-symbols-rounded helpcenterIcons">
              {icon}
            </span>
          )}
          {title}
        </h4>
      )}

      {children && (
        <div
          style={{
            fontSize: "14px",
            margin: "8px 0 0 0",
            opacity: 0.8,
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};

/**
 * TextInput
 */
export const TextInput = ({ className = "", ...props }) => {
  const isJoining =
    className.includes("joinTop") ||
    className.includes("joinBottom") ||
    className.includes("joinMiddle") ||
    className.includes("joinLeft") ||
    className.includes("joinRight");

  const baseClass = isJoining ? "loginInput" : "loginInput full";

  return <input className={`${baseClass} ${className}`.trim()} {...props} />;
};

/**
 * GoogleAuthButton
 */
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

/**
 * Modal
 */
export function Modal({
  isOpen,
  onClose,
  appName = "HiOSMobile",
  title,
  color = "var(--primary)",
  children,
}) {
  if (!isOpen) return null;

  return (
    <div className="metro-modal-overlay" onClick={onClose}>
      <div
        className="metro-modal-content"
        onClick={(e) => e.stopPropagation()}
        style={{ borderTopColor: color }}
      >
        {appName && (
          <p className="wp7-app-title" style={{ color }}>
            {appName}
          </p>
        )}

        {title && (
          <h2
            className="wp7-app-header"
            style={{
              fontSize: "3rem",
              marginBottom: "20px",
              whiteSpace: "normal",
            }}
          >
            {title}
          </h2>
        )}

        <div
          style={{
            color: "var(--onBackground)",
            fontSize: "1.2rem",
            fontWeight: 300,
            maxHeight: "60vh",
            overflowY: "auto",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * ProfileHeader
 */
export const ProfileHeader = ({ name, email, photoURL, onPfpClick, isUploading, className = "", children }) => {
  const avatarSrc = photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "HiOSMobile User")}&background=random&color=fff&size=200`;

  return (
    <Card
      className={`text-center ${className}`.trim()}
      bodyClass="p-0"
      style={{ overflow: "hidden" }}
    >
      <div
        style={{
          height: "100px", backgroundColor: "var(--primary)", opacity: 0.15,
          width: "100%", position: "absolute", top: 0, left: 0, zIndex: 0,
        }}
      ></div>

      <div className="card-body position-relative z-1 pt-4 pb-4">
        {/* Bigger 120px Container */}
        <div style={{ position: "relative", width: "120px", margin: "0 auto 15px" }}>

          <div
            style={{
              width: "120px", height: "120px", borderRadius: "50%",
              backgroundColor: "var(--surface)", border: "4px solid var(--primaryContainer)",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)", position: "relative",
              zIndex: 2, overflow: "hidden", cursor: "pointer"
            }}
            onClick={onPfpClick}
          >
            <img
              src={avatarSrc}
              alt="Profile"
              style={{ width: "100%", height: "100%", objectFit: "cover", opacity: isUploading ? 0.5 : 1, transition: "opacity 0.2s" }}
            />
          </div>

          {/* Free-floating Pencil Icon (No Container) */}
          {onPfpClick && (
            <span
              className="material-symbols-rounded"
              style={{
                position: "absolute", bottom: "4px", right: "4px",
                backgroundColor: "var(--primary)",
                padding: "5px",
                fontSize: "28px", color: "var(--onPrimary)",
                zIndex: 3, pointerEvents: "none", // Lets the click pass through to the image circle
                borderRadius: "25px"
              }}
            >
              {isUploading ? "sync" : "edit"}
            </span>
          )}
        </div>

        <h2 className="card-title mb-1 text-center" style={{ fontSize: "1.7rem", fontWeight: "bold" }}>
          {name || "HiOSMobile User"}
        </h2>
        <p className="mb-0" style={{ opacity: 0.7, fontSize: "1rem" }}>
          {email}
        </p>

        {children && <div className="mt-4">{children}</div>}
      </div>
    </Card>
  );
};

/**
 * JoinedList - gives each child the right joinTop / joinMiddle / joinBottom class
 */
export const JoinedList = ({ children }) => {
  const items = Children.toArray(children);
  return items.map((child, index) => {
    const join =
      items.length === 1
        ? "full"
        : index === 0
        ? "joinTop"
        : index === items.length - 1
        ? "joinBottom"
        : "joinMiddle";

    return cloneElement(child, {
      className: `${child.props.className || ""} ${join} m-0`.trim(),
    });
  });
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

/**
 * RangeSlider
 */
export const RangeSlider = ({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = "",
  className = "",
}) => (
  <label className={`d-block ${className}`.trim()}>
    <span className="d-block mb-1">
      {label}: {value}
      {unit}
    </span>
    <input
      type="range"
      className="w-100"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  </label>
);

/**
 * WidgetCard - card with a small heading, for classic dashboard widgets
 */
export const WidgetCard = ({ title, badge, children, className = "" }) => (
  <Card className={`${className} h-100 border-0`} bodyClass="p-3 border-0 text-start">
    <div className="d-flex justify-content-between align-items-center mb-3">
      <span
        style={{
          fontSize: "1.2rem",
          fontWeight: 300,
          textTransform: "lowercase",
          color: "var(--onBackground)",
        }}
      >
        {title}
      </span>
      {badge && (
        <span
          style={{ fontSize: "12px", fontWeight: 600, color: "var(--primary)" }}
        >
          {badge}
        </span>
      )}
    </div>
    {children}
  </Card>
);

/**
 * TileFace - one face of a live tile
 */
export const TileFace = ({
  icon,
  metric,
  unit,
  sub,
  title,
  count,
  centred = false,
  className = "hios-tile-static",
  children,
}) => (
  <div className={`${className} ${centred ? "is-centred" : ""}`.trim()}>
    {metric !== undefined && (
      <div>
        <div className="hios-tile-metric">
          {metric}
          {unit && <span className="hios-tile-unit">{unit}</span>}
        </div>
        {sub && <div className="hios-tile-sub">{sub}</div>}
      </div>
    )}
    {icon && (
      <span
        className="material-symbols-rounded hios-tile-icon"
        aria-hidden="true"
      >
        {icon}
      </span>
    )}
    {children}
    {(title || count !== undefined) && (
      <div className="hios-tile-footer">
        <p className="hios-tile-title">{title}</p>
        {count !== undefined && (
          <span className="hios-tile-count">{count}</span>
        )}
      </div>
    )}
  </div>
);

/**
 * TileCube - turns like a cube between two TileFaces
 */
export const TileCube = ({ turned, front, back, frontBold, backBold }) => {
  const face = (side, bold) =>
    `hios-tile-static hios-cube-face is-${side}${bold ? " is-bold" : ""}`;

  return (
    <div className="hios-cube">
      <div className={`hios-cube-inner ${turned ? "is-turned" : ""}`}>
        {cloneElement(front, { className: face("front", frontBold) })}
        {cloneElement(back, { className: face("back", backBold) })}
      </div>
    </div>
  );
};

/**
 * Pivot - Windows Phone style section headers on a glass card.
 * Tap a word, use the arrow keys, or swipe the content sideways.
 *
 * <Pivot tabs={[{ id, label, description }]} value={id} onChange={setId}>
 *   {content for the current tab}
 * </Pivot>
 */

// Swipes that start on these belong to the control, not the pivot
const ownsHorizontalSwipe = (node, stopAt) => {
  for (let el = node; el && el !== stopAt; el = el.parentElement) {
    if (el.matches("input, textarea, select, .hios-no-swipe")) return true;
    const scrolls = /auto|scroll/.test(getComputedStyle(el).overflowX);
    if (scrolls && el.scrollWidth > el.clientWidth + 1) return true;
  }
  return false;
};

export const Pivot = ({
  tabs,
  value,
  onChange,
  className = "",
  swipe = true, // turn off where a swipe could lose embedded form entries
  children,
}) => {
  const startRef = useRef(null);
  const typedRef = useRef(false);
  const tabRefs = useRef([]);
  const index = Math.max(0, tabs.findIndex((tab) => tab.id === value));
  const current = tabs[index];

  // Which way to slide, however the tab was changed
  const [seen, setSeen] = useState({ index, direction: null });
  if (seen.index !== index) {
    setSeen({ index, direction: index > seen.index ? "next" : "prev" });
  }
  const { direction } = seen;

  useEffect(() => {
    typedRef.current = false;
    // On narrow screens, keep the current word in view
    const header = tabRefs.current[index];
    const row = header?.parentElement;
    if (!row) return;
    const left = header.offsetLeft - row.offsetLeft;
    const overflowsRight = left + header.offsetWidth > row.scrollLeft + row.clientWidth;
    if (left < row.scrollLeft || overflowsRight) {
      row.scrollTo({ left, behavior: "smooth" });
    }
  }, [index]);

  // Once something has been filled in, a stray swipe mustn't throw it away
  const markTyped = () => {
    typedRef.current = true;
  };

  const goTo = (next) => {
    if (next < 0 || next >= tabs.length || next === index) return;
    onChange(tabs[next].id);
  };

  const handleKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + tabs.length) % tabs.length;
    goTo(next);
    tabRefs.current[next]?.focus();
  };

  const handlePointerDown = (e) => {
    startRef.current =
      !swipe ||
      e.pointerType === "mouse" ||
      typedRef.current ||
      // Popups drawn outside the page still report their events here
      !e.currentTarget.contains(e.target) ||
      ownsHorizontalSwipe(e.target, e.currentTarget)
        ? null
        : { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e) => {
    const start = startRef.current;
    startRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    // Mostly sideways, and far enough to be deliberate
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    goTo(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="hios-pivot">
      <Card className={className} bodyClass="py-3">
        <div className="hios-pivot-headers" role="tablist">
          {tabs.map((tab, i) => (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              aria-selected={i === index}
              tabIndex={i === index ? 0 : -1}
              className={`hios-pivot-header ${i === index ? "is-active" : ""}`}
              onClick={() => goTo(i)}
              onKeyDown={handleKeyDown}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {current?.description && (
          // Keyed by tab, so the new text animates in on each change
          <p
            key={value}
            className={`hios-pivot-description ${direction ? "is-changing" : ""}`}
          >
            {current.description}
          </p>
        )}
      </Card>

      <div
        className="hios-pivot-body"
        role="tabpanel"
        aria-label={current?.label}
        onChangeCapture={markTyped}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          startRef.current = null;
        }}
      >
        <div
          key={value}
          className={direction ? `hios-pivot-slide-${direction}` : undefined}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
