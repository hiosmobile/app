import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "../components/navigation.css";
import "../components/layout.css";
import "./assets/style.css"; // style.css loads last, ensuring its theme/glass variables overrule everything else
import "@fontsource-variable/google-sans-flex/wght.css";
import "@fontsource-variable/noto-sans";
import "@fontsource-variable/outfit";
import "@fontsource/titillium-web";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
