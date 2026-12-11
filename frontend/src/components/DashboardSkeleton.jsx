
import "../App.css";
import Sidebar from "./Sidebar";

function DashboardSkeleton({ currentPage, onNavigate }) {
  return (
    <div className="app">
      <Sidebar
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <main className="main-content">
        <div className="dashboard-page dashboard-skeleton">

          {/* Header */}
          <div className="skeleton-header">
            <div>
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-subtitle" />
            </div>

            <div className="skeleton skeleton-button" />
          </div>

          {/* Statistics cards */}
          <section className="dashboard-stats">
            {Array.from({ length: 8 }).map((_, index) => (
              <div className="dashboard-stat-card" key={index}>
                <div className="skeleton skeleton-icon" />

                <div className="skeleton skeleton-label" />

                <div className="skeleton skeleton-value" />
              </div>
            ))}
          </section>

          {/* Performance panels */}
          <section className="dashboard-insights">
            {Array.from({ length: 2 }).map((_, index) => (
              <div className="dashboard-insight-panel" key={index}>
                <div className="skeleton skeleton-panel-title" />

                <div className="skeleton skeleton-progress-text" />

                <div className="skeleton skeleton-progress-bar" />

                <div className="skeleton skeleton-small-text" />
              </div>
            ))}
          </section>

          {/* Analytics section */}
          <section className="skeleton-analytics">
            <div className="skeleton-analytics-header">
              <div>
                <div className="skeleton skeleton-panel-title" />
                <div className="skeleton skeleton-subtitle" />
              </div>

              <div className="skeleton skeleton-badge" />
            </div>

            <div className="dashboard-chart-grid">
              {Array.from({ length: 2 }).map((_, index) => (
                <div className="dashboard-chart-panel" key={index}>
                  <div className="skeleton skeleton-panel-title" />

                  <div className="skeleton-chart-area">
                    {index === 0 ? (
                      <div className="skeleton skeleton-donut" />
                    ) : (
                      <div className="skeleton-bars">
                        <div className="skeleton skeleton-bar bar-one" />
                        <div className="skeleton skeleton-bar bar-two" />
                        <div className="skeleton skeleton-bar bar-three" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent donations and overview */}
          <section className="dashboard-content-grid">
            <div className="panel">
              <div className="skeleton skeleton-panel-title" />

              {Array.from({ length: 4 }).map((_, index) => (
                <div className="skeleton-donation-row" key={index}>
                  <div className="skeleton skeleton-icon" />

                  <div className="skeleton-donation-details">
                    <div className="skeleton skeleton-label" />
                    <div className="skeleton skeleton-small-text" />
                  </div>

                  <div className="skeleton skeleton-value" />
                </div>
              ))}
            </div>

            <div className="panel">
              <div className="skeleton skeleton-panel-title" />

              {Array.from({ length: 4 }).map((_, index) => (
                <div className="skeleton-overview-row" key={index}>
                  <div className="skeleton skeleton-icon" />

                  <div className="skeleton-donation-details">
                    <div className="skeleton skeleton-label" />
                    <div className="skeleton skeleton-small-text" />
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}

export default DashboardSkeleton;
