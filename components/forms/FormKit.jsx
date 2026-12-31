// What every form is built from, so they all look and work the same
import React from "react";
import { InfoBubble, MenuActionBtn } from "../HiMaterial";
import "./formKit.css";

// A group of fields. A `half` field shares its row with the next one.
export const Fields = ({ title, children }) => (
  <fieldset className="hios-fields">
    {title && <legend>{title}</legend>}
    {children}
  </fieldset>
);

/**
 * Field - a box with its label inside, which stays put once it's filled in.
 * Pass `options` for a list to choose from; anything else is an input.
 * `onChange` gets the new value, not the event.
 */
export const Field = ({
  label,
  options,
  value,
  onChange,
  optional = false,
  hideOptional = false, // for filters, where "(optional)" goes without saying
  prompt = "choose", // the empty choice in a list; null for none
  half = false,
  className = "",
  ...props
}) => {
  const control = {
    // Stops a required answer being only spaces
    ...(!options && !optional && !props.type && { pattern: ".*\\S.*" }),
    value,
    onChange: (e) => onChange(e.target.value),
    required: !optional,
    ...props,
  };

  return (
    <label className={`form-control hios-field ${half ? "is-half" : ""} ${className}`.trim()}>
      <span className="hios-field-label">
        {label}
        {optional && !hideOptional && " (optional)"}
      </span>
      {options ? (
        <>
          <select {...control}>
            {prompt !== null && <option value="">{prompt}</option>}
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span className="material-symbols-sharp" aria-hidden="true">
            expand_more
          </span>
        </>
      ) : (
        <input type="text" {...control} />
      )}
    </label>
  );
};

// A tick box or round button with a whole row to tap
export const CheckRow = ({ type = "checkbox", label, note, extra, ...props }) => (
  <label className="hios-check">
    <input type={type} {...props} />
    <span className="hios-check-text">
      {label}
      {note && <small>{note}</small>}
    </span>
    {extra && <span className="hios-check-extra">{extra}</span>}
  </label>
);

export const FormError = ({ children }) =>
  children ? (
    <div className="infoBubble red hios-form-error" role="alert">
      {children}
    </div>
  ) : null;

export const SubmitBtn = ({ sending, text, ...props }) => (
  <MenuActionBtn
    type="submit"
    className="full m-0 hios-submit"
    text={sending ? "Sending..." : text}
    disabled={sending}
    {...props}
  />
);

// Takes the form's place once it has been sent
export const FormDone = ({ icon, title, children, points, againText, onAgain }) => (
  <div className="hios-form-done" role="status">
    <InfoBubble className="joinTop m-0">
      <span className="material-symbols-sharp" aria-hidden="true">
        {icon}
      </span>
      <h3>{title}</h3>
      <p>{children}</p>
      {points > 0 && <p>You earned {points} HiRewards points.</p>}
    </InfoBubble>
    <MenuActionBtn icon="add_circle" text={againText} className="joinBottom m-0" onClick={onAgain} />
  </div>
);
