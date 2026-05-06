import { useState, useEffect } from 'react';
import { analyticsService } from '../services/api';
import { LoadingSpinner, StatCard } from '../components/Shared';
import { BarChart3, TrendingUp, Clock, CheckCircle, AlertTriangle, Brain, Shield } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function AnalyticsDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadMetrics(); }, []);

  const loadMetrics = async () => {
    try {
      const { data } = await analyticsService.getDashboard();
      setMetrics(data);
    } catch {
      // Use mock data if service unavailable
      setMetrics({
        totalGrievances: 156, pendingGrievances: 42, resolvedGrievances: 98,
        escalatedGrievances: 16, pendingReview: 8, averageResolutionTimeHours: 36.5,
        slaComplianceRate: 87.3, aiOverrideCount: 12,
        grievancesByCategory: { 'Roads & Infrastructure': 45, 'Water Supply': 32, 'Electricity': 28, 'Sanitation': 22, 'Public Safety': 18, 'Other': 11 },
        grievancesByPriority: { LOW: 30, MEDIUM: 65, HIGH: 42, CRITICAL: 19 },
        dailyTrend: Array.from({length:14}, (_, i) => ({ date: `May ${i+1}`, count: Math.floor(Math.random()*15)+3 })),
      });
    } finally { setLoading(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!metrics) return null;

  const categoryData = Object.entries(metrics.grievancesByCategory || {}).map(([name, value]) => ({ name: name.length > 15 ? name.slice(0,15)+'...' : name, value }));
  const priorityData = Object.entries(metrics.grievancesByPriority || {}).map(([name, value]) => ({ name, value }));
  const trendData = metrics.dailyTrend || [];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <BarChart3 size={28} className="text-primary-400" /> Analytics Dashboard
        </h1>
        <p className="text-white/40 mt-1">Real-time metrics and performance insights</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={TrendingUp} label="Total Grievances" value={metrics.totalGrievances} color="primary" />
        <StatCard icon={Clock} label="Pending" value={metrics.pendingGrievances} color="amber" />
        <StatCard icon={CheckCircle} label="Resolved" value={metrics.resolvedGrievances} color="green" />
        <StatCard icon={AlertTriangle} label="Escalated" value={metrics.escalatedGrievances} color="red" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Clock} label="Avg Resolution" value={`${metrics.averageResolutionTimeHours?.toFixed(1) || 0}h`} color="cyan" />
        <StatCard icon={Shield} label="SLA Compliance" value={`${metrics.slaComplianceRate?.toFixed(1) || 0}%`} color="green" />
        <StatCard icon={Brain} label="AI Overrides" value={metrics.aiOverrideCount} color="purple" />
        <StatCard icon={AlertTriangle} label="Pending Review" value={metrics.pendingReview} color="amber" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Daily Submissions</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
              <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category Pie */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">By Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label={({name}) => name}>
                {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Bar */}
        <div className="glass-card p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-4">By Priority</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {priorityData.map((entry, i) => {
                  const c = entry.name === 'CRITICAL' ? '#ef4444' : entry.name === 'HIGH' ? '#f59e0b' : entry.name === 'MEDIUM' ? '#eab308' : '#22c55e';
                  return <Cell key={i} fill={c} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
