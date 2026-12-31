// The front door: logging in and signing up
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Row, Col, InfoBubble, GoogleAuthButton, Pivot } from "../../components/HiMaterial";
import { Field, Fields, FormError, PasswordField, SubmitBtn } from "../../components/forms/FormKit";
import { useAuth } from "../AuthContext";
import { getAuthErrorMessage } from "../utils/authErrors";
import "./auth.css";

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  return hour <= 17 ? "Good afternoon" : "Good evening";
};

export default function Gateway({ initialTab = "login" }) {
  const navigate = useNavigate();
  const { login, signup, loginWithGoogle } = useAuth();

  const [tab, setTab] = useState(initialTab);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");

  const tabs = [
    { id: "login", label: "Log-in", description: `${greeting()}! Welcome to HiOSMobile.` },
    { id: "signup", label: "Sign-up", description: "Create your HiAccount to begin your journey with us." },
  ];

  const set = (field) => (value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  // The name and email are kept, for anyone who picked the wrong tab
  const changeTab = (next) => {
    setTab(next);
    setError("");
    setForm((prev) => ({ ...prev, password: "" }));
  };

  // Once signed in, the app takes over from this screen by itself
  const run = async (kind, action) => {
    if (busy) return;
    setBusy(kind);
    setError("");
    try {
      await action();
      navigate("/");
    } catch (err) {
      console.error(`${kind} error:`, err);
      setError(getAuthErrorMessage(err, kind));
    } finally {
      setBusy("");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const email = form.email.trim();
    if (tab === "login") run("login", () => login(email, form.password));
    else run("signup", () => signup(email, form.password, form.name.trim()));
  };

  const google = (
    <GoogleAuthButton
      onClick={() => run("google", loginWithGoogle)}
      disabled={!!busy}
      text={busy === "google" ? "Waiting for Google..." : "Continue with Google"}
      className="hios-google"
    />
  );

  return (
    <main className="container mt-4 mb-5 hios-auth">
      <Pivot
        tabs={tabs}
        value={tab}
        onChange={changeTab}
        className="joinTop metro-anim-list-item delay-1"
      >
        {tab === "login" && (
          <Row className="g-1">
            <Col size={12} md={6}>
              <Card title="Log-in with email" className="joinBottomLeft metro-anim-list-item delay-2">
                <form onSubmit={handleSubmit}>
                  <Fields>
                    <Field
                      label="email address"
                      type="email"
                      autoComplete="username"
                      value={form.email}
                      onChange={set("email")}
                    />
                    <PasswordField
                      autoComplete="current-password"
                      value={form.password}
                      onChange={set("password")}
                    />
                  </Fields>
                  <FormError>{error}</FormError>
                  <SubmitBtn
                    icon="login"
                    text="Continue"
                    sending={busy === "login"}
                    sendingText="Logging in..."
                    disabled={!!busy}
                  />
                </form>
                <button
                  type="button"
                  className="hios-text-btn"
                  onClick={() => navigate("/forgot-password", { state: { email: form.email.trim() } })}
                >
                  Forgot your password?
                </button>
                <h5 className="card-title">or</h5>
                {google}
              </Card>
            </Col>

            <Col size={12} md={6}>
              <Card className="joinBottomRight-mobile metro-anim-list-item delay-3">
                <InfoBubble
                  icon="flare"
                  title="Your HiAccount, for all of HiEnterprises™."
                  className="joinTop"
                >
                  You can do so much with your HiAccount. The sky's (almost) your limit!
                </InfoBubble>
                <InfoBubble
                  icon="shield_with_heart"
                  title="Your details are safe with us."
                  className="joinMiddle"
                >
                  Your HiAccount details are kept encrypted, so not even we can see
                  it. Now that's how privacy and security should be.
                </InfoBubble>
                <InfoBubble
                  icon="lock_person"
                  title="We don't sell your data."
                  className="joinBottom"
                >
                  It's scummy, it's bad for you, it's bad for us, and it's bad
                  practice. So rest assured, your data is in safe hands.
                </InfoBubble>
              </Card>
            </Col>
          </Row>
        )}

        {tab === "signup" && (
          <Row className="g-1">
            <Col size={12} md={6}>
              <Card title="Sign-up with email" className="joinBottomLeft metro-anim-list-item delay-2">
                <form onSubmit={handleSubmit}>
                  <Fields>
                    <Field
                      label="first and last name"
                      autoComplete="name"
                      value={form.name}
                      onChange={set("name")}
                    />
                    <Field
                      label="email address"
                      type="email"
                      autoComplete="username"
                      value={form.email}
                      onChange={set("email")}
                    />
                    <PasswordField
                      label="password (at least 6 characters)"
                      autoComplete="new-password"
                      minLength={6}
                      value={form.password}
                      onChange={set("password")}
                    />
                  </Fields>
                  <FormError>{error}</FormError>
                  <SubmitBtn
                    icon="how_to_reg"
                    text="Create HiAccount"
                    sending={busy === "signup"}
                    sendingText="Creating..."
                    disabled={!!busy}
                  />
                </form>
                <h5 className="card-title mt-4">or</h5>
                {google}
              </Card>
            </Col>

            <Col size={12} md={6}>
              <Card
                title="What can HiOSMobile do?"
                className="joinBottomRight-mobile metro-anim-list-item delay-3"
              >
                <InfoBubble icon="dashboard" title="Your dashboard." className="joinTop">
                  HiOSMobile has a beautiful dashboard for you to see all your HiCafe™
                  info at a glance.
                </InfoBubble>
                <InfoBubble icon="restaurant" title="Your HiCafe™, your way." className="joinMiddle">
                  Browse menus, order ahead, and book tables at The Highland Cafe™
                  and CafeFiesta™.
                </InfoBubble>
                <InfoBubble icon="hotel" title="Your weB&B stays" className="joinMiddle">
                  Manage your hotel reservations, check in digitally, and access
                  your mobile room key.
                </InfoBubble>
                <InfoBubble icon="award_star" title="Rewards with HiRewards™" className="joinBottom">
                  Earn points on every purchase and unlock exclusive discounts
                  across all our locations. When you create a HiAccount, you get
                  access to <i>the</i> best rewards platform on the planet.
                </InfoBubble>
              </Card>
            </Col>
          </Row>
        )}
      </Pivot>
    </main>
  );
}
