
import { useState } from "react";
import "../App.css";
import Sidebar from "../components/Sidebar";

function Settings({ currentPage, onNavigate }) {
  const [settings, setSettings] = useState({
    organizationName: "SmartFood City",
    city: "Kathmandu",
    notifications: true,
    emailAlerts: true,
  });

  const [saved, setSaved] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;

    setSettings((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setSaved(false);
  }

  function handleSubmit(event) {
    event.preventDefault();

    // These settings currently remain in React state.
    // Persistent storage can be added later.
    setSaved(true);
  }

  return (
    <div className="app">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Settings</h1>
            <p>Manage your SmartFood City preferences</p>
          </div>
        </header>

        <section className="panel">
          <div className="panel-header">
            <h2>General Settings</h2>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: "20px" }}>
            <div style={{ marginBottom: "20px" }}>
              <label
                htmlFor="organizationName"
                style={{ display: "block", marginBottom: "8px" }}
              >
                Organization Name
              </label>

              <input
                id="organizationName"
                name="organizationName"
                value={settings.organizationName}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  maxWidth: "500px",
                  padding: "10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label
                htmlFor="city"
                style={{ display: "block", marginBottom: "8px" }}
              >
                Operating City
              </label>

              <input
                id="city"
                name="city"
                value={settings.city}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  maxWidth: "500px",
                  padding: "10px",
                  border: "1px solid #d1d5db",
                  borderRadius: "8px",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label>
                <input
                  type="checkbox"
                  name="notifications"
                  checked={settings.notifications}
                  onChange={handleChange}
                />{" "}
                Enable in-app notifications
              </label>
            </div>

            <div style={{ marginBottom: "24px" }}>
              <label>
                <input
                  type="checkbox"
                  name="emailAlerts"
                  checked={settings.emailAlerts}
                  onChange={handleChange}
                />{" "}
                Enable email alerts
              </label>
            </div>

            <button
              type="submit"
              style={{
                padding: "10px 18px",
                border: "none",
                borderRadius: "8px",
                background: "#166534",
                color: "#ffffff",
                cursor: "pointer",
              }}
            >
              Save Settings
            </button>

            {saved && (
              <p
                role="status"
                style={{ color: "#166534", marginTop: "16px" }}
              >
                Settings saved for this session.
              </p>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}

export default Settings;
