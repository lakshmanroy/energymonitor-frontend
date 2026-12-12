import { useState } from "react";
import Dashboard from "./components/Dashboard";
import Plants from "./components/Plants";
import Records from "./components/Records";
import Alerts from "./components/Alerts";

const TABS = ["Dashboard", "Plants", "Records", "Alerts"];

export default function App() {
  const [tab, setTab] = useState("Dashboard");

  return (
      <div className="container">
        <h1>Renewable Energy Monitoring &amp; Forecasting</h1>
        <nav className="tabs">
          {TABS.map((t) => (
              <button
                  key={t}
                  className={t === tab ? "tab active" : "tab"}
                  onClick={() => setTab(t)}
              >
                {t}
              </button>
          ))}
        </nav>

        {tab === "Dashboard" && <Dashboard />}
        {tab === "Plants" && <Plants />}
        {tab === "Records" && <Records />}
        {tab === "Alerts" && <Alerts />}
      </div>
  );
}