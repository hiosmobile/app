// One offer on the rewards page
import React from "react";
import {
  Card,
  InfoBubble,
  MenuActionBtn,
} from "../../../components/HiMaterial";
import { describeOfferEnd } from "../../services/offers";

export default function OfferCard({
  offer,
  points,
  used,
  onCard,
  onAdd,
  className = "",
}) {
  const cost = offer.points;
  const canAdd = cost !== null && !used;
  const short = canAdd && points !== null ? Math.max(cost - points, 0) : 0;

  return (
    <Card className={className} title={offer.title.toLowerCase()}>
      <p
        className="mb-3 text-start"
        style={{ whiteSpace: "pre-line", fontSize: "var(--text-body)", lineHeight: 1.6 }}
      >
        {offer.description}
      </p>

      {used ? (
        <InfoBubble
          icon={onCard ? "verified" : "check_circle"}
          title={onCard ? "on your card now" : "you've already had this one"}
          className="full m-0"
        />
      ) : (
        <InfoBubble
          icon="schedule"
          title={describeOfferEnd(offer)}
          className={`${canAdd ? "joinTop" : "full"} m-0`}
        >
          {offer.expiryInfo}
        </InfoBubble>
      )}

      {canAdd && (
        <MenuActionBtn
          icon={short > 0 ? "lock" : "local_activity"}
          text={
            short > 0
              ? `${short} more pts needed`
              : cost > 0
              ? `add to card for ${cost} pts`
              : "add to card for free"
          }
          className="joinBottom m-0"
          disabled={points === null || short > 0}
          onClick={() => onAdd(offer)}
        />
      )}
    </Card>
  );
}
