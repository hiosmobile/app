// Saves room bookings, and hotel check-ins and check-outs
import { addRecord } from "../bookings/bookingsDb";
import { nightsBetween, todayIso } from "../../shared/dates";

// The admin dashboard shows the notes, so any extras go in there
const notes = (...parts) => parts.filter(Boolean).join(" | ");

export const bookRoom = (form) =>
  addRecord("hotel_bookings", {
    location: form.location,
    customerName: `${form.firstName} ${form.lastName}`,
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    phone: form.phone,
    startDate: form.checkIn,
    endDate: form.checkOut,
    nights: nightsBetween(form.checkIn, form.checkOut),
    adults: Number(form.adults),
    children: Number(form.children),
    roomType: form.roomType,
    accessibleRoom: form.accessible,
    additionalNotes: form.requests,
  });

export const checkIn = (user, form) =>
  addRecord("hotel_checkin", {
    location: form.location,
    lastName: form.lastName,
    email: user?.email || "Unknown",
    date: form.arrivalDate,
    time: form.arrivalTime,
    additionalNotes: notes(
      `Booking Ref: ${form.bookingRef}`,
      form.vehicleReg && `Vehicle: ${form.vehicleReg}`,
      form.specialRequests && `Notes: ${form.specialRequests}`
    ),
  });

export const checkOut = (user, form) =>
  addRecord("hotel_checkout", {
    location: form.location,
    roomNumber: form.roomNumber,
    lastName: form.lastName,
    email: user?.email || "Unknown",
    date: todayIso(),
    time: form.departureTime,
    additionalNotes: notes(
      `Rating: ${form.experience}`,
      form.comments && `Feedback: ${form.comments}`
    ),
  });
