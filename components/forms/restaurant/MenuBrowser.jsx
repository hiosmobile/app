// src/components/forms/restaurant/MenuBrowser.jsx
import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Card,
  Dropdown,
  TextInput,
  MenuActionBtn,
  RippleButton,
  InfoBubble,
  Modal,
  Row,
  Col
} from "../../HiMaterial";
import { HIGHLAND_CAFE_MENU, MENU_SECTIONS } from "../../../src/data/HiCafeMenu";
import {
  MENU_CATALOGS,
  BARISTA_MENU,
  WORLDWIDE_MENU,
  PIZZA_MENU,
  GASTRO_MENU
} from "../../../src/data/AdditionalMenus";

const PDF_LINKS = {
  regular: {
    src: "https://drive.google.com/file/d/1Smu3eEMsNc_ToWfnSDiEZEsF-upo1OWV/preview?usp=embed_googleplus",
    title: "Regular"
  },
  worldwide: {
    src: "https://drive.google.com/file/d/1pXK9euCFK9bvbgIwBJv_wSNRMFPikAg9/view?usp=drive_link",
    title: "Worldwide"
  },
  pizza: {
    src: "https://drive.google.com/file/d/1tZH3a5TPs74N8nfz0rhfdMfuEOdsY4LL/preview?usp=embed_googleplus",
    title: "Pizza"
  },
  gastro: {
    src: "https://drive.google.com/file/d/1JMqzGzobo50nPBlqFNs1cx6Ce3JPE9fc/preview?usp=embed_googleplus",
    title: "Gastro"
  }
};

