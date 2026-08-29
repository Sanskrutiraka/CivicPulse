import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { LoadingSpinner, StatCard } from '../components/Shared';
import { BarChart3, TrendingUp, Clock, CheckCircle, AlertTriangle, Brain, Shield, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function AnalyticsDashboard() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadMetrics(); }, []);

  const loadMetrics = async () => {
    try {
      const { data } = await api.get('/analytics/dashboard');
      setMetrics(data);
    } catch {
      toast.error("Failed to load metrics");
    } finally { setLoading(false); }
  };

  if (loading) return <LoadingSpinner />;
  if (!metrics) return null;

  const categoryData = Object.entries(metrics.grievancesByCategory || {}).map(([name, value]) => ({ name: name.length > 15 ? name.slice(0,15)+'...' : name, value }));
  const priorityData = Object.entries(metrics.grievancesByPriority || {}).map(([name, value]) => ({ name: name.toUpperCase(), value }));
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
        <StatCard icon={Clock} label="Open/Pending" value={metrics.openGrievances} color="amber" />
        <StatCard icon={CheckCircle} label="Resolved" value={metrics.resolvedGrievances} color="green" />
        <StatCard icon={AlertTriangle} label="Escalated" value={metrics.escalatedGrievances} color="red" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Clock} label="Avg Resolution" value={`${metrics.averageResolutionDays?.toFixed(1) || 0}d`} color="cyan" />
        <StatCard icon={Shield} label="SLA Compliance" value={`${metrics.slaComplianceRate?.toFixed(1) || 0}%`} color="green" />
        <StatCard icon={Star} label="Avg Feedback" value={`${metrics.avgFeedbackRating?.toFixed(1) || 0}/5`} color="purple" />
        <StatCard icon={AlertTriangle} label="SLA Breaches" value={metrics.slaBreachCount} color="red" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart (Area) */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Daily Submissions</h3>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} tickFormatter={(str) => {
                try {
                  const d = new Date(str);
                  if (isNaN(d.getTime())) return str;
                  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
                } catch {
                  return str;
                }
              }} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
              <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
            </AreaChart>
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
              <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff' }} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {priorityData.map((entry, i) => {
                  const p = entry.name;
                  const c = p === 'CRITICAL' ? '#ef4444' : p === 'HIGH' ? '#f59e0b' : p === 'MEDIUM' ? '#eab308' : '#22c55e';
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
