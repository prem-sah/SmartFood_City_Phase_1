
import { useCallback, useEffect, useState } from "react";
import "../App.css";
import Sidebar from "../components/Sidebar";

const API_BASE_URL = "http://127.0.0.1:8000";

const DELIVERY_STATUSES = [
  "assigned",
  "picked_up",
  "in_transit",
  "delivered",
  "completed",
  "cancelled",
];

function Deliveries({ currentPage, onNavigate }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [updateMessage, setUpdateMessage] = useState("");

  const loadAssignments = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/assignments/`);

      if (!response.ok) {
        throw new Error("Failed to load assignments");
      }

      const data = await response.json();

      setAssignments(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      console.error("Deliveries API error:", err);
      setError("Unable to load deliveries. Check that FastAPI is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAssignments();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadAssignments]);

  async function updateDeliveryStatus(assignmentId, newStatus) {
    setUpdatingId(assignmentId);
    setUpdateMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/assignments/${assignmentId}/status?status=${encodeURIComponent(newStatus)}`,
        {
          method: "PATCH",
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || "Failed to update delivery status"
        );
      }

      await loadAssignments();

      setUpdateMessage(
        `Assignment #${assignmentId} updated successfully.`
      );
    } catch (err) {
      console.error("Status update error:", err);
      setError(err.message || "Unable to update delivery status.");
    } finally {
      setUpdatingId(null);
    }
  }

  function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString();
  }

  function formatStatus(status) {
    return (status || "unknown").replaceAll("_", " ");
  }

  function getStatusStyle(status) {
    const styles = {
      assigned: { background: "#fef3c7", color: "#92400e" },
      picked_up: { background: "#ede9fe", color: "#6d28d9" },
      in_transit: { background: "#dbeafe", color: "#1d4ed8" },
      delivered: { background: "#cffafe", color: "#155e75" },
      completed: { background: "#dcfce7", color: "#166534" },
      cancelled: { background: "#fee2e2", color: "#991b1b" },
    };

    return {
      ...(styles[status] || {
        background: "#f1f5f9",
        color: "#475569",
      }),
      padding: "7px 11px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 600,
      whiteSpace: "nowrap",
      display: "inline-block",
      textTransform: "capitalize",
    };
  }

  const filteredAssignments = assignments.filter((assignment) => {
    return (
      statusFilter === "all" ||
      (assignment.status || "").toLowerCase() === statusFilter
    );
  });

  return (
    <div className="app">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Deliveries</h1>
            <p>Track food pickups and delivery progress</p>
          </div>
        </header>

        <section className="panel deliveries-panel">
          <div className="panel-header deliveries-header">
            <div>
              <h2>Food Assignments</h2>
              <p>Manage food distribution and delivery status</p>
            </div>

            <div className="delivery-controls">
              <label htmlFor="delivery-status-filter">
                Filter:
              </label>

              <select
                id="delivery-status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
              >
                <option value="all">All Statuses</option>

                {DELIVERY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {formatStatus(status)}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  loadAssignments();
                }}
              >
                Refresh
              </button>

              <span className="delivery-count">
                {filteredAssignments.length} assignments
              </span>
            </div>
          </div>

          {updateMessage && (
            <p className="delivery-success" role="status">
              {updateMessage}
            </p>
          )}

          {loading ? (
            <p className="delivery-message">
              Loading deliveries...
            </p>
          ) : error ? (
            <p className="delivery-error" role="alert">
              {error}
            </p>
          ) : filteredAssignments.length === 0 ? (
            <p className="delivery-message">
              {assignments.length === 0
                ? "No delivery assignments available."
                : "No deliveries found for this status."}
            </p>
          ) : (
            <div className="deliveries-table-wrapper">
              <table className="deliveries-table">
                <thead>
                  <tr>
                    <th>Assignment</th>
                    <th>Food Details</th>
                    <th>Donor Organization</th>
                    <th>Receiver Organization</th>
                    <th>Volunteer</th>
                    <th>Pickup Time</th>
                    <th>Delivery Time</th>
                    <th>Status</th>
                    <th>Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredAssignments.map((assignment) => (
                    <tr key={assignment.id}>
                      <td className="assignment-id">
                        #{assignment.id}
                      </td>

                      <td>
                        <div className="delivery-food-name">
                          {assignment.food_name || "Unknown Food"}
                        </div>

                        <div className="delivery-subtext">
                          {assignment.food_type || "—"}
                        </div>

                        <div className="delivery-subtext">
                          {assignment.quantity_kg ?? "—"} kg
                          {" | "}
                          {assignment.estimated_meals ?? "—"} meals
                        </div>
                      </td>

                      <td>
                        {assignment.donor_organization || "—"}
                      </td>

                      <td>
                        {assignment.receiver_organization || "—"}
                      </td>

                      <td>
                        {assignment.volunteer_name || "—"}
                      </td>

                      <td className="delivery-date">
                        {formatDate(assignment.pickup_time)}
                      </td>

                      <td className="delivery-date">
                        {formatDate(assignment.delivery_time)}
                      </td>

                      <td>
                        <span style={getStatusStyle(assignment.status)}>
                          {formatStatus(assignment.status)}
                        </span>
                      </td>

                      <td>
                        <select
                          className="delivery-status-select"
                          value={assignment.status || "assigned"}
                          disabled={updatingId === assignment.id}
                          onChange={(event) =>
                            updateDeliveryStatus(
                              assignment.id,
                              event.target.value
                            )
                          }
                        >
                          {DELIVERY_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {formatStatus(status)}
                            </option>
                          ))}
                        </select>

                        {updatingId === assignment.id && (
                          <span className="delivery-updating">
                            Updating...
                          </span>
                        )}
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

export default Deliveries;
