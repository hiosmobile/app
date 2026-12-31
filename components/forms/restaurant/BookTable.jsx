import React, { useState, useRef } from "react";
import { TextInput, Dropdown, MenuActionBtn, InfoBubble } from "../../../components/HiMaterial";
import { collection, addDoc, serverTimestamp, updateDoc, increment, doc } from "firebase/firestore";
import { db } from "../../../src/firebase";
import { useAuth } from "../../../src/AuthContext";
import { useDraft } from "../../../src/hooks/useDraft";

export default function BookTable() {
  const { currentUser } = useAuth();
  const [status, setStatus] = useDraft("bookTable.status", "idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [step, setStep] = useDraft("bookTable.step", 1);
  const [earnedPoints, setEarnedPoints] = useDraft("bookTable.earnedPoints", 0);
  const isSubmitting = useRef(false);

  const [formData, setFormData] = useDraft("bookTable.formData", {
    branch: "",
    name: currentUser?.displayName || "",
    partySize: "",
    date: "",
    time: "",
    notes: "",
  });

  const locationOptions = [{ label: "Select Branch *", value: "" }, ...[
    "Aberdeen", "Manchester", "Edinburgh", "Glasgow", "Southampton", "Northampton",
    "Lancaster", "Inverness", "Mojácar", "Pyongyang", "Las Vegas", "Los Angeles", "Phoenix", "New York"
  ].map(loc => ({ label: loc, value: loc }))];

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrorMessage("");
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (step === 1) {
      if (!formData.branch || !formData.name.trim() || !formData.partySize) {
        setErrorMessage("Please fill in all required fields."); return;
      }
      setErrorMessage(""); setStep(2);
    } else if (step === 2) {
      if (!formData.date || !formData.time) {
        setErrorMessage("Please select a date and time."); return;
      }
      setErrorMessage(""); setStep(3);
    }
  };

  const handleBack = (e) => {
    e.preventDefault();
    setErrorMessage(""); setStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting.current) return;

    isSubmitting.current = true; setStatus("submitting"); setErrorMessage("");

    try {
      // 1. Submit the booking request
      await addDoc(collection(db, "restaurant_bookings"), {
        email: currentUser?.email || "Unknown Guest",
        userId: currentUser?.uid || "guest",
        branch: formData.branch,
        customerName: formData.name,
        partySize: parseInt(formData.partySize, 10),
        date: formData.date,
        time: formData.time,
        notes: formData.notes || "None",
        createdAt: serverTimestamp(),
        status: "pending"
      });

      // 2. Award HiRewards Points for booking a table (e.g., 20 points)
      const pointsToAward = 20;
      if (currentUser?.uid) {
        const userRef = doc(db, "users", currentUser.uid);
        await updateDoc(userRef, {
          rewardPoints: increment(pointsToAward)
        });
        setEarnedPoints(pointsToAward);
      }

      setStatus("success"); setStep(1);
      setFormData({
        branch: "", name: currentUser?.displayName || "", partySize: "",
        date: "", time: "", notes: ""
      });
    } catch {
      setStatus("error"); setErrorMessage("Network error. Please try again.");
    } finally {
      isSubmitting.current = false;
    }
  };

  if (status === "success") {
    return (
      <InfoBubble className="full text-center m-0 p-4">
        <span className="material-symbols-sharp imageIcon mb-2" style={{ color: "var(--primary)" }}>event_available</span>
        <h3 className="card-title text-center mb-2">Booking Requested!</h3>
        <p className="subtitle mb-3">We have received your request for {formData.partySize} people on {formData.date}. We'll confirm via email shortly.</p>

        {earnedPoints > 0 && (
          <div className="badge rounded-0 mb-3 px-3 py-2" style={{ backgroundColor: "var(--primaryContainer)", color: "var(--onPrimaryContainer)", fontSize: "var(--text-body)" }}>
            <span className="material-symbols-sharp" style={{ fontSize: "var(--icon-small)", verticalAlign: "middle", marginRight: "6px" }}>stars</span>
            You earned {earnedPoints} HiRewards points!
          </div>
        )}

        <MenuActionBtn
          icon="add_circle"
          text="New Booking"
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
    <form onSubmit={step === 3 ? handleSubmit : handleNext} className="settings-group m-0 p-0 text-start">
      <span className="opacity-75 fw-bold ms-1" style={{ fontSize: "var(--text-note)", textTransform: "uppercase" }}>Step {step} of 3</span>
      <h4 className="blue-h3 mb-3 ms-1" style={{ fontSize: "var(--text-control)" }}>
        {step === 1 ? "Location & Party" : (step === 2 ? "Date & Time" : "Extras")}
      </h4>

      {step === 1 && (
        <div className="mb-4 metro-anim-list-item delay-1">
          <Dropdown className="joinTop" options={locationOptions} value={formData.branch} onChange={(val) => handleChange("branch", val)} />
          <TextInput className="joinMiddle" type="text" required placeholder="Booking Name *" value={formData.name} onChange={(e) => handleChange("name", e.target.value)} />
          <TextInput className="joinBottom" type="number" required min="1" max="20" placeholder="Number of Guests *" value={formData.partySize} onChange={(e) => handleChange("partySize", e.target.value)} />
        </div>
      )}

      {step === 2 && (
        <div className="mb-4 metro-anim-list-item delay-1">
          <TextInput className="joinTop" type="date" required placeholder="Select Date *" value={formData.date} onChange={(e) => handleChange("date", e.target.value)} />
          <TextInput className="joinBottom" type="time" required placeholder="Select Time *" value={formData.time} onChange={(e) => handleChange("time", e.target.value)} />
        </div>
      )}

      {step === 3 && (
        <div className="mb-4 metro-anim-list-item delay-1">
          <TextInput className="full" type="text" placeholder="Special Requests / Highchair needed? (Optional)" value={formData.notes} onChange={(e) => handleChange("notes", e.target.value)} />
        </div>
      )}

      {errorMessage && <div className="infoBubble red mt-2 mb-3">{errorMessage}</div>}

      <div className="d-flex flex-column mt-2">
        <MenuActionBtn
          type="submit" className={step > 1 ? "joinTop m-0" : "full m-0"} icon={step === 3 ? "event_available" : "arrow_forward"}
          text={step === 3 ? (status === "submitting" ? "Sending..." : "Request Booking") : "Next"} disabled={status === "submitting"}
        />
        {step > 1 && (
          <MenuActionBtn type="button" className="joinBottom m-0" icon="arrow_back" text="Back" onClick={handleBack} />
        )}
      </div>
    </form>
  );
}
