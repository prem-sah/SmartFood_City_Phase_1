
import { useEffect, useState } from "react";
import "../App.css";
import Sidebar from "../components/Sidebar";

const API_BASE_URL = "http://127.0.0.1:8000";

function Volunteers({ currentPage, onNavigate }) {
  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadVolunteers() {
      try {
        const response = await fetch(`${API_BASE_URL}/volunteers/`);

        if (!response.ok) {
          throw new Error("Failed to load volunteers");
        }

        const data = await response.json();
        setVolunteers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Volunteers API error:", err);
        setError("Unable to load volunteers. Check that FastAPI is running.");
      } finally {
        setLoading(false);
      }
    }

    loadVolunteers();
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
            <h1>Volunteers</h1>
            <p>Manage volunteers supporting food redistribution</p>
          </div>
        </header>

        <section className="panel">
          <div className="panel-header">
            <h2>Registered Volunteers</h2>
            <span>{volunteers.length} volunteers</span>
          </div>

          {loading ? (
            <p>Loading volunteers...</p>
          ) : error ? (
            <p>{error}</p>
          ) : volunteers.length === 0 ? (
            <p>No volunteers registered yet.</p>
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
                    <th style={{ padding: "12px" }}>Vehicle</th>
                    <th style={{ padding: "12px" }}>Availability</th>
                    <th style={{ padding: "12px" }}>Latitude</th>
                    <th style={{ padding: "12px" }}>Longitude</th>
                  </tr>
                </thead>

                <tbody>
                  {volunteers.map((volunteer) => (
                    <tr key={volunteer.id}>
                      <td style={{ padding: "12px" }}>
                        {volunteer.id}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {volunteer.vehicle_type ?? "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {volunteer.availability ?? "Not specified"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {volunteer.latitude ?? "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {volunteer.longitude ?? "—"}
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

export default Volunteers;
