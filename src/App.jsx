import { useState } from "react";
import Dashboard from "./components/Dashboard";
import Plants from "./components/Plants";
import Records from "./components/Records";
import Alerts from "./components/Alerts";

const TABS = ["Dashboard", "Plants", "Records", "Alerts"];

export default function App() {
  const [tab, setTab] = useState("Dashboard");

  return (
      <div className="layout">
        <nav className="sidebar">
          <strong>Energy Monitor</strong>
          {TABS.map((t) => (
              <button
                  key={t}
                  className={t === tab ? "nav active" : "nav"}
                  onClick={() => setTab(t)}
              >
                {t}
              </button>
          ))}
        </nav>

        <main>
        <h1>{tab}</h1>

        {tab === "Dashboard" && <Dashboard />}
        {tab === "Plants" && <Plants />}
        {tab === "Records" && <Records />}
        {tab === "Alerts" && <Alerts />}
        </main>
      </div>
  );
}