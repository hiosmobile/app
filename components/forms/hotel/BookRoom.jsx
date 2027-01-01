// components/forms/hotel/BookRoom.jsx
import React from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { Field, Fields, FormDone, FormError, SubmitBtn } from "../FormKit";
import { BRANCHES } from "../../../src/data/branches";
import { ROOM_TYPES } from "../../../src/data/stays";
import { db } from "../../../src/firebase";
import { useAuth } from "../../../src/AuthContext";
import { useDraft } from "../../../src/hooks/useDraft";
import { useSendForm } from "../../../src/hooks/useSendForm";
import { dayAfter, longDate, nightsBetween, todayIso } from "../../../src/utils/dates";

export default function BookRoom({ onSent }) {
  const { currentUser } = useAuth();
  const { done, startAgain, sending, error, setError, send } = useSendForm("bookRoom");

  const [firstName = "", ...lastNames] = (currentUser?.displayName || "").split(" ");
  const emptyForm = {
    location: "",
    checkIn: "",
    checkOut: "",
    adults: "",
    children: "0",
    roomType: "",
    accessible: "",
    firstName,
    lastName: lastNames.join(" "),
    email: currentUser?.email || "",
    phone: "",
    requests: "",
  };
  const [form, setForm] = useDraft("bookRoom.formData", emptyForm);

  const set = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const nights =
    form.checkIn && form.checkOut ? nightsBetween(form.checkIn, form.checkOut) : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (nights < 1) {
      setError("Your check-out needs to be after your check-in.");
      return;
    }

    send(async () => {
      await addDoc(collection(db, "hotel_bookings"), {
        location: form.location,
        customerName: `${form.firstName} ${form.lastName}`,
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        startDate: form.checkIn,
        endDate: form.checkOut,
        nights,
        adults: Number(form.adults),
        children: Number(form.children),
        roomType: form.roomType,
        accessibleRoom: form.accessible,
        additionalNotes: form.requests,
        createdAt: serverTimestamp(),
        status: "pending",
      });

      const { location, checkIn } = form;
      setForm(emptyForm);
      onSent?.();
      return { location, checkIn, nights };
    });
  };

  if (done) {
    return (
      <FormDone icon="bed" title="booking received!" againText="New booking" onAgain={startAgain}>
        {done.nights} {done.nights === 1 ? "night" : "nights"} at weB&B {done.location}, from{" "}
        {longDate(done.checkIn)}. We look forward to having you.
      </FormDone>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <Fields title={nights > 0 ? `your stay: ${nights} ${nights === 1 ? "night" : "nights"}` : "your stay"}>
        <Field label="weB&B" options={BRANCHES} value={form.location} onChange={set("location")} />
        <Field
          half
          label="check-in"
          type="date"
          min={todayIso()}
          value={form.checkIn}
          onChange={set("checkIn")}
        />
        <Field
          half
          label="check-out"
          type="date"
          min={dayAfter(form.checkIn || todayIso())}
          value={form.checkOut}
          onChange={set("checkOut")}
        />
        <Field
          half
          label="adults"
          type="number"
          inputMode="numeric"
          min="1"
          max="4"
          value={form.adults}
          onChange={set("adults")}
        />
        <Field
          half
          label="children"
          type="number"
          inputMode="numeric"
          min="0"
          max="4"
          value={form.children}
          onChange={set("children")}
        />
      </Fields>

      <Fields title="your room">
        <Field label="room type" options={ROOM_TYPES} value={form.roomType} onChange={set("roomType")} />
        <Field
          label="accessible room?"
          options={["No", "Yes"]}
          value={form.accessible}
          onChange={set("accessible")}
        />
      </Fields>

      <Fields title="your details">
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
        <Field
          label="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={set("email")}
        />
        <Field label="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} />
        <Field label="special requests" optional value={form.requests} onChange={set("requests")} />
      </Fields>

      <FormError>{error}</FormError>
      <SubmitBtn icon="bed" sending={sending} text="Confirm booking" />
    </form>
  );
}
