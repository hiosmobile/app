// The glass cards and boxes that content sits in
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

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
 * WidgetCard - card with a small heading, for classic dashboard widgets
 */
export const WidgetCard = ({ title, badge, children, className = "" }) => (
  <Card className={`${className} h-100 border-0`} bodyClass="p-3 border-0 text-start">
    <div className="d-flex justify-content-between align-items-center mb-3">
      <span
        style={{
          fontSize: "var(--text-title)",
          fontWeight: 300,
          textTransform: "lowercase",
          color: "var(--onBackground)",
        }}
      >
        {title}
      </span>
      {badge && (
        <span
          style={{ fontSize: "var(--text-small)", fontWeight: 600, color: "var(--primary)" }}
        >
          {badge}
        </span>
      )}
    </div>
    {children}
  </Card>
);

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
            <span className="material-symbols-sharp helpcenterIcons">
              {icon}
            </span>
          )}
          {title}
        </h4>
      )}

      {children && (
        <div
          style={{
            fontSize: "var(--text-note)",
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
          className="material-symbols-sharp mb-1"
          style={{ color: "var(--primary)" }}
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
          }}
        >
          <div
            className="progress-bar"
            role="progressbar"
            style={{
              width: `${percentage}%`,
              backgroundColor: "var(--primary)",
            }}
          ></div>
        </div>

        <small className="d-block fw-bold mb-1">
          {current} / {max}
        </small>
        <small style={{ fontSize: "var(--text-small)", opacity: 0.8 }}>{subtitle}</small>
      </div>
    </div>
  );
};
