
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  lazy,
  Suspense,
} from "react";

import "../App.css";

import Sidebar from "../components/Sidebar";
import DashboardChartsSkeleton from "../components/DashboardChartsSkeleton";

import {
  getDashboardSummary,
  getDashboardDonations,
} from "../services/api";

// Load chart code only when the Dashboard component needs it.
const DashboardCharts = lazy(
  () => import("../components/DashboardCharts")
);

function Dashboard({ currentPage, onNavigate }) {
  const [dashboard, setDashboard] = useState(null);
  const [donations, setDonations] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Prevent overlapping API requests.
  const requestInProgress = useRef(false);

  // =====================================
  // LOAD DASHBOARD DATA
  // =====================================

  const loadDashboard = useCallback(async (showRefresh = false) => {
    if (requestInProgress.current) {
      return;
    }

    requestInProgress.current = true;

    if (showRefresh) {
      setRefreshing(true);
    }

    try {
      const results = await Promise.allSettled([
        getDashboardSummary(),
        getDashboardDonations(),
      ]);

      const summaryResult = results[0];
      const donationsResult = results[1];

      if (summaryResult.status === "rejected") {
        throw summaryResult.reason;
      }

      setDashboard(summaryResult.value);

      if (donationsResult.status === "fulfilled") {
        const donationData = donationsResult.value;

        setDonations(
          Array.isArray(donationData) ? donationData : []
        );

        setError("");
      } else {
        console.error(
          "Failed to load donations:",
          donationsResult.reason
        );

        setError(
          "Dashboard loaded, but recent donation data could not be loaded."
        );
      }
    } catch (err) {
      console.error("Dashboard API error:", err);

      setError(
        "Unable to load dashboard data. Please check your backend."
      );
    } finally {
      requestInProgress.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // =====================================
  // INITIAL LOAD AND AUTO REFRESH
  // =====================================

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      loadDashboard();
    }, 0);

    // Refresh dashboard every 60 seconds.
    const interval = setInterval(() => {
      loadDashboard();
    }, 60000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [loadDashboard]);

  // =====================================
  // DASHBOARD VALUES
  // =====================================

  const totalDonors =
    dashboard?.donors?.total ?? 0;

  const totalReceivers =
    dashboard?.receivers?.total ?? 0;

  const totalVolunteers =
    dashboard?.volunteers?.total ?? 0;

  const totalDonations =
    dashboard?.food_donations?.total ?? donations.length;

  const activeDeliveries =
    dashboard?.deliveries?.active ?? 0;

  const completedDeliveries =
    dashboard?.deliveries?.completed ?? 0;

  const totalAssignments =
    dashboard?.deliveries?.total_assignments ?? 0;

  const foodSaved =
    Number(dashboard?.impact?.food_saved_kg ?? 0);

  const mealsAvailable =
    Number(dashboard?.impact?.meals_available ?? 0);

  const approvedDonations =
    dashboard?.food_donations?.safety_approved ?? 0;

  const availableReceivers =
    dashboard?.receivers?.approved ?? 0;

  const availableVolunteers =
    dashboard?.volunteers?.available ?? 0;

  const availableDonations =
    dashboard?.food_donations?.available ?? 0;

  // =====================================
  // PERFORMANCE PERCENTAGES
  // =====================================

  const completionPercentage =
    totalAssignments > 0
      ? Math.min(
          100,
          Math.round(
            (completedDeliveries / totalAssignments) * 100
          )
        )
      : 0;

  const safetyPercentage =
    totalDonations > 0
      ? Math.min(
          100,
          Math.round(
            (approvedDonations / totalDonations) * 100
          )
        )
      : 0;

  // =====================================
  // RECENT DONATIONS
  // =====================================

  const recentDonations = donations.slice(0, 5);

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div className="loading">
        Loading SmartFood City...
      </div>
    );
  }

  // =====================================
  // ERROR SCREEN
  // =====================================

  if (error && !dashboard) {
    return (
      <div className="loading">
        <p>{error}</p>

        <button
          className="dashboard-refresh-btn"
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "Try Again"}
        </button>
      </div>
    );
  }

  // =====================================
  // MAIN DASHBOARD
  // =====================================

  return (
    <div className="app">

      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <main className="main-content">

        <div className="dashboard-page">

          {/* DASHBOARD HEADER */}

          <div className="dashboard-topbar">

            <div>
              <h1>Dashboard</h1>

              <p>
                Welcome to SmartFood City – Food Redistribution
                Management System.
              </p>
            </div>

            <button
              className="dashboard-refresh-btn"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              {refreshing ? "Refreshing..." : "↻ Refresh"}
            </button>

          </div>

          {error && (
            <div className="dashboard-warning">
              {error}
            </div>
          )}

          {/* =====================================
              STATISTICS CARDS
          ===================================== */}

          <section className="dashboard-stats">

            <div className="dashboard-stat-card">
              <div className="stat-icon">🏢</div>

              <div className="dashboard-stat-info">
                <span>Total Donors</span>
                <h2>{totalDonors}</h2>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-icon">🏠</div>

              <div className="dashboard-stat-info">
                <span>Total Receivers</span>
                <h2>{totalReceivers}</h2>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-icon">🍱</div>

              <div className="dashboard-stat-info">
                <span>Food Donations</span>
                <h2>{totalDonations}</h2>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-icon">🚴</div>

              <div className="dashboard-stat-info">
                <span>Total Volunteers</span>
                <h2>{totalVolunteers}</h2>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-icon">🚚</div>

              <div className="dashboard-stat-info">
                <span>Active Deliveries</span>
                <h2>{activeDeliveries}</h2>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-icon">✅</div>

              <div className="dashboard-stat-info">
                <span>Completed Deliveries</span>
                <h2>{completedDeliveries}</h2>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-icon">⚖️</div>

              <div className="dashboard-stat-info">
                <span>Food Saved</span>
                <h2>{foodSaved} kg</h2>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="stat-icon">🍽️</div>

              <div className="dashboard-stat-info">
                <span>Meals Available</span>
                <h2>{mealsAvailable}</h2>
              </div>
            </div>

          </section>

          {/* =====================================
              DELIVERY AND FOOD SAFETY OVERVIEW
          ===================================== */}

          <section className="dashboard-insights">

            {/* DELIVERY PERFORMANCE */}

            <div className="dashboard-insight-panel">

              <div className="panel-header">
                <h3>Delivery Performance</h3>

                <span className="dashboard-live-label">
                  Live statistics
                </span>
              </div>

              <div className="dashboard-progress-content">

                <h2 className="dashboard-progress-number">
                  {completionPercentage}% Completion rate
                </h2>

                <div className="dashboard-progress-track">
                  <div
                    className="dashboard-progress-fill"
                    style={{
                      width: `${completionPercentage}%`,
                    }}
                  />
                </div>

                <div className="dashboard-progress-details">
                  <span>
                    Completed: {completedDeliveries}
                  </span>

                  <span>
                    Active: {activeDeliveries}
                  </span>
                </div>

              </div>

            </div>

            {/* FOOD SAFETY */}

            <div className="dashboard-insight-panel">

              <div className="panel-header">
                <h3>Food Safety Overview</h3>
              </div>

              <div className="dashboard-progress-content">

                <h2 className="dashboard-progress-number">
                  {safetyPercentage}% Safety-approved donations
                </h2>

                <div className="dashboard-progress-track">
                  <div
                    className="dashboard-progress-fill safety-fill"
                    style={{
                      width: `${safetyPercentage}%`,
                    }}
                  />
                </div>

                <div className="dashboard-progress-details">
                  <span>
                    Approved: {approvedDonations}
                  </span>

                  <span>
                    Total: {totalDonations}
                  </span>
                </div>

              </div>

            </div>

          </section>

          {/* =====================================
              LAZY-LOADED DONATION ANALYTICS
          ===================================== */}

          <Suspense
            fallback={<DashboardChartsSkeleton />}
          >
            <DashboardCharts donations={donations} />
          </Suspense>

          {/* =====================================
              RECENT DONATIONS AND SYSTEM OVERVIEW
          ===================================== */}

          <section className="dashboard-content-grid">

            {/* RECENT FOOD DONATIONS */}

            <div className="panel dashboard-donations-panel">

              <div className="panel-header">

                <div>
                  <h2>Recent Food Donations</h2>

                  <p className="dashboard-panel-subtitle">
                    Latest food donations received
                  </p>
                </div>

              </div>

              <div className="dashboard-donations-list">

                {recentDonations.length > 0 ? (

                  recentDonations.map((donation) => (

                    <div
                      className="dashboard-donation-row"
                      key={donation.id}
                    >

                      <div className="food-info">

                        <div className="food-icon">
                          🍛
                        </div>

                        <div>
                          <strong>
                            {donation.food_name || "Food Donation"}
                          </strong>

                          <span>
                            {donation.donor_name || "Unknown Donor"}
                          </span>

                          <small>
                            {donation.food_type || "Other"}
                          </small>
                        </div>

                      </div>

                      <div className="food-quantity">

                        <strong>
                          {donation.quantity_kg ?? 0} kg
                        </strong>

                        <span>
                          {donation.estimated_meals ?? 0} meals
                        </span>

                      </div>

                      <span
                        className={`dashboard-safety-status ${
                          donation.safety_status === "approved"
                            ? "approved"
                            : "pending"
                        }`}
                      >
                        {donation.safety_status || "pending"}
                      </span>

                    </div>

                  ))

                ) : (

                  <div className="analytics-empty">
                    No recent donations found.
                  </div>

                )}

              </div>

            </div>

            {/* SYSTEM OVERVIEW */}

            <div className="panel dashboard-overview-panel">

              <div className="panel-header">
                <h2>System Overview</h2>
              </div>

              <div className="dashboard-overview-item">

                <div className="overview-icon">
                  👥
                </div>

                <div className="overview-text">
                  <strong>Verified Receivers</strong>

                  <span>
                    <b>{availableReceivers}</b>
                    {" "}approved out of{" "}
                    <b>{totalReceivers}</b>
                  </span>
                </div>

              </div>

              <div className="dashboard-overview-item">

                <div className="overview-icon">
                  🚴
                </div>

                <div className="overview-text">
                  <strong>Available Volunteers</strong>

                  <span>
                    <b>{availableVolunteers}</b>
                    {" "}available out of{" "}
                    <b>{totalVolunteers}</b>
                  </span>
                </div>

              </div>

              <div className="dashboard-overview-item">

                <div className="overview-icon">
                  🍱
                </div>

                <div className="overview-text">
                  <strong>Available Donations</strong>

                  <span>
                    <b>{availableDonations}</b>
                    {" "}available out of{" "}
                    <b>{totalDonations}</b>
                  </span>
                </div>

              </div>

              <div className="dashboard-overview-item">

                <div className="overview-icon">
                  ❤️
                </div>

                <div className="overview-text">
                  <strong>Community Impact</strong>

                  <span>
                    <b>{foodSaved} kg</b>
                    {" "}of food recorded as saved
                  </span>
                </div>

              </div>

            </div>

          </section>

          {/* DASHBOARD FOOTER */}

          <footer className="dashboard-footer">
            SmartFood City | Reducing Food Waste, Feeding Communities.
          </footer>

        </div>

      </main>

    </div>
  );
}

export default Dashboard;
