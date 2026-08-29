import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { grievanceService, authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge, ConfidenceMeter, LoadingSpinner, FeedbackCard } from '../components/Shared';
import { Brain, Shield, Clock, MapPin, User, AlertTriangle, Star, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusUpdateModal from '../components/StatusUpdateModal';

export default function GrievanceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [grievance, setGrievance] = useState(null);
  const [history, setHistory] = useState([]);
  const [officerNames, setOfficerNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [showOverride, setShowOverride] = useState(false);
  const [overrideForm, setOverrideForm] = useState({ correctedCategory: '', correctedPriority: '', justification: '' });
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, comment: '' });
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbacks, setFeedbacks] = useState([]);

  // Status modal state
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('');

  useEffect(() => { 
    loadGrievanceAndData(); 
  }, [id]);

  const loadGrievanceAndData = async () => {
    try {
      setLoading(true);
      const [gRes, hRes, oRes, fRes] = await Promise.all([
        grievanceService.getById(id),
        grievanceService.getHistory(id).catch(() => ({ data: [] })),
        authService.getAllOfficers().catch(() => ({ data: [] })),
        grievanceService.getFeedback(id).catch(() => ({ data: [] }))
      ]);

      setGrievance(gRes.data);
      setHistory(hRes.data || []);
      setFeedbacks(fRes.data || []);
      
      const nameMap = {};
      (oRes.data || []).forEach(o => {
        nameMap[o.id] = o.fullName;
      });
      setOfficerNames(nameMap);
    } catch (err) {
      toast.error('Failed to load complaint details');
    } finally {
      setLoading(false);
    }
  };

  const handleModalUpdateSuccess = (updatedGrievance, shouldReload) => {
    if (shouldReload) {
      loadGrievanceAndData();
    }
  };

  const triggerStatusUpdateModal = (status) => {
    setTargetStatus(status);
    setIsStatusOpen(true);
  };

  const handleOverride = async (e) => {
    e.preventDefault();
    try {
      await grievanceService.overrideAi(id, overrideForm);
      toast.success('AI decision overridden successfully');
      setShowOverride(false);
      loadGrievanceAndData();
    } catch (err) { toast.error(err.response?.data?.message || 'Override failed'); }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      await grievanceService.submitFeedback(id, feedbackForm);
      toast.success('Feedback submitted!');
      setShowFeedback(false);
      loadGrievanceAndData();
    } catch (err) { toast.error('Feedback failed'); }
  };

  if (loading) return <LoadingSpinner />;
  if (!grievance) return <div className="text-center text-white/40 py-20">Grievance not found</div>;

  const g = grievance;
  const isOfficerOrAdmin = user?.role === 'OFFICER' || user?.role === 'ADMIN';
  const isCitizen = user?.role === 'CITIZEN';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="glass-card p-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <StatusBadge status={g.status} />
          <PriorityBadge priority={g.priority} />
          {g.requiresHumanReview && <span className="badge bg-amber-500/20 text-amber-400"><AlertTriangle size={12} className="mr-1" /> Pending Review</span>}
          {g.isAiOverridden && <span className="badge bg-purple-500/20 text-purple-400"><Shield size={12} className="mr-1" /> AI Overridden</span>}
          {g.slaBreached && <span className="badge-critical">SLA Breached</span>}
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">{g.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-white/40">
          <span className="flex items-center gap-1"><Clock size={14} /> {new Date(g.submittedAt).toLocaleString()}</span>
          {g.department && <span className="flex items-center gap-1"><MapPin size={14} /> {g.department.name}</span>}
          <span className="flex items-center gap-1"><User size={14} /> ID: {g.id?.slice(0, 8)}...</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Description */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6">
            <h2 className="text-lg font-semibold text-white mb-3">Description</h2>
            <p className="text-white/70 leading-relaxed whitespace-pre-wrap">{g.description}</p>
          </div>

          {/* AI Analysis */}
          <div className="glass-card p-6 bg-gradient-to-br from-primary-500/5 to-purple-500/5">
            <div className="flex items-center gap-2 mb-4">
              <Brain size={20} className="text-primary-400" />
              <h2 className="text-lg font-semibold text-white">AI Analysis</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-white/40 mb-1">Category</p>
                <p className="text-white font-medium">{g.aiCategory || 'Pending'}</p>
              </div>
              <div>
                <p className="text-xs text-white/40 mb-1">Priority</p>
                <PriorityBadge priority={g.aiPriority || 'MEDIUM'} />
              </div>
              <div className="col-span-2">
                <p className="text-xs text-white/40 mb-1">Confidence</p>
                <ConfidenceMeter confidence={g.aiConfidence} />
              </div>
              {g.aiKeywords && (
                <div className="col-span-2">
                  <p className="text-xs text-white/40 mb-2">Keywords</p>
                  <div className="flex flex-wrap gap-2">
                    {g.aiKeywords.split(', ').map((kw, i) => (
                      <span key={i} className="px-2 py-1 rounded-md bg-primary-500/10 text-primary-300 text-xs">{kw}</span>
                    ))}
                  </div>
                </div>
              )}
              {g.aiExplanation && (
                <div className="col-span-2">
                  <p className="text-xs text-white/40 mb-1">Explanation</p>
                  <p className="text-sm text-white/60">{g.aiExplanation}</p>
                </div>
              )}
            </div>

            {/* Override section */}
            {g.isAiOverridden && (
              <div className="mt-4 p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <p className="text-sm font-medium text-purple-400 mb-1">⚡ AI Decision Overridden</p>
                <p className="text-xs text-white/50">Justification: {g.overrideJustification}</p>
              </div>
            )}
          </div>

          {/* Officer Actions */}
          {isOfficerOrAdmin && (
            <div className="glass-card p-6">
              <h2 className="text-lg font-semibold text-white mb-4 font-sans">Officer Actions</h2>
              <div className="flex flex-wrap gap-3">
                {g.status === 'ASSIGNED' && (
                  <button onClick={() => triggerStatusUpdateModal('IN_PROGRESS')} className="btn-primary text-sm !py-2 font-semibold">Start Working</button>
                )}
                {g.status === 'IN_PROGRESS' && (
                  <>
                    <button onClick={() => triggerStatusUpdateModal('RESOLVED')} className="btn-accent text-sm !py-2 font-semibold">Mark Resolved</button>
                    <button onClick={() => triggerStatusUpdateModal('ESCALATED')} className="btn-danger text-sm !py-2 font-semibold">Escalate</button>
                  </>
                )}
                {g.status === 'RESOLVED' && (
                  <button onClick={() => triggerStatusUpdateModal('CLOSED')} className="btn-secondary text-sm !py-2 font-semibold">Close</button>
                )}
                <button onClick={() => setShowOverride(!showOverride)} className="btn-secondary text-sm !py-2 font-semibold">
                  <Shield size={14} className="mr-1 inline" /> Override AI
                </button>
              </div>

              {showOverride && (
                <form onSubmit={handleOverride} className="mt-4 p-4 rounded-xl bg-white/5 border border-white/10 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="input-label">Corrected Category</label>
                      <input className="input-field text-sm" value={overrideForm.correctedCategory}
                        onChange={e => setOverrideForm({ ...overrideForm, correctedCategory: e.target.value })} placeholder="e.g., Public Safety" />
                    </div>
                    <div>
                      <label className="input-label">Corrected Priority</label>
                      <select className="input-field text-sm" value={overrideForm.correctedPriority}
                        onChange={e => setOverrideForm({ ...overrideForm, correctedPriority: e.target.value })}>
                        <option value="">No change</option>
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                        <option value="CRITICAL">CRITICAL</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="input-label">Justification (required)</label>
                    <textarea className="input-field text-sm min-h-[80px]" required value={overrideForm.justification}
                      onChange={e => setOverrideForm({ ...overrideForm, justification: e.target.value })}
                      placeholder="Explain why you're overriding the AI decision..." />
                  </div>
                  <button type="submit" className="btn-primary text-sm !py-2">Submit Override</button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* SLA Info */}
          {g.slaDeadline && (
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white/60 mb-3">SLA Deadline</h3>
              <p className={`text-lg font-bold ${g.slaBreached ? 'text-red-400' : 'text-green-400'}`}>
                {new Date(g.slaDeadline).toLocaleString()}
              </p>
              {g.slaBreached && <p className="text-xs text-red-400 mt-1">⚠️ SLA has been breached</p>}
            </div>
          )}

          {/* Human Review */}
          {g.requiresHumanReview && (
            <div className="glass-card p-5 border-amber-500/20">
              <h3 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-2">
                <AlertTriangle size={16} /> Human Review Required
              </h3>
              <p className="text-xs text-white/50">{g.humanReviewReason}</p>
              {g.reviewedBy && (
                <p className="text-xs text-green-400 mt-2">✓ Reviewed at {new Date(g.reviewedAt).toLocaleString()}</p>
              )}
            </div>
          )}

          {/* Citizen Feedback */}
          {isCitizen && (g.status === 'RESOLVED' || g.status === 'CLOSED') && (
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white/60 mb-3">Rate Resolution</h3>
              <button onClick={() => setShowFeedback(!showFeedback)} className="btn-secondary w-full text-sm !py-2 flex items-center justify-center gap-2">
                <Star size={14} /> Give Feedback
              </button>
              {showFeedback && (
                <form onSubmit={handleFeedback} className="mt-3 space-y-3">
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map(s => (
                      <button key={s} type="button" onClick={() => setFeedbackForm({...feedbackForm, rating: s})}
                        className={`p-1 ${feedbackForm.rating >= s ? 'text-yellow-400' : 'text-white/20'}`}>
                        <Star size={24} fill={feedbackForm.rating >= s ? 'currentColor' : 'none'} />
                      </button>
                    ))}
                  </div>
                  <textarea className="input-field text-sm min-h-[60px]" placeholder="Comments..." value={feedbackForm.comment}
                    onChange={e => setFeedbackForm({...feedbackForm, comment: e.target.value})} />
                  <button type="submit" className="btn-accent w-full text-sm !py-2">Submit Feedback</button>
                </form>
              )}
            </div>
          )}

          {/* Feedback Display */}
          {feedbacks.length > 0 && (
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white/60 mb-4 flex items-center gap-2 font-sans">
                <MessageSquare size={16} /> Citizen Feedback
              </h3>
              <div className="space-y-3">
                {feedbacks.map(f => <FeedbackCard key={f.id} feedback={f} />)}
              </div>
            </div>
          )}

          {/* Timeline & History */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-white/60 mb-4 font-sans">Timeline & History</h3>
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
              {history.length === 0 ? (
                <div className="text-xs text-white/30 italic">No status history found.</div>
              ) : (
                history.map((h, i) => {
                  let changer = "System/AI";
                  if (h.changedBy === "00000000-0000-0000-0000-000000000000") {
                    changer = "AI System";
                  } else if (officerNames[h.changedBy]) {
                    changer = officerNames[h.changedBy];
                  } else if (h.changedBy === g.citizenId) {
                    changer = "Citizen";
                  }

                  return (
                    <div key={h.id || i} className="flex items-start gap-3 relative">
                      {i < history.length - 1 && (
                        <div className="absolute left-[5px] top-[14px] bottom-[-20px] w-[1px] bg-white/10" />
                      )}
                      
                      <div className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 bg-primary-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-white font-mono uppercase tracking-wider">
                          {h.newStatus?.replace(/_/g, ' ')}
                        </p>
                        {h.oldStatus && (
                          <p className="text-[10px] text-white/40">
                            from {h.oldStatus?.replace(/_/g, ' ')}
                          </p>
                        )}
                        <p className="text-[10px] text-white/60 font-sans mt-0.5">
                          By: <span className="text-primary-400 font-medium">{changer}</span>
                        </p>
                        {h.notes && (
                          <p className="text-xs text-white/50 bg-white/[0.02] border border-white/5 p-1.5 rounded-md mt-1 italic leading-snug whitespace-pre-wrap">
                            "{h.notes}"
                          </p>
                        )}
                        <p className="text-[9px] text-white/30 font-sans mt-1">
                          {new Date(h.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      {isStatusOpen && (
        <StatusUpdateModal
          isOpen={isStatusOpen}
          onClose={() => {
            setIsStatusOpen(false);
            setTargetStatus('');
          }}
          grievance={g}
          userRole={user?.role}
          onUpdateSuccess={handleModalUpdateSuccess}
          initialStatus={targetStatus}
        />
      )}
    </div>
  );
}
