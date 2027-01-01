// components/forms/hotel/HotelCheckout.jsx
import React from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Field, Fields, FormDone, FormError, SubmitBtn } from "../FormKit";
import { BRANCHES } from "../../../src/data/branches";
import { db } from "../../../src/firebase";
import { useAuth } from "../../../src/AuthContext";
import { useDraft } from "../../../src/hooks/useDraft";
import { useSendForm } from "../../../src/hooks/useSendForm";
import { todayIso } from "../../../src/utils/dates";

export default function HotelCheckout({ onSent }) {
  const { currentUser } = useAuth();
  const { done, startAgain, sending, error, setError, send } = useSendForm("hotelCheckout");

  const emptyForm = {
    location: "",
    roomNumber: "",
    lastName: currentUser?.displayName?.split(" ").slice(1).join(" ") || "",
    departureTime: "",
    experience: "",
    comments: "",
  };
  const [form, setForm] = useDraft("hotelCheckout.formData", emptyForm);

  const set = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    send(async () => {
      await addDoc(collection(db, "hotel_checkout"), {
        location: form.location,
        roomNumber: form.roomNumber,
        lastName: form.lastName,
        email: currentUser?.email || "Unknown",
        date: todayIso(),
        time: form.departureTime,
        additionalNotes: [
          `Rating: ${form.experience}`,
          form.comments && `Feedback: ${form.comments}`,
        ]
          .filter(Boolean)
          .join(" | "),
        createdAt: serverTimestamp(),
        status: "pending",
      });

      setForm(emptyForm);
      onSent?.();
    });
  };

  if (done) {
    return (
      <FormDone icon="waving_hand" title="safe travels!" againText="New check-out" onAgain={startAgain}>
        You're checked out. Thanks for staying with us.
      </FormDone>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Fields title="your room">
        <Field label="weB&B" options={BRANCHES} value={form.location} onChange={set("location")} />
        <Field half label="room number" value={form.roomNumber} onChange={set("roomNumber")} />
        <Field half label="last name" value={form.lastName} onChange={set("lastName")} />
      </Fields>

      <Fields title="before you go">
        <Field
          half
          label="leaving today at"
          type="time"
          value={form.departureTime}
          onChange={set("departureTime")}
        />
        <Field
          half
          label="how was it?"
          options={["Excellent", "Good", "Okay", "Poor"]}
          value={form.experience}
          onChange={set("experience")}
        />
        <Field label="anything to add?" optional value={form.comments} onChange={set("comments")} />
      </Fields>

      <FormError>{error}</FormError>
      <SubmitBtn icon="logout" sending={sending} text="Complete check-out" />
    </form>
  );
}
