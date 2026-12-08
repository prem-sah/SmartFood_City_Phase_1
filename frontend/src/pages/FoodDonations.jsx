
import { useEffect, useState } from "react";
import "../App.css";
import Sidebar from "../components/Sidebar";

const API_BASE_URL = "http://127.0.0.1:8000";

function FoodDonations({ currentPage, onNavigate }) {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDonations() {
      try {
        const response = await fetch(`${API_BASE_URL}/food-donations/`);

        if (!response.ok) {
          throw new Error("Failed to load food donations");
        }

        const data = await response.json();
        setDonations(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Food donations API error:", err);
        setError("Unable to load food donations. Check that FastAPI is running.");
      } finally {
        setLoading(false);
      }
    }

    loadDonations();
  }, []);

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString();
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
            <h1>Food Donations</h1>
            <p>Track surplus food and food safety status</p>
          </div>
        </header>

        <section className="panel">
          <div className="panel-header">
            <h2>Registered Food Donations</h2>
            <span>{donations.length} donations</span>
          </div>

          {loading ? (
            <p>Loading food donations...</p>
          ) : error ? (
            <p>{error}</p>
          ) : donations.length === 0 ? (
            <p>No food donations available.</p>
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
                    <th style={{ padding: "12px" }}>Food</th>
                    <th style={{ padding: "12px" }}>Type</th>
                    <th style={{ padding: "12px" }}>Quantity</th>
                    <th style={{ padding: "12px" }}>Meals</th>
                    <th style={{ padding: "12px" }}>Prepared At</th>
                    <th style={{ padding: "12px" }}>Available Until</th>
                    <th style={{ padding: "12px" }}>Storage</th>
                    <th style={{ padding: "12px" }}>Safety</th>
                    <th style={{ padding: "12px" }}>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {donations.map((donation) => (
                    <tr key={donation.id}>
                      <td style={{ padding: "12px" }}>
                        <strong>{donation.food_name}</strong>
                      </td>
                      <td style={{ padding: "12px" }}>
                        {donation.food_type ?? "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {donation.quantity_kg ?? "—"} kg
                      </td>
                      <td style={{ padding: "12px" }}>
                        {donation.estimated_meals ?? "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {formatDate(donation.prepared_at)}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {formatDate(donation.available_until)}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {donation.storage_condition ?? "—"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {donation.safety_status ?? "pending"}
                      </td>
                      <td style={{ padding: "12px" }}>
                        {donation.status ?? "—"}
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

export default FoodDonations;
