import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { grievanceService, authService } from '../services/api';
import { StatusBadge, PriorityBadge, LoadingSpinner, EmptyState, StatCard, FeedbackCard } from '../components/Shared';
import StatusUpdateModal from '../components/StatusUpdateModal';
import GrievanceAssignmentModal from '../components/GrievanceAssignmentModal';
import { ClipboardList, AlertTriangle, Clock, CheckCircle, Eye, ArrowUpRight, UserPlus, Sliders, Ban, Star, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [officerNames, setOfficerNames] = useState({});
  const [loading, setLoading] = useState(true);

  // Modal States
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);

  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    loadGrievances();
    loadOfficerNames();
    loadFeedbacks();
  }, []);

  const loadFeedbacks = async () => {
    try {
      const { data } = await grievanceService.getAllFeedback(0, 50);
      setFeedbacks(data.content || []);
    } catch (err) {}
  };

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

  const loadOfficerNames = async () => {
    try {
      const { data } = await authService.getAllOfficers();
      const nameMap = {};
      data.forEach(o => {
        nameMap[o.id] = o.fullName;
      });
      setOfficerNames(nameMap);
    } catch (err) {
      console.error('Failed to load officer names', err);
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
    inProgress: grievances.filter(g => g.status === 'IN_PROGRESS').length,
    assigned: grievances.filter(g => g.status === 'ASSIGNED').length,
    resolved: grievances.filter(g => ['RESOLVED', 'CLOSED'].includes(g.status)).length,
    rejected: grievances.filter(g => g.status === 'REJECTED').length,
  };

  const officerGrievanceIds = new Set(grievances.map(g => g.id));
  const myFeedbacks = feedbacks.filter(f => officerGrievanceIds.has(f.grievanceId));
  const avgRating = myFeedbacks.length ? (myFeedbacks.reduce((a, b) => a + b.rating, 0) / myFeedbacks.length).toFixed(1) : 0;

  if (loading) return <LoadingSpinner />;

  const isUserAdmin = user?.role === 'ADMIN';

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white font-sans">
            {isUserAdmin ? 'Grievance Operations Control' : 'Officer Dashboard'}
          </h1>
          <p className="text-white/40 mt-1 font-sans">
            {isUserAdmin 
              ? 'Oversee all complaints, manage department workloads, and enforce SLAs' 
              : 'Manage your assigned complaints and handle reviews'}
          </p>
        </div>
        <Link to="/review-queue" className="btn-secondary flex items-center gap-2 text-sm !py-2.5">
          <AlertTriangle size={16} /> Review Queue <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* Dynamic stats */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        <StatCard icon={ClipboardList} label="My View Total" value={stats.total} color="primary" />
        <StatCard icon={Clock} label="Assigned" value={stats.assigned} color="cyan" />
        <StatCard icon={AlertTriangle} label="In Progress" value={stats.inProgress} color="amber" />
        <StatCard icon={CheckCircle} label="Resolved/Closed" value={stats.resolved} color="green" />
        <StatCard icon={Ban} label="Rejected" value={stats.rejected} color="red" />
        <StatCard icon={Star} label="Avg Feedback" value={`${avgRating}/5`} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><ClipboardList size={20} className="text-primary-400" /> Active Cases</h2>
          {grievances.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No cases found" description={isUserAdmin ? "No grievances submitted in the system yet." : "No cases currently assigned to you."} />
          ) : (
            <div className="space-y-4">
              {grievances.map((g) => {
                const isBreached = g.slaBreached;
                const isAssignedToUser = g.assignedOfficerId === user?.id;
                const canManage = isUserAdmin || isAssignedToUser || !g.assignedOfficerId;

                return (
                  <div 
                    key={g.id} 
                    className={`glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 relative border-l-4 ${
                      isBreached 
                        ? 'border-l-red-500 bg-gradient-to-r from-red-500/5 to-white/0 border-red-500/30' 
                        : 'border-l-primary-500 hover:bg-white/[0.07] border-white/10'
                    }`}
                  >
                    {/* Visual indicator for SLA Breach */}
                    {isBreached && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                        <AlertTriangle size={10} /> SLA Breached
                      </div>
                    )}

                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex flex-wrap items-center gap-3 mb-2.5">
                        <StatusBadge status={g.status} />
                        <PriorityBadge priority={g.priority} />
                        {g.isAiOverridden && (
                          <span className="badge bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px]">
                            AI Overridden
                          </span>
                        )}
                        {g.department && (
                          <span className="badge bg-white/5 text-white/60 border border-white/10 text-[10px]">
                            Dept: {g.department.name}
                          </span>
                        )}
                      </div>
                      
                      <Link 
                        to={`/grievance/${g.id}`} 
                        className="text-white font-semibold text-lg hover:text-primary-400 transition-colors block mb-1 font-sans text-ellipsis overflow-hidden whitespace-nowrap"
                      >
                        {g.title}
                      </Link>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-white/30 font-sans">
                        <span>AI: {g.aiCategory || 'N/A'} ({g.aiConfidence ? Math.round(g.aiConfidence * 100) : 0}%)</span>
                        <span>Assignee: {officerNames[g.assignedOfficerId] || 'Unassigned'}</span>
                        <span>Filed: {new Date(g.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Visible dashboard action controls */}
                    <div className="flex items-center gap-2 mt-4 md:mt-0 flex-shrink-0">
                      {canManage && (
                        <>
                          <button
                            onClick={() => {
                              setSelectedGrievance(g);
                              setIsStatusOpen(true);
                            }}
                            className="btn-secondary flex items-center gap-1.5 text-xs !py-2 !px-3 font-semibold hover:bg-white/15"
                            title="Update Status"
                          >
                            <Sliders size={14} /> Status
                          </button>

                          <button
                            onClick={() => {
                              setSelectedGrievance(g);
                              setIsAssignOpen(true);
                            }}
                            className="btn-secondary flex items-center gap-1.5 text-xs !py-2 !px-3 font-semibold hover:bg-white/15"
                            title="Assign Officer"
                          >
                            <UserPlus size={14} /> Assign
                          </button>
                        </>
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
        </div>

        {/* Right Sidebar - Feedback Summary */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white flex items-center gap-2"><MessageSquare size={20} className="text-purple-400" /> Recent Feedback</h2>
          <div className="glass-card p-5 h-full">
            {myFeedbacks.length === 0 ? (
              <EmptyState icon={Star} title="No feedback yet" description="No citizen feedback found for your cases." />
            ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {myFeedbacks.slice(0, 10).map(f => (
                  <div key={f.id} className="relative">
                    <FeedbackCard feedback={f} />
                    <Link to={`/grievance/${f.grievanceId}`} className="absolute top-4 right-4 text-white/30 hover:text-white transition-colors" title="View Case">
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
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

      {/* Assignment Modal */}
      {isAssignOpen && (
        <GrievanceAssignmentModal
          isOpen={isAssignOpen}
          onClose={() => {
            setIsAssignOpen(false);
            setSelectedGrievance(null);
          }}
          grievance={selectedGrievance}
          onAssignmentSuccess={handleOptimisticUpdate}
        />
      )}
    </div>
  );
}
