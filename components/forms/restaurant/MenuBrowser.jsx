// components/forms/restaurant/MenuBrowser.jsx
import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { Card, MenuActionBtn, RippleButton, InfoBubble, Modal } from "../../HiMaterial";
import { CheckRow, Field, Fields } from "../FormKit";
import Stepper from "../../../src/features/ordering/Stepper";
import { lineKeyFor, pounds } from "../../../src/features/ordering/cart";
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

const ITEMS = {
  regular: HIGHLAND_CAFE_MENU,
  barista: BARISTA_MENU,
  worldwide: WORLDWIDE_MENU,
  pizza: PIZZA_MENU,
  gastro: GASTRO_MENU
};

// Remembers which menu each dish is from, as a search covers all of them
const EVERYTHING = MENU_CATALOGS.flatMap((menu) =>
  (ITEMS[menu.id] || []).map((item) => ({ item, menu }))
);

const labels = (list) => list.map((entry) => entry.label);
const idOf = (list, label) => list.find((entry) => entry.label === label)?.id;

// Plain words, so "creme brulee" finds "Crème brûlée"
const plain = (text = "") =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// Matches from the start of a word, so "latte" doesn't find "platter"
const matches = (item, query) =>
  [item.name, item.description, item.origin, item.category].some((text) =>
    ` ${plain(text)}`.includes(` ${query}`)
  );

const hasOptions = (item) =>
  [item.variants, item.choices, item.addons].some((list) => list?.length > 0);

