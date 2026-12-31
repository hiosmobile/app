// src/hooks/useUsualOrder.js
import { useEffect, useState } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../AuthContext";

const signature = (items) =>
  items
    .map((line) => `${line.lineKey}x${line.qty}`)
    .sort()
    .join("|");

// The order placed most often; the most recent one wins a tie
function findUsual(orders) {
  const groups = new Map();
  orders
    .filter((o) => Array.isArray(o.items) && o.items.length > 0)
    .sort(
      (a, b) =>
        (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)
    )
    .forEach((order) => {
      const key = signature(order.items);
      const group = groups.get(key) || { items: order.items, times: 0 };
      group.times += 1;
      groups.set(key, group);
    });

  return [...groups.values()].sort((a, b) => b.times - a.times)[0] || null;
}

export function useUsualOrder(enabled = true) {
  const { currentUser } = useAuth();
  const [state, setState] = useState({ usual: null, loading: true, error: false });

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    const load = async () => {
      try {
        let orders = [];
        if (currentUser?.email) {
          const snapshot = await getDocs(
            query(
              collection(db, "restaurant_orders"),
              where("email", "==", currentUser.email)
            )
          );
          orders = snapshot.docs.map((d) => d.data());
        }
        if (active) {
          setState({ usual: findUsual(orders), loading: false, error: false });
        }
      } catch (err) {
        console.error("Failed to load your usual order:", err);
        if (active) setState({ usual: null, loading: false, error: true });
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [enabled, currentUser]);

  return state;
}
