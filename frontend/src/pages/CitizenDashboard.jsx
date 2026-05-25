import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { grievanceService } from '../services/api';
import { StatusBadge, PriorityBadge, LoadingSpinner, EmptyState, StatCard } from '../components/Shared';
import StatusUpdateModal from '../components/StatusUpdateModal';
import { ClipboardList, PlusCircle, Clock, CheckCircle, AlertTriangle, Eye, Sliders } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Status modal state
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [isStatusOpen, setIsStatusOpen] = useState(false);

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

  // Optimistic UI updates with rollback state
  const handleOptimisticUpdate = (updatedGrievance, shouldReload) => {
    if (shouldReload) {
      loadGrievances();
    } else if (updatedGrievance) {
      setGrievances(prev => 
        prev.map(g => g.id === updatedGrievance.id ? { ...g, ...updatedGrievance } : g)
      );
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
    <div className="space-y-8 animate-fade-in font-sans">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">My Complaints</h1>
          <p className="text-white/40 mt-1">Track and manage your submitted grievances</p>
        </div>
        <Link to="/submit" className="btn-primary flex items-center gap-2 text-sm !py-2.5">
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
          {grievances.map((g) => {
            const hasActions = g.status === 'RESOLVED';
            
            return (
              <div 
                key={g.id} 
                className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 hover:bg-white/[0.07] border-white/10"
              >
                <div className="flex-1 min-w-0 pr-4">
                  <div className="flex items-center gap-3 mb-2">
                    <StatusBadge status={g.status} />
                    <PriorityBadge priority={g.priority} />
                    {g.requiresHumanReview && (
                      <span className="badge bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px]">
                        <AlertTriangle size={10} className="mr-1 inline" /> Needs Review
                      </span>
                    )}
                  </div>
                  
                  <Link 
                    to={`/grievance/${g.id}`} 
                    className="text-white font-semibold text-lg hover:text-primary-400 transition-colors block mb-1 text-ellipsis overflow-hidden whitespace-nowrap"
                  >
                    {g.title}
                  </Link>

                  <div className="flex items-center gap-4 mt-2 text-xs text-white/30">
                    <span>Filed: {new Date(g.submittedAt).toLocaleDateString()}</span>
                    {g.department && <span>Dept: {g.department.name}</span>}
                    {g.aiCategory && <span>AI Category: {g.aiCategory}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3 sm:mt-0 flex-shrink-0">
                  {hasActions && (
                    <button
                      onClick={() => {
                        setSelectedGrievance(g);
                        setIsStatusOpen(true);
                      }}
                      className="btn-secondary flex items-center gap-1 text-xs !py-2 !px-3 font-semibold hover:bg-white/15"
                      title="Manage Complaint"
                    >
                      <Sliders size={14} /> Action
                    </button>
                  )}
                  
                  <Link 
                    to={`/grievance/${g.id}`} 
                    className="btn-primary flex items-center gap-1 text-xs !py-2 !px-3 font-semibold text-white/90"
                  >
                    Details <Eye size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Status Modal for Citizen to CLOSE/REOPEN */}
      {isStatusOpen && (
        <StatusUpdateModal
          isOpen={isStatusOpen}
          onClose={() => {
            setIsStatusOpen(false);
            setSelectedGrievance(null);
          }}
          grievance={selectedGrievance}
          userRole={user?.role}
          onUpdateSuccess={handleOptimisticUpdate}
        />
      )}
    </div>
  );
}
