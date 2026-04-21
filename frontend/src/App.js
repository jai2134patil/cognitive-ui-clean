import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [activity, setActivity] = useState(0);
  const [load, setLoad] = useState(0);
  const [mode, setMode] = useState("NORMAL");
  const [history, setHistory] = useState([]);

  const status =
    load < 30 ? "Relaxed" : load < 70 ? "Moderate Load" : "High Load";

  const fillClass =
    load < 30 ? "low" : load < 70 ? "medium" : "high";

  const ringColor =
    load < 30 ? "#22c55e" : load < 70 ? "#f59e0b" : "#ef4444";

  const ringStyle = {
    background: `conic-gradient(${ringColor} ${load * 3.6}deg, rgba(255,255,255,0.10) 0deg)`,
  };

  /* typing sensitivity */
  const handleKey = () => {
    setActivity((prev) => prev + 50);
  };

  /* mouse sensitivity */
  useEffect(() => {
    const move = () => {
      setActivity((prev) => prev + 50); 
    };

    document.addEventListener("mousemove", move);
    return () => document.removeEventListener("mousemove", move);
  }, []);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await axios.post("http://localhost:5000/api/load", {
          typingSpeed: activity,
          mouseSpeed: activity,
        });

        const newLoad = Math.min(res.data.loadScore, 100);

        setLoad(newLoad);

        /* ✅ store history for graph */
        setHistory((prev) => [
          ...prev.slice(-20),
          { value: newLoad },
        ]);

        if (res.data.level === "FOCUS") {
          setMode("FOCUS");
        } else {
          setMode("NORMAL");
        }

        /* smooth decay */
        setActivity((prev) => prev * 0.6);
      } catch (err) {
        console.log(err);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activity]);

  return (
    <div className={`container ${mode === "FOCUS" ? "focus" : ""}`}>
      <div className="hero">
        <div>
          <p className="eyebrow">Adaptive Interface</p>
          <h1>Cognitive Load Control Center</h1>
          <p className="subcopy">
            The interface simplifies itself when interaction intensity rises.
          </p>
        </div>

        <button
          className="ghost-btn"
          onClick={() => setMode(mode === "FOCUS" ? "NORMAL" : "FOCUS")}
        >
          Toggle Focus
        </button>
      </div>

      <div className="layout">
        <section className="main-panel">
          <div className="meter-row">
            <div className="ring" style={ringStyle}>
              <div className="ring-inner">
                <span>{Math.round(load)}%</span>
                <small>{status}</small>
              </div>
            </div>

            <div className="signal-stack">
              <div className="signal-card">
                <span>Activity Score</span>
                <strong>{Math.round(activity)}</strong>
              </div>

              <div className="signal-card">
                <span>Mode</span>
                <strong>{mode}</strong>
              </div>
            </div>
          </div>

          <div className="bar">
            <div className={`fill ${fillClass}`} style={{ width: load + "%" }} />
          </div>

          <textarea
            className="editor"
            onKeyDown={handleKey}
            placeholder="Start typing..."
          />

          {mode === "NORMAL" && (
            <div className="toolbar">
              <button>Notifications</button>
              <button>Messages</button>
              <button>Calendar</button>
            </div>
          )}

          {mode === "FOCUS" && (
            <div className="focus-note">
              Focus Mode active — secondary controls are hidden.
            </div>
          )}
        </section>

        <aside className="side-panel">
          {/* 🔥 NEW GRAPH PANEL */}
          <div className="panel-card">
            <h3>Load Trend</h3>

            <div style={{ width: "100%", height: 150 }}>
              <ResponsiveContainer>
                <LineChart data={history}>
                  <XAxis hide />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#60a5fa"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="panel-card">
            <h3>Live Signals</h3>
            <ul>
              <li>Typing increases cognitive activity</li>
              <li>Mouse movement contributes to load</li>
              <li>Load decays gradually when idle</li>
            </ul>
          </div>

          <div className="panel-card accent">
            <h3>Demo Controls</h3>
            <button onClick={() => setMode("FOCUS")}>
              Simulate Stress
            </button>
            <button onClick={() => setMode("NORMAL")}>
              Return Normal
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;