import React from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { CheckRow, Field, Fields, FormDone, FormError, SubmitBtn } from "../../design/FormKit";
import { BREAKFASTS } from "../stays/stays";
import { db } from "../../shared/firebase";
import { useAuth } from "../../shared/AuthContext";
import { useDraft } from "../../shared/useDraft";
import { useSendForm } from "../../shared/useSendForm";
import { longDate, todayIso } from "../../shared/dates";

export default function BreakfastCheckin({ onSent }) {
  const { currentUser } = useAuth();
  const { done, startAgain, sending, error, setError, send } = useSendForm("breakfast");

  const [firstName = "", ...lastNames] = (currentUser?.displayName || "").split(" ");
  const emptyForm = {
    roomNo: "",
    firstName,
    lastName: lastNames.join(" "),
    date: "",
    time: "",
    breakfastType: [],
    specialRequest: "",
  };
  const [form, setForm] = useDraft("breakfast.formData", emptyForm);

  const set = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const toggle = (option) =>
    set("breakfastType")(
      form.breakfastType.includes(option)
        ? form.breakfastType.filter((item) => item !== option)
        : [...form.breakfastType, option]
    );

  const wantsOther = form.breakfastType.includes("Other");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.breakfastType.length === 0) {
      setError("Tick at least one kind of breakfast.");
      return;
    }

    send(async () => {
      await addDoc(collection(db, "breakfast_checkin"), {
        roomNumber: form.roomNo,
        firstName: form.firstName,
        lastName: form.lastName,
        customerName: currentUser?.displayName || "Guest",
        email: currentUser?.email || "Unknown",
        date: form.date,
        time: form.time,
        breakfastType: form.breakfastType,
        additionalNotes: wantsOther ? form.specialRequest : "",
        createdAt: serverTimestamp(),
        status: "pending",
      });

      const { date, time } = form;
      setForm(emptyForm);
      onSent?.();
      return { date, time };
    });
  };

  if (done) {
    return (
      <FormDone
        icon="free_breakfast"
        title="you're checked in!"
        againText="New check-in"
        onAgain={startAgain}
      >
        See you at The Highland Cafe on {longDate(done.date)} at {done.time}.
      </FormDone>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Fields>
        <Field label="room number" value={form.roomNo} onChange={set("roomNo")} />
        <Field
          half
          label="first name"
          autoComplete="given-name"
          value={form.firstName}
          onChange={set("firstName")}
        />
        <Field
          half
          label="last name"
          autoComplete="family-name"
          value={form.lastName}
          onChange={set("lastName")}
        />
        <Field half label="date" type="date" min={todayIso()} value={form.date} onChange={set("date")} />
        <Field half label="time" type="time" value={form.time} onChange={set("time")} />
      </Fields>

      <Fields title="what would you like?">
        {BREAKFASTS.map((option) => (
          <CheckRow
            key={option}
            label={option}
            checked={form.breakfastType.includes(option)}
            onChange={() => toggle(option)}
          />
        ))}
        {wantsOther && (
          <Field
            label="what can we make you?"
            value={form.specialRequest}
            onChange={set("specialRequest")}
          />
        )}
      </Fields>

      <FormError>{error}</FormError>
      <SubmitBtn icon="free_breakfast" sending={sending} text="Check in" />
    </form>
  );
}
