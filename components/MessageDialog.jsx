// Metro style message box, used in place of the browser's alert().
// Call showMessage("Something happened.") from anywhere. <MessageDialog />
// is mounted once, in App.jsx.
import React, { useEffect, useRef, useState } from "react";
import { RippleButton } from "./HiMaterial";
import "./messageDialog.css";

const EVENT = "hios:message";

// eslint-disable-next-line react-refresh/only-export-components
export function showMessage(text, title = "something went wrong") {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { text, title } }));
}

export default function MessageDialog() {
  const ref = useRef(null);
  const [queue, setQueue] = useState([]);
  const message = queue[0];

  useEffect(() => {
    const add = (e) => setQueue((list) => [...list, e.detail]);
    window.addEventListener(EVENT, add);
    return () => window.removeEventListener(EVENT, add);
  }, []);

  // showModal keeps keyboard focus inside and sits above everything else
  useEffect(() => {
    const dialog = ref.current;
    if (message && !dialog.open) dialog.showModal();
    if (!message && dialog.open) dialog.close();
  }, [message]);

  const dismiss = () => setQueue((list) => list.slice(1));

  return (
    <dialog
      ref={ref}
      className="hios-message"
      aria-labelledby="hios-message-title"
      aria-describedby="hios-message-text"
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
    >
      {message && (
        <div className="hios-message-inner">
          <h2 id="hios-message-title">{message.title}</h2>
          <p id="hios-message-text">{message.text}</p>
          <RippleButton className="metro-list-btn hios-message-ok" onClick={dismiss}>
            <span className="button-text">ok</span>
          </RippleButton>
        </div>
      )}
    </dialog>
  );
}
