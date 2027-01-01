// The classic home page: two columns of cards
import { useLayoutEffect } from "react";
import { Card, Col, MenuActionBtn, Row } from "../../../design/HiMaterial";
import { WIDGET_REGISTRY } from "../homeLayout";
import HomeCard from "./HomeCard";
import { useCardDrag } from "./useCardDrag";

export default function CardBoard({
  widgets,
  isEditing,
  cardSlide,
  onOpen,
  onAdd,
  onRemove,
  onReorder,
}) {
  const { trackCard, slide } = cardSlide;
  const drag = useCardDrag(onReorder);

  useLayoutEffect(() => {
    slide();
  }, [widgets, slide]);

  const cards = widgets.filter((id) => !WIDGET_REGISTRY[id]?.tileOnly);
  const half = Math.ceil(cards.length / 2);

  if (cards.length === 0) {
    return (
      <Row>
        <Col size={12}>
          <Card className="joinBottom text-center py-5">
            <span
              className="material-symbols-sharp opacity-50 mb-2"
              style={{ fontSize: "var(--icon-large)" }}
            >
              dashboard_customize
            </span>
            <p className="opacity-75 mb-3">your dashboard has no widgets.</p>
            <MenuActionBtn
              icon="add_circle"
              text="add widgets"
              className="full m-0"
              onClick={onAdd}
            />
          </Card>
        </Col>
      </Row>
    );
  }

  const renderColumn = (column, ids, start) => (
    <Col size={12} md={6}>
      {ids.map((id, index) => (
        <HomeCard
          key={id}
          id={id}
          column={column}
          index={index}
          total={ids.length}
          order={start + index}
          isEditing={isEditing}
          drag={drag}
          trackCard={trackCard}
          onOpen={onOpen}
          onRemove={onRemove}
        />
      ))}
    </Col>
  );

  return (
    <Row className="g-1">
      {renderColumn("left", cards.slice(0, half), 0)}
      {renderColumn("right", cards.slice(half), half)}
    </Row>
  );
}
