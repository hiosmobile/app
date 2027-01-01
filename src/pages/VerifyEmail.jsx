// Shown to anyone signed in who hasn't tapped the link in their email yet
import React, { useState } from "react";
import { Card, JoinedList, MenuActionBtn, PageHeader } from "../../components/HiMaterial";
import { FormError } from "../../components/forms/FormKit";
import { useAuth } from "../AuthContext";
import { getAuthErrorMessage } from "../utils/authErrors";
import "./auth.css";

export default function VerifyEmail() {
  const { currentUser, logout, refreshUser, resendVerification } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [sentAgain, setSentAgain] = useState(false);

  const run = async (kind, action) => {
    if (busy) return;
    setBusy(kind);
    setError("");
    try {
      await action();
    } catch (err) {
      console.error(`${kind} error:`, err);
      setError(getAuthErrorMessage(err));
    } finally {
      setBusy("");
    }
  };

  // Once it's verified, the app takes over from this screen by itself
  const check = () =>
    run("check", async () => {
      if (!(await refreshUser())) {
        setError("It isn't verified yet. Tap the link in the email, then try again.");
      }
    });

  const resend = () =>
    run("resend", async () => {
      await resendVerification();
      setSentAgain(true);
    });

  return (
    <main className="container mt-4 mb-5 hios-auth">
      <PageHeader
        title="Verify your email"
        subtitle="One last thing before you come in."
        className="joinTop metro-anim-list-item delay-1"
      />
      <Card className="joinBottom metro-anim-list-item delay-2" bodyClass="text-start">
        <p>
          Please tap the link we sent to <strong>{currentUser.email}</strong> to
          activate your HiAccount.
        </p>
        <p className="mb-4">
          If it's "not there", it is -- just look in your spam folder. Let's not
          be lazy.
        </p>
        <FormError>{error}</FormError>
        <JoinedList>
          <MenuActionBtn
            icon="check_circle"
            text={busy === "check" ? "Checking..." : "I've tapped the link"}
            className="hios-submit"
            disabled={!!busy}
            onClick={check}
          />
          <MenuActionBtn
            icon="send"
            text={busy === "resend" ? "Sending..." : sentAgain ? "Sent again" : "Send it again"}
            disabled={!!busy || sentAgain}
            onClick={resend}
          />
          <MenuActionBtn icon="arrow_back" text="Back to log-in page" onClick={logout} />
        </JoinedList>
      </Card>
    </main>
  );
}
