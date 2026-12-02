import React, { useState } from "react";
import {
  Card,
  RippleButton,
  Back,
  PageHeader,
  Row,
  Col,
  TextInput,
  InfoBubble,
} from "../../components/HiMaterial";
import { useAuth } from "../AuthContext";
import { getAuthErrorMessage } from "../utils/authErrors";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { resetPassword } = useAuth();

  const handleReset = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    try {
      await resetPassword(email);
      setMessage(
        "Check your inbox! We have sent you a link to reset your password.",
      );
    } catch (err) {
      console.error("Reset password error:", err);
      setError(getAuthErrorMessage(err, "resetPassword"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main
      className="container mt-4 mb-5"
      style={{
              paddingTop: "var(--statusbar-pad)",
              paddingBottom: "var(--nav-pad-bottom)",
            }}
    >
      <Row>
        <Col size={12}>
          <PageHeader
            title="Forgot your password?"
            subtitle="No worries, we'll help you out. Just follow the steps below."
            className="joinTop pb-3 metro-anim-list-item delay-1"
          />
        </Col>
      </Row>

      <Row className="g-1">
        <Col size={12} md={6}>
          <Card className="joinBottomLeft metro-anim-list-item delay-2">
            {message && (
              <div
                className="infoBubble text-start"
                style={{
                  backgroundColor: "var(--primaryContainer)",
                  color: "var(--onPrimaryContainer)",
                }}
              >
                {message}
              </div>
            )}

            {error && (
              <div
                className="infoBubble text-start"
                style={{
                  backgroundColor: "var(--errorContainer)",
                  color: "var(--onErrorContainer)",
                }}
              >
                {error}
              </div>
            )}

            <form
              onSubmit={handleReset}
              style={{ display: "flex", flexDirection: "column" }}
            >
              <TextInput
                type="email"
                className="joinTop"
                placeholder="email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <RippleButton
                className="metro-list-btn button roundedImage joinBottom"
                type="submit"
                disabled={isLoading}
              >
                <span className="material-symbols-rounded">send</span>
                <span className="button-text">
                  {isLoading ? "Sending..." : "Send Reset Link"}
                </span>
              </RippleButton>
            </form>
          </Card>
        </Col>

        <Col size={12} md={6}>
          <Card className="joinBottomRight-mobile metro-anim-list-item delay-3">
            <InfoBubble
              icon="digital_wellbeing"
              title="We've got your back."
              className="full"
            >
              We'll help you get your account back, and you'll be up and running
              again in no time.
            </InfoBubble>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
