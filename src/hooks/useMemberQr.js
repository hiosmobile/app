// src/hooks/useMemberQr.js
// The member's QR code, drawn on the device so it works with no signal.
// Every place that shows the pass uses this, so they always match.
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function useMemberQr(code) {
  const [qr, setQr] = useState("");

  useEffect(() => {
    if (!code) return;
    let active = true;
    QRCode.toDataURL(`HIREWARDS:${code}`, { width: 960, margin: 4 })
      .then((url) => active && setQr(url))
      .catch((err) => console.error("Error drawing the member pass:", err));
    return () => {
      active = false;
    };
  }, [code]);

  return qr;
}
