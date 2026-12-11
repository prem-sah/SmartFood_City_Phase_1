
import { useCallback, useEffect, useState } from "react";
import "../App.css";
import Sidebar from "../components/Sidebar";
import {
  getDonors,
  createDonor,
  updateDonor,
  deleteDonor,
} from "../services/api";

function Donors({ currentPage, onNavigate }) {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    email: "",
    phone: "",
    organization_name: "",
    organization_type: "",
    address: "",
    latitude: "",
    longitude: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const loadDonors = useCallback(async () => {
    try {
      const data = await getDonors();
      setDonors(Array.isArray(data) ? data : []);
      setError("");
    } catch {
      setError("Unable to load donors. Please check the backend.");
    } finally {
      setLoading(false);
    }
  }, []);

useEffect(() => {
  const timer = setTimeout(() => {
    loadDonors();
  }, 0);

  return () => clearTimeout(timer);
}, [loadDonors]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function openAddForm() {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(donor) {
    setEditingId(donor.id);
    setFormData({
      ...initialForm,
      organization_name: donor.organization_name || "",
      organization_type: donor.organization_type || "",
      address: donor.address || "",
      latitude: donor.latitude ?? "",
      longitude: donor.longitude ?? "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (editingId !== null) {
        const donorData = {
          organization_name: formData.organization_name.trim(),
          organization_type: formData.organization_type,
          address: formData.address.trim() || null,
          latitude:
            formData.latitude === "" ? null : Number(formData.latitude),
          longitude:
            formData.longitude === "" ? null : Number(formData.longitude),
        };

        await updateDonor(editingId, donorData);
        setSuccess("Donor updated successfully!");
      } else {
        const donorData = {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || null,
          organization_name: formData.organization_name.trim(),
          organization_type: formData.organization_type,
          address: formData.address.trim(),
          latitude: Number(formData.latitude),
          longitude: Number(formData.longitude),
        };

        await createDonor(donorData);
        setSuccess("Donor registered successfully!");
      }

      closeForm();
      await loadDonors();
    } catch (err) {
      setError(err.message || "Unable to save donor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(donor) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${donor.organization_name}?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDonor(donor.id);
      setSuccess("Donor deleted successfully!");
      await loadDonors();
    } catch (err) {
      setError(err.message || "Unable to delete donor.");
    }
  }

  return (
    <div className="app">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <main className="main-content donors-page">
        <header className="topbar">
          <div>
            <h1>Donors</h1>
            <p>Manage organizations donating surplus food</p>
          </div>
        </header>

        {success && (
          <div className="donor-success" role="status">
            {success}
          </div>
        )}

        {error && (
          <div className="donor-error" role="alert">
            {error}
          </div>
        )}

        <section className="panel donors-panel">
          <div className="panel-header">
            <div>
              <h2>Registered Donors</h2>
              <p>Organizations contributing surplus food</p>
            </div>

            <div className="donor-header-actions">
              <span className="donors-count">
                {donors.length}{" "}
                {donors.length === 1
                  ? "organization"
                  : "organizations"}
              </span>

              <button
                type="button"
                className="add-donor-btn"
                onClick={openAddForm}
              >
                + Add New Donor
              </button>
            </div>
          </div>

          {showForm && (
            <form className="donor-form" onSubmit={handleSubmit}>
              <h3>
                {editingId !== null
                  ? "Edit Donor"
                  : "Register New Donor"}
              </h3>

              <div className="donor-form-grid">
                {editingId === null && (
                  <>
                    <div className="donor-form-group">
                      <label>Contact Person Name *</label>
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="donor-form-group">
                      <label>Email Address *</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="donor-form-group">
                      <label>Phone Number</label>
                      <input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </div>
                  </>
                )}

                <div className="donor-form-group">
                  <label>Organization Name *</label>
                  <input
                    name="organization_name"
                    value={formData.organization_name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="donor-form-group">
                  <label>Organization Type *</label>
                  <select
                    name="organization_type"
                    value={formData.organization_type}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select organization type</option>
                    <option value="Party Palace">Party Palace</option>
                    <option value="Hotel">Hotel</option>
                    <option value="Restaurant">Restaurant</option>
                    <option value="Catering Service">Catering Service</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="donor-form-group">
                  <label>Address</label>
                  <input
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                  />
                </div>

                <div className="donor-form-group">
                  <label>Latitude</label>
                  <input
                    type="number"
                    name="latitude"
                    value={formData.latitude}
                    onChange={handleChange}
                    step="any"
                    min="-90"
                    max="90"
                  />
                </div>

                <div className="donor-form-group">
                  <label>Longitude</label>
                  <input
                    type="number"
                    name="longitude"
                    value={formData.longitude}
                    onChange={handleChange}
                    step="any"
                    min="-180"
                    max="180"
                  />
                </div>
              </div>

              <div className="donor-header-actions">
                <button
                  type="submit"
                  className="submit-donor-btn"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingId !== null
                    ? "Save Changes"
                    : "Register Donor"}
                </button>

                <button
                  type="button"
                  className="add-donor-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="donors-message">Loading donors...</div>
          ) : donors.length === 0 ? (
            <div className="donors-message">
              No donors registered yet.
            </div>
          ) : (
            <div className="donors-table-wrapper">
              <table className="donors-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Organization</th>
                    <th>Organization Type</th>
                    <th>Address</th>
                    <th>Location Coordinates</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {donors.map((donor) => (
                    <tr key={donor.id}>
                      <td>#{donor.id}</td>

                      <td>
                        <strong className="donor-name">
                          {donor.organization_name ||
                            "Unnamed Organization"}
                        </strong>
                      </td>

                      <td>
                        <span className="donor-type">
                          {donor.organization_type || "Not specified"}
                        </span>
                      </td>

                      <td>{donor.address || "Not provided"}</td>

                      <td>
                        {donor.latitude != null &&
                        donor.longitude != null
                          ? `${donor.latitude}, ${donor.longitude}`
                          : "Not provided"}
                      </td>

                      <td>
                        <div className="donor-header-actions">
                          <button
                            type="button"
                            className="edit-donor-btn"
                            onClick={() => openEditForm(donor)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="delete-donor-btn"
                            onClick={() => handleDelete(donor)}
                          >
                            Delete
                          </button>
                        </div>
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

export default Donors;
