// src/components/forms/restaurant/OrderFood.jsx
import React, { useEffect, useState, useRef } from "react";
import {
  TextInput,
  Dropdown,
  MenuActionBtn,
  InfoBubble
} from "../../../components/HiMaterial";
import {
  collection,
  addDoc,
  serverTimestamp,
  updateDoc,
  increment,
  doc,
  getDoc
} from "firebase/firestore";
import { db } from "../../../src/firebase";
import { useAuth } from "../../../src/AuthContext";
import { useDraft } from "../../../src/hooks/useDraft";

const BRANCH_STORAGE_KEY = "hicafe_last_branch";
const REDEEM_COST_PTS = 100;
const REDEEM_VALUE_GBP = 5.0;

export default function OrderFood({
  cart,
  onUpdateQty,
  onAddNothingDrink,
  onClearCart,
  onOrderSubmitted
}) {
  const { currentUser } = useAuth();
  const [status, setStatus] = useDraft("orderFood.status", "idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [earnedPoints, setEarnedPoints] = useDraft("orderFood.earnedPoints", 0);
  const [submittedTable, setSubmittedTable] = useDraft("orderFood.submittedTable", "");
  const [availablePoints, setAvailablePoints] = useState(0);
  const [redeemPoints, setRedeemPoints] = useDraft("orderFood.redeemPoints", false);
  const isSubmitting = useRef(false);

  const [formData, setFormData] = useDraft("orderFood.formData", () => ({
    branch: localStorage.getItem(BRANCH_STORAGE_KEY) || "",
    orderName: currentUser?.displayName || "",
    tableNumber: "",
    hasAllergens: "",
    allergenDetails: "",
    notes: ""
  }));

  useEffect(() => {
    let cancelled = false;
    const loadPoints = async () => {
      if (!currentUser?.uid) return;
      try {
        const snap = await getDoc(doc(db, "users", currentUser.uid));
        if (!cancelled && snap.exists()) {
          setAvailablePoints(Number(snap.data().rewardPoints || 0));
        }
      } catch {
        // ignore if user doc doesn't exist yet
      }
    };
    loadPoints();
    return () => {
      cancelled = true;
    };
  }, [currentUser]);

  const locationOptions = [
    { label: "Select Branch *", value: "" },
    ...[
      "Aberdeen", "Manchester", "Edinburgh", "Glasgow", "Southampton", "Northampton",
      "Lancaster", "Inverness", "Mojácar", "Pyongyang", "Las Vegas", "Los Angeles", "Phoenix", "New York"
    ].map((loc) => ({ label: loc, value: loc }))
  ];

  const allergenOptions = [
    { label: "Does anyone have allergies? *", value: "" },
    { label: "No", value: "No" },
    { label: "Yes", value: "Yes" }
  ];

  const handleChange = (field, value) => {
    if (field === "branch") {
      try {
        localStorage.setItem(BRANCH_STORAGE_KEY, value);
      } catch {
        // ignore
      }
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrorMessage("");
  };

  const subtotal = cart.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
  const canRedeem = availablePoints >= REDEEM_COST_PTS && subtotal >= REDEEM_VALUE_GBP;
  const activeDiscount = canRedeem && redeemPoints ? REDEEM_VALUE_GBP : 0;
  const finalTotal = Math.max(0, Number((subtotal - activeDiscount).toFixed(2)));
  const projectedPoints = cart.length > 0 ? Math.max(10, Math.round(finalTotal * 2)) : 0;

  const hasFood = cart.some((line) => !line.isDrink);
  const hasDrink = cart.some((line) => line.isDrink);
  const missingDrinkWarning = hasFood && !hasDrink;

  const formatLineText = (line) => {
    const extras = [
      line.variantLabel,
      ...(line.choices || []),
      ...(line.addons || []).map((a) => a.name)
    ].filter(Boolean);
    return `${line.qty}x ${line.name}${extras.length ? ` (${extras.join(", ")})` : ""}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting.current) return;

    if (cart.length === 0) {
      setErrorMessage("Please add at least one item from the menu.");
      return;
    }
    if (!formData.branch || !formData.orderName.trim() || !formData.tableNumber) {
      setErrorMessage("Please select a branch, name, and table number.");
      return;
    }
    if (!formData.hasAllergens) {
      setErrorMessage("Please select an allergy option.");
      return;
    }
    if (formData.hasAllergens === "Yes" && !formData.allergenDetails.trim()) {
      setErrorMessage("Please specify your allergies.");
      return;
    }

    isSubmitting.current = true;
    setStatus("submitting");
    setErrorMessage("");

    const foodSummary = cart.filter((l) => !l.isDrink).map(formatLineText).join(", ") || "None";
    const drinkSummary = cart.filter((l) => l.isDrink).map(formatLineText).join(", ") || "None";
    const menusUsed = Array.from(new Set(cart.map((l) => l.menu))).join(", ");

    try {
      await addDoc(collection(db, "restaurant_orders"), {
        email: currentUser?.email || "Unknown Guest",
        restaurant: formData.branch,
        customerName: formData.orderName,
        tableNumber: formData.tableNumber,
        menu: menusUsed,
        foodItems: foodSummary,
        drinkItems: drinkSummary,
        items: cart,
        subtotal: Number(subtotal.toFixed(2)),
        discountApplied: activeDiscount,
        totalPrice: finalTotal,
        allergens: formData.hasAllergens === "Yes" ? formData.allergenDetails : "None",
        additionalNotes: formData.notes,
        createdAt: serverTimestamp(),
        status: "pending"
      });

      if (currentUser?.uid) {
        const netPointsDelta = projectedPoints - (activeDiscount > 0 ? REDEEM_COST_PTS : 0);
        const userRef = doc(db, "users", currentUser.uid);
        await updateDoc(userRef, {
          rewardPoints: increment(netPointsDelta)
        });
        setEarnedPoints(projectedPoints);
        setAvailablePoints((prev) => Math.max(0, prev + netPointsDelta));
      }

      setSubmittedTable(formData.tableNumber);
      setStatus("success");
      setRedeemPoints(false);
      onClearCart();
      onOrderSubmitted?.();
      setFormData((prev) => ({
        branch: prev.branch,
        orderName: currentUser?.displayName || "",
        tableNumber: "",
        hasAllergens: "",
        allergenDetails: "",
        notes: ""
      }));
    } catch {
      setStatus("error");
      setErrorMessage("Network error. Please try again.");
    } finally {
      isSubmitting.current = false;
    }
  };

  if (status === "success") {
    return (
      <InfoBubble className="full text-center m-0 p-4">
        <span className="material-symbols-rounded imageIcon mb-2" style={{ color: "var(--primary)" }}>
          room_service
        </span>
        <h3 className="card-title text-center mb-2">Order received!</h3>
        <p className="subtitle mb-3">
          Your food is being prepared. We will bring it to Table {submittedTable} shortly.
        </p>

        {earnedPoints > 0 && (
          <div
            className="badge rounded-pill mb-3 px-3 py-2"
            style={{
              backgroundColor: "var(--primaryContainer)",
              color: "var(--onPrimaryContainer)",
              fontSize: "0.95rem"
            }}
          >
            <span
              className="material-symbols-rounded"
              style={{ fontSize: "16px", verticalAlign: "middle", marginRight: "6px" }}
            >
              stars
            </span>
            You earned {earnedPoints} HiRewards points!
          </div>
        )}

        <MenuActionBtn
          icon="add_circle"
          text="New Order"
          className="full m-0 mt-3"
          onClick={() => {
            setStatus("idle");
            setEarnedPoints(0);
          }}
        />
      </InfoBubble>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="settings-group m-0 p-0 text-start">
      {cart.length === 0 ? (
        <InfoBubble className="full m-0 mb-3" title="your basket is empty">
          tap <strong>add to order</strong> on any item from the menu to start your order.
        </InfoBubble>
      ) : (
        <div className="mb-3">
          {cart.map((line, idx) => {
            const extras = [
              line.variantLabel,
              ...(line.choices || []),
              ...(line.addons || []).map((a) => a.name)
            ].filter(Boolean);

            const lineJoin = idx === 0 ? "joinTop" : "joinMiddle";

            return (
              <InfoBubble key={line.lineKey} className={`${lineJoin} m-0 text-start`}>
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <div className="fw-semibold" style={{ fontSize: "1rem" }}>
                      {line.name.toLowerCase()}
                    </div>
                    <div className="small fw-semibold" style={{ color: "var(--primary)" }}>
                      £{(line.unitPrice * line.qty).toFixed(2)}
                      {extras.length > 0 ? ` · ${extras.join(" · ").toLowerCase()}` : ""}
                    </div>
                  </div>

                  <div
                    className="d-inline-flex align-items-center gap-1 rounded-pill px-2 py-1"
                    style={{
                      backgroundColor: "var(--primaryContainer)",
                      color: "var(--onPrimaryContainer)",
                      flexShrink: 0
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onUpdateQty(line.lineKey, -1)}
                      aria-label="Decrease quantity"
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "inherit",
                        fontWeight: 700,
                        width: "26px",
                        height: "26px",
                        borderRadius: "50%",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      −
                    </button>
                    <span className="fw-bold px-1" style={{ minWidth: "18px", textAlign: "center" }}>
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(line.lineKey, 1)}
                      aria-label="Increase quantity"
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "inherit",
                        fontWeight: 700,
                        width: "26px",
                        height: "26px",
                        borderRadius: "50%",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>
              </InfoBubble>
            );
          })}

          {currentUser && (
            <InfoBubble className="joinMiddle m-0 text-start">
              <div className="d-flex align-items-center justify-content-between gap-2">
                <div>
                  <div className="fw-semibold" style={{ fontSize: "0.95rem" }}>
                    hirewards ({availablePoints} pts available)
                  </div>
                  <div className="small opacity-75">
                    {canRedeem
                      ? `redeem ${REDEEM_COST_PTS} pts for £${REDEEM_VALUE_GBP.toFixed(2)} off`
                      : `earn +${projectedPoints} pts on this order`}
                  </div>
                </div>

                {canRedeem && (
                  <label className="d-flex align-items-center gap-2 m-0" style={{ cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={redeemPoints}
                      onChange={(e) => setRedeemPoints(e.target.checked)}
                      style={{ width: "20px", height: "20px", accentColor: "var(--primary)" }}
                    />
                    <span className="small fw-semibold">use</span>
                  </label>
                )}
              </div>
            </InfoBubble>
          )}

          <InfoBubble className="joinBottom m-0 text-start">
            <div className="d-flex align-items-center justify-content-between">
              <span className="fw-semibold">
                {activeDiscount > 0 ? `total (saved £${activeDiscount.toFixed(2)})` : "total"}
              </span>
              <span className="fw-bold" style={{ color: "var(--primary)", fontSize: "1.15rem" }}>
                £{finalTotal.toFixed(2)}
              </span>
            </div>
            {currentUser && canRedeem && (
              <div className="small opacity-75 mt-1">
                you will earn +{projectedPoints} hirewards points
              </div>
            )}
          </InfoBubble>
        </div>
      )}

      {missingDrinkWarning && (
        <div className="mb-3">
          <InfoBubble className="joinTop m-0 text-start" title="no drink selected">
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

      <div className="mb-3">
        <Dropdown
          className="joinTop"
          options={locationOptions}
          value={formData.branch}
          onChange={(val) => handleChange("branch", val)}
        />
        <TextInput
          className="joinMiddle"
          type="text"
          required
          placeholder="Name for order *"
          value={formData.orderName}
          onChange={(e) => handleChange("orderName", e.target.value)}
        />
        <TextInput
          className="joinMiddle"
          type="number"
          required
          min="1"
          placeholder="Table Number *"
          value={formData.tableNumber}
          onChange={(e) => handleChange("tableNumber", e.target.value)}
        />
        <Dropdown
          className="joinMiddle"
          options={allergenOptions}
          value={formData.hasAllergens}
          onChange={(val) => handleChange("hasAllergens", val)}
        />
        {formData.hasAllergens === "Yes" && (
          <TextInput
            className="joinMiddle red"
            type="text"
            required
            placeholder="Specify Allergens *"
            value={formData.allergenDetails}
            onChange={(e) => handleChange("allergenDetails", e.target.value)}
          />
        )}
        <TextInput
          className="joinBottom"
          type="text"
          placeholder="Additional Notes (Optional)"
          value={formData.notes}
          onChange={(e) => handleChange("notes", e.target.value)}
        />
      </div>

      {errorMessage && <div className="infoBubble red mt-2 mb-3">{errorMessage}</div>}

      <MenuActionBtn
        type="submit"
        className="full m-0"
        icon="room_service"
        text={
          status === "submitting"
            ? "Sending..."
            : cart.length > 0
            ? `Send Order (£${finalTotal.toFixed(2)})`
            : "Send Order"
        }
        disabled={status === "submitting"}
      />
    </form>
  );
}
