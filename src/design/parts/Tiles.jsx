// The faces of a live tile
import { cloneElement } from "react";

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
        className="material-symbols-sharp hios-tile-icon"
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
