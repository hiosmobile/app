// The sending half of a form: one send at a time, an error to show, and what
// was sent, so the thank-you message can still use it once the form is cleared.
import { useRef, useState } from "react";
import { useDraft } from "./useDraft";

export function useSendForm(name) {
  const [done, setDone] = useDraft(`${name}.done`, null);
  const [sending, setSending] = useDraft(`${name}.sending`, false);
  const [error, setError] = useState("");
  const busy = useRef(false);

  // `save` does the saving, and returns what the thank-you message needs
  const send = async (save) => {
    if (busy.current || sending) return;
    busy.current = true;
    setSending(true);
    setError("");
    try {
      setDone((await save()) || {});
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(`Couldn't send ${name}:`, err);
      setError("That didn't send. Check your connection and try again.");
    } finally {
      busy.current = false;
      setSending(false);
    }
  };

  return { done, startAgain: () => setDone(null), sending, error, setError, send };
}
