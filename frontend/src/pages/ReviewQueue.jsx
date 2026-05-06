import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { grievanceService } from '../services/api';
import { StatusBadge, PriorityBadge, ConfidenceMeter, LoadingSpinner, EmptyState } from '../components/Shared';
import { AlertTriangle, Brain, Eye, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ReviewQueue() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadQueue(); }, []);

  const loadQueue = async () => {
    try {
      const { data } = await grievanceService.getReviewQueue();
      setQueue(data.content || []);
    } catch (err) {
      toast.error('Failed to load review queue');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
            <AlertTriangle size={20} className="text-amber-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Human Review Queue</h1>
            <p className="text-white/40">Low-confidence AI decisions requiring officer review</p>
          </div>
        </div>
      </div>

      {/* Info banner */}
      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 flex items-start gap-3">
        <Brain size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-400">Human-in-the-Loop Workflow</p>
          <p className="text-xs text-white/40 mt-1">
            These complaints have AI confidence below 70%. As an officer, you must review the AI classification,
            optionally override it with justification, and assign to the correct department.
          </p>
        </div>
      </div>

      {/* Queue count */}
      <div className="glass-card p-4 flex items-center justify-between">
        <span className="text-white/60 text-sm">{queue.length} complaint{queue.length !== 1 ? 's' : ''} awaiting review</span>
        <button onClick={loadQueue} className="btn-secondary text-sm !py-1.5 !px-4">Refresh</button>
      </div>

      {queue.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="Queue is empty"
          description="All AI decisions have been reviewed. Great work!"
        />
      ) : (
        <div className="space-y-4">
          {queue.map((g) => (
            <Link key={g.id} to={`/grievance/${g.id}`} className="glass-card-hover p-6 block group">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <StatusBadge status={g.status} />
                  <PriorityBadge priority={g.aiPriority || g.priority} />
                </div>
                <Eye size={18} className="text-white/20 group-hover:text-primary-400 transition-colors" />
              </div>

              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-primary-400 transition-colors">
                {g.title}
              </h3>
              <p className="text-sm text-white/40 line-clamp-2 mb-4">{g.description}</p>

              {/* AI Analysis Summary */}
              <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <div>
                  <p className="text-xs text-white/30 mb-1">AI Category</p>
                  <p className="text-sm text-white font-medium">{g.aiCategory || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-xs text-white/30 mb-1">AI Priority</p>
                  <PriorityBadge priority={g.aiPriority || 'MEDIUM'} />
                </div>
                <div>
                  <p className="text-xs text-white/30 mb-1">Confidence</p>
                  <ConfidenceMeter confidence={g.aiConfidence} />
                </div>
              </div>

              {/* Review reason */}
              {g.humanReviewReason && (
                <div className="mt-3 flex items-center gap-2 text-xs text-amber-400/80">
                  <AlertTriangle size={12} />
                  {g.humanReviewReason}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
