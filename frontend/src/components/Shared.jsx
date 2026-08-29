import { Star } from 'lucide-react';

const STATUS_DESCRIPTIONS = {
  SUBMITTED: 'Complaint received and awaiting AI processing',
  AI_PROCESSING: 'AI is analyzing and routing this complaint',
  PENDING_REVIEW: 'Awaiting human officer review due to low AI confidence',
  UNDER_REVIEW: 'Awaiting human officer review due to low AI confidence',
  ASSIGNED: 'Assigned to a department/officer for resolution',
  IN_PROGRESS: 'Officer is actively working on resolving the issue',
  ESCALATED: 'Issue escalated to higher authorities',
  RESOLVED: 'Issue has been marked as resolved by the officer',
  CLOSED: 'Citizen accepted the resolution and closed the complaint',
  REOPENED: 'Citizen rejected the resolution and reopened the complaint',
  REJECTED: 'Complaint rejected as invalid or duplicate',
};

export function StatusBadge({ status }) {
  const s = status?.toLowerCase().replace(/ /g, '_');
  const desc = STATUS_DESCRIPTIONS[status] || '';
  return (
    <span className={`status-${s} badge`} title={desc}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const p = priority?.toLowerCase();
  const cls = p === 'critical' ? 'badge-critical' : p === 'high' ? 'badge-high' : p === 'medium' ? 'badge-medium' : 'badge-low';
  return <span className={cls}>{priority}</span>;
}

export function ConfidenceMeter({ confidence }) {
  const pct = Math.round((confidence || 0) * 100);
  const color = pct >= 80 ? 'bg-green-500' : pct >= 60 ? 'bg-yellow-500' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-white/60">{pct}%</span>
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, trend, color = 'primary' }) {
  const gradients = {
    primary: 'from-primary-500/20 to-primary-600/5',
    green: 'from-green-500/20 to-green-600/5',
    red: 'from-red-500/20 to-red-600/5',
    amber: 'from-amber-500/20 to-amber-600/5',
    cyan: 'from-cyan-500/20 to-cyan-600/5',
    purple: 'from-purple-500/20 to-purple-600/5',
  };
  const iconColors = {
    primary: 'text-primary-400',
    green: 'text-green-400',
    red: 'text-red-400',
    amber: 'text-amber-400',
    cyan: 'text-cyan-400',
    purple: 'text-purple-400',
  };

  return (
    <div className={`glass-card p-6 bg-gradient-to-br ${gradients[color]}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-white/50 font-medium">{label}</span>
        {Icon && <Icon size={20} className={iconColors[color]} />}
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      {trend && <p className="text-xs text-white/40 mt-1">{trend}</p>}
    </div>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="w-10 h-10 border-4 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      {Icon && <Icon size={48} className="text-white/20 mb-4" />}
      <h3 className="text-lg font-semibold text-white/60">{title}</h3>
      {description && <p className="text-sm text-white/30 mt-1 max-w-md">{description}</p>}
    </div>
  );
}

export function FeedbackStars({ rating, max = 5 }) {
  return (
    <div className="flex gap-1">
      {[...Array(max)].map((_, i) => (
        <Star
          key={i}
          size={14}
          className={i < rating ? 'text-yellow-400' : 'text-white/20'}
          fill={i < rating ? 'currentColor' : 'none'}
        />
      ))}
    </div>
  );
}

export function FeedbackCard({ feedback }) {
  return (
    <div className="glass-card p-4 bg-white/[0.02]">
      <div className="flex justify-between items-start mb-2">
        <FeedbackStars rating={feedback.rating} />
        <span className="text-xs text-white/40">{new Date(feedback.createdAt).toLocaleDateString()}</span>
      </div>
      {feedback.comment && <p className="text-sm text-white/70 italic mt-2">"{feedback.comment}"</p>}
      <div className="mt-2 text-xs text-white/30 text-right">Citizen: {feedback.citizenId?.substring(0,8)}...</div>
    </div>
  );
}
