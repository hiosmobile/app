// src/pages/HiRewards.jsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import {
  arrayUnion,
  doc,
  increment,
  onSnapshot,
  runTransaction,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  Card,
  Col,
  InfoBubble,
  JoinedList,
  MenuActionBtn,
  Modal,
  PageHeader,
  ProgressDots,
  RippleButton,
  Row,
  SubNavPills,
} from "../../components/HiMaterial";
import { RewardsCodeWidget, PointsBalanceWidget } from "../../components/Widgets";
import { openFrom } from "../features/liveTiles/openTile";
import OfferCard from "../features/rewards/OfferCard";
import { useAuth } from "../AuthContext";
import {
  fetchOffersByLabel,
  hasOfferEnded,
  parseOfferExpiryMs,
} from "../services/offers";
import { STARTING_POINTS } from "../services/points";

const DAY_MS = 24 * 60 * 60 * 1000;
const EXPIRED_AT_FIRST = 5;

const usedIds = (data) =>
  data.redeemedOfferIds || (data.redeemedOffers || []).map((o) => o.id);

// Problems worth explaining, as opposed to the connection dropping
class RedeemError extends Error {}

export default function Rewards() {
  const navigate = useNavigate();
  const location = useLocation();
  const passRef = useRef(null);
  const offersRef = useRef(null);
  const { currentUser } = useAuth();
  const uid = currentUser?.uid;
  const membershipCode = uid
    ? uid.slice(0, 10).toUpperCase()
    : "490020-384380-3842992-9";

  const [profile, setProfile] = useState(null); // null until it loads
  const [offers, setOffers] = useState({ status: "loading", active: [], expired: [] });
  const [activeTab, setActiveTab] = useState("active");
  const [showAllExpired, setShowAllExpired] = useState(false);

  const [redeemOffer, setRedeemOffer] = useState(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState("");
  const [redeemSuccess, setRedeemSuccess] = useState(false);

  // Listens, so points from an order or another device show up by themselves
  useEffect(() => {
    if (!uid) return;
    const userRef = doc(db, "users", uid);

    const fillGaps = async (data) => {
      const updates = {};
      if (data.rewardPoints === undefined) updates.rewardPoints = STARTING_POINTS;
      if (!data.membershipCode) updates.membershipCode = membershipCode;
      if (Object.keys(updates).length > 0) {
        await setDoc(userRef, updates, { merge: true });
      }
    };

    let checked = false;
    return onSnapshot(
      userRef,
      (snap) => {
        const data = snap.exists() ? snap.data() : {};
        setProfile(data);
        // A cached copy can be missing things the server has, so wait for the real one
        if (!checked && !snap.metadata.fromCache) {
          checked = true;
          fillGaps(data).catch((err) =>
            console.error("Error setting up rewards:", err)
          );
        }
      },
      (err) => console.error("Error loading rewards:", err)
    );
  }, [uid, membershipCode]);

  // The offers tile and links to ?tab=offers go straight to the offers, which
  // are further down on a phone
  const fromOffers =
    location.state?.from === "offers" || location.search === "?tab=offers";
  useEffect(() => {
    if (!fromOffers || window.innerWidth >= 768) return;
    // Waits for the nav bar, which scrolls each new page to the top
    const timer = setTimeout(
      () => offersRef.current?.scrollIntoView({ behavior: "instant" }),
      30
    );
    return () => clearTimeout(timer);
  }, [fromOffers]);

  const loadOffers = useCallback(async () => {
    try {
      const [active, expired] = await Promise.all([
        fetchOffersByLabel("active-offer"),
        fetchOffersByLabel("expired-offer"),
      ]);
      // An offer can run out before anyone relabels its post
      setOffers({
        status: "ready",
        active: active.filter((offer) => !hasOfferEnded(offer)),
        expired: [...active.filter((offer) => hasOfferEnded(offer)), ...expired],
      });
    } catch (err) {
      console.error("Failed to load offers:", err);
      setOffers({ status: "error", active: [], expired: [] });
    }
  }, []);

  useEffect(() => {
    loadOffers();
  }, [loadOffers]);

  const retry = () => {
    setOffers({ status: "loading", active: [], expired: [] });
    loadOffers();
  };

  const points = profile ? Number(profile.rewardPoints ?? STARTING_POINTS) : null;
  const used = new Set(profile ? usedIds(profile) : []);

  const isOnCard = (id) =>
    (profile?.redeemedOffers || []).some(
      (o) => o.id === id && Date.parse(o.cardExpiresAt) > Date.now()
    );

  // Ones you can still add come first
  const activeOffers = [...offers.active].sort(
    (a, b) => used.has(a.id) - used.has(b.id)
  );
  const nextOffer =
    points === null
      ? null
      : offers.active
          .filter((offer) => !used.has(offer.id) && offer.points > points)
          .sort((a, b) => a.points - b.points)[0] || null;

  const shownExpired = showAllExpired
    ? offers.expired
    : offers.expired.slice(0, EXPIRED_AT_FIRST);

  const openRedeem = (offer) => {
    setRedeemOffer(offer);
    setRedeemError("");
    setRedeemSuccess(false);
  };

  const closeRedeem = () => {
    if (!isRedeeming) setRedeemOffer(null);
  };

  const confirmRedeem = async () => {
    if (!redeemOffer || !uid || isRedeeming) return;
    setIsRedeeming(true);
    setRedeemError("");

    try {
      const userRef = doc(db, "users", uid);

      // Checks the saved balance, so two devices can't spend the same points
      await runTransaction(db, async (transaction) => {
        const snap = await transaction.get(userRef);
        const data = snap.exists() ? snap.data() : {};
        const balance = Number(data.rewardPoints ?? 0);

        if (hasOfferEnded(redeemOffer)) {
          throw new RedeemError("this offer has just ended.");
        }
        if (usedIds(data).includes(redeemOffer.id)) {
          throw new RedeemError("you've already had this offer.");
        }
        if (balance < redeemOffer.points) {
          throw new RedeemError(
            `you need ${redeemOffer.points - balance} more points for this offer.`
          );
        }

        const now = Date.now();
        const offerEnds = parseOfferExpiryMs(redeemOffer.expiryInfo) ?? Infinity;

        transaction.update(userRef, {
          rewardPoints: increment(-redeemOffer.points),
          redeemedOfferIds: arrayUnion(redeemOffer.id),
          redeemedOffers: arrayUnion({
            id: redeemOffer.id,
            title: redeemOffer.title,
            points: redeemOffer.points,
            expiryInfo: redeemOffer.expiryInfo,
            redeemedAt: new Date(now).toISOString(),
            cardExpiresAt: new Date(Math.min(now + DAY_MS, offerEnds)).toISOString(),
          }),
        });
      });

      setRedeemSuccess(true);
    } catch (err) {
      if (!(err instanceof RedeemError)) console.error("Redeem failed:", err);
      setRedeemError(
        err instanceof RedeemError
          ? err.message
          : "that didn't go through. check your connection and try again."
      );
    } finally {
      setIsRedeeming(false);
    }
  };

  const messageCard = (icon, title, text, action) => (
    <Card className="joinMiddle text-center py-4 metro-anim-list-item delay-4">
      <span className="material-symbols-sharp" style={{ fontSize: "var(--icon-large)" }}>
        {icon}
      </span>
      <h2 className="card-title mt-3">{title}</h2>
      <p className="card-text mb-0">{text}</p>
      {action}
    </Card>
  );

  const renderActive = () =>
    activeOffers.length === 0
      ? messageCard("local_offer", "no active offers", "check back later for new rewards!")
      : activeOffers.map((offer, index) => (
          <OfferCard
            key={offer.id}
            offer={offer}
            points={points}
            used={used.has(offer.id)}
            onCard={isOnCard(offer.id)}
            onAdd={openRedeem}
            className={`joinMiddle metro-anim-list-item delay-${Math.min(index + 4, 7)}`}
          />
        ));

  const renderExpired = () =>
    offers.expired.length === 0 ? (
      messageCard("history", "no expired offers", "they'll be listed here once they end.")
    ) : (
      <Card className="joinMiddle metro-anim-list-item delay-4">
        <JoinedList>
          {shownExpired.map((offer) => (
            <InfoBubble key={offer.id} title={offer.title.toLowerCase()}>
              {offer.description}
              <div className="mt-2">ended {offer.expiryInfo}</div>
            </InfoBubble>
          ))}
          {offers.expired.length > EXPIRED_AT_FIRST && (
            <MenuActionBtn
              icon={showAllExpired ? "expand_less" : "expand_more"}
              text={
                showAllExpired
                  ? "show fewer"
                  : `show ${offers.expired.length - EXPIRED_AT_FIRST} more`
              }
              onClick={() => setShowAllExpired(!showAllExpired)}
            />
          )}
        </JoinedList>
      </Card>
    );

  return (
    <>
      <main className="container mt-4 mb-5">
        <Row>
          <Col size={12}>
            <PageHeader
              title="Rewards"
              subtitle="Get rewarded for visiting and spending money at our awesome brands!"
              className="joinTop metro-anim-list-item delay-1"
            />
          </Col>
        </Row>

        <Row>
          <Col size={12}>
            <PointsBalanceWidget
              points={points}
              nextOffer={nextOffer}
              className="joinMiddle metro-anim-list-item delay-2"
            />
          </Col>
        </Row>

        <Row className="g-1">
          <Col size={12} md={6}>
            <div ref={passRef}>
              <RewardsCodeWidget
                code={profile?.membershipCode || membershipCode}
                redeemedOffers={profile?.redeemedOffers || []}
                className="joinBottomLeft metro-anim-list-item delay-3"
                onOpen={() =>
                  openFrom(passRef.current, "qr_code_2", () => navigate("/pass"))
                }
              />
            </div>
          </Col>

          <Col size={12} md={6}>
            <div ref={offersRef} />
            <Card
              className="rightColJoinTop metro-anim-list-item delay-3"
              bodyClass="p-2"
            >
              <SubNavPills
                tabs={[
                  { id: "active", label: `active offers (${offers.active.length})` },
                  { id: "expired", label: `expired (${offers.expired.length})` },
                ]}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
              />
            </Card>

            {offers.status === "loading" ? (
              <Card className="joinMiddle text-center py-5 metro-anim-list-item delay-4">
                <ProgressDots />
              </Card>
            ) : offers.status === "error" ? (
              messageCard(
                "cloud_off",
                "couldn't load the offers",
                "your points and pass still work.",
                <MenuActionBtn
                  icon="refresh"
                  text="try again"
                  className="full m-0 mt-3"
                  onClick={retry}
                />
              )
            ) : activeTab === "active" ? (
              renderActive()
            ) : (
              renderExpired()
            )}

            <Card
              title="Earn more points"
              className="joinBottomRight-mobile metro-anim-list-item delay-5"
            >
              <JoinedList>
                <MenuActionBtn
                  icon="room_service"
                  text="Order food: 2 pts per £1"
                  onClick={() =>
                    navigate("/restaurant/hicafe", { state: { initialTab: "menu" } })
                  }
                />
                <MenuActionBtn
                  icon="table_restaurant"
                  text="Book a table: 20 pts"
                  onClick={() =>
                    navigate("/restaurant/hicafe", { state: { initialTab: "book" } })
                  }
                />
                <MenuActionBtn
                  icon="help"
                  text="How to spend them"
                  onClick={() => navigate("/help/spend-points")}
                />
              </JoinedList>
            </Card>
          </Col>
        </Row>
      </main>

      {createPortal(
        <Modal
          isOpen={!!redeemOffer}
          title={redeemSuccess ? "On your card" : "Add to your card"}
          appName="rewards"
          onClose={closeRedeem}
        >
          {redeemSuccess ? (
            <div className="text-center py-3">
              <span
                className="material-symbols-sharp"
                style={{ fontSize: "var(--icon-large)", color: "var(--primary)" }}
              >
                check_circle
              </span>
              <h3 className="mt-3 mb-2">added to your card!</h3>
              <p className="mb-4">show your member pass when you visit to claim it.</p>
              <MenuActionBtn
                icon="done"
                onClick={closeRedeem}
                text="got it"
                className="full m-0"
              />
            </div>
          ) : (
            <>
              <InfoBubble
                className="full m-0 mb-3"
                title={redeemOffer?.title?.toLowerCase()}
              >
                this costs <strong>{redeemOffer?.points} points</strong>, leaving you
                with {Math.max((points ?? 0) - (redeemOffer?.points ?? 0), 0)}. you'll
                have 24 hours to use it, or until the offer ends if that's sooner, and
                you can only use it once.
              </InfoBubble>

              {redeemError && (
                <div className="infoBubble red text-start mb-3 m-0" role="alert">
                  {redeemError}
                </div>
              )}

              <div className="d-flex gap-1 mt-3">
                <RippleButton
                  type="button"
                  className="metro-list-btn flex-grow-1 m-0 joinLeft justify-content-center"
                  onClick={closeRedeem}
                  disabled={isRedeeming}
                >
                  <span className="button-text">cancel</span>
                </RippleButton>
                <RippleButton
                  type="button"
                  className="metro-list-btn flex-grow-1 m-0 joinRight justify-content-center"
                  style={{
                    backgroundColor: "var(--primary)",
                    color: "var(--onPrimary)",
                  }}
                  onClick={confirmRedeem}
                  disabled={isRedeeming}
                >
                  <span className="button-text">
                    {isRedeeming ? "adding..." : "confirm"}
                  </span>
                </RippleButton>
              </div>
            </>
          )}
        </Modal>,
        document.body
      )}
    </>
  );
}
