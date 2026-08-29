import React, { useState } from 'react';
import { X, MessageSquare, AlertTriangle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { grievanceService } from '../services/api';

export const ALLOWED_TRANSITIONS = {
  SUBMITTED: ['AI_PROCESSING', 'ASSIGNED', 'REJECTED'],
  AI_PROCESSING: ['PENDING_REVIEW', 'ASSIGNED', 'REJECTED'],
  PENDING_REVIEW: ['ASSIGNED', 'REJECTED'],
  ASSIGNED: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['ESCALATED', 'RESOLVED', 'REJECTED'],
  ESCALATED: ['ASSIGNED', 'RESOLVED', 'REJECTED'],
  RESOLVED: ['REOPENED', 'CLOSED'],
  REOPENED: ['IN_PROGRESS', 'ASSIGNED', 'REJECTED'],
  REJECTED: ['REOPENED'],
  CLOSED: ['REOPENED']
};

export function getTransitions(status, role) {
  if (!status || !ALLOWED_TRANSITIONS[status]) return [];
  const transitions = ALLOWED_TRANSITIONS[status];
  
  if (role === 'CITIZEN') {
    return transitions.filter(t => t === 'CLOSED' || t === 'REOPENED');
  }
  
  if (role === 'OFFICER') {
    // Terminal states CLOSED & REJECTED can only be reopened by Admin
    if (status === 'CLOSED' || status === 'REJECTED') {
      return [];
    }
    return transitions;
  }
  
  if (role === 'ADMIN') {
    return transitions;
  }
  
  return [];
}

export default function StatusUpdateModal({ isOpen, onClose, grievance, userRole, onUpdateSuccess, initialStatus = '' }) {
  if (!isOpen || !grievance) return null;

  const [newStatus, setNewStatus] = useState(initialStatus || '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const allowedStatuses = getTransitions(grievance.status, userRole);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newStatus) {
      toast.error('Please select a new status');
      return;
    }

    const isOfficerOrAdmin = userRole === 'OFFICER' || userRole === 'ADMIN';
    if (isOfficerOrAdmin && !notes.trim()) {
      toast.error('Notes/comments are mandatory for Officers and Admins');
      return;
    }

    setLoading(true);
    // Optimistic UI updates with rollback state
    const originalGrievance = { ...grievance };
    const optimisticGrievance = { ...grievance, status: newStatus };

    try {
      // Trigger optimistic update in parent callback if provided
      if (onUpdateSuccess) {
        onUpdateSuccess(optimisticGrievance, false); // optimistic = true/false is handled by callbacks
      }

      await grievanceService.updateStatus(grievance.id, {
        status: newStatus,
        notes: notes.trim()
      });

      toast.success(`Grievance status updated to ${newStatus}`);
      onClose();
      if (onUpdateSuccess) {
        onUpdateSuccess(null, true); // trigger reload
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
      // Rollback to original
      if (onUpdateSuccess) {
        onUpdateSuccess(originalGrievance, true); // rollback
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md glass-card p-6 overflow-hidden relative animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-primary-400" size={20} />
            <h3 className="text-lg font-bold text-white">Update Grievance Status</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors" disabled={loading}>
            <X size={16} />
          </button>
        </div>

        {/* Current status info */}
        <div className="mb-5 p-3 rounded-xl bg-white/[0.02] border border-white/5">
          <div className="flex justify-between items-center text-xs">
            <span className="text-white/40">Current Status:</span>
            <span className="text-white font-mono bg-white/10 px-2 py-0.5 rounded text-[11px] font-semibold">{grievance.status}</span>
          </div>
        </div>

        {allowedStatuses.length === 0 ? (
          <div className="p-4 text-center">
            <AlertTriangle className="text-amber-400 mx-auto mb-2" size={32} />
            <p className="text-sm text-white/60">No valid status transitions are available for your role.</p>
            {(grievance.status === 'CLOSED' || grievance.status === 'REJECTED') && (
              <p className="text-xs text-white/30 mt-1">Terminal states can only be reopened by an Admin.</p>
            )}
            <button type="button" onClick={onClose} className="btn-secondary w-full mt-4 text-sm !py-2">Close</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="input-label text-xs">Select New Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="input-field text-sm"
                required
                disabled={loading}
              >
                <option value="">-- Choose Status --</option>
                {allowedStatuses.map(status => (
                  <option key={status} value={status}>{status.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label text-xs flex items-center gap-1">
                <MessageSquare size={12} /> Notes / Comments {(userRole === 'OFFICER' || userRole === 'ADMIN') && <span className="text-red-400">* (required)</span>}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={userRole === 'OFFICER' || userRole === 'ADMIN' ? "Explain the reason for this status update (mandatory)..." : "Explain the reason for this status update..."}
                className="input-field text-sm min-h-[100px] resize-none"
                maxLength={1000}
                disabled={loading}
                required={userRole === 'OFFICER' || userRole === 'ADMIN'}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1 text-sm !py-2.5"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary flex-1 text-sm !py-2.5 flex items-center justify-center gap-1.5"
                disabled={loading || !newStatus}
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Submit Update'
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
