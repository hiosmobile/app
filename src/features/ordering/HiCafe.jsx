import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Card,
  Pivot,
  Row,
  Col,
  MenuActionBtn
} from "../../design/HiMaterial";

import BookTable from "./BookTable";
import MyActivity from "../bookings/MyActivity";
import MenuBrowser from "./MenuBrowser";
import OrderFood from "./OrderFood";
import { useStartTab } from "../../shared/useStartTab";
import { basketTotals, lineKeyFor, pounds } from "./cart";

const CART_STORAGE_KEY = "hicafe_cart";

export default function HiCafe() {
  const location = useLocation();
  const startTab = useStartTab(["book", "menu", "order"]);
  const [activeMainTab, setActiveMainTab] = useState(startTab || "book");
  const [historyKey, setHistoryKey] = useState(0);
  const refreshHistory = () => setHistoryKey((key) => key + 1);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  // Following a link here while it's already open can change the tab too.
  // Addresses from outside the app all share one key, so the tab counts as well.
  const link = `${location.key} ${startTab}`;
  const [seenLink, setSeenLink] = useState(link);
  if (seenLink !== link) {
    setSeenLink(link);
    if (startTab) setActiveMainTab(startTab);
  }

  const { count: totalItems, subtotal } = basketTotals(cart);

  const mainTabs = [
    {
      id: "book",
      label: "Book",
      description:
        "Book a table below, and we'll reply by email within an hour.",
    },
    {
      id: "menu",
      label: "Browse",
      description: "Tap + on anything you fancy to add it to your order.",
    },
    {
      id: "order",
      label: totalItems > 0 ? `Basket (${totalItems})` : "Basket",
      description: "Check your order, then send it to the kitchen.",
    },
  ];

  const handleAddItem = (item, menuId, variant, choices, addons) => {
    const basePrice = variant ? variant.price : item.price;
    const addonsTotal = addons.reduce((sum, a) => sum + a.price, 0);
    const unitPrice = Number((basePrice + addonsTotal).toFixed(2));

    const lineKey = lineKeyFor(item, variant, choices, addons);

    setCart((prev) => {
      const existing = prev.find((line) => line.lineKey === lineKey);
      if (existing) {
        return prev.map((line) =>
          line.lineKey === lineKey ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [
        ...prev,
        {
          lineKey,
          itemId: item.id,
          name: item.name,
          menu: menuId,
          isDrink: Boolean(item.isDrink),
          variantLabel: variant?.label || null,
          choices,
          addons,
          unitPrice,
          qty: 1
        }
      ];
    });
  };

  const handleUpdateQty = (lineKey, delta) => {
    setCart((prev) =>
      prev
        .map((line) =>
          line.lineKey === lineKey ? { ...line, qty: line.qty + delta } : line
        )
        .filter((line) => line.qty > 0)
    );
  };

  const handleAddNothingDrink = () => {
    handleAddItem(
      { id: "nothing-drink", name: "Nothing", price: 16.49, isDrink: true },
      "regular",
      null,
      [],
      []
    );
  };

  const handleReorder = (pastItems) => {
    if (!Array.isArray(pastItems) || pastItems.length === 0) return;
    setCart(pastItems.map((line) => ({ ...line })));
    setActiveMainTab("order");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="container mt-4 mb-5">
      {/* Top Tab Bar */}
      <Pivot
        tabs={mainTabs}
        value={activeMainTab}
        onChange={setActiveMainTab}
        className="mt-1 joinTop metro-anim-list-item delay-1"
      >
        {/* --- 1. BOOK TAB --- */}
        {activeMainTab === "book" && (
          <div className="fade show active">
            <Row className="g-1">
              <Col size={12} md={6}>
                <Card className="joinBottomLeft metro-anim-list-item delay-3" title="New booking">
                  <BookTable onSent={refreshHistory} />
                </Card>
              </Col>

              <Col size={12} md={6}>
                <MyActivity key={historyKey} targetCollection="restaurant_bookings" />
              </Col>
            </Row>
          </div>
        )}

        {/* --- 2. MENU TAB --- */}
        {activeMainTab === "menu" && (
          <div className="fade show active">

            <MenuBrowser
              key={location.state?.initialCatalog}
              cart={cart}
              onAddItem={handleAddItem}
              onUpdateQty={handleUpdateQty}
              initialCatalog={location.state?.initialCatalog}
            />

            {totalItems > 0 && (
              <div className="hios-review-bar metro-anim-list-item delay-2">
                <Card className="full" bodyClass="p-2">
                  <MenuActionBtn
                    type="button"
                    icon="shopping_bag"
                    text={`Review order (${pounds(subtotal)})`}
                    className="full m-0 hios-submit"
                    onClick={() => {
                      setActiveMainTab("order");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  />
                </Card>
              </div>
            )}
          </div>
        )}

        {/* --- 3. ORDER TAB --- */}
        {activeMainTab === "order" && (
          <div className="fade show active">

            <Row className="g-1">
              <Col size={12} md={6}>
                <Card
                  className="joinBottomLeft metro-anim-list-item delay-3"
                  title={totalItems > 0 ? `Your order (${totalItems})` : "New order"}
                >
                  <OrderFood
                    cart={cart}
                    onUpdateQty={handleUpdateQty}
                    onAddNothingDrink={handleAddNothingDrink}
                    onClearCart={() => setCart([])}
                    onOrderSubmitted={refreshHistory}
                  />
                </Card>
              </Col>

              <Col size={12} md={6}>
                <MyActivity
                  key={historyKey}
                  targetCollection="restaurant_orders"
                  onReorder={handleReorder}
                />
              </Col>
            </Row>
          </div>
        )}
      </Pivot>
    </main>
  );
}
