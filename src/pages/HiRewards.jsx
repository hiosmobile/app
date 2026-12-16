// src/pages/HiRewards.jsx
import React, { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import {
  doc,
  getDoc,
  updateDoc,
  setDoc,
  increment,
  arrayUnion,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  Card,
  RippleButton,
  PageHeader,
  Row,
  Col,
  InfoBubble,
  Modal,
  MenuActionBtn,
} from "../../components/HiMaterial";

import { RewardsCodeWidget, PointsBalanceWidget } from "../../components/Widgets";
import frameImg from "../assets/media/frame.png";
import { useAuth } from "../AuthContext";

function parseOfferExpiryMs(expiryStr) {
  if (!expiryStr || typeof expiryStr !== "string") return null;
  const trimmed = expiryStr.trim();

  const ukMatch = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (ukMatch) {
    const [, day, month, year] = ukMatch;
    const d = new Date(Number(year), Number(month) - 1, Number(day), 23, 59, 59, 999);
    return isNaN(d.getTime()) ? null : d.getTime();
  }

  const isoDateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoDateOnly) {
    const [, year, month, day] = isoDateOnly;
    const d = new Date(Number(year), Number(month) - 1, Number(day), 23, 59, 59, 999);
    return isNaN(d.getTime()) ? null : d.getTime();
  }

  const parsed = Date.parse(trimmed);
  if (!isNaN(parsed)) {
    const d = new Date(parsed);
    if (d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0) {
      d.setHours(23, 59, 59, 999);
    }
    return d.getTime();
  }

  return null;
}

