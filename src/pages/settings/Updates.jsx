import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import {
  Card,
  Col,
  InfoBubble,
  JoinedList,
  MenuActionBtn,
  PageHeader,
  ProgressDots,
  Row,
} from "../../../components/HiMaterial";
import { fetchNewestRelease, RELEASES_PAGE } from "../../services/releases";
import { openExternalLink } from "../../utils/externalLink";
import { APP_VERSION, compareVersions } from "../../utils/version";

const GIVE_UP_MS = 10000;

const releaseDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function Updates() {
  const navigate = useNavigate();
  const isWeb = !Capacitor.isNativePlatform();
  const [check, setCheck] = useState({ status: "checking", release: null });

  // Each press of "check again" starts a new check
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort("slow"), GIVE_UP_MS);
    fetchNewestRelease(controller.signal)
      .then((release) => setCheck({ status: "ready", release }))
      .catch((err) => {
        if (controller.signal.reason === "left") return;
        console.error("Couldn't check for updates:", err);
        setCheck({ status: "error", release: null });
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort("left");
    };
  }, [attempt]);

  const checkAgain = () => {
    setCheck({ status: "checking", release: null });
    setAttempt((n) => n + 1);
  };

  const { status, release } = check;
  const hasUpdate =
    !isWeb && release && compareVersions(release.version, APP_VERSION) > 0;

  const [icon, title, text] = isWeb
    ? ["language", "you're on the web version", "it updates by itself. reload the page to get the newest one."]
    : status === "error"
    ? ["cloud_off", "couldn't check for updates", "check your connection and try again."]
    : hasUpdate
    ? ["system_update", "there's an update", `version ${release.version} is ready to download.`]
    : ["check_circle", "you're up to date", "there's nothing newer to download."];

  return (
    <main className="container mt-4 mb-5">
      <Row>
        <Col size={12}>
          <PageHeader
            title="Updates"
            subtitle="See which version you have, and whether there's a newer one."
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
            {status === "checking" && !isWeb ? (
              <div className="py-4">
                <ProgressDots label="Checking for updates" />
              </div>
            ) : (
              <InfoBubble icon={icon} title={title} className="full m-0 mb-2">
                {text}
              </InfoBubble>
            )}

            <JoinedList>
              <InfoBubble icon="smartphone" title={APP_VERSION}>
                the version you have
              </InfoBubble>
              <InfoBubble
                icon="android"
                title={
                  status === "checking"
                    ? "checking..."
                    : release?.version || "not known"
                }
              >
                {release
                  ? `newest android release, ${releaseDate(release.date)}`
                  : status === "error"
                  ? "couldn't reach the releases page"
                  : "newest android release"}
              </InfoBubble>
            </JoinedList>
          </Card>
        </Col>

        <Col size={12} md={6}>
          <Card
            title="What to do next"
            className="joinBottomRight metro-anim-list-item delay-3"
          >
            <JoinedList>
              {hasUpdate && (
                <MenuActionBtn
                  icon="download"
                  text="Get the update"
                  onClick={() => openExternalLink(release.url)}
                />
              )}
              {isWeb && (
                <MenuActionBtn
                  icon="refresh"
                  text="Reload the page"
                  onClick={() => window.location.reload()}
                />
              )}
              <MenuActionBtn
                icon="sync"
                text="Check again"
                disabled={status === "checking"}
                onClick={checkAgain}
              />
              <MenuActionBtn
                icon="new_releases"
                text="What's new"
                onClick={() => navigate("/whats-new")}
              />
              <MenuActionBtn
                icon="open_in_new"
                text="All Android releases"
                onClick={() => openExternalLink(RELEASES_PAGE)}
              />
            </JoinedList>
          </Card>
        </Col>
      </Row>
    </main>
  );
}