export default function MenuBrowser({ cart, onAddItem, onUpdateQty, initialCatalog }) {
  const navigate = useNavigate();
  const [activeCatalog, setActiveCatalog] = useState(initialCatalog || "regular");
  const [activeSection, setActiveSection] = useState("breakfast");
  const [activeCourse, setActiveCourse] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // The dish being customised: { item, menu, variant, choices, addons }
  const [custom, setCustom] = useState(null);

  const query = plain(searchQuery);
  const isRegular = activeCatalog === "regular";
  const activeMeta = MENU_CATALOGS.find((menu) => menu.id === activeCatalog);
  const activePdf = PDF_LINKS[activeCatalog];

  const onThisMenu = useMemo(
    () =>
      EVERYTHING.filter(
        ({ item, menu }) =>
          menu.id === activeCatalog && (!isRegular || item.section === activeSection)
      ),
    [activeCatalog, activeSection, isRegular]
  );
  const courses = [...new Set(onThisMenu.map(({ item }) => item.category))];

  const groups = useMemo(() => {
    const shown = query
      ? EVERYTHING.filter(({ item }) => matches(item, query))
      : onThisMenu.filter(({ item }) => !activeCourse || item.category === activeCourse);

    const byTitle = new Map();
    shown.forEach((entry) => {
      const { item, menu } = entry;
      const place =
        MENU_SECTIONS.find((section) => section.id === item.section)?.label || menu.label;
      const title = query ? `${item.category} (${place})` : item.category;
      if (!byTitle.has(title)) byTitle.set(title, []);
      byTitle.get(title).push(entry);
    });
    return [...byTitle];
  }, [query, onThisMenu, activeCourse]);

  const add = ({ item, menu }) => {
    if (!hasOptions(item)) {
      onAddItem(item, menu.id, null, [], []);
      return;
    }
    setCustom({ item, menu, variant: item.variants?.[0] || null, choices: [], addons: [] });
  };

  const change = (changes) => setCustom((prev) => ({ ...prev, ...changes }));

  const limit = custom?.variant?.limit || custom?.item.multiSelectLimit || 1;
  const needsChoice = custom?.item.choices?.length > 0 && custom.choices.length === 0;
  const customPrice = custom
    ? (custom.variant ? custom.variant.price : custom.item.price) +
      custom.addons.reduce((sum, addon) => sum + addon.price, 0)
    : 0;

  const toggleChoice = (choice) => {
    const { choices } = custom;
    if (limit === 1) change({ choices: [choice] });
    else if (choices.includes(choice)) change({ choices: choices.filter((c) => c !== choice) });
    else change({ choices: [...choices, choice].slice(-limit) });
  };

  const toggleAddon = (addon) =>
    change({
      addons: custom.addons.includes(addon)
        ? custom.addons.filter((a) => a !== addon)
        : [...custom.addons, addon]
    });

  const renderDish = ({ item, menu }) => {
    const lines = cart.filter((line) => line.itemId === item.id);
    const qty = lines.reduce((sum, line) => sum + line.qty, 0);
    const plainKey = lineKeyFor(item, null);

    const details = [
      item.origin,
      item.badge,
      ...(item.tags || []),
      hasOptions(item) && qty > 0 && `${qty} in your order`
    ].filter(Boolean);

    return (
      <li key={item.id} className="hios-dish">
        <div className="hios-dish-text">
          <strong>{item.name}</strong>
          <span className="hios-dish-price">
            {item.price === 0 ? (item.note || "included").toLowerCase() : pounds(item.price)}
          </span>
          {details.length > 0 && ` · ${details.join(" · ").toLowerCase()}`}
          {item.description && <p>{item.description}</p>}
        </div>

        {qty > 0 && !hasOptions(item) ? (
          <Stepper
            name={item.name}
            qty={qty}
            onChange={(delta) => onUpdateQty(plainKey, delta)}
          />
        ) : (
          <button
            type="button"
            className="hios-dish-add"
            aria-label={`Add ${item.name} to your order`}
            onClick={() => add({ item, menu })}
          >
            <span className="material-symbols-sharp" aria-hidden="true">
              add
            </span>
          </button>
        )}
      </li>
    );
  };

  return (
    <>
      <Card className="joinMiddle hios-menu-filters metro-anim-list-item delay-3">
        <div className={`hios-fields ${isRegular ? "" : "is-three"}`}>
          <Field
            half
            label="menu"
            options={labels(MENU_CATALOGS)}
            prompt={null}
            value={activeMeta?.label}
            onChange={(label) => {
              setActiveCatalog(idOf(MENU_CATALOGS, label));
              setActiveCourse("");
              setSearchQuery("");
            }}
          />
          {isRegular && (
            <Field
              half
              label="section"
              options={labels(MENU_SECTIONS)}
              prompt={null}
              value={MENU_SECTIONS.find((section) => section.id === activeSection)?.label}
              onChange={(label) => {
                setActiveSection(idOf(MENU_SECTIONS, label));
                setActiveCourse("");
                setSearchQuery("");
              }}
            />
          )}
          <Field
            half
            label="course"
            options={courses}
            prompt="all"
            optional
            hideOptional
            value={activeCourse}
            onChange={(course) => {
              setActiveCourse(course);
              setSearchQuery("");
            }}
          />
          <Field
            half={isRegular}
            label="search all menus"
            type="search"
            optional
            hideOptional
            value={searchQuery}
            onChange={setSearchQuery}
          />
        </div>
      </Card>

      {/* The key replays the entrance when the menu changes, but not while typing */}
      <div key={query ? "search" : `${activeCatalog}-${activeSection}-${activeCourse}`}>
        {groups.map(([title, entries], index) => (
          <Card
            key={title}
            className={`joinMiddle metro-anim-list-item delay-${Math.min(index + 4, 7)}`}
            title={title}
          >
            <ul className="hios-dishes is-menu">{entries.map(renderDish)}</ul>
          </Card>
        ))}

        {groups.length === 0 && (
          <Card className="joinMiddle">
            <InfoBubble className="full m-0" icon="search_off" title="nothing found">
              there's no “{searchQuery.trim()}” on any of our menus. try another word.
            </InfoBubble>
          </Card>
        )}

        {activePdf && !query && (
          <Card
            className={`joinBottom metro-anim-list-item delay-${Math.min(groups.length + 4, 7)}`}
            title="printable menu"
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

      {createPortal(
        <Modal
          isOpen={!!custom}
          onClose={() => setCustom(null)}
          appName="hi cafe"
          title={custom?.item.name || "Customise"}
        >
          {custom && (
            <div className="text-start mt-2">
              {custom.item.description && <p className="mb-3">{custom.item.description}</p>}

              {custom.item.variants && (
                <Fields title="choose one">
                  {custom.item.variants.map((variant) => (
                    <CheckRow
                      key={variant.id}
                      type="radio"
                      name="item-variant"
                      label={variant.label}
                      extra={pounds(variant.price)}
                      checked={custom.variant?.id === variant.id}
                      onChange={() => change({ variant, choices: [] })}
                    />
                  ))}
                </Fields>
              )}

              {custom.item.choices && (
                <Fields title={limit > 1 ? `choose up to ${limit}` : "how would you like it?"}>
                  {custom.item.choices.map((choice) => (
                    <CheckRow
                      key={choice}
                      type={limit > 1 ? "checkbox" : "radio"}
                      name="item-choice"
                      label={choice}
                      checked={custom.choices.includes(choice)}
                      onChange={() => toggleChoice(choice)}
                    />
                  ))}
                </Fields>
              )}

              {custom.item.addons && (
                <Fields title="extras">
                  {custom.item.addons.map((addon) => (
                    <CheckRow
                      key={addon.id}
                      label={addon.name.replace(/^\+\s*/, "")}
                      extra={`+${pounds(addon.price)}`}
                      checked={custom.addons.includes(addon)}
                      onChange={() => toggleAddon(addon)}
                    />
                  ))}
                </Fields>
              )}

              <div className="d-flex gap-1">
                <RippleButton
                  type="button"
                  className="metro-list-btn flex-grow-1 m-0 joinLeft justify-content-center"
                  onClick={() => setCustom(null)}
                >
                  <span className="button-text">cancel</span>
                </RippleButton>
                <RippleButton
                  type="button"
                  className="metro-list-btn flex-grow-1 m-0 joinRight justify-content-center hios-submit"
                  disabled={needsChoice}
                  onClick={() => {
                    onAddItem(
                      custom.item,
                      custom.menu.id,
                      custom.variant,
                      custom.choices,
                      custom.addons
                    );
                    setCustom(null);
                  }}
                >
                  <span className="button-text">
                    {needsChoice ? "choose first" : `add ${pounds(customPrice)}`}
                  </span>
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