export default function Rewards() {
  const [activeOffers, setActiveOffers] = useState([]);
  const [expiredOffers, setExpiredOffers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("active");

  const [redeemOffer, setRedeemOffer] = useState(null);
  const [userPoints, setUserPoints] = useState(0);
  const [redeemedOffers, setRedeemedOffers] = useState([]);
  const [redeemedOfferIds, setRedeemedOfferIds] = useState([]);
  const [qrImageSrc, setQrImageSrc] = useState(frameImg);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState("");
  const [redeemSuccess, setRedeemSuccess] = useState(false);

  const { currentUser } = useAuth();

  const membershipCode = currentUser?.uid
    ? currentUser.uid.slice(0, 10).toUpperCase()
    : "490020-384380-3842992-9";

  const BLOG_ID = "8654667946288784337";
  const API_KEY = import.meta.env.VITE_BLOGGER_API_KEY || "";

  useEffect(() => {
    fetchOffers();
    syncUserRewardsProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const syncUserRewardsProfile = async () => {
    if (!currentUser?.uid) {
      setQrImageSrc(frameImg);
      setRedeemedOffers([]);
      setRedeemedOfferIds([]);
      return;
    }

    try {
      const userRef = doc(db, "users", currentUser.uid);
      const userSnap = await getDoc(userRef);
      const data = userSnap.exists() ? userSnap.data() : {};

      const updates = {};
      let resolvedPoints = 50;

      if (data.rewardPoints !== undefined) {
        resolvedPoints = data.rewardPoints;
      } else {
        updates.rewardPoints = 50;
      }

      if (!data.membershipCode) {
        updates.membershipCode = membershipCode;
      }

      let resolvedQr = data.rewardsQrDataUrl;
      if (!resolvedQr) {
        resolvedQr = await QRCode.toDataURL(`HIREWARDS:${membershipCode}`, {
          width: 320,
          margin: 2,
          errorCorrectionLevel: "M",
          color: {
            dark: "#0b192c",
            light: "#ffffff",
          },
        });
        updates.rewardsQrDataUrl = resolvedQr;
      }

      const savedOffers = Array.isArray(data.redeemedOffers) ? data.redeemedOffers : [];
      const savedIds = Array.isArray(data.redeemedOfferIds)
        ? data.redeemedOfferIds
        : savedOffers.map((o) => o.id);

      if (Object.keys(updates).length > 0) {
        await setDoc(userRef, updates, { merge: true });
      }

      setUserPoints(resolvedPoints);
      setRedeemedOffers(savedOffers);
      setRedeemedOfferIds(savedIds);
      setQrImageSrc(resolvedQr);
    } catch (err) {
      console.error("Error syncing user rewards profile:", err);
    }
  };

  const fetchOffers = async () => {
    setIsLoading(true);
    setError(null);

    if (!API_KEY) {
      setError("Please configure your Blogger API Key in your .env file.");
      setIsLoading(false);
      return;
    }

    try {
      const [activeData, expiredData] = await Promise.all([
        fetchOffersByLabel("active-offer"),
        fetchOffersByLabel("expired-offer"),
      ]);

      setActiveOffers(sortOffersByDate(activeData));
      setExpiredOffers(sortOffersByDate(expiredData));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchOffersByLabel = async (label) => {
    const url = `https://www.googleapis.com/blogger/v3/blogs/${BLOG_ID}/posts?fetchBodies=true&labels=${label}&maxResults=500&key=${API_KEY}`;
    const response = await fetch(url);

    if (response.ok) {
      const data = await response.json();
      const posts = data.items || [];
      return posts.map(parseBloggerPost);
    } else {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg = errorData?.error?.message || response.statusText;
      throw new Error(`Google API Error: ${errorMsg}`);
    }
  };

  const parseBloggerPost = (post) => {
    const rawContent = post.content || "";
    const textWithNewlines = rawContent
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/div>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n");

    const parsedDoc = new DOMParser().parseFromString(textWithNewlines, "text/html");
    const cleanText = parsedDoc.body.textContent || "";

    const parts = cleanText.split("===DETAILS===");
    const description = parts[0].trim();
    const detailsSection = parts.length > 1 ? parts[1].trim() : "";

    let expiryInfo = "No expiry information.";
    let points = null;
    const postedDate = post.published ? new Date(post.published) : null;

    if (detailsSection) {
      const lines = detailsSection.split("\n");
      lines.forEach((line) => {
        const cleanLine = line.trim().toLowerCase();
        if (cleanLine.startsWith("points:")) {
          const val = parseInt(line.substring(7).trim(), 10);
          if (!isNaN(val)) points = val;
        } else if (cleanLine.startsWith("expires:")) {
          expiryInfo = line.substring(8).trim();
        }
      });
    }

    return {
      id: post.id,
      title: post.title || "No Title",
      description,
      expiryInfo,
      points,
      postedDate,
    };
  };

  const sortOffersByDate = (offers) => {
    return [...offers].sort((a, b) => {
      const timeA = a.postedDate ? a.postedDate.getTime() : 0;
      const timeB = b.postedDate ? b.postedDate.getTime() : 0;
      return timeB - timeA;
    });
  };

  const redeemedIdSet = useMemo(() => new Set(redeemedOfferIds), [redeemedOfferIds]);

  const { dynamicGoal, unlockedOffersCount } = useMemo(() => {
    const unredeemedCosts = activeOffers
      .filter((o) => !redeemedIdSet.has(o.id))
      .map((o) => o.points)
      .filter((p) => typeof p === "number" && p > 0)
      .sort((a, b) => a - b);

    const unlocked = unredeemedCosts.filter((p) => userPoints >= p).length;
    const nextLocked = unredeemedCosts.find((p) => p > userPoints);
    const highestOffer =
      unredeemedCosts.length > 0 ? unredeemedCosts[unredeemedCosts.length - 1] : 100;

    return {
      dynamicGoal: nextLocked || highestOffer,
      unlockedOffersCount: unlocked,
    };
  }, [activeOffers, userPoints, redeemedIdSet]);

  const handleRedeem = (offer) => {
    if (redeemedIdSet.has(offer.id)) return;
    setRedeemOffer(offer);
    setRedeemError("");
    setRedeemSuccess(false);
  };

  const closeRedeemModal = () => {
    setRedeemOffer(null);
    setRedeemError("");
    setRedeemSuccess(false);
  };

  const confirmRedemption = async () => {
    if (!redeemOffer || !currentUser || isRedeeming) return;

    if (redeemedIdSet.has(redeemOffer.id)) {
      setRedeemError("You have already redeemed this offer.");
      return;
    }

    if (userPoints < redeemOffer.points) {
      setRedeemError(`You need ${redeemOffer.points - userPoints} more points to redeem this offer.`);
      return;
    }

    setIsRedeeming(true);
    setRedeemError("");

    try {
      const nowMs = Date.now();
      const twentyFourHoursMs = nowMs + 24 * 60 * 60 * 1000;
      const offerExpiryMs = parseOfferExpiryMs(redeemOffer.expiryInfo);

      const finalCardExpiryMs =
        offerExpiryMs !== null && offerExpiryMs < twentyFourHoursMs
          ? offerExpiryMs
          : twentyFourHoursMs;

      const claimedEntry = {
        id: redeemOffer.id,
        title: redeemOffer.title,
        points: redeemOffer.points,
        expiryInfo: redeemOffer.expiryInfo,
        redeemedAt: new Date(nowMs).toISOString(),
        cardExpiresAt: new Date(finalCardExpiryMs).toISOString(),
      };

      const userRef = doc(db, "users", currentUser.uid);
      await updateDoc(userRef, {
        rewardPoints: increment(-redeemOffer.points),
        redeemedOfferIds: arrayUnion(redeemOffer.id),
        redeemedOffers: arrayUnion(claimedEntry),
      });

      setUserPoints((prev) => prev - redeemOffer.points);
      setRedeemedOfferIds((prev) => [...prev, redeemOffer.id]);
      setRedeemedOffers((prev) => [...prev, claimedEntry]);
      setRedeemSuccess(true);
    } catch {
      setRedeemError("Network error. Could not process redemption.");
    } finally {
      setIsRedeeming(false);
    }
  };

  const renderOfferCard = (offer, isExpired, isLast, index) => {
    const showRedeemButton = offer.points !== null && !isExpired;
    const alreadyRedeemed = redeemedIdSet.has(offer.id);
    const canAfford = userPoints >= offer.points;
    const formattedDate = offer.postedDate ? offer.postedDate.toLocaleDateString("en-GB") : "";

    const joinClass = isLast ? "joinBottomRight" : "joinMiddle";
    const delayNum = Math.min(index + 4, 10);
    const cardClass = `${joinClass} metro-anim-list-item delay-${delayNum}`;

    let btnIcon = "lock";
    let btnText = `need ${offer.points - userPoints} more pts (${offer.points} pts)`;
    if (alreadyRedeemed) {
      btnIcon = "check_circle";
      btnText = "already redeemed";
    } else if (canAfford) {
      btnIcon = "local_activity";
      btnText = `add to rewards card (${offer.points} pts)`;
    }

    return (
      <Card key={offer.id} className={cardClass} title={offer.title.toLowerCase()}>
        <p className="mb-3 text-start opacity-90" style={{ whiteSpace: "pre-line", fontSize: "0.98rem" }}>
          {offer.description}
        </p>

        {isExpired ? (
          <Row className="g-1">
            <Col size={6}>
              <InfoBubble icon="calendar_today" title="posted" className="joinLeft h-100 m-0 text-start">
                {formattedDate || "unknown"}
              </InfoBubble>
            </Col>
            <Col size={6}>
              <InfoBubble icon="history" title="expired" className="joinRight h-100 m-0 text-start">
                {offer.expiryInfo}
              </InfoBubble>
            </Col>
          </Row>
        ) : (
          <>
            <InfoBubble
              icon="schedule"
              title={offer.points !== null ? `expiry · ${offer.points} pts` : "expiry details"}
              className={showRedeemButton ? "joinTop m-0 text-start" : "full m-0 text-start"}
            >
              {offer.expiryInfo}
            </InfoBubble>

            {showRedeemButton && (
              <MenuActionBtn
                icon={btnIcon}
                text={btnText}
                className="joinBottom m-0"
                disabled={alreadyRedeemed || !canAfford}
                onClick={() => !alreadyRedeemed && canAfford && handleRedeem(offer)}
              />
            )}
          </>
        )}
      </Card>
    );
  };

  return (
    <>
      <main className="container mt-4 mb-5">
        {/* Top Hero PageHeader */}
        <Row>
          <Col size={12}>
            <PageHeader
              title="Rewards"
              subtitle="Get rewarded for visiting and spending money at our awesome brands!"
              className="pb-3 joinTop metro-anim-list-item delay-1"
            />
          </Col>
        </Row>

        {/* Full-Width Points Balance Bar (cleanly bridges joinTop header to 50/50 split below) */}
        <Row>
          <Col size={12}>
            <PointsBalanceWidget
              points={userPoints}
              goal={dynamicGoal}
              unlockedCount={unlockedOffersCount}
              className="joinMiddle metro-anim-list-item delay-2"
            />
          </Col>
        </Row>

        {/* Symmetrical 50/50 Two-Column Split: Left = Member Pass | Right = Offers */}
        <Row className="g-1">
          <Col size={12} md={6}>
            <RewardsCodeWidget
              code={membershipCode}
              imageSrc={qrImageSrc}
              redeemedOffers={redeemedOffers}
              className="joinBottomLeft metro-anim-list-item delay-3"
            />
          </Col>

          <Col size={12} md={6}>
            <Card
              className="rightColJoinTop metro-anim-list-item delay-3"
              bodyClass="p-2"
            >
              <div className="sub-nav-pills-header">
                <button
                  type="button"
                  className={`sub-header-tab ripple-button ${activeTab === "active" ? "active" : ""}`}
                  onClick={() => setActiveTab("active")}
                >
                  active offers ({activeOffers.length})
                </button>
                <button
                  type="button"
                  className={`sub-header-tab ripple-button ${activeTab === "expired" ? "active" : ""}`}
                  onClick={() => setActiveTab("expired")}
                >
                  expired ({expiredOffers.length})
                </button>
              </div>
            </Card>

            <div className="tab-content">
              {isLoading ? (
                <Card className="joinBottomRight text-center py-5 metro-anim-list-item delay-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                </Card>
              ) : error ? (
                <Card className="joinBottomRight text-center py-5 metro-anim-list-item delay-4">
                  <span className="material-symbols-rounded" style={{ fontSize: "48px" }}>
                    cloud_off
                  </span>
                  <h2 className="card-title mt-3">connection error</h2>
                  <p className="card-text mx-4">{error}</p>
                  <MenuActionBtn
                    icon="refresh"
                    text="retry"
                    className="full m-0 mt-3"
                    onClick={fetchOffers}
                  />
                </Card>
              ) : (
                <>
                  {activeTab === "active" && (
                    <div>
                      {activeOffers.length === 0 ? (
                        <Card className="joinBottomRight text-center py-5 metro-anim-list-item delay-4">
                          <span className="material-symbols-rounded" style={{ fontSize: "48px" }}>
                            local_offer
                          </span>
                          <h2 className="card-title mt-3">no active offers</h2>
                          <p className="card-text mb-0">check back later for new rewards!</p>
                        </Card>
                      ) : (
                        activeOffers.map((offer, index) =>
                          renderOfferCard(offer, false, index === activeOffers.length - 1, index)
                        )
                      )}
                    </div>
                  )}

                  {activeTab === "expired" && (
                    <div>
                      {expiredOffers.length === 0 ? (
                        <Card className="joinBottomRight text-center py-5 metro-anim-list-item delay-4">
                          <span className="material-symbols-rounded" style={{ fontSize: "48px" }}>
                            local_offer
                          </span>
                          <h2 className="card-title mt-3">no expired offers</h2>
                          <p className="card-text mb-0">you have no expired offers to display.</p>
                        </Card>
                      ) : (
                        expiredOffers.map((offer, index) =>
                          renderOfferCard(offer, true, index === expiredOffers.length - 1, index)
                        )
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </Col>
        </Row>
      </main>

      {typeof document !== "undefined" &&
        createPortal(
          <Modal isOpen={!!redeemOffer} title="Add to Rewards Card" appName="rewards" onClose={closeRedeemModal}>
            {redeemSuccess ? (
              <div className="text-center py-3">
                <span className="material-symbols-rounded" style={{ fontSize: "56px", color: "var(--primary)" }}>
                  check_circle
                </span>
                <h3 className="mt-3 mb-2">added to your card!</h3>
                <p className="mb-4 opacity-85">
                  this offer is now active on your rewards card for up to 24 hours (or until the offer expires).
                </p>
                <MenuActionBtn icon="done" onClick={closeRedeemModal} text="got it" className="full m-0" />
              </div>
            ) : (
              <>
                <InfoBubble className="full m-0 mb-3 text-start" title={redeemOffer?.title?.toLowerCase()}>
                  add this offer to your rewards card for <strong>{redeemOffer?.points} points</strong>? each offer can only be redeemed once and stays active on your card for 24 hours (unless the offer expires sooner).
                </InfoBubble>

                {redeemError && (
                  <div className="infoBubble red text-start mb-3 m-0">
                    {redeemError}
                  </div>
                )}

                <div className="d-flex gap-1 mt-3">
                  <RippleButton
                    type="button"
                    className="metro-list-btn flex-grow-1 m-0 joinLeft justify-content-center"
                    style={{
                      backgroundColor: "var(--secondaryContainer)",
                      color: "var(--onSecondaryContainer)",
                    }}
                    onClick={closeRedeemModal}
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
                    onClick={confirmRedemption}
                    disabled={isRedeeming}
                  >
                    <span className="button-text">{isRedeeming ? "adding..." : "confirm"}</span>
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
