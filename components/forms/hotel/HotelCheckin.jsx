// components/forms/hotel/HotelCheckin.jsx
import React from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Field, Fields, FormDone, FormError, SubmitBtn } from "../FormKit";
import { BRANCHES } from "../../../src/data/branches";
import { db } from "../../../src/firebase";
import { useAuth } from "../../../src/AuthContext";
import { useDraft } from "../../../src/hooks/useDraft";
import { useSendForm } from "../../../src/hooks/useSendForm";
import { longDate, todayIso } from "../../../src/utils/dates";

export default function HotelCheckin({ onSent }) {
  const { currentUser } = useAuth();
  const { done, startAgain, sending, error, setError, send } = useSendForm("hotelCheckin");

  const emptyForm = {
    location: "",
    bookingRef: "",
    lastName: currentUser?.displayName?.split(" ").slice(1).join(" ") || "",
    arrivalDate: "",
    arrivalTime: "",
    vehicleReg: "",
    specialRequests: "",
  };
  const [form, setForm] = useDraft("hotelCheckin.formData", emptyForm);

  const set = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    send(async () => {
      await addDoc(collection(db, "hotel_checkin"), {
        location: form.location,
        lastName: form.lastName,
        email: currentUser?.email || "Unknown",
        date: form.arrivalDate,
        time: form.arrivalTime,
        // The admin dashboard shows the notes, so the extras go in there
        additionalNotes: [
          `Booking Ref: ${form.bookingRef}`,
          form.vehicleReg && `Vehicle: ${form.vehicleReg}`,
          form.specialRequests && `Notes: ${form.specialRequests}`,
        ]
          .filter(Boolean)
          .join(" | "),
        createdAt: serverTimestamp(),
        status: "pending",
      });

      const { location, arrivalDate, arrivalTime } = form;
      setForm(emptyForm);
      onSent?.();
      return { location, arrivalDate, arrivalTime };
    });
  };

  if (done) {
    return (
      <FormDone icon="how_to_reg" title="check-in sent!" againText="New check-in" onAgain={startAgain}>
        See you at weB&B {done.location}, {longDate(done.arrivalDate)} at {done.arrivalTime}.
      </FormDone>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Fields title="your booking">
        <Field label="weB&B" options={BRANCHES} value={form.location} onChange={set("location")} />
        <Field label="booking reference" value={form.bookingRef} onChange={set("bookingRef")} />
        <Field label="last name on the booking" value={form.lastName} onChange={set("lastName")} />
      </Fields>

      <Fields title="when you'll arrive">
        <Field
          half
          label="date"
          type="date"
          min={todayIso()}
          value={form.arrivalDate}
          onChange={set("arrivalDate")}
        />
        <Field
          half
          label="time, roughly"
          type="time"
          value={form.arrivalTime}
          onChange={set("arrivalTime")}
        />
        <Field label="car registration" optional value={form.vehicleReg} onChange={set("vehicleReg")} />
        <Field
          label="special requests"
          optional
          value={form.specialRequests}
          onChange={set("specialRequests")}
        />
      </Fields>

      <FormError>{error}</FormError>
      <SubmitBtn icon="how_to_reg" sending={sending} text="Complete check-in" />
    </form>
  );
}
