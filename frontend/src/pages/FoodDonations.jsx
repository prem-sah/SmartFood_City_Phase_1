
import { useCallback, useEffect, useState } from "react";

import "../App.css";
import Sidebar from "../components/Sidebar";

const API_BASE_URL = "http://127.0.0.1:8000";

const emptyForm = {
  donor_id: "",
  food_name: "",
  food_type: "",
  quantity_kg: "",
  estimated_meals: "",
  prepared_at: "",
  available_until: "",
  storage_condition: "",
};

function FoodDonations({ currentPage, onNavigate }) {
  const [donations, setDonations] = useState([]);
  const [donors, setDonors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load donations and donors
  const loadData = useCallback(async () => {
    try {
      const [donationResponse, donorResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/food-donations/`),
        fetch(`${API_BASE_URL}/donors/`),
      ]);

      // State update occurs after the asynchronous fetch
      setError("");

      if (!donationResponse.ok || !donorResponse.ok) {
        throw new Error("Failed to load donations or donors.");
      }

      const donationData = await donationResponse.json();
      const donorData = await donorResponse.json();

      setDonations(Array.isArray(donationData) ? donationData : []);
      setDonors(Array.isArray(donorData) ? donorData : []);
    } catch (err) {
      console.error("Food donations API error:", err);
      setError(
        err.message || "Unable to load data. Check that FastAPI is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

// Initial data loading
useEffect(() => {
  // eslint-disable-next-line react-hooks/set-state-in-effect
  loadData();
}, [loadData]);

  // Format dates for table
  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString();
  }

  // Convert API date to datetime-local input format
  function toDateTimeLocal(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
  }

  function getErrorMessage(data, fallback) {
    if (typeof data?.detail === "string") return data.detail;
    return fallback;
  }

  // Open Add Form
  function openAddForm() {
    setEditingId(null);
    setForm({ ...emptyForm });
    setMessage("");
    setError("");
    setShowForm(true);
  }

  // Open Edit Form
  function openEditForm(donation) {
    setEditingId(donation.id);

    setForm({
      donor_id: String(donation.donor_id),
      food_name: donation.food_name || "",
      food_type: donation.food_type || "",
      quantity_kg: String(donation.quantity_kg ?? ""),
      estimated_meals: String(donation.estimated_meals ?? ""),
      prepared_at: toDateTimeLocal(donation.prepared_at),
      available_until: toDateTimeLocal(donation.available_until),
      storage_condition: donation.storage_condition || "",
    });

    setMessage("");
    setError("");
    setShowForm(true);
  }

  // Close Form
  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  }

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Add or Update Donation
  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (!form.donor_id) {
      setError("Please select a donor.");
      return;
    }

    if (
      !form.food_name.trim() ||
      !form.food_type.trim() ||
      !form.prepared_at ||
      !form.available_until
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isFinite(Number(form.quantity_kg)) ||
      Number(form.quantity_kg) <= 0 ||
      !Number.isInteger(Number(form.estimated_meals)) ||
      Number(form.estimated_meals) <= 0
    ) {
      setError("Quantity and estimated meals must be greater than zero.");
      return;
    }

    if (
      new Date(form.available_until) <= new Date(form.prepared_at)
    ) {
      setError("Available until must be later than prepared at.");
      return;
    }

    const payload = {
      donor_id: Number(form.donor_id),
      food_name: form.food_name.trim(),
      food_type: form.food_type.trim(),
      quantity_kg: Number(form.quantity_kg),
      estimated_meals: Number(form.estimated_meals),
      prepared_at: new Date(form.prepared_at).toISOString(),
      available_until: new Date(form.available_until).toISOString(),
      storage_condition: form.storage_condition.trim() || null,
    };

    setSaving(true);

    try {
      const url = editingId
        ? `${API_BASE_URL}/food-donations/${editingId}`
        : `${API_BASE_URL}/food-donations/`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Unable to save food donation.")
        );
      }

      setMessage(
        editingId
          ? "Food donation updated successfully."
          : "Food donation created successfully."
      );

      closeForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  // Delete Donation
  async function handleDelete(donation) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${donation.food_name}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/food-donations/${donation.id}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Unable to delete food donation.")
        );
      }

      setMessage(data.message || "Food donation deleted successfully.");

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete food donation.");
    }
  }

  // Approve or Reject Food Safety
  async function handleSafetyUpdate(donation, safetyStatus) {
    const confirmed = window.confirm(
      `Are you sure you want to ${safetyStatus} this donation?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/food-donations/${donation.id}/safety`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            safety_status: safetyStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          getErrorMessage(data, "Unable to update food safety.")
        );
      }

      setMessage(`Food safety ${safetyStatus} successfully.`);

      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update food safety.");
    }
  }

  // Get Donor Name
  function getDonorName(donorId) {
    const donor = donors.find(
      (item) => Number(item.id) === Number(donorId)
    );

    return (
      donor?.organization_name ||
      donor?.name ||
      `Donor #${donorId}`
    );
  }

  const inputStyle = {
    width: "100%",
    padding: "10px",
    border: "1px solid #d1d5db",
    borderRadius: "6px",
    boxSizing: "border-box",
  };

  const buttonStyle = {
    padding: "9px 13px",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
    marginRight: "5px",
    marginBottom: "4px",
  };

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

          <button
            type="button"
            onClick={openAddForm}
            style={{
              ...buttonStyle,
              background: "#2563eb",
              color: "white",
            }}
          >
            + Add Donation
          </button>
        </header>

        {message && (
          <p style={{ color: "green", margin: "12px 0" }}>
            {message}
          </p>
        )}

        {error && (
          <p style={{ color: "red", margin: "12px 0" }}>
            {error}
          </p>
        )}

        {/* Add / Edit Form */}
        {showForm && (
          <section
            className="panel"
            style={{ marginBottom: "20px" }}
          >
            <div className="panel-header">
              <h2>
                {editingId
                  ? "Edit Food Donation"
                  : "Add Food Donation"}
              </h2>

              <button type="button" onClick={closeForm}>
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "15px",
                }}
              >
                <label>
                  Donor *
                  <select
                    name="donor_id"
                    value={form.donor_id}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                  >
                    <option value="">Select donor</option>

                    {donors.map((donor) => (
                      <option key={donor.id} value={donor.id}>
                        {donor.organization_name ||
                          donor.name ||
                          `Donor #${donor.id}`}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Food Name *
                  <input
                    name="food_name"
                    value={form.food_name}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                    placeholder="e.g. Vegetable Biryani"
                  />
                </label>

                <label>
                  Food Type *
                  <input
                    name="food_type"
                    value={form.food_type}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                    placeholder="e.g. Vegetarian"
                  />
                </label>

                <label>
                  Quantity (kg) *
                  <input
                    type="number"
                    name="quantity_kg"
                    value={form.quantity_kg}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                    style={inputStyle}
                  />
                </label>

                <label>
                  Estimated Meals *
                  <input
                    type="number"
                    name="estimated_meals"
                    value={form.estimated_meals}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                    style={inputStyle}
                  />
                </label>

                <label>
                  Prepared At *
                  <input
                    type="datetime-local"
                    name="prepared_at"
                    value={form.prepared_at}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                  />
                </label>

                <label>
                  Available Until *
                  <input
                    type="datetime-local"
                    name="available_until"
                    value={form.available_until}
                    onChange={handleChange}
                    required
                    style={inputStyle}
                  />
                </label>

                <label>
                  Storage Condition
                  <input
                    name="storage_condition"
                    value={form.storage_condition}
                    onChange={handleChange}
                    style={inputStyle}
                    placeholder="e.g. Refrigerated"
                  />
                </label>
              </div>

              <div style={{ marginTop: "18px" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    ...buttonStyle,
                    background: "#16a34a",
                    color: "white",
                    opacity: saving ? 0.6 : 1,
                  }}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Donation"
                    : "Save Donation"}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  style={{
                    ...buttonStyle,
                    background: "#e5e7eb",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Registered Donations Table */}
        <section className="panel">
          <div className="panel-header">
            <h2>Registered Food Donations</h2>
            <span>{donations.length} donations</span>
          </div>

          {loading ? (
            <p>Loading food donations...</p>
          ) : donations.length === 0 ? (
            <p>No food donations available.</p>
          ) : (
            <div style={{ overflowX: "auto", width: "100%" }}>
              <table
                style={{
                  width: "100%",
                  minWidth: "1050px",
                  borderCollapse: "collapse",
                  textAlign: "left",
                }}
              >
                <thead>
                  <tr>
                    <th style={{ padding: "12px" }}>Food</th>
                    <th style={{ padding: "12px" }}>Donor</th>
                    <th style={{ padding: "12px" }}>Type</th>
                    <th style={{ padding: "12px" }}>Quantity</th>
                    <th style={{ padding: "12px" }}>Meals</th>
                    <th style={{ padding: "12px" }}>Prepared At</th>
                    <th style={{ padding: "12px" }}>Available Until</th>
                    <th style={{ padding: "12px" }}>Storage</th>
                    <th style={{ padding: "12px" }}>Safety</th>
                    <th style={{ padding: "12px" }}>Status</th>
                    <th style={{ padding: "12px" }}>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {donations.map((donation) => (
                    <tr key={donation.id}>
                      <td style={{ padding: "12px" }}>
                        <strong>{donation.food_name}</strong>
                      </td>

                      <td style={{ padding: "12px" }}>
                        {getDonorName(donation.donor_id)}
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
                        <strong>
                          {donation.safety_status ?? "pending"}
                        </strong>

                        {donation.safety_status === "pending" && (
                          <div style={{ marginTop: "6px" }}>
                            <button
                              type="button"
                              onClick={() =>
                                handleSafetyUpdate(donation, "approved")
                              }
                              style={{
                                ...buttonStyle,
                                background: "#dcfce7",
                                color: "#166534",
                              }}
                            >
                              Approve
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleSafetyUpdate(donation, "rejected")
                              }
                              style={{
                                ...buttonStyle,
                                background: "#fee2e2",
                                color: "#991b1b",
                              }}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>

                      <td style={{ padding: "12px" }}>
                        {donation.status ?? "—"}
                      </td>

                      <td style={{ padding: "12px" }}>
                        <button
                          type="button"
                          onClick={() => openEditForm(donation)}
                          style={{
                            ...buttonStyle,
                            background: "#dbeafe",
                            color: "#1d4ed8",
                          }}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(donation)}
                          style={{
                            ...buttonStyle,
                            background: "#fee2e2",
                            color: "#b91c1c",
                          }}
                        >
                          Delete
                        </button>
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
