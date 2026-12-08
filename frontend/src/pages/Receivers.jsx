
import { useEffect, useState } from "react";
import "../App.css";
import Sidebar from "../components/Sidebar";

const API_BASE_URL = "http://127.0.0.1:8000";

function Receivers({ currentPage, onNavigate }) {
  const [receivers, setReceivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadReceivers() {
      try {
        const response = await fetch(`${API_BASE_URL}/receivers/`);

        if (!response.ok) {
          throw new Error("Failed to load receivers");
        }

        const data = await response.json();
        setReceivers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Receivers API error:", err);
        setError("Unable to load receivers. Check that FastAPI is running.");
      } finally {
        setLoading(false);
      }
    }

    loadReceivers();
  }, []);

  return (
    <div className="app">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Receivers</h1>
            <p>Manage organizations receiving surplus food</p>
          </div>
        </header>

        <section className="panel">
          <div className="panel-header">
            <h2>Registered Receivers</h2>
            <span>{receivers.length} organizations</span>
          </div>

          {loading ? (
            <p>Loading receivers...</p>
          ) : error ? (
            <p>{error}</p>
          ) : receivers.length === 0 ? (
            <p>No receivers registered yet.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                }}
              >
                <thead>
                  <tr>
                    <th style={{ padding: "12px" }}>ID</th>
                    <th style={{ padding: "12px" }}>Organization</th>
                    <th style={{ padding: "12px" }}>Type</th>
                    <th style={{ padding: "12px" }}>Address</th>
                    <th style={{ padding: "12px" }}>Capacity</th>
                    <th style={{ padding: "12px" }}>Verification</th>
                  </tr>
                </thead>

                <tbody>
                  {receivers.map((receiver) => (
                    <tr key={receiver.id}>
                      <td style={{ padding: "12px" }}>{receiver.id}</td>
                      <td style={{ padding: "12px" }}>
                        <strong>
                          {receiver.organization_name ??
                            receiver.name ??
                            "Unnamed organization"}
                        </strong>
                      </td>
                      <td style={{ padding: "12px" }}>
                        {receiver.organization_type ??
                          receiver.receiver_type ??
                          "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {receiver.address ?? "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {receiver.capacity ?? receiver.capacity_meals ?? "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {receiver.verification_status ?? "Not specified"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Receivers;
