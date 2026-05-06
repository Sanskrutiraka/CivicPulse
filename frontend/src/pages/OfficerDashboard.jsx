import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { grievanceService } from '../services/api';
import { StatusBadge, PriorityBadge, LoadingSpinner, EmptyState, StatCard } from '../components/Shared';
import { ClipboardList, AlertTriangle, Clock, CheckCircle, Eye, ArrowUpRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OfficerDashboard() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGrievances();
  }, []);

  const loadGrievances = async () => {
    try {
      const { data } = await grievanceService.getAll();
      setGrievances(data.content || []);
    } catch (err) {
      toast.error('Failed to load cases');
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: grievances.length,
    inProgress: grievances.filter(g => g.status === 'IN_PROGRESS').length,
    assigned: grievances.filter(g => g.status === 'ASSIGNED').length,
    resolved: grievances.filter(g => ['RESOLVED', 'CLOSED'].includes(g.status)).length,
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Officer Dashboard</h1>
          <p className="text-white/40 mt-1">Manage assigned complaints and review AI decisions</p>
        </div>
        <Link to="/review-queue" className="btn-secondary flex items-center gap-2">
          <AlertTriangle size={16} /> Review Queue <ArrowUpRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ClipboardList} label="My Cases" value={stats.total} color="primary" />
        <StatCard icon={Clock} label="Assigned" value={stats.assigned} color="cyan" />
        <StatCard icon={AlertTriangle} label="In Progress" value={stats.inProgress} color="amber" />
        <StatCard icon={CheckCircle} label="Resolved" value={stats.resolved} color="green" />
      </div>

      {grievances.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No assigned cases" description="Cases assigned to you will appear here" />
      ) : (
        <div className="space-y-3">
          {grievances.map((g) => (
            <Link key={g.id} to={`/grievance/${g.id}`} className="glass-card-hover p-5 flex items-center justify-between group block">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <StatusBadge status={g.status} />
                  <PriorityBadge priority={g.priority} />
                  {g.isAiOverridden && <span className="badge bg-purple-500/20 text-purple-300 text-xs">AI Overridden</span>}
                  {g.slaBreached && <span className="badge-critical text-xs">SLA Breached</span>}
                </div>
                <h3 className="text-white font-semibold truncate group-hover:text-primary-400 transition-colors">{g.title}</h3>
                <div className="flex items-center gap-4 mt-2 text-xs text-white/30">
                  <span>AI: {g.aiCategory || 'N/A'} ({g.aiConfidence ? Math.round(g.aiConfidence * 100) : 0}%)</span>
                  {g.department && <span>Dept: {g.department.name}</span>}
                  <span>Filed: {new Date(g.submittedAt).toLocaleDateString()}</span>
                </div>
              </div>
              <Eye size={18} className="text-white/20 group-hover:text-primary-400 transition-colors ml-4 flex-shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
