import React, { useState, useEffect } from 'react';
import { X, UserPlus, Building, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { grievanceService, authService } from '../services/api';

export default function GrievanceAssignmentModal({ isOpen, onClose, grievance, onAssignmentSuccess }) {
  if (!isOpen || !grievance) return null;

  const [departments, setDepartments] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingOfficers, setFetchingOfficers] = useState(false);

  useEffect(() => {
    loadDepartments();
    loadAllOfficers();
    if (grievance.department) {
      setSelectedDeptId(grievance.department.id);
    }
    if (grievance.assignedOfficerId) {
      setSelectedOfficerId(grievance.assignedOfficerId);
    }
  }, [grievance]);

  // Load officers when department changes
  useEffect(() => {
    if (selectedDeptId) {
      loadOfficersByDept(selectedDeptId);
    } else {
      loadAllOfficers();
    }
  }, [selectedDeptId]);

  const loadDepartments = async () => {
    try {
      const { data } = await grievanceService.getDepartments();
      setDepartments(data || []);
    } catch (err) {
      toast.error('Failed to load departments');
    }
  };

  const loadAllOfficers = async () => {
    setFetchingOfficers(true);
    try {
      const { data } = await authService.getAllOfficers();
      setOfficers(data || []);
    } catch (err) {
      console.error('Failed to load all officers', err);
    } finally {
      setFetchingOfficers(false);
    }
  };

  const loadOfficersByDept = async (deptId) => {
    setFetchingOfficers(true);
    try {
      const { data } = await authService.getOfficersByDept(deptId);
      setOfficers(data || []);
    } catch (err) {
      console.error('Failed to load officers for department', err);
      setOfficers([]);
    } finally {
      setFetchingOfficers(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOfficerId) {
      toast.error('Please select an officer');
      return;
    }

    setLoading(true);
    const originalGrievance = { ...grievance };
    const selectedDeptObj = departments.find(d => d.id === selectedDeptId);
    const optimisticGrievance = {
      ...grievance,
      assignedOfficerId: selectedOfficerId,
      department: selectedDeptObj ? { id: selectedDeptObj.id, name: selectedDeptObj.name } : grievance.department,
      status: 'ASSIGNED'
    };

    try {
      if (onAssignmentSuccess) {
        onAssignmentSuccess(optimisticGrievance, false); // optimistic update
      }

      await grievanceService.assign(grievance.id, {
        officerId: selectedOfficerId,
        departmentId: selectedDeptId || null
      });

      toast.success('Grievance assigned successfully');
      onClose();
      if (onAssignmentSuccess) {
        onAssignmentSuccess(null, true); // reload
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
      if (onAssignmentSuccess) {
        onAssignmentSuccess(originalGrievance, true); // rollback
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
            <UserPlus className="text-primary-400" size={20} />
            <h3 className="text-lg font-bold text-white font-sans">Route & Assign Grievance</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Department Selection */}
          <div>
            <label className="input-label text-xs flex items-center gap-1">
              <Building size={12} /> Target Department (Optional)
            </label>
            <select
              value={selectedDeptId}
              onChange={(e) => {
                setSelectedDeptId(e.target.value);
                setSelectedOfficerId(''); // Reset officer choice
              }}
              className="input-field text-sm"
              disabled={loading}
            >
              <option value="">-- No Department Routing --</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name} ({dept.slaHours}h SLA)
                </option>
              ))}
            </select>
          </div>

          {/* Officer Selection */}
          <div>
            <label className="input-label text-xs flex items-center gap-1">
              <User size={12} /> Assignee Officer
            </label>
            <select
              value={selectedOfficerId}
              onChange={(e) => setSelectedOfficerId(e.target.value)}
              className="input-field text-sm"
              required
              disabled={loading || fetchingOfficers}
            >
              <option value="">
                {fetchingOfficers ? 'Loading officers...' : '-- Select Officer --'}
              </option>
              {officers.map((off) => (
                <option key={off.id} value={off.id}>
                  {off.fullName} ({off.email})
                </option>
              ))}
            </select>
          </div>

          {/* Action buttons */}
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
              disabled={loading || !selectedOfficerId}
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                'Assign Case'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
