import React from "react";
import { createRoot } from "react-dom/client";
import App from "./app.jsx";
import AskPanel from "./ask/AskPanel.jsx";
import "./styles/theme.css";
import "./styles/room.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
    <AskPanel />
  </React.StrictMode>,
);
