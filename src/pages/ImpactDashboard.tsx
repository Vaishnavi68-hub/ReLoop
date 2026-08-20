import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Package, CheckCircle, Recycle, TrendingDown, Scale, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { calculateImpactMetrics, CATEGORY_WEIGHTS } from '../lib/impact';

const COLORS = ['#2d7d4e', '#4ade80', '#86efac', '#bbf7d0', '#dcfce7', '#f0fdf4'];

const WEIGHT_ROWS = [
  { category: 'Desk', weight: 20 },
  { category: 'Table', weight: 25 },
  { category: 'Chair', weight: 7 },
  { category: 'Laptop', weight: 2 },
  { category: 'Desktop', weight: 4 },
  { category: 'Book / Textbook', weight: 0.5 },
  { category: 'LED Light', weight: 0.3 },
  { category: 'Clothing', weight: 0.4 },
  { category: 'Appliance (avg)', weight: 8 },
  { category: 'Construction (avg)', weight: 25 },
];

function MetricCard({
  icon, label, value, sub, color = 'green',
}: { icon: React.ReactNode; label: string; value: string | number; sub?: string; color?: string }) {
  return (
    <div className="card p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
        color === 'green' ? 'bg-green-100 text-green-primary' :
        color === 'blue' ? 'bg-blue-100 text-blue-600' :
        color === 'orange' ? 'bg-orange-100 text-orange-600' :
        'bg-purple-100 text-purple-600'
      }`}>
        {icon}
      </div>
      <p className="text-3xl font-extrabold text-charcoal-800 mb-1">{value}</p>
      <p className="text-sm font-medium text-charcoal-600">{label}</p>
      {sub && <p className="text-xs text-charcoal-400 mt-1">{sub}</p>}
    </div>
  );
}

export function ImpactDashboard() {
  const { items } = useStore();
  const metrics = calculateImpactMetrics(items);

  // Category breakdown for bar chart
  const categoryData = Object.entries(
    items.reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, count]) => ({ name: name.length > 12 ? name.substring(0, 12) + '…' : name, count }));

  // Status breakdown for pie
  const statusCounts = items.reduce<Record<string, number>>((acc, i) => {
    acc[i.status] = (acc[i.status] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Reused items for weight chart
  const reusedByCategory = items
    .filter(i => i.status === 'Reused')
    .reduce<Record<string, number>>((acc, i) => {
      const name = i.category.length > 10 ? i.category.substring(0, 10) + '…' : i.category;
      acc[name] = (acc[name] || 0) + (CATEGORY_WEIGHTS[i.category] || 5) * i.quantity;
      return acc;
    }, {});
  const wasteChart = Object.entries(reusedByCategory).map(([name, kg]) => ({ name, kg: Math.round(kg) }));

  return (
    <div className="min-h-screen bg-charcoal-50 py-8 px-4">
      <div className="container-main">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-primary rounded-xl flex items-center justify-center">
              <TrendingDown className="h-5 w-5 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-charcoal-800">ReLoop Impact</h1>
          </div>
          <p className="text-charcoal-500">Live metrics based on platform activity. All waste figures are estimates.</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <MetricCard icon={<Package className="h-5 w-5" />} label="Items Listed" value={metrics.itemsListed} color="blue" />
          <MetricCard icon={<CheckCircle className="h-5 w-5" />} label="Items Matched" value={metrics.itemsMatched} color="green" />
          <MetricCard icon={<Recycle className="h-5 w-5" />} label="Items Reused" value={metrics.itemsReused} color="green" />
          <MetricCard icon={<Zap className="h-5 w-5" />} label="Transfers" value={metrics.successfulTransfers} color="orange" />
          <MetricCard icon={<TrendingDown className="h-5 w-5" />} label="Waste Avoided (Est.)" value={`${metrics.wasteAvoidedKg} kg`} sub="Estimated" color="purple" />
          <MetricCard icon={<Scale className="h-5 w-5" />} label="Units Redistributed" value={metrics.demandSatisfied} color="blue" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Category distribution */}
          <div className="card p-5">
            <h3 className="text-base font-semibold text-charcoal-700 mb-1">Items by Category</h3>
            <p className="text-xs text-charcoal-400 mb-4">Number of listings per category</p>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={categoryData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e9ecef' }}
                    cursor={{ fill: '#f0fdf4' }}
                  />
                  <Bar dataKey="count" fill="#2d7d4e" radius={[4, 4, 0, 0]} name="Listings" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-40 text-charcoal-300 text-sm">No data yet</div>
            )}
          </div>

          {/* Status pie */}
          <div className="card p-5">
            <h3 className="text-base font-semibold text-charcoal-700 mb-1">Item Status Breakdown</h3>
            <p className="text-xs text-charcoal-400 mb-4">Current status of all listings</p>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-40 text-charcoal-300 text-sm">No data yet</div>
            )}
          </div>
        </div>

        {/* Waste chart (if any reused) */}
        {wasteChart.length > 0 && (
          <div className="card p-5 mb-8">
            <h3 className="text-base font-semibold text-charcoal-700 mb-1">Estimated Waste Avoided by Category</h3>
            <p className="text-xs text-charcoal-400 mb-4">Based on average weights per item type (kg)</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={wasteChart} margin={{ top: 5, right: 5, left: -10, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit=" kg" />
                <Tooltip
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  formatter={(v: number) => [`${v} kg`, 'Est. Waste Avoided']}
                  cursor={{ fill: '#f0fdf4' }}
                />
                <Bar dataKey="kg" fill="#16a34a" radius={[4, 4, 0, 0]} name="Est. Waste (kg)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Impact calculation transparency */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-charcoal-700 mb-1 flex items-center gap-2">
            <Scale className="h-4 w-4 text-green-primary" />
            How We Estimate Waste Avoided
          </h3>
          <p className="text-sm text-charcoal-500 mb-4">
            We use average item weights per category to estimate potential waste prevention. 
            These are approximations and should be understood as indicative, not scientifically exact.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {WEIGHT_ROWS.map(row => (
              <div key={row.category} className="bg-charcoal-50 rounded-lg p-2.5 text-center">
                <p className="text-base font-bold text-green-primary">{row.weight} kg</p>
                <p className="text-xs text-charcoal-500 mt-0.5">{row.category}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs text-green-700 font-medium">Example calculation:</p>
            <p className="text-xs text-green-600 mt-1">
              20 desks reused × 20 kg/desk = <strong>400 kg estimated waste avoided</strong>
            </p>
            <p className="text-xs text-charcoal-400 mt-1">* Labeled as "Estimated" throughout the platform</p>
          </div>
        </div>
      </div>
    </div>
  );
}
