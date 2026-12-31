// One help article, at /help/<id>
import React, { useLayoutEffect } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import {
  Card,
  Col,
  InfoBubble,
  JoinedList,
  MenuActionBtn,
  PageHeader,
  Row,
} from "../../../components/HiMaterial";
import { findArticle } from "../../features/help/articles";
import "./help.css";

// Turns **this** into bold
const withBold = (text) =>
  text
    .split("**")
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

export default function Article() {
  const { articleId } = useParams();
  const navigate = useNavigate();
  const article = findArticle(articleId);

  // Start each article at the top, wherever the last page was scrolled to
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById("root")?.scrollTo(0, 0);
  }, [articleId]);

  if (!article) return <Navigate to="/help" replace />;

  const { topic, steps, facts, notes, go } = article;
  const related = topic.articles.filter((other) => other.id !== article.id);

  return (
    <main className="container mt-4 mb-5" key={article.id}>
      <Row>
        <Col size={12}>
          <PageHeader
            title={article.title}
            subtitle={article.intro}
            className="joinTop metro-anim-list-item delay-1"
          />
        </Col>
      </Row>

      <Row className="g-1">
        <Col size={12} md={7}>
          <Card
            title={steps ? "What to do" : "How it works"}
            className="joinBottomLeft metro-anim-list-item delay-2"
          >
            {steps && (
              <ol className="hios-article-steps">
                {steps.map((step) => (
                  <li key={step}>
                    <span>{withBold(step)}</span>
                  </li>
                ))}
              </ol>
            )}

            {facts && (
              <dl className="hios-article-facts">
                {facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <JoinedList>
              {go && (
                <MenuActionBtn
                  icon="arrow_forward"
                  text={go.label}
                  onClick={() =>
                    navigate(go.path, {
                      state: go.tab ? { initialTab: go.tab } : undefined,
                    })
                  }
                />
              )}
              {notes && (
                <InfoBubble
                  icon="info"
                  title="good to know"
                  className="hios-article-note"
                >
                  {notes.map((note) => (
                    <p key={note}>{withBold(note)}</p>
                  ))}
                </InfoBubble>
              )}
            </JoinedList>
          </Card>
        </Col>

        <Col size={12} md={5}>
          <Card
            title={`More about ${topic.title}`}
            className="joinBottomRight-mobile metro-anim-list-item delay-3"
          >
            <JoinedList>
              {related.map((other) => (
                <MenuActionBtn
                  key={other.id}
                  icon={other.icon}
                  text={other.title}
                  onClick={() => navigate(`/help/${other.id}`)}
                />
              ))}
              <MenuActionBtn
                icon="help"
                text="All help"
                onClick={() => navigate("/help")}
              />
            </JoinedList>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
