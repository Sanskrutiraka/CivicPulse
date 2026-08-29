import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { authService, grievanceService } from '../services/api';
import { LoadingSpinner, StatCard, StatusBadge, PriorityBadge, EmptyState, FeedbackCard } from '../components/Shared';
import { Shield, Users, Building, Settings, Plus, ClipboardList, Sliders, UserPlus, Eye, AlertTriangle, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusUpdateModal from '../components/StatusUpdateModal';
import GrievanceAssignmentModal from '../components/GrievanceAssignmentModal';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewDept, setShowNewDept] = useState(false);
  const [deptForm, setDeptForm] = useState({ name: '', description: '', slaHours: 72 });
  const [activeTab, setActiveTab] = useState('users');

  // Grievance states
  const [grievances, setGrievances] = useState([]);
  const [grievanceLoading, setGrievanceLoading] = useState(false);
  const [officerNames, setOfficerNames] = useState({});
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Modals state
  const [selectedGrievance, setSelectedGrievance] = useState(null);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);

  // Feedback states
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackPage, setFeedbackPage] = useState(0);
  const [feedbackTotalPages, setFeedbackTotalPages] = useState(1);

  useEffect(() => {
    loadData();
    loadOfficerNames();
    loadGrievances(0);
    loadFeedbacks(0);
  }, []);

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

  const loadFeedbacks = async (pageNum = 0) => {
    try {
      setFeedbackLoading(true);
      const { data } = await grievanceService.getAllFeedback(pageNum, 10);
      setFeedbacks(data.content || []);
      setFeedbackTotalPages(data.totalPages || 1);
      setFeedbackPage(pageNum);
    } catch (err) {
      toast.error('Failed to load feedbacks');
    } finally {
      setFeedbackLoading(false);
    }
  };

  const loadGrievances = async (pageNum = 0) => {
    try {
      setGrievanceLoading(true);
      const { data } = await grievanceService.getAll(pageNum, 10);
      setGrievances(data.content || []);
      setTotalPages(data.totalPages || 1);
      setPage(pageNum);
    } catch (err) {
      toast.error('Failed to load grievances');
    } finally {
      setGrievanceLoading(false);
    }
  };

  const loadData = async () => {
    try {
      const [u, d] = await Promise.all([
        authService.getAllUsers().catch(() => ({ data: [] })),
        grievanceService.getDepartments().catch(() => ({ data: [] })),
      ]);
      setUsers(u.data || []);
      setDepartments(d.data || []);
    } catch { /* handled */ } finally { setLoading(false); }
  };

  const handleOptimisticUpdate = (updatedGrievance, shouldReload) => {
    if (shouldReload) {
      loadGrievances(page);
      loadData(); // reload stats too
    } else if (updatedGrievance) {
      setGrievances(prev => 
        prev.map(g => g.id === updatedGrievance.id ? { ...g, ...updatedGrievance } : g)
      );
    }
  };

  const handleRoleChange = async (uid, role) => {
    try { await authService.updateUserRole(uid, { role }); toast.success('Role updated'); loadData(); }
    catch { toast.error('Failed'); }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    try { await grievanceService.createDepartment(deptForm); toast.success('Created'); setShowNewDept(false); loadData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-8 animate-fade-in">
      <h1 className="text-3xl font-bold text-white flex items-center gap-3"><Shield size={28} className="text-primary-400" /> Admin Panel</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Users" value={users.length} color="primary" />
        <StatCard icon={Shield} label="Officers" value={users.filter(u=>u.role==='OFFICER').length} color="cyan" />
        <StatCard icon={Building} label="Departments" value={departments.length} color="purple" />
        <StatCard icon={Settings} label="Admins" value={users.filter(u=>u.role==='ADMIN').length} color="amber" />
      </div>

      <div className="flex gap-2 border-b border-white/5">
        {[
          {id:'users',label:'Users',Icon:Users},
          {id:'departments',label:'Departments',Icon:Building},
          {id:'grievances',label:'Grievances',Icon:ClipboardList},
          {id:'feedbacks',label:'Feedback',Icon:MessageSquare}
        ].map(({id,label,Icon})=>(
          <button key={id} onClick={()=>setActiveTab(id)} className={`flex items-center gap-2 px-5 py-2.5 rounded-t-lg text-sm font-medium ${activeTab===id?'bg-white/5 text-white border-b-2 border-primary-500':'text-white/40'}`}>
            <Icon size={16}/>{label}
          </button>
        ))}
      </div>

      {activeTab==='users' && (
        <div className="glass-card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-white/5">
              <th className="text-left px-6 py-4 text-xs text-white/40">User</th>
              <th className="text-left px-6 py-4 text-xs text-white/40">Email</th>
              <th className="text-left px-6 py-4 text-xs text-white/40">Role</th>
              <th className="text-left px-6 py-4 text-xs text-white/40">Change</th>
            </tr></thead>
            <tbody>{users.map(u=>(
              <tr key={u.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                <td className="px-6 py-4 text-sm text-white">{u.fullName}</td>
                <td className="px-6 py-4 text-sm text-white/50">{u.email}</td>
                <td className="px-6 py-4"><span className="badge bg-primary-500/20 text-primary-300">{u.role}</span></td>
                <td className="px-6 py-4">
                  <select value={u.role} onChange={e=>handleRoleChange(u.id,e.target.value)} className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white">
                    <option value="CITIZEN">CITIZEN</option><option value="OFFICER">OFFICER</option><option value="ADMIN">ADMIN</option>
                  </select>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      {activeTab==='departments' && (
        <div className="space-y-4">
          <button onClick={()=>setShowNewDept(!showNewDept)} className="btn-primary flex items-center gap-2 text-sm"><Plus size={16}/>New Department</button>
          {showNewDept && (
            <form onSubmit={handleCreateDept} className="glass-card p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="input-label">Name</label><input className="input-field" required value={deptForm.name} onChange={e=>setDeptForm({...deptForm,name:e.target.value})}/></div>
                <div><label className="input-label">SLA Hours</label><input type="number" className="input-field" value={deptForm.slaHours} onChange={e=>setDeptForm({...deptForm,slaHours:+e.target.value})}/></div>
              </div>
              <button type="submit" className="btn-accent text-sm !py-2">Create</button>
            </form>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {departments.map(d=>(
              <div key={d.id} className="glass-card-hover p-5">
                <h3 className="text-white font-semibold mb-1">{d.name}</h3>
                <p className="text-xs text-white/30">SLA: {d.slaHours}h</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab==='grievances' && (
        <div className="space-y-4">
          {grievanceLoading ? (
            <LoadingSpinner />
          ) : grievances.length === 0 ? (
            <EmptyState icon={ClipboardList} title="No grievances found" description="No complaints are currently in the system." />
          ) : (
            <div className="space-y-3">
              {grievances.map((g) => {
                const isBreached = g.slaBreached;
                return (
                  <div 
                    key={g.id} 
                    className={`glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 relative border-l-4 ${
                      isBreached 
                        ? 'border-l-red-500 bg-gradient-to-r from-red-500/5 to-white/0 border-red-500/30' 
                        : 'border-l-primary-500 hover:bg-white/[0.07] border-white/10'
                    }`}
                  >
                    {isBreached && (
                      <div className="absolute top-2 right-2 flex items-center gap-1 bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                        <AlertTriangle size={10} /> SLA Breached
                      </div>
                    )}

                    <div className="flex-1 min-w-0 pr-4 font-sans">
                      <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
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
                        className="text-white font-semibold text-base hover:text-primary-400 transition-colors block mb-1 text-ellipsis overflow-hidden whitespace-nowrap"
                      >
                        {g.title}
                      </Link>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-white/30">
                        <span>Assignee: <span className="text-white/60">{officerNames[g.assignedOfficerId] || 'Unassigned'}</span></span>
                        {g.slaDeadline && (
                          <span className={g.slaBreached ? 'text-red-400 font-medium' : ''}>
                            SLA Deadline: {new Date(g.slaDeadline).toLocaleString()}
                          </span>
                        )}
                        <span>Filed: {new Date(g.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="flex items-center gap-2 mt-4 md:mt-0 flex-shrink-0">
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

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <button
                    onClick={() => loadGrievances(page - 1)}
                    disabled={page === 0}
                    className="btn-secondary flex items-center gap-1 !py-1.5 !px-3 text-xs disabled:opacity-50"
                  >
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <span className="text-xs text-white/40">
                    Page {page + 1} of {totalPages}
                  </span>
                  <button
                    onClick={() => loadGrievances(page + 1)}
                    disabled={page === totalPages - 1}
                    className="btn-secondary flex items-center gap-1 !py-1.5 !px-3 text-xs disabled:opacity-50"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === 'feedbacks' && (
        <div className="space-y-4">
          {feedbackLoading ? (
            <LoadingSpinner />
          ) : feedbacks.length === 0 ? (
            <EmptyState icon={MessageSquare} title="No Feedback" description="No feedback has been received yet." />
          ) : (
            <div className="space-y-3">
              {feedbacks.map(f => (
                <div key={f.id} className="relative">
                  <FeedbackCard feedback={f} />
                  <Link to={`/grievance/${f.grievanceId}`} className="absolute top-4 right-4 btn-secondary text-xs !py-1 !px-2 z-10">
                    View Complaint
                  </Link>
                </div>
              ))}
              {/* Pagination */}
              {feedbackTotalPages > 1 && (
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <button
                    onClick={() => loadFeedbacks(feedbackPage - 1)}
                    disabled={feedbackPage === 0}
                    className="btn-secondary flex items-center gap-1 !py-1.5 !px-3 text-xs disabled:opacity-50"
                  >
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <span className="text-xs text-white/40">
                    Page {feedbackPage + 1} of {feedbackTotalPages}
                  </span>
                  <button
                    onClick={() => loadFeedbacks(feedbackPage + 1)}
                    disabled={feedbackPage === feedbackTotalPages - 1}
                    className="btn-secondary flex items-center gap-1 !py-1.5 !px-3 text-xs disabled:opacity-50"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Status Update Modal */}
      {isStatusOpen && (
        <StatusUpdateModal
          isOpen={isStatusOpen}
          onClose={() => {
            setIsStatusOpen(false);
            setSelectedGrievance(null);
          }}
          grievance={selectedGrievance}
          userRole="ADMIN"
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
