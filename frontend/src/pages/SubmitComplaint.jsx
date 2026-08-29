import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { grievanceService } from '../services/api';
import { FileText, Send, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SubmitComplaint() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.length < 10) { toast.error('Title must be at least 10 characters'); return; }
    if (form.description.length < 20) { toast.error('Description must be at least 20 characters'); return; }

    setLoading(true);
    try {
      const { data } = await grievanceService.submit(form);
      toast.success('Complaint submitted! AI is processing it now...');
      navigate(`/grievance/${data.id}`);
    } catch (err) {
      const msg = err.response?.data?.validationErrors
        ? Object.values(err.response.data.validationErrors).join(', ')
        : err.response?.data?.message || 'Submission failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Submit a Complaint</h1>
        <p className="text-white/40 mt-1">Describe your issue in detail. Our AI will automatically classify and prioritize it.</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card p-8 space-y-6">
        {/* Title */}
        <div>
          <label className="input-label flex items-center gap-2">
            <FileText size={14} /> Complaint Title
          </label>
          <input
            type="text"
            className="input-field"
            placeholder="e.g., Broken water pipe flooding street in Koramangala"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            minLength={10}
            maxLength={500}
          />
          <p className="text-xs text-white/20 mt-1">{form.title.length}/500 characters</p>
        </div>

        {/* Description */}
        <div>
          <label className="input-label flex items-center gap-2">
            <AlertCircle size={14} /> Detailed Description
          </label>
          <textarea
            className="input-field min-h-[200px] resize-y"
            placeholder="Provide as much detail as possible: What happened? Where? When? How long has this been going on? Any previous complaints filed?"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
            minLength={20}
            maxLength={5000}
          />
          <p className="text-xs text-white/20 mt-1">{form.description.length}/5000 characters</p>
        </div>

        {/* Category */}
        <div>
          <label className="input-label flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9h16"/><path d="M4 15h16"/><path d="M10 3L8 21"/><path d="M16 3l-2 18"/></svg> Category
          </label>
          <select
            className="input-field"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          >
            <option value="" disabled>Select a category</option>
            <option value="Roads & Infrastructure">Roads & Infrastructure</option>
            <option value="Water Supply & Sanitation">Water Supply & Sanitation</option>
            <option value="Electricity & Power">Electricity & Power</option>
            <option value="Garbage & Solid Waste">Garbage & Solid Waste</option>
            <option value="Public Safety">Public Safety</option>
            <option value="Public Transport">Public Transport</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* AI Info Box */}
        <div className="bg-primary-500/5 border border-primary-500/20 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-primary-400">
                <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-primary-400">AI-Powered Processing</p>
              <p className="text-xs text-white/40 mt-1">
                Your complaint will be automatically classified, prioritized, and routed to the correct department.
                If the AI confidence is low, it will be sent to a human officer for review.
              </p>
            </div>
          </div>
        </div>

        {/* Submit */}
        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 text-lg">
          {loading ? (
            <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>Submit Complaint <Send size={18} /></>
          )}
        </button>
      </form>
    </div>
  );
}
