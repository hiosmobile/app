import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Col,
  InfoBubble,
  JoinedList,
  MenuActionBtn,
  PageHeader,
  ProgressDots,
  Row,
} from "../../design/HiMaterial";
import {
  APP_BUILT,
  APP_VERSION,
  fetchLiveVersion,
  isNewer,
} from "./version";
import { updateApp } from "../../app/offline/keepOffline";

const GIVE_UP_MS = 10000;

const longDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function Updates() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("checking");
  const [live, setLive] = useState(null);
  const [updating, setUpdating] = useState(false);

  // Each press of "check again" starts a new check
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort("slow"), GIVE_UP_MS);
    fetchLiveVersion(controller.signal)
      .then((found) => {
        setLive(found);
        setStatus(isNewer(found) ? "update" : "latest");
      })
      .catch((err) => {
        if (controller.signal.reason === "left") return;
        console.error("Couldn't check for updates:", err);
        setStatus("error");
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort("left");
    };
  }, [attempt]);

  const checkAgain = () => {
    setStatus("checking");
    setAttempt((n) => n + 1);
  };

  const result = {
    latest: {
      icon: "check_circle",
      title: "you're up to date",
      text: "this is the newest version.",
    },
    update: {
      icon: "system_update",
      title: "there's an update",
      text:
        live?.version === APP_VERSION
          ? `small changes to version ${APP_VERSION}, from ${longDate(live.built)}.`
          : `version ${live?.version} is ready.`,
    },
    error: {
      icon: "cloud_off",
      title: "couldn't check for updates",
      text: "check your connection and try again.",
    },
  }[status];

  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <PageHeader
            title="Updates"
            subtitle="See which version you have, and get the newest one."
            className="joinTop metro-anim-list-item delay-1"
          />
        </Col>
      </Row>

      <Row className="g-1">
        <Col size={12} md={6}>
          <Card
            title="Your version"
            className="joinBottomLeft metro-anim-list-item delay-2"
          >
            <InfoBubble
              icon="new_releases"
              title={APP_VERSION}
              className="full m-0 mb-2"
            >
              from {longDate(APP_BUILT)}
            </InfoBubble>
            {result ? (
              <InfoBubble
                icon={result.icon}
                title={result.title}
                className="full m-0"
              >
                {result.text}
              </InfoBubble>
            ) : (
              <div className="py-4">
                <ProgressDots label="Checking for updates" />
              </div>
            )}
          </Card>
        </Col>

        <Col size={12} md={6}>
          <Card
            title="What to do next"
            className="joinBottomRight metro-anim-list-item delay-3"
          >
            <JoinedList>
              {status === "update" && (
                <MenuActionBtn
                  icon="download"
                  text={updating ? "Updating..." : "Update now"}
                  disabled={updating}
                  onClick={() => {
                    setUpdating(true);
                    updateApp();
                  }}
                />
              )}
              <MenuActionBtn
                icon="sync"
                text="Check again"
                disabled={status === "checking"}
                onClick={checkAgain}
              />
              <MenuActionBtn
                icon="format_list_bulleted"
                text="What's new"
                onClick={() => navigate("/whats-new")}
              />
            </JoinedList>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
