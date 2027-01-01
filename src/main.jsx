import React from "react";
import ReactDOM from "react-dom/client";
import "./app/pageStyles.js";
import App from "./app/App.jsx";
import "./app/navigation.css";
import "./app/layout.css";
import "./design/style.css"; // style.css loads last, ensuring its theme/glass variables overrule everything else
import "@fontsource-variable/noto-sans";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
