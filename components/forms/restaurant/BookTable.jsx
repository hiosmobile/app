// components/forms/restaurant/BookTable.jsx
import React from "react";
import { addDoc, collection, doc, increment, serverTimestamp, updateDoc } from "firebase/firestore";
import { Field, Fields, FormDone, FormError, SubmitBtn } from "../FormKit";
import { BRANCHES } from "../../../src/data/branches";
import { db } from "../../../src/firebase";
import { useAuth } from "../../../src/AuthContext";
import { useDraft } from "../../../src/hooks/useDraft";
import { useSendForm } from "../../../src/hooks/useSendForm";
import { isPast, longDate, todayIso } from "../../../src/utils/dates";

const BOOKING_POINTS = 20;

export default function BookTable({ onSent }) {
  const { currentUser } = useAuth();
  const { done, startAgain, sending, error, setError, send } = useSendForm("bookTable");

  const emptyForm = {
    branch: "",
    name: currentUser?.displayName || "",
    partySize: "",
    date: "",
    time: "",
    notes: "",
  };
  const [form, setForm] = useDraft("bookTable.formData", emptyForm);

  const set = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isPast(form.date, form.time)) {
      setError("That time has already gone. Pick a later one.");
      return;
    }

    send(async () => {
      await addDoc(collection(db, "restaurant_bookings"), {
        email: currentUser?.email || "Unknown Guest",
        userId: currentUser?.uid || "guest",
        branch: form.branch,
        customerName: form.name,
        partySize: parseInt(form.partySize, 10),
        date: form.date,
        time: form.time,
        notes: form.notes || "None",
        createdAt: serverTimestamp(),
        status: "pending",
      });

      // The booking is in by now, so it still counts if only the points fail
      let earned = 0;
      if (currentUser?.uid) {
        try {
          await updateDoc(doc(db, "users", currentUser.uid), {
            rewardPoints: increment(BOOKING_POINTS),
          });
          earned = BOOKING_POINTS;
        } catch (err) {
          console.error("Couldn't add points:", err);
        }
      }

      const { branch, partySize, date, time } = form;
      setForm(emptyForm);
      onSent?.();
      return { branch, partySize, date, time, earned };
    });
  };

  if (done) {
    return (
      <FormDone
        icon="event_available"
        title="booking requested!"
        points={done.earned}
        againText="New booking"
        onAgain={startAgain}
      >
        A table for {done.partySize} in {done.branch}, {longDate(done.date)} at {done.time}.
        We'll confirm by email shortly.
      </FormDone>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Fields>
        <Field label="branch" options={BRANCHES} value={form.branch} onChange={set("branch")} />
        <Field half label="name" autoComplete="name" value={form.name} onChange={set("name")} />
        <Field
          half
          label="how many people?"
          type="number"
          inputMode="numeric"
          min="1"
          max="20"
          value={form.partySize}
          onChange={set("partySize")}
        />
        <Field half label="date" type="date" min={todayIso()} value={form.date} onChange={set("date")} />
        <Field half label="time" type="time" value={form.time} onChange={set("time")} />
        <Field
          label="highchair or anything else?"
          optional
          value={form.notes}
          onChange={set("notes")}
        />
      </Fields>

      <FormError>{error}</FormError>
      <SubmitBtn icon="event_available" sending={sending} text="Request booking" />
    </form>
  );
}
