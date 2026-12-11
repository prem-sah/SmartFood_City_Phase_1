
import { memo, useMemo } from "react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const CHART_COLORS = [
  "#269b68",
  "#438eaf",
  "#e7a23b",
  "#8968c5",
  "#dc6b78",
  "#64748b",
];

const EMPTY_DONATIONS = [];

function DashboardCharts({
  donations = EMPTY_DONATIONS,
}) {
  // Food category distribution
  const foodTypeChartData = useMemo(() => {
    const groups = {};

    donations.forEach((donation) => {
      const type = donation.food_type || "Other";

      if (!groups[type]) {
        groups[type] = {
          name: type,
          quantity: 0,
        };
      }

      groups[type].quantity +=
        Number(donation.quantity_kg) || 0;
    });

    return Object.values(groups);
  }, [donations]);

  // Total donated quantity
  const totalFoodQuantity = useMemo(
    () =>
      foodTypeChartData.reduce(
        (sum, item) => sum + item.quantity,
        0
      ),
    [foodTypeChartData]
  );

  // Donation status distribution
  const donationStatusChartData = useMemo(() => {
    const groups = {};

    donations.forEach((donation) => {
      const status = donation.status || "unknown";

      if (!groups[status]) {
        groups[status] = {
          status: status.replaceAll("_", " "),
          count: 0,
        };
      }

      groups[status].count += 1;
    });

    return Object.values(groups);
  }, [donations]);

  return (
    <section className="dashboard-analytics">

      <div className="dashboard-analytics-heading">
        <div>
          <h2>Donation Analytics</h2>
          <p>
            Insights based on recorded food donations
          </p>
        </div>

        <span className="analytics-live-badge">
          ● Live Data
        </span>
      </div>

      <div className="dashboard-chart-grid">

        {/* FOOD TYPE DOUGHNUT CHART */}

        <div className="dashboard-chart-panel">

          <div className="dashboard-chart-header">
            <div>
              <h3>Food Type Distribution</h3>
              <p>Quantity donated by food category</p>
            </div>

            <div className="chart-total">
              <strong>
                {totalFoodQuantity.toFixed(1)} kg
              </strong>
              <span>Total quantity</span>
            </div>
          </div>

          {foodTypeChartData.length > 0 ? (

            <div className="dashboard-donut-container">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>

                  <Pie
                    data={foodTypeChartData}
                    dataKey="quantity"
                    nameKey="name"
                    cx="50%"
                    cy="48%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {foodTypeChartData.map((entry, index) => (
                      <Cell
                        key={`food-${index}`}
                        fill={
                          CHART_COLORS[
                            index % CHART_COLORS.length
                          ]
                        }
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => [
                      `${Number(value).toFixed(1)} kg`,
                      "Quantity",
                    ]}
                  />

                  <Legend verticalAlign="bottom" />

                </PieChart>
              </ResponsiveContainer>
            </div>

          ) : (
            <div className="analytics-empty">
              No food donation data available.
            </div>
          )}

        </div>

        {/* DONATION STATUS BAR CHART */}

        <div className="dashboard-chart-panel">

          <div className="dashboard-chart-header">
            <div>
              <h3>Donation Status Overview</h3>
              <p>Current donation status breakdown</p>
            </div>

            <div className="chart-total">
              <strong>{donations.length}</strong>
              <span>Total donations</span>
            </div>
          </div>

          {donationStatusChartData.length > 0 ? (

            <div className="dashboard-status-chart">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={donationStatusChartData}
                  layout="vertical"
                  margin={{
                    top: 5,
                    right: 25,
                    left: 15,
                    bottom: 5,
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#e8eee9"
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    stroke="#87938b"
                    fontSize={11}
                  />

                  <YAxis
                    type="category"
                    dataKey="status"
                    width={85}
                    stroke="#66766c"
                    fontSize={11}
                  />

                  <Tooltip />

                  <Bar
                    dataKey="count"
                    name="Donations"
                    radius={[0, 7, 7, 0]}
                    barSize={25}
                  >
                    {donationStatusChartData.map(
                      (entry, index) => (
                        <Cell
                          key={`status-${index}`}
                          fill={
                            CHART_COLORS[
                              index % CHART_COLORS.length
                            ]
                          }
                        />
                      )
                    )}
                  </Bar>

                </BarChart>
              </ResponsiveContainer>
            </div>

          ) : (
            <div className="analytics-empty">
              No donation status data available.
            </div>
          )}

        </div>

      </div>
    </section>
  );
}

export default memo(DashboardCharts);
