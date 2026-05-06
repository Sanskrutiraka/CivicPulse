import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { grievanceService } from '../services/api';
import { StatusBadge, PriorityBadge, LoadingSpinner, EmptyState, StatCard } from '../components/Shared';
import { ClipboardList, PlusCircle, Clock, CheckCircle, AlertTriangle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CitizenDashboard() {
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
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: grievances.length,
    pending: grievances.filter(g => ['SUBMITTED', 'AI_PROCESSING', 'PENDING_REVIEW', 'ASSIGNED', 'IN_PROGRESS'].includes(g.status)).length,
    resolved: grievances.filter(g => ['RESOLVED', 'CLOSED'].includes(g.status)).length,
    escalated: grievances.filter(g => g.status === 'ESCALATED').length,
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">My Complaints</h1>
          <p className="text-white/40 mt-1">Track and manage your submitted grievances</p>
        </div>
        <Link to="/submit" className="btn-primary flex items-center gap-2">
          <PlusCircle size={18} /> New Complaint
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ClipboardList} label="Total Filed" value={stats.total} color="primary" />
        <StatCard icon={Clock} label="Pending" value={stats.pending} color="amber" />
        <StatCard icon={CheckCircle} label="Resolved" value={stats.resolved} color="green" />
        <StatCard icon={AlertTriangle} label="Escalated" value={stats.escalated} color="red" />
      </div>

      {/* Grievance List */}
      {grievances.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No complaints yet"
          description="Submit your first complaint to get started"
        />
      ) : (
        <div className="space-y-3">
          {grievances.map((g) => (
            <Link key={g.id} to={`/grievance/${g.id}`} className="glass-card-hover p-5 flex items-center justify-between group block">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <StatusBadge status={g.status} />
                  <PriorityBadge priority={g.priority} />
                  {g.requiresHumanReview && (
                    <span className="badge bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      <AlertTriangle size={12} className="mr-1" /> Needs Review
                    </span>
                  )}
                </div>
                <h3 className="text-white font-semibold truncate group-hover:text-primary-400 transition-colors">
                  {g.title}
                </h3>
                <div className="flex items-center gap-4 mt-2 text-xs text-white/30">
                  <span>Filed: {new Date(g.submittedAt).toLocaleDateString()}</span>
                  {g.department && <span>Dept: {g.department.name}</span>}
                  {g.aiCategory && <span>AI: {g.aiCategory}</span>}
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
