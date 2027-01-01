import "../progressDots.css";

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
