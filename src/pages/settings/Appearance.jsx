import React, { useContext, useState } from "react";
import {
  Pivot,
  InfoBubble,
  Card,
  Switch,
  Dropdown,
  Row,
  Col,
  MenuActionBtn,
  RangeSlider
} from "../../../components/HiMaterial";
import ThemeCarousel from "../../../components/ThemeCarousel";
import { ThemeContext } from "../../../components/ThemeContext";

const landscapeThemes = [
  { value: "default", label: "montenegrin lake" },
  { value: "dobrota", label: "dobrota" },
  { value: "spain", label: "montefrío" },
  { value: "almeria", label: "almeria" },
  { value: "france", label: "terrasson" },
  { value: "turkey", label: "tlos" },
  { value: "morocco", label: "dades gorge" },
  { value: "clouds", label: "cloudy sunrise" },
  { value: "london", label: "tower bridge" },
  { value: "yorkshire", label: "keld" },
  { value: "scotland", label: "knockan crag" },
];

// Add flower wallpaper entries once their .webp files are in assets/backgrounds/,
// with a 640px wide copy of each in assets/backgrounds/small/
const flowerThemes = [
  { value: "rose", label: "rose" },
  { value: "roses", label: "roses" },
  { value: "rhododendron", label: "rhododendron" }
];

