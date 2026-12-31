// The help centre's front page. The articles are in features/help.
import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Card,
  Col,
  InfoBubble,
  JoinedList,
  MenuActionBtn,
  PageHeader,
  Row,
  TextInput,
} from "../../components/HiMaterial";
import { TOPICS, searchArticles } from "../features/help/articles";
import "./help/help.css";

// Split so the two columns come out about the same height
const LEFT = ["eating", "rewards"];
const leftTopics = TOPICS.filter((topic) => LEFT.includes(topic.id));
const rightTopics = TOPICS.filter((topic) => !LEFT.includes(topic.id));

export default function NewHelpCenter() {
  const navigate = useNavigate();

  // Kept in the address, so going back from an article keeps the search
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const searching = query.trim() !== "";
  const results = searching ? searchArticles(query) : [];

  const search = (value) =>
    setParams(value ? { q: value } : {}, { replace: true });

  const articleButtons = (articles) => (
    <JoinedList>
      {articles.map((article) => (
        <MenuActionBtn
          key={article.id}
          icon={article.icon}
          text={article.title}
          onClick={() => navigate(`/help/${article.id}`)}
        />
      ))}
    </JoinedList>
  );

  const topicCard = (topic, className) => (
    <Card
      key={topic.id}
      title={topic.title}
      className={`${className} metro-anim-list-item`}
    >
      {articleButtons(topic.articles)}
    </Card>
  );

  const moreHelp = (className) => (
    <Card title="More help" className={`${className} metro-anim-list-item`}>
      <JoinedList>
        <MenuActionBtn
          icon="feedback"
          text="Send us a message"
          onClick={() => navigate("/help/feedback")}
        />
        <MenuActionBtn
          icon="history"
          text="Old help center"
          onClick={() => navigate("/help/legacy")}
        />
      </JoinedList>
    </Card>
  );

  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <PageHeader
            title="Help"
            subtitle="What do you need a hand with?"
            className="joinTop metro-anim-list-item delay-1"
          />
        </Col>
      </Row>

      <Row>
        <Col size={12}>
          <Card className="joinMiddle metro-anim-list-item delay-2">
            <form
              className="hios-help-search"
              role="search"
              onSubmit={(e) => e.preventDefault()}
            >
              <TextInput
                type="search"
                aria-label="Search help"
                placeholder="search help"
                autoComplete="off"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
              <span className="material-symbols-rounded" aria-hidden="true">
                search
              </span>
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => search("")}
                >
                  <span className="material-symbols-rounded" aria-hidden="true">
                    close
                  </span>
                </button>
              )}
            </form>
          </Card>
        </Col>
      </Row>

      {searching ? (
        <Row>
          <Col size={12}>
            <Card
              className="joinMiddle"
              title={results.length === 1 ? "1 answer" : `${results.length} answers`}
            >
              {results.length > 0 ? (
                articleButtons(results)
              ) : (
                <InfoBubble
                  icon="search_off"
                  title="nothing found"
                  className="full m-0"
                >
                  We don't have anything on “{query.trim()}”. Try a different
                  word, or send us a message below.
                </InfoBubble>
              )}
            </Card>
            {moreHelp("joinBottom")}
          </Col>
        </Row>
      ) : (
        <Row className="g-1">
          <Col size={12} md={6}>
            {leftTopics.map((topic) => topicCard(topic, "joinMiddle delay-3"))}
            {moreHelp("joinBottomLeft delay-4")}
          </Col>
          <Col size={12} md={6}>
            {rightTopics.map((topic, index) =>
              topicCard(
                topic,
                index === 0
                  ? "rightColJoinTop delay-3"
                  : index === rightTopics.length - 1
                  ? "joinBottomRight-mobile delay-5"
                  : "joinMiddle delay-4"
              )
            )}
          </Col>
        </Row>
      )}
    </main>
  );
}
