// src/pages/restaurant/HiCafe.jsx
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  Card,
  PageHeader,
  Row,
  Col,
  MenuActionBtn
} from "../../../components/HiMaterial";

import BookTable from "../../../components/forms/restaurant/BookTable";
import MyActivity from "../../../components/forms/restaurant/MyActivity";
import MenuBrowser from "../../../components/forms/restaurant/MenuBrowser";
import OrderFood from "../../../components/forms/restaurant/OrderFood";
import "./HiCafe.css";

const CART_STORAGE_KEY = "hicafe_cart";

export default function HiCafe() {
  const location = useLocation();
  const [activeMainTab, setActiveMainTab] = useState(
    location.state?.initialTab || "book"
  );
  const [ordersRefreshKey, setOrdersRefreshKey] = useState(0);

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

  useEffect(() => {
    if (location.state?.initialTab) {
      setActiveMainTab(location.state.initialTab);
    }
  }, [location.state]);

  const totalItems = cart.reduce((sum, line) => sum + line.qty, 0);
  const subtotal = cart.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);

  const mainTabs = [
    { id: "book", label: "Book" },
    { id: "menu", label: "Browse" },
    { id: "order", label: totalItems > 0 ? `Basket (${totalItems})` : "Basket" }
  ];

  const handleAddItem = (item, menuId, variant, choices, addons) => {
    const basePrice = variant ? variant.price : item.price;
    const addonsTotal = addons.reduce((sum, a) => sum + a.price, 0);
    const unitPrice = Number((basePrice + addonsTotal).toFixed(2));

    const lineKey = JSON.stringify({
      id: item.id,
      v: variant?.id || null,
      c: [...choices].sort(),
      a: addons.map((a) => a.id).sort()
    });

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
      <Card className="mt-1 joinTop metro-anim-list-item delay-1" bodyClass="p-2">
        <div className="sub-nav-pills-header">
          {mainTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`sub-header-tab ripple-button ${activeMainTab === tab.id ? "active" : ""}`}
              onClick={() => setActiveMainTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      <div className="tab-content">
        {/* --- 1. BOOK TAB --- */}
        {activeMainTab === "book" && (
          <div className="fade show active">
            <PageHeader
              title="Book"
              subtitle="Fill in the below form to book a table, and we'll reply within an hour by email."
              className="joinMiddle pb-3 metro-anim-list-item delay-2"
            />
            <Row className="g-1">
              <Col size={12} md={6}>
                <Card className="joinBottomLeft metro-anim-list-item delay-3" title="New booking">
                  <BookTable />
                </Card>
              </Col>

              <Col size={12} md={6}>
                <MyActivity targetCollection="restaurant_bookings" />
              </Col>
            </Row>
          </div>
        )}

        {/* --- 2. MENU TAB --- */}
        {activeMainTab === "menu" && (
          <div className="fade show active">
            <PageHeader
              title="Browse"
              subtitle="Browse our menus below and tap items to add them to your order."
              className="joinMiddle pb-3 metro-anim-list-item delay-2"
            />

            <MenuBrowser
              cart={cart}
              onAddItem={handleAddItem}
              initialCatalog={location.state?.initialCatalog}
            />

            {totalItems > 0 && (
              <div
                className="metro-anim-list-item delay-2"
                style={{ position: "sticky", bottom: "12px", zIndex: 20, marginTop: "8px" }}
              >
                <Card className="full" bodyClass="p-2">
                  <MenuActionBtn
                    type="button"
                    icon="shopping_bag"
                    text={`Review & send order (${totalItems} · £${subtotal.toFixed(2)})`}
                    className="full m-0"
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
            <PageHeader
              title="Basket"
              subtitle="Review your basket and send your order to the kitchen."
              className="joinMiddle pb-3 metro-anim-list-item delay-2"
            />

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
                    onOrderSubmitted={() => setOrdersRefreshKey((k) => k + 1)}
                  />
                </Card>
              </Col>

              <Col size={12} md={6}>
                <MyActivity
                  key={ordersRefreshKey}
                  targetCollection="restaurant_orders"
                  onReorder={handleReorder}
                />
              </Col>
            </Row>
          </div>
        )}
      </div>
    </main>
  );
}
