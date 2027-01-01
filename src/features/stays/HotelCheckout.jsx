import React from "react";
import { Field, Fields, FormDone, FormError, SubmitBtn } from "../../design/FormKit";
import { BRANCHES } from "../../shared/branches";
import { checkOut } from "./staysDb";
import { useAuth } from "../../shared/AuthContext";
import { useDraft } from "../../shared/useDraft";
import { useSendForm } from "../../shared/useSendForm";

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
      await checkOut(currentUser, form);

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
