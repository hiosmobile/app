// components/forms/restaurant/OrderFood.jsx
import React, { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  increment,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";
import { InfoBubble, MenuActionBtn } from "../../HiMaterial";
import { CheckRow, Field, Fields, FormDone, FormError, SubmitBtn } from "../FormKit";
import Stepper from "../../../src/features/ordering/Stepper";
import {
  REDEEM_POINTS,
  REDEEM_POUNDS,
  basketTotals,
  lineExtras,
  lineText,
  pounds
} from "../../../src/features/ordering/cart";
import { BRANCHES } from "../../../src/data/branches";
import { db } from "../../../src/firebase";
import { useAuth } from "../../../src/AuthContext";
import { useDraft } from "../../../src/hooks/useDraft";
import { useSendForm } from "../../../src/hooks/useSendForm";

const BRANCH_STORAGE_KEY = "hicafe_last_branch";

export default function OrderFood({
  cart,
  onUpdateQty,
  onAddNothingDrink,
  onClearCart,
  onOrderSubmitted
}) {
  const { currentUser } = useAuth();
  const uid = currentUser?.uid;
  const { done, startAgain, sending, error, setError, send } = useSendForm("orderFood");
  const [points, setPoints] = useState(0);
  const [usePoints, setUsePoints] = useDraft("orderFood.redeemPoints", false);

  const emptyForm = () => ({
    branch: localStorage.getItem(BRANCH_STORAGE_KEY) || "",
    orderName: currentUser?.displayName || "",
    tableNumber: "",
    hasAllergens: "",
    allergenDetails: "",
    notes: ""
  });
  const [form, setForm] = useDraft("orderFood.formData", emptyForm);

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    getDoc(doc(db, "users", uid))
      .then((snap) => {
        if (!cancelled) setPoints(Number(snap.data()?.rewardPoints || 0));
      })
      .catch(() => {}); // the order can still be sent without them
    return () => {
      cancelled = true;
    };
  }, [uid, done]);

  const set = (field) => (value) => {
    if (field === "branch") localStorage.setItem(BRANCH_STORAGE_KEY, value);
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const { subtotal, canRedeem, discount, total, earns } = basketTotals(cart, points, usePoints);
  const food = cart.filter((line) => !line.isDrink);
  const drinks = cart.filter((line) => line.isDrink);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setError("Your basket is empty. Add something from the menu first.");
      return;
    }

    send(async () => {
      await addDoc(collection(db, "restaurant_orders"), {
        email: currentUser?.email || "Unknown Guest",
        restaurant: form.branch,
        customerName: form.orderName,
        tableNumber: form.tableNumber,
        menu: [...new Set(cart.map((line) => line.menu))].join(", "),
        foodItems: food.map(lineText).join(", ") || "None",
        drinkItems: drinks.map(lineText).join(", ") || "None",
        items: cart,
        subtotal,
        discountApplied: discount,
        totalPrice: total,
        allergens: form.hasAllergens === "Yes" ? form.allergenDetails : "None",
        additionalNotes: form.notes,
        createdAt: serverTimestamp(),
        status: "pending"
      });

      // The order is in by now. If only the points fail, saying "try again"
      // would have people order twice.
      let earned = 0;
      if (uid) {
        try {
          await updateDoc(doc(db, "users", uid), {
            rewardPoints: increment(earns - (discount > 0 ? REDEEM_POINTS : 0))
          });
          earned = earns;
        } catch (err) {
          console.error("Couldn't update points:", err);
        }
      }

      const table = form.tableNumber;
      setForm(emptyForm());
      setUsePoints(false);
      onClearCart();
      onOrderSubmitted?.();
      return { table, earned };
    });
  };

  if (done) {
    return (
      <FormDone
        icon="room_service"
        title="order received!"
        points={done.earned}
        againText="New order"
        onAgain={startAgain}
      >
        We're making it now, and we'll bring it to table {done.table}.
      </FormDone>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {cart.length === 0 ? (
        <InfoBubble className="full m-0 mb-4" title="your basket is empty">
          go to <strong>browse</strong> and tap + on anything you fancy.
        </InfoBubble>
      ) : (
        <>
          <ul className="hios-dishes">
            {cart.map((line) => {
              const extras = lineExtras(line);
              return (
                <li key={line.lineKey} className="hios-dish">
                  <div className="hios-dish-text">
                    <strong>{line.name}</strong>
                    <span className="hios-dish-price">{pounds(line.unitPrice * line.qty)}</span>
                    {extras.length > 0 && ` · ${extras.join(" · ").toLowerCase()}`}
                  </div>
                  <Stepper
                    name={line.name}
                    qty={line.qty}
                    onChange={(delta) => onUpdateQty(line.lineKey, delta)}
                  />
                </li>
              );
            })}
          </ul>

          {canRedeem && (
            <div className="mt-1">
              <CheckRow
                label={`use ${REDEEM_POINTS} points for £${REDEEM_POUNDS} off`}
                note={`you have ${points}`}
                checked={usePoints}
                onChange={(e) => setUsePoints(e.target.checked)}
              />
            </div>
          )}

          <div className="hios-basket-total">
            <span>
              total
              <small>
                {discount > 0 && `${pounds(discount)} off · `}
                {uid && `earns ${earns} points`}
              </small>
            </span>
            <strong>{pounds(total)}</strong>
          </div>
        </>
      )}

      {food.length > 0 && drinks.length === 0 && (
        <div className="mb-4">
          <InfoBubble className="joinTop m-0" title="no drink selected">
            we charge extra for having no drink because we want you to pay us for a drink with your meal!
          </InfoBubble>
          <MenuActionBtn
            type="button"
            icon="local_drink"
            text='add "nothing" (£16.49)'
            className="joinBottom m-0"
            onClick={onAddNothingDrink}
          />
        </div>
      )}

      <Fields title="where to bring it">
        <Field label="branch" options={BRANCHES} value={form.branch} onChange={set("branch")} />
        <Field half label="name" autoComplete="name" value={form.orderName} onChange={set("orderName")} />
        <Field
          half
          label="table number"
          type="number"
          inputMode="numeric"
          min="1"
          value={form.tableNumber}
          onChange={set("tableNumber")}
        />
      </Fields>

      <Fields title="for the kitchen">
        <Field
          label="any allergies?"
          options={["No", "Yes"]}
          value={form.hasAllergens}
          onChange={set("hasAllergens")}
        />
        {form.hasAllergens === "Yes" && (
          <Field
            label="what are they?"
            className="red"
            value={form.allergenDetails}
            onChange={set("allergenDetails")}
          />
        )}
        <Field label="notes" optional value={form.notes} onChange={set("notes")} />
      </Fields>

      <FormError>{error}</FormError>
      <SubmitBtn
        icon="room_service"
        sending={sending}
        text={cart.length > 0 ? `Send order (${pounds(total)})` : "Send order"}
      />
    </form>
  );
}
