// Saves table bookings, breakfast check-ins and food orders
import { addRecord, readMine } from "../bookings/bookingsDb";
import { lineText } from "./cart";

export const bookTable = (user, form) =>
  addRecord("restaurant_bookings", {
    email: user?.email || "Unknown Guest",
    userId: user?.uid || "guest",
    branch: form.branch,
    customerName: form.name,
    partySize: parseInt(form.partySize, 10),
    date: form.date,
    time: form.time,
    notes: form.notes || "None",
  });

export const checkInForBreakfast = (user, form) =>
  addRecord("breakfast_checkin", {
    roomNumber: form.roomNo,
    firstName: form.firstName,
    lastName: form.lastName,
    customerName: user?.displayName || "Guest",
    email: user?.email || "Unknown",
    date: form.date,
    time: form.time,
    breakfastType: form.breakfastType,
    additionalNotes: form.breakfastType.includes("Other") ? form.specialRequest : "",
  });

export function sendOrder(user, form, cart, { subtotal, discount, total }) {
  const listOf = (lines) => lines.map(lineText).join(", ") || "None";
  return addRecord("restaurant_orders", {
    email: user?.email || "Unknown Guest",
    restaurant: form.branch,
    customerName: form.orderName,
    tableNumber: form.tableNumber,
    menu: [...new Set(cart.map((line) => line.menu))].join(", "),
    foodItems: listOf(cart.filter((line) => !line.isDrink)),
    drinkItems: listOf(cart.filter((line) => line.isDrink)),
    items: cart,
    subtotal,
    discountApplied: discount,
    totalPrice: total,
    allergens: form.hasAllergens === "Yes" ? form.allergenDetails : "None",
    additionalNotes: form.notes,
  });
}

export const readOrders = (email) => readMine("restaurant_orders", email);
