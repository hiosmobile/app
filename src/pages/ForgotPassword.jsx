import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { Card, PageHeader, Row, Col, InfoBubble } from "../../components/HiMaterial";
import { Field, Fields, FormDone, FormError, SubmitBtn } from "../../components/forms/FormKit";
import { useAuth } from "../AuthContext";
import { getAuthErrorMessage } from "../utils/authErrors";
import "./auth.css";

export default function ForgotPassword() {
  const { resetPassword } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      await resetPassword(email.trim());
      setSentTo(email.trim());
    } catch (err) {
      console.error("Reset password error:", err);
      setError(getAuthErrorMessage(err, "resetPassword"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container mt-4 mb-5 hios-auth">
      <PageHeader
        title="Forgot your password?"
        subtitle="No worries, we'll email you a link to set a new one."
        className="joinTop metro-anim-list-item delay-1"
      />

      <Row className="g-1">
        <Col size={12} md={6}>
          <Card className="joinBottomLeft metro-anim-list-item delay-2">
            {sentTo ? (
              <FormDone
                icon="mark_email_unread"
                title="check your inbox!"
                againText="Send it again"
                onAgain={() => setSentTo("")}
              >
                If {sentTo} has a HiAccount, there's a link on its way. Look in your spam folder too.
              </FormDone>
            ) : (
              <form onSubmit={handleReset}>
                <Fields>
                  <Field
                    label="email address"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(value) => {
                      setEmail(value);
                      setError("");
                    }}
                  />
                </Fields>
                <FormError>{error}</FormError>
                <SubmitBtn icon="send" text="Send reset link" sending={busy} />
              </form>
            )}
          </Card>
        </Col>

        <Col size={12} md={6}>
          <Card className="joinBottomRight-mobile metro-anim-list-item delay-3">
            <InfoBubble icon="digital_wellbeing" title="We've got your back." className="full">
              We'll help you get your account back, and you'll be up and running
              again in no time.
            </InfoBubble>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
