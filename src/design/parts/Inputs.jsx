// Single controls. For whole forms, use FormKit.jsx.
import { useId } from "react";

export const Dropdown = ({
  label, // read out by screen readers
  value,
  onChange,
  options,
  disabled = false,
  className = "",
}) => {
  return (
    <select
      className={`form-select ${className}`}
      aria-label={label}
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

export const Switch = ({
  label,
  checked,
  onChange,
  disabled = false,
  className = "",
}) => {
  const id = useId();

  // We handle the event here so the parent doesn't have to
  const handleChange = (e) => {
    if (onChange) {
      onChange(e.target.checked);
    }
  };

  return (
    <div className={`switchContainer p-3 ${className}`}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <label htmlFor={id} className="form-check-label" style={{ marginRight: "auto" }}>
          {label}
        </label>
        <label className="switch" style={{ marginLeft: "auto" }}>
          <input
            id={id}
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
