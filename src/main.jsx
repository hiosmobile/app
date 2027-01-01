import React from "react";
import ReactDOM from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css"; // first, so the app's styles overrule it
import "./design/icons/icons.css";
import "./app/pageStyles.js";
import App from "./app/App.jsx";
import "./app/navigation.css";
import "./app/layout.css";
import "./design/style.css"; // style.css loads last, ensuring its theme/glass variables overrule everything else
import "@fontsource-variable/noto-sans";
import { keepOffline } from "./app/offline/keepOffline";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if (import.meta.env.PROD) keepOffline();
