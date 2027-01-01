// The member pass, with the offers on it
import { useEffect, useState } from "react";
import { Card, InfoBubble, MenuActionBtn } from "../../../design/HiMaterial";
import { useAuth } from "../../../shared/AuthContext";
import { readUser, saveUser } from "../../../shared/userDb";
import { offersOnCard, timeLeft } from "../../rewards/cardOffers";
import { useMemberQr } from "../../rewards/useMemberQr";

// `onOpen` adds a button for the full-screen pass
export default function RewardsCodeWidget({
  code,
  redeemedOffers,
  className = "",
  onOpen,
}) {
  const { currentUser } = useAuth();
  const [resolvedCode, setResolvedCode] = useState(
    code || currentUser?.uid?.slice(0, 10).toUpperCase() || ""
  );
  const qr = useMemberQr(resolvedCode);
  const [resolvedOffers, setResolvedOffers] = useState(redeemedOffers || []);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (code) setResolvedCode(code);
    if (redeemedOffers !== undefined) setResolvedOffers(redeemedOffers);
  }, [code, redeemedOffers]);

  useEffect(() => {
    if ((code && redeemedOffers !== undefined) || !currentUser?.uid) return;

    const loadPass = async () => {
      try {
        const data = (await readUser(currentUser.uid)) || {};

        const userCode =
          code || data.membershipCode || currentUser.uid.slice(0, 10).toUpperCase();
        const userOffers =
          redeemedOffers !== undefined
            ? redeemedOffers
            : Array.isArray(data.redeemedOffers)
            ? data.redeemedOffers
            : [];

        if (!data.membershipCode) {
          await saveUser(currentUser.uid, { membershipCode: userCode });
        }

        setResolvedCode(userCode);
        setResolvedOffers(userOffers);
      } catch (err) {
        console.error("Error loading the member pass:", err);
      }
    };

    loadPass();
  }, [code, redeemedOffers, currentUser]);

  const activeCardOffers = offersOnCard(resolvedOffers, nowMs);

  return (
    <Card className={`${className} border-0`} bodyClass="p-0 border-0 d-flex flex-column">
      <div
        style={{
          padding: "16px",
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span
            style={{
              fontSize: "var(--text-title)",
              fontWeight: "300",
              color: "var(--onBackground)",
              letterSpacing: "-0.5px",
              textTransform: "lowercase",
              textAlign: "left",
            }}
          >
            member pass
          </span>
          <span
            style={{
              fontSize: "var(--text-small)",
              fontWeight: "600",
              textTransform: "lowercase",
              color: "var(--primary)",
            }}
          >
            {activeCardOffers.length > 0 &&
              `${activeCardOffers.length} on your card`}
          </span>
        </div>

        <div
          className="d-flex flex-column align-items-center justify-content-center"
          style={{
            backgroundColor: "var(--primaryContainer)",
            padding: "16px",
            borderRadius: "0px",
          }}
        >
          <img
            src={qr || undefined}
            alt="Rewards QR Code"
            className="img-fluid"
            style={{
              width: "100%",
              maxWidth: "160px",
              aspectRatio: "1",
              imageRendering: "pixelated",
              borderRadius: "0px",
              backgroundColor: "#ffffff",
            }}
          />
          <span
            className="mt-2 text-center"
            style={{
              fontSize: "var(--text-body)",
              fontWeight: "600",
              color: "var(--onPrimaryContainer)",
              letterSpacing: "2px",
              fontStyle: "italic",
            }}
          >
            {resolvedCode}
          </span>
        </div>

        {onOpen && (
          <MenuActionBtn
            icon="fullscreen"
            text="show full screen"
            className="full m-0 mt-1"
            onClick={onOpen}
          />
        )}

        {/* Visual InfoBubble stack showing offers currently added to the card */}
        <div className="mt-3 text-start">
          {activeCardOffers.length === 0 ? (
            <p className="m-0" style={{ fontSize: "var(--text-body)", opacity: 0.8 }}>
              scan this when you visit. offers you add show up here.
            </p>
          ) : (
            activeCardOffers.map((offer, idx) => {
              const joinCls =
                activeCardOffers.length === 1
                  ? "full"
                  : idx === 0
                  ? "joinTop"
                  : idx === activeCardOffers.length - 1
                  ? "joinBottom"
                  : "joinMiddle";

              return (
                <InfoBubble
                  key={offer.id || idx}
                  icon="verified"
                  title={offer.title.toLowerCase()}
                  className={`${joinCls} m-0 text-start`}
                >
                  <span className="fw-semibold">
                    {timeLeft(offer, nowMs)}
                  </span>
                  {" · "}show member pass to claim
                </InfoBubble>
              );
            })
          )}
        </div>
      </div>
    </Card>
  );
}
