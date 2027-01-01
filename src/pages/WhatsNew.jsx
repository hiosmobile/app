// src/pages/WhatsNew.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Col,
  MenuActionBtn,
  PageHeader,
  Row,
} from "../../components/HiMaterial";
import { WHATS_NEW } from "../data/whatsNew";
import { APP_VERSION } from "../utils/version";
import "./whatsNew.css";

export default function WhatsNew() {
  const navigate = useNavigate();
  const { title, intro, items } = WHATS_NEW;
  const half = Math.ceil(items.length / 2);

  const renderItem = (item, index, list, isRight) => {
    const isLast = index === list.length - 1;
    const join = isLast
      ? isRight
        ? "joinBottomRight"
        : "joinBottomLeft"
      : isRight && index === 0
      ? "rightColJoinTop"
      : "joinMiddle";
    return (
      <Card
        key={item.title}
        className={`${join} metro-anim-list-item delay-${index + 2}`}
      >
        <div className="hios-new">
          <span className="material-symbols-sharp" aria-hidden="true">
            {item.icon}
          </span>
          <div>
            <h2 className="card-title">{item.title}</h2>
            <p className="card-text">{item.text}</p>
          </div>
        </div>
        {item.go && (
          <MenuActionBtn
            icon="arrow_forward"
            text={item.go.label}
            className="full m-0 mt-3"
            onClick={() => navigate(item.go.path)}
          />
        )}
      </Card>
    );
  };

  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <PageHeader
            title={title}
            subtitle={`${intro} This is version ${APP_VERSION}.`}
            className="joinTop metro-anim-list-item delay-1"
          />
        </Col>
      </Row>

      <Row className="g-1">
        <Col size={12} md={6}>
          {items.slice(0, half).map((item, i, list) => renderItem(item, i, list, false))}
        </Col>
        <Col size={12} md={6}>
          {items.slice(half).map((item, i, list) => renderItem(item, i, list, true))}
        </Col>
      </Row>
    </main>
  );
}
