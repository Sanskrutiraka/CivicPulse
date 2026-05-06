import { useState, useEffect } from 'react';
import { authService, grievanceService } from '../services/api';
import { LoadingSpinner, StatCard } from '../components/Shared';
import { Shield, Users, Building, Settings, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewDept, setShowNewDept] = useState(false);
  const [deptForm, setDeptForm] = useState({ name: '', description: '', slaHours: 72 });
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => { loadData(); }, []);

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
        {[{id:'users',label:'Users',Icon:Users},{id:'departments',label:'Departments',Icon:Building}].map(({id,label,Icon})=>(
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
    </div>
  );
}
