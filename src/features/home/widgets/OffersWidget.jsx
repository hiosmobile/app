// The first few offers to redeem
import { useNavigate } from "react-router-dom";
import {
  ActionButton,
  InfoBubble,
  JoinedList,
  WidgetCard,
} from "../../../design/HiMaterial";
import { useOffers } from "../../rewards/useOffers";

export default function OffersWidget({ className = "" }) {
  const navigate = useNavigate();
  const { offers, loading, error } = useOffers();

  return (
    <WidgetCard
      title="offers"
      badge={offers.length > 0 ? `${offers.length} available` : null}
      className={className}
    >
      {offers.length === 0 ? (
        <InfoBubble icon="local_activity" className="full m-0 mb-2">
          {loading
            ? "loading offers..."
            : error
            ? "offers couldn't be loaded."
            : "no offers to redeem right now."}
        </InfoBubble>
      ) : (
        <div className="mb-2">
          <JoinedList>
            {offers.slice(0, 3).map((offer) => (
              <InfoBubble key={offer.id} icon="local_activity" title={offer.title}>
                {offer.points !== null && `${offer.points} points · `}
                expires: {offer.expiryInfo}
              </InfoBubble>
            ))}
          </JoinedList>
        </div>
      )}
      <ActionButton onClick={() => navigate("/hirewards")}>
        view and redeem
      </ActionButton>
    </WidgetCard>
  );
}
