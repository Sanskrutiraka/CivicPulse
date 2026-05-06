import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { grievanceService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatusBadge, PriorityBadge, ConfidenceMeter, LoadingSpinner } from '../components/Shared';
import { Brain, Shield, Clock, MapPin, User, AlertTriangle, Star, Send, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

export default function GrievanceDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showOverride, setShowOverride] = useState(false);
  const [overrideForm, setOverrideForm] = useState({ correctedCategory: '', correctedPriority: '', justification: '' });
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, comment: '' });
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => { loadGrievance(); }, [id]);

  const loadGrievance = async () => {
    try {
      const { data } = await grievanceService.getById(id);
      setGrievance(data);
    } catch (err) {
      toast.error('Failed to load grievance');
    } finally {
      setLoading(false);
    }
  };

  const handleOverride = async (e) => {
    e.preventDefault();
    try {
      await grievanceService.overrideAi(id, overrideForm);
      toast.success('AI decision overridden successfully');
      setShowOverride(false);
      loadGrievance();
    } catch (err) { toast.error(err.response?.data?.message || 'Override failed'); }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      await grievanceService.submitFeedback(id, feedbackForm);
      toast.success('Feedback submitted!');
      setShowFeedback(false);
    } catch (err) { toast.error('Feedback failed'); }
  };

  const handleStatusUpdate = async (status) => {
    try {
      await grievanceService.updateStatus(id, { status, notes: `Status updated to ${status}` });
      toast.success(`Status updated to ${status}`);
      loadGrievance();
    } catch (err) { toast.error(err.response?.data?.message || 'Status update failed'); }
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
              <h2 className="text-lg font-semibold text-white mb-4">Officer Actions</h2>
              <div className="flex flex-wrap gap-3">
                {g.status === 'ASSIGNED' && (
                  <button onClick={() => handleStatusUpdate('IN_PROGRESS')} className="btn-primary text-sm !py-2">Start Working</button>
                )}
                {g.status === 'IN_PROGRESS' && (
                  <>
                    <button onClick={() => handleStatusUpdate('RESOLVED')} className="btn-accent text-sm !py-2">Mark Resolved</button>
                    <button onClick={() => grievanceService.escalate(id).then(() => { toast.success('Escalated'); loadGrievance(); })} className="btn-danger text-sm !py-2">Escalate</button>
                  </>
                )}
                {g.status === 'RESOLVED' && (
                  <button onClick={() => handleStatusUpdate('CLOSED')} className="btn-secondary text-sm !py-2">Close</button>
                )}
                <button onClick={() => setShowOverride(!showOverride)} className="btn-secondary text-sm !py-2">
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

          {/* Timeline */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-white/60 mb-3">Timeline</h3>
            <div className="space-y-3">
              {[
                { label: 'Submitted', time: g.submittedAt, active: true },
                { label: 'AI Processed', time: g.aiCategory ? g.createdAt : null, active: !!g.aiCategory },
                { label: 'Assigned', time: g.assignedOfficerId ? g.updatedAt : null, active: !!g.assignedOfficerId },
                { label: 'Resolved', time: g.resolvedAt, active: !!g.resolvedAt },
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${step.active ? 'bg-primary-500' : 'bg-white/10'}`} />
                  <div>
                    <p className={`text-sm ${step.active ? 'text-white' : 'text-white/30'}`}>{step.label}</p>
                    {step.time && <p className="text-xs text-white/30">{new Date(step.time).toLocaleString()}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
