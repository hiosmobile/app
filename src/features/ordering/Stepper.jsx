// − 2 +
import React from "react";
import "./ordering.css";

export default function Stepper({ name, qty, onChange }) {
  return (
    <div className="hios-stepper" role="group" aria-label={`${name}: ${qty} in your order`}>
      <button type="button" aria-label={`One less ${name}`} onClick={() => onChange(-1)}>
        <span className="material-symbols-sharp" aria-hidden="true">
          {qty === 1 ? "delete" : "remove"}
        </span>
      </button>
      <span aria-live="polite">{qty}</span>
      <button type="button" aria-label={`One more ${name}`} onClick={() => onChange(1)}>
        <span className="material-symbols-sharp" aria-hidden="true">
          add
        </span>
      </button>
    </div>
  );
}
