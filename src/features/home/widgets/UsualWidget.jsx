// What someone orders most, ready to add to the basket
import { useNavigate } from "react-router-dom";
import {
  ActionButton,
  InfoBubble,
  JoinedList,
  WidgetCard,
} from "../../../design/HiMaterial";
import { useUsualOrder } from "../../ordering/useUsualOrder";

export default function UsualWidget({ className = "" }) {
  const navigate = useNavigate();
  const { usual, loading, error } = useUsualOrder();

  // Fills the basket only; the order is still checked and sent by the user
  const addToBasket = () => {
    localStorage.setItem("hicafe_cart", JSON.stringify(usual.items));
    navigate("/restaurant/hicafe", { state: { initialTab: "order" } });
  };

  return (
    <WidgetCard
      title="my usual"
      badge={usual ? `ordered ${usual.times}×` : null}
      className={className}
    >
      {!usual ? (
        <InfoBubble icon="local_cafe" className="full m-0 mb-2">
          {loading
            ? "finding your usual..."
            : error
            ? "your orders couldn't be loaded."
            : "your most frequent hicafe™ order will appear here."}
        </InfoBubble>
      ) : (
        <>
          <div className="mb-2">
            <JoinedList>
              {usual.items.map((line) => (
                <InfoBubble
                  key={line.lineKey}
                  icon={line.isDrink ? "local_cafe" : "restaurant"}
                  title={`${line.qty}× ${line.name}`}
                >
                  {line.variantLabel}
                </InfoBubble>
              ))}
            </JoinedList>
          </div>
          <p className="small opacity-75 mb-2">this replaces your current basket.</p>
        </>
      )}
      <ActionButton
        onClick={usual ? addToBasket : () => navigate("/restaurant/hicafe")}
      >
        {usual ? "add to basket" : "browse the menu"}
      </ActionButton>
    </WidgetCard>
  );
}