export default function Appearance() {
  const {
    backgroundEnabled,
    setBackgroundEnabled,
    acrylicEnabled,
    setAcrylicEnabled,
    glassTint,
    setGlassTint,
    glassTransparency,
    setGlassTransparency,
    glassBlur,
    setGlassBlur,
    glassGrain,
    setGlassGrain,
    autoColor,
    setAutoColor,
    wallpaperTheme,
    setWallpaperTheme,
    genericColor,
    setGenericColor,
    darkModePref,
    setDarkModePref,
  } = useContext(ThemeContext);

  const [activeMainTab, setActiveMainTab] = useState("themes");

  const mainTabs = [
    {
      id: "themes",
      label: "themes",
      description: "pick a theme for hiosmobile from our collections below.",
    },
    {
      id: "advanced",
      label: "advanced",
      description:
        "further customise the look and feel of hiosmobile to your taste below.",
    },
  ];

  const effectiveAuto = backgroundEnabled ? autoColor : false;

  const plainThemes = [
    { value: "default-light", label: "default blue", icon: "palette" },
    { value: "generic-cyan", label: "hiosmobile v1.3", icon: "water_drop" },
    { value: "generic-green", label: "green", icon: "eco" },
    { value: "generic-orange", label: "orange", icon: "local_fire_department" },
  ];

  const wallpaperModeOptions = [
    { value: "auto", label: "auto (match device)" },
    { value: "light", label: "daytime (light)" },
    { value: "dark", label: "nighttime (dark)" },
  ];

  const glassTintOptions = [
    { value: "off", label: "neutral glass (no tint)" },
    { value: "subtle", label: "subtle palette tint" },
    { value: "bold", label: "bold palette tint" },
  ];

  const genericColourOptions = [
    { value: "default-light", label: "blue (default)" },
    { value: "generic-cyan", label: "hiosmobile v1.3 (cyan)" },
    { value: "generic-green", label: "green" },
    { value: "generic-orange", label: "orange" },
  ];

  const handleGlassThemeSelect = (themeValue) => {
    setBackgroundEnabled(true);
    setWallpaperTheme(themeValue);
    setAutoColor(true);
    setAcrylicEnabled(true);
  };

  const handlePlainThemeSelect = (themeValue) => {
    setBackgroundEnabled(false);
    setAcrylicEnabled(false);
    setAutoColor(false);
    setGenericColor(themeValue);
  };

  const getThumbnailUrl = (themeValue) => {
    const basePath = "assets/backgrounds/small/";
    let isDark = false;

    if (darkModePref === "dark") {
      isDark = true;
    } else if (
      darkModePref === "auto" &&
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      isDark = true;
    }

    const themeName = themeValue === "default" ? "backgroundimage" : themeValue;
    return `url('${basePath}${themeName}${isDark ? "-dark.webp" : ".webp"}')`;
  };

  return (
    <main className="container mt-4 mb-5">
      <Pivot
        tabs={mainTabs}
        value={activeMainTab}
        onChange={setActiveMainTab}
        className="mt-1 joinTop metro-anim-list-item delay-1"
      >
        {activeMainTab === "themes" && (
          <div className="fade show active">
            <Row className="mb-1 g-1">
              <Col size={12} md={6}>
                <ThemeCarousel
                  title="landscapes"
                  packKey="landscapes"
                  themes={landscapeThemes}
                  activeValue={wallpaperTheme}
                  isEnabled={backgroundEnabled}
                  onSelect={handleGlassThemeSelect}
                  getThumbnailUrl={getThumbnailUrl}
                  cardClassName="joinMiddle"
                  delayClass="metro-anim-list-item delay-3"
                  activeTab={activeMainTab}
                />
              </Col>

              <Col size={12} md={6}>
                <ThemeCarousel
                  title="flowers"
                  packKey="flowers"
                  themes={flowerThemes}
                  activeValue={wallpaperTheme}
                  isEnabled={backgroundEnabled}
                  onSelect={handleGlassThemeSelect}
                  getThumbnailUrl={getThumbnailUrl}
                  cardClassName="joinMiddle"
                  delayClass="metro-anim-list-item delay-4"
                  activeTab={activeMainTab}
                />
              </Col>
            </Row>

            <Card
              className="joinBottom metro-anim-list-item delay-5 text-start"
              title="basic colours"
            >
              <div>
                {plainThemes.map((theme, idx) => {
                  const isActive = !backgroundEnabled && genericColor === theme.value;
                  const joinClass =
                    idx === 0
                      ? "joinTop"
                      : idx === plainThemes.length - 1
                      ? "joinBottom"
                      : "joinMiddle";

                  return (
                    <MenuActionBtn
                      key={theme.value}
                      icon={isActive ? "check_circle" : theme.icon}
                      text={isActive ? `${theme.label} (active)` : theme.label}
                      className={`${joinClass} m-0`}
                      onClick={() => handlePlainThemeSelect(theme.value)}
                    />
                  );
                })}
              </div>
            </Card>
          </div>
        )}

        {activeMainTab === "advanced" && (
          <div className="fade show active">
            <Row className="g-1">
              <Col size={12} md={6}>
                <Card className="joinMiddle metro-anim-list-item delay-3" title="wallpaper time-of-day">
                  <div className="settings-group">
                    <Dropdown
                      value={darkModePref}
                      onChange={setDarkModePref}
                      options={wallpaperModeOptions}
                      disabled={!backgroundEnabled}
                      className="joinTop"
                    />
                    <InfoBubble
                      icon="brightness_4"
                      title="pick a colour of wallpaper."
                      className="joinBottom"
                    >
                      we have a colour of wallpaper for day or night. have us change the mode automatically with your app theme, or manually set it yourself.
                    </InfoBubble>
                  </div>
                </Card>

                <Card className="joinBottomLeft metro-anim-list-item delay-4" title="glass and transparency">
                  <div className="settings-group">
                    <Switch
                      label="glass"
                      checked={acrylicEnabled}
                      onChange={setAcrylicEnabled}
                      disabled={!backgroundEnabled}
                      className="joinTop"
                    />
                    <Dropdown
                      value={glassTint}
                      onChange={setGlassTint}
                      options={glassTintOptions}
                      disabled={!backgroundEnabled || !acrylicEnabled}
                      className="joinMiddle"
                    />
                    {backgroundEnabled && acrylicEnabled && (
                      <>
                        <div className="joinMiddle p-3">
                          <RangeSlider
                            label="transparency"
                            unit="%"
                            min={10}
                            max={80}
                            step={5}
                            value={glassTransparency}
                            onChange={setGlassTransparency}
                          />
                          <RangeSlider
                            label="blur"
                            unit="px"
                            min={0}
                            max={50}
                            step={2}
                            value={glassBlur}
                            onChange={setGlassBlur}
                          />
                        </div>
                        <Switch
                          label="frosted grain"
                          checked={glassGrain}
                          onChange={setGlassGrain}
                          className="joinMiddle"
                        />
                      </>
                    )}
                    <InfoBubble
                      icon="blur_on"
                      title="turn glass on or off, or tint it with your palette."
                      className="joinBottom"
                    >
                      glass is the translucent effect used throughout hiosmobile. choose neutral glass, or tint your glass surfaces with your active colour palette.
                    </InfoBubble>
                  </div>
                </Card>
              </Col>

              <Col size={12} md={6}>
                <Card
                  className={`${!effectiveAuto ? "rightColJoinTop" : "joinBottomRight"} metro-anim-list-item delay-5`}
                  title="colours"
                >
                  <div className="settings-group">
                    <Switch
                      label="enable basic colours"
                      checked={!effectiveAuto}
                      onChange={(checked) => setAutoColor(!checked)}
                      disabled={!backgroundEnabled}
                      className="joinTop"
                    />
                    <InfoBubble
                      icon="colors"
                      title="turn off dynamic wallpaper colours."
                      className="joinBottom"
                    >
                      toggle this on if you want to turn off the matching wallpaper colours and use a basic static color scheme instead.
                    </InfoBubble>
                  </div>
                </Card>

                {!effectiveAuto && (
                  <Card className="joinBottomRight metro-anim-list-item delay-6" title="basic colours">
                    <div className="settings-group">
                      <Dropdown
                        value={genericColor}
                        onChange={setGenericColor}
                        options={genericColourOptions}
                        className="joinTop"
                      />
                      <InfoBubble
                        icon="colorize"
                        title="pick a basic colour."
                        className="joinBottom"
                      >
                        pick the basic colour you want to use when dynamic colours are bypassed.
                      </InfoBubble>
                    </div>
                  </Card>
                )}
              </Col>
            </Row>
          </div>
        )}
      </Pivot>
    </main>
  );
}