export default function MenuBrowser({ cart, onAddItem, initialCatalog }) {
  const navigate = useNavigate();
  const [activeCatalog, setActiveCatalog] = useState(initialCatalog || "regular");
  const [activeRegularSection, setActiveRegularSection] = useState("breakfast");
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [configuringItem, setConfiguringItem] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedChoices, setSelectedChoices] = useState([]);
  const [selectedAddons, setSelectedAddons] = useState([]);

  useEffect(() => {
    if (initialCatalog) {
      setActiveCatalog(initialCatalog);
      setActiveCategory("all");
      setConfiguringItem(null);
    }
  }, [initialCatalog]);

  const catalogItems = useMemo(() => {
    if (activeCatalog === "regular") {
      return HIGHLAND_CAFE_MENU.filter((i) => i.section === activeRegularSection);
    }
    if (activeCatalog === "barista") return BARISTA_MENU;
    if (activeCatalog === "worldwide") return WORLDWIDE_MENU;
    if (activeCatalog === "pizza") return PIZZA_MENU;
    if (activeCatalog === "gastro") return GASTRO_MENU;
    return [];
  }, [activeCatalog, activeRegularSection]);

  const categories = useMemo(() => {
    return ["all", ...Array.from(new Set(catalogItems.map((i) => i.category)))];
  }, [catalogItems]);

  const groupedSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = catalogItems.filter((item) => {
      const matchesCat =
        activeCategory === "all" || item.category.toLowerCase() === activeCategory.toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.origin && item.origin.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });

    const groups = new Map();
    filtered.forEach((item) => {
      if (!groups.has(item.category)) groups.set(item.category, []);
      groups.get(item.category).push(item);
    });
    return Array.from(groups.entries());
  }, [catalogItems, activeCategory, searchQuery]);

  const handleCatalogChange = (catalogId) => {
    setActiveCatalog(catalogId);
    setActiveCategory("all");
    setConfiguringItem(null);
  };

  const handleSectionChange = (sectionId) => {
    setActiveRegularSection(sectionId);
    setActiveCategory("all");
    setConfiguringItem(null);
  };

  const handleItemAction = (item) => {
    const hasOptions =
      (item.variants && item.variants.length > 0) ||
      (item.choices && item.choices.length > 0) ||
      (item.addons && item.addons.length > 0);

    if (!hasOptions) {
      onAddItem(item, activeCatalog, null, [], []);
      return;
    }

    setConfiguringItem(item);
    setSelectedVariant(item.variants ? item.variants[0] : null);
    setSelectedChoices([]);
    setSelectedAddons([]);
  };

  const toggleChoice = (choice, limit = 1) => {
    if (limit === 1) {
      setSelectedChoices([choice]);
      return;
    }
    setSelectedChoices((prev) => {
      if (prev.includes(choice)) return prev.filter((c) => c !== choice);
      if (prev.length >= limit) return [...prev.slice(1), choice];
      return [...prev, choice];
    });
  };

  const toggleAddon = (addon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const activeMeta = MENU_CATALOGS.find((c) => c.id === activeCatalog);
  const activePdf = PDF_LINKS[activeCatalog];

  const catalogOptions = MENU_CATALOGS.map((c) => ({
    label: `Menu: ${c.label}`,
    value: c.id
  }));

  const sectionOptions = MENU_SECTIONS.map((s) => ({
    label: `Section: ${s.label}`,
    value: s.id
  }));

  const categoryOptions = categories.map((cat) => ({
    label: cat === "all" ? "Course: All" : `Course: ${cat}`,
    value: cat
  }));

  const animationKey = `${activeCatalog}-${activeRegularSection}-${activeCategory}`;

  const modalLivePrice = configuringItem
    ? (
        (selectedVariant ? selectedVariant.price : configuringItem.price) +
        selectedAddons.reduce((sum, a) => sum + a.price, 0)
      ).toFixed(2)
    : "0.00";

  return (
    <>
      {/* Filter & Search Card */}
      <Card className="joinMiddle metro-anim-list-item delay-3">
        <Dropdown
          className="joinTop"
          options={catalogOptions}
          value={activeCatalog}
          onChange={handleCatalogChange}
        />

        {activeCatalog === "regular" && (
          <Dropdown
            className="joinMiddle"
            options={sectionOptions}
            value={activeRegularSection}
            onChange={handleSectionChange}
          />
        )}

        <Dropdown
          className="joinMiddle"
          options={categoryOptions}
          value={activeCategory}
          onChange={(val) => setActiveCategory(val)}
        />

        <TextInput
          type="search"
          className="joinBottom"
          placeholder={`Search ${activeMeta?.label} menu...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </Card>

      {/* Animated Category Cards */}
      <div key={animationKey}>
        {groupedSections.map(([categoryName, items], sectionIdx) => {
          const delayClass = `delay-${Math.min(sectionIdx + 4, 10)}`;
          const isLastSectionWithoutPdf = !activePdf && sectionIdx === groupedSections.length - 1;

          return (
            <Card
              key={categoryName}
              className={`${isLastSectionWithoutPdf ? "joinBottom" : "joinMiddle"} metro-anim-list-item ${delayClass}`}
              title={categoryName.toLowerCase()}
            >
              <Row className="g-2">
                {items.map((item) => {
                  const qtyInCart = cart
                    .filter((line) => line.itemId === item.id)
                    .reduce((sum, line) => sum + line.qty, 0);

                  const priceText =
                    item.price === 0
                      ? (item.note || "included").toLowerCase()
                      : `£${item.price.toFixed(2)}`;

                  const metaParts = [
                    priceText,
                    item.origin?.toLowerCase(),
                    item.badge?.toLowerCase(),
                    ...(item.tags || []).map((t) => t.toLowerCase())
                  ].filter(Boolean);

                  return (
                    <Col key={item.id} size={12} md={6}>
                      <div className="d-flex flex-column h-100">
                        <InfoBubble
                          className="joinTop m-0 flex-grow-1 text-start"
                          title={item.name}
                        >
                          <div className="fw-semibold" style={{ color: "var(--primary)" }}>
                            {metaParts.join(" · ")}
                          </div>
                          {item.description && (
                            <div className="mt-1 opacity-75">{item.description}</div>
                          )}
                        </InfoBubble>

                        <MenuActionBtn
                          icon={qtyInCart > 0 ? "check_circle" : "add_circle"}
                          text={qtyInCart > 0 ? `in order (${qtyInCart}) · add` : "add to order"}
                          className="joinBottom m-0"
                          onClick={() => handleItemAction(item)}
                        />
                      </div>
                    </Col>
                  );
                })}
              </Row>
            </Card>
          );
        })}

        {/* Bottom Card for Printable PDF */}
        {activePdf && (
          <Card
            className={`joinBottom metro-anim-list-item delay-${Math.min(groupedSections.length + 4, 10)}`}
            title="printable pdf"
          >
            <MenuActionBtn
              icon="picture_as_pdf"
              text={`Open ${activeMeta?.label} PDF`}
              className="full m-0"
              onClick={() => navigate("/viewer", { state: activePdf })}
            />
          </Card>
        )}
      </div>

      {/* Customisation Modal */}
      {typeof document !== "undefined" &&
        createPortal(
          <Modal
            isOpen={!!configuringItem}
            onClose={() => setConfiguringItem(null)}
            appName="hi cafe"
            title={configuringItem?.name || "Customise Item"}
          >
            {configuringItem && (
              <div className="text-start mt-2">
                {configuringItem.description && (
                  <p className="opacity-75 mb-3">{configuringItem.description}</p>
                )}

                {configuringItem.variants && (
                  <InfoBubble className="full m-0 mb-2 text-start" title="choose option">
                    <div className="d-flex flex-column gap-2 mt-2">
                      {configuringItem.variants.map((v) => {
                        const active = selectedVariant?.id === v.id;
                        return (
                          <label
                            key={v.id}
                            className="d-flex align-items-center justify-content-between gap-2 m-0"
                            style={{ cursor: "pointer" }}
                          >
                            <span className="d-flex align-items-center gap-2">
                              <input
                                type="radio"
                                name="item-variant"
                                checked={active}
                                onChange={() => {
                                  setSelectedVariant(v);
                                  setSelectedChoices([]);
                                }}
                                style={{ width: "18px", height: "18px", accentColor: "var(--primary)", flexShrink: 0 }}
                              />
                              <span>{v.label.toLowerCase()}</span>
                            </span>
                            <span className="fw-semibold" style={{ color: "var(--primary)" }}>
                              £{v.price.toFixed(2)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </InfoBubble>
                )}

                {configuringItem.choices && (
                  <InfoBubble
                    className="full m-0 mb-2 text-start"
                    title={
                      (selectedVariant?.limit || configuringItem.multiSelectLimit || 1) > 1
                        ? `choose up to ${selectedVariant?.limit || configuringItem.multiSelectLimit}`
                        : "choose flavour / style"
                    }
                  >
                    <div className="d-flex flex-column gap-2 mt-2">
                      {configuringItem.choices.map((choice) => {
                        const limit =
                          selectedVariant?.limit || configuringItem.multiSelectLimit || 1;
                        const active = selectedChoices.includes(choice);
                        return (
                          <label
                            key={choice}
                            className="d-flex align-items-center gap-2 m-0"
                            style={{ cursor: "pointer" }}
                          >
                            <input
                              type={limit > 1 ? "checkbox" : "radio"}
                              name="item-choice"
                              checked={active}
                              onChange={() => toggleChoice(choice, limit)}
                              style={{ width: "18px", height: "18px", accentColor: "var(--primary)", flexShrink: 0 }}
                            />
                            <span style={{ lineHeight: 1.35 }}>{choice.toLowerCase()}</span>
                          </label>
                        );
                      })}
                    </div>
                  </InfoBubble>
                )}

                {configuringItem.addons && (
                  <InfoBubble className="full m-0 mb-3 text-start" title="extras">
                    <div className="d-flex flex-column gap-2 mt-2">
                      {configuringItem.addons.map((addon) => {
                        const active = selectedAddons.some((a) => a.id === addon.id);
                        return (
                          <label
                            key={addon.id}
                            className="d-flex align-items-start justify-content-between gap-2 m-0"
                            style={{ cursor: "pointer" }}
                          >
                            <span className="d-flex align-items-start gap-2">
                              <input
                                type="checkbox"
                                checked={active}
                                onChange={() => toggleAddon(addon)}
                                style={{
                                  width: "18px",
                                  height: "18px",
                                  marginTop: "2px",
                                  accentColor: "var(--primary)",
                                  flexShrink: 0
                                }}
                              />
                              <span style={{ lineHeight: 1.35 }}>{addon.name.toLowerCase()}</span>
                            </span>
                            <span
                              className="fw-semibold"
                              style={{ color: "var(--primary)", whiteSpace: "nowrap" }}
                            >
                              +£{addon.price.toFixed(2)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </InfoBubble>
                )}

                <div className="d-flex gap-1 mt-3">
                  <RippleButton
                    type="button"
                    className="metro-list-btn flex-grow-1 m-0 joinLeft justify-content-center"
                    style={{
                      backgroundColor: "var(--secondaryContainer)",
                      color: "var(--onSecondaryContainer)"
                    }}
                    onClick={() => setConfiguringItem(null)}
                  >
                    <span className="button-text">cancel</span>
                  </RippleButton>
                  <RippleButton
                    type="button"
                    className="metro-list-btn flex-grow-1 m-0 joinRight justify-content-center"
                    onClick={() => {
                      onAddItem(
                        configuringItem,
                        activeCatalog,
                        selectedVariant,
                        selectedChoices,
                        selectedAddons
                      );
                      setConfiguringItem(null);
                    }}
                  >
                    <span className="button-text">add (£{modalLivePrice})</span>
                  </RippleButton>
                </div>
              </div>
            )}
          </Modal>,
          document.body
        )}
    </>
  );
}
