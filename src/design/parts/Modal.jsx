// A pop-up over the page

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
              fontSize: "var(--text-page)",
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
            fontSize: "var(--text-title)",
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
