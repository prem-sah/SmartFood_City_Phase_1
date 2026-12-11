
function DashboardChartsSkeleton() {
  return (
    <section className="dashboard-analytics">
      <div className="dashboard-analytics-heading">
        <div>
          <div className="skeleton skeleton-heading" />
          <div className="skeleton skeleton-subheading" />
        </div>

        <div className="skeleton skeleton-live-badge" />
      </div>

      <div className="dashboard-chart-grid">
        {/* Food Type Distribution Skeleton */}
        <div className="dashboard-chart-panel">
          <div className="dashboard-chart-header">
            <div>
              <div className="skeleton skeleton-chart-title" />
              <div className="skeleton skeleton-chart-description" />
            </div>

            <div className="skeleton skeleton-chart-total" />
          </div>

          <div className="skeleton-donut-area">
            <div className="skeleton-donut" />
          </div>
        </div>

        {/* Donation Status Skeleton */}
        <div className="dashboard-chart-panel">
          <div className="dashboard-chart-header">
            <div>
              <div className="skeleton skeleton-chart-title" />
              <div className="skeleton skeleton-chart-description" />
            </div>

            <div className="skeleton skeleton-chart-total" />
          </div>

          <div className="skeleton-bar-area">
            <div className="skeleton skeleton-bar-label" />
            <div className="skeleton skeleton-bar" />

            <div className="skeleton skeleton-bar-label short" />
            <div className="skeleton skeleton-bar medium" />

            <div className="skeleton skeleton-bar-label short" />
            <div className="skeleton skeleton-bar small" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default DashboardChartsSkeleton;
