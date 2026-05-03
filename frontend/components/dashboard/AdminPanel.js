'use client';

import { useState, useEffect } from 'react';
import { 
  Users, UserPlus, Shield, Edit, Trash2, Eye, CheckCircle, XCircle, 
  AlertCircle, RefreshCw, Settings, Activity, FileText, Bell, Key, 
  Lock, LogOut, AlertTriangle, Search, Filter, Download, Calendar 
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Logs state
  const [logs, setLogs] = useState([]);
  const [logSummary, setLogSummary] = useState(null);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logFilter, setLogFilter] = useState({ type: '', search: '' });
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: 'Risk Management',
    position: '',
    role: 'analyst'
  });
  const [activeTab, setActiveTab] = useState('users');

  const departments = ['Risk Management', 'ESG Compliance', 'Executive', 'IT', 'Operations'];
  const roles = ['admin', 'analyst', 'viewer'];

  const getToken = () => localStorage.getItem('token');

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/users`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setUsers(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
      setLoading(false);
    }
  };

  // Fetch system logs
  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      let url = `${API_URL}/admin/logs?limit=100`;
      if (logFilter.type) url += `&type=${logFilter.type}`;
      
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setLogs(response.data.data);
      setLogSummary(response.data.summary);
    } catch (error) {
      console.error('Error fetching logs:', error);
      toast.error('Failed to fetch logs');
    } finally {
      setLogsLoading(false);
    }
  };

  // Clear old logs
  const clearOldLogs = async () => {
    if (confirm('Are you sure you want to clear logs older than 30 days?')) {
      try {
        await axios.delete(`${API_URL}/admin/logs/clear`, {
          headers: { Authorization: `Bearer ${getToken()}` },
          data: { days: 30 }
        });
        toast.success('Old logs cleared successfully!');
        fetchLogs();
      } catch (error) {
        toast.error('Failed to clear logs');
      }
    }
  };

  // Export logs to CSV
  const exportLogs = () => {
    const headers = ['Timestamp', 'User', 'Type', 'Action', 'Message', 'IP Address'];
    const rows = logs.map(log => [
      new Date(log.createdAt).toLocaleString(),
      log.userName,
      log.type,
      log.action,
      log.message,
      log.ipAddress || 'N/A'
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `system-logs-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success('Logs exported successfully!');
  };

  useEffect(() => {
    fetchUsers();
    fetchLogs();
  }, []);

  useEffect(() => {
    if (activeTab === 'logs') {
      fetchLogs();
    }
  }, [logFilter, activeTab]);

  // Add new user
  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_URL}/auth/register`, formData, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (response.data.success) {
        toast.success('User created successfully!');
        setShowAddUserModal(false);
        setFormData({ name: '', email: '', password: '', department: 'Risk Management', position: '', role: 'analyst' });
        fetchUsers();
        fetchLogs(); // Refresh logs to show new user creation
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create user');
    }
  };

  // Update user
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(`${API_URL}/auth/users/${selectedUser._id}`, selectedUser, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (response.data.success) {
        toast.success('User updated successfully!');
        setShowEditUserModal(false);
        fetchUsers();
        fetchLogs(); // Refresh logs to show user update
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update user');
    }
  };

  // Delete user
  const handleDeleteUser = async (userId) => {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        const response = await axios.delete(`${API_URL}/auth/users/${userId}`, {
          headers: { Authorization: `Bearer ${getToken()}` }
        });
        if (response.data.success) {
          toast.success('User deleted successfully!');
          fetchUsers();
          fetchLogs(); // Refresh logs to show user deletion
        }
      } catch (error) {
        toast.error(error.response?.data?.error || 'Failed to delete user');
      }
    }
  };

  // Reset user password
  const handleResetPassword = async (userId) => {
    const newPassword = prompt('Enter new password for user (min 6 characters):');
    if (newPassword && newPassword.length >= 6) {
      try {
        const response = await axios.post(`${API_URL}/auth/reset-password`, {
          userId,
          newPassword
        }, {
          headers: { Authorization: `Bearer ${getToken()}` }
        });
        if (response.data.success) {
          toast.success('Password reset successfully!');
          fetchLogs(); // Refresh logs to show password reset
        }
      } catch (error) {
        toast.error('Failed to reset password');
      }
    } else if (newPassword) {
      toast.error('Password must be at least 6 characters');
    }
  };

  const getRoleBadge = (role) => {
    switch(role) {
      case 'admin':
        return <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">Admin</span>;
      case 'analyst':
        return <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">Analyst</span>;
      case 'viewer':
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-700">Viewer</span>;
      default:
        return <span className="px-2 py-1 text-xs rounded-full bg-gray-100">{role}</span>;
    }
  };

  const getDepartmentBadge = (dept) => {
    const colors = {
      'Risk Management': 'bg-red-100 text-red-700',
      'ESG Compliance': 'bg-emerald-100 text-emerald-700',
      'Executive': 'bg-blue-100 text-blue-700',
      'IT': 'bg-purple-100 text-purple-700',
      'Operations': 'bg-amber-100 text-amber-700'
    };
    return <span className={`px-2 py-1 text-xs rounded-full ${colors[dept] || 'bg-gray-100'}`}>{dept}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <Shield size={28} />
          <h1 className="text-2xl font-bold">Admin Control Panel</h1>
        </div>
        <p className="text-purple-100">Manage users, monitor system activity, and configure settings</p>
      </div>

      {/* Admin Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'users' ? 'border-b-2 border-purple-500 text-purple-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Users size={16} className="inline mr-2" /> User Management
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'logs' ? 'border-b-2 border-purple-500 text-purple-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Activity size={16} className="inline mr-2" /> System Logs
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 text-sm font-medium transition-colors ${activeTab === 'settings' ? 'border-b-2 border-purple-500 text-purple-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          <Settings size={16} className="inline mr-2" /> System Settings
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <h2 className="font-bold flex items-center gap-2">
              <Users size={18} /> All Users ({users.length})
            </h2>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2"
            >
              <UserPlus size={14} /> Add User
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr className="text-left text-xs font-bold text-slate-500 uppercase">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map(user => (
                  <tr key={user._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-3">
                      <div>
                        <div className="font-medium text-sm">{user.name}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                     </td>
                    <td className="px-4 py-3">{getDepartmentBadge(user.department)}</td>
                    <td className="px-4 py-3">{getRoleBadge(user.role)}</td>
                    <td className="px-4 py-3">
                      {user.isActive !== false ? (
                        <span className="flex items-center gap-1 text-emerald-600 text-xs"><CheckCircle size={12} /> Active</span>
                      ) : (
                        <span className="flex items-center gap-1 text-red-600 text-xs"><XCircle size={12} /> Inactive</span>
                      )}
                     </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                     </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowEditUserModal(true);
                          }}
                          className="p-1 hover:bg-slate-100 rounded transition-colors"
                          title="Edit User"
                        >
                          <Edit size={16} className="text-blue-500" />
                        </button>
                        <button
                          onClick={() => handleResetPassword(user._id)}
                          className="p-1 hover:bg-slate-100 rounded transition-colors"
                          title="Reset Password"
                        >
                          <Key size={16} className="text-amber-500" />
                        </button>
                        {user.role !== 'admin' && (
                          <button
                            onClick={() => handleDeleteUser(user._id)}
                            className="p-1 hover:bg-slate-100 rounded transition-colors"
                            title="Delete User"
                          >
                            <Trash2 size={16} className="text-red-500" />
                          </button>
                        )}
                      </div>
                     </td>
                   </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* System Logs Tab */}
      {activeTab === 'logs' && (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Logs Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap justify-between items-center gap-4">
            <div>
              <h2 className="font-bold flex items-center gap-2">
                <Activity size={18} /> System Activity Logs
              </h2>
              {logSummary && (
                <p className="text-xs text-slate-500 mt-1">
                  Total: {logSummary.total} logs | Last 24h: {logSummary.last24Hours}
                  {logSummary.byType?.map(t => ` | ${t._id}: ${t.count}`).join('')}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {/* Log Type Filter */}
              <select
                value={logFilter.type}
                onChange={(e) => setLogFilter({ ...logFilter, type: e.target.value })}
                className="text-xs border rounded-lg px-2 py-1 bg-white dark:bg-slate-800"
              >
                <option value="">All Types</option>
                <option value="login">Login</option>
                <option value="user">User</option>
                <option value="alert">Alert</option>
                <option value="report">Report</option>
                <option value="risk">Risk</option>
                <option value="settings">Settings</option>
              </select>
              <button
                onClick={exportLogs}
                className="text-xs text-blue-500 hover:text-blue-700 px-2 py-1 border border-blue-200 rounded-lg flex items-center gap-1"
              >
                <Download size={12} /> Export
              </button>
              <button
                onClick={clearOldLogs}
                className="text-xs text-red-500 hover:text-red-700 px-2 py-1 border border-red-200 rounded-lg"
              >
                Clear Old Logs (&gt;30 days)
              </button>
            </div>
          </div>

          {/* Logs List */}
          {logsLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto"></div>
              <p className="mt-2 text-sm text-slate-500">Loading logs...</p>
            </div>
          ) : logs.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[500px] overflow-y-auto">
              {logs.map((log, idx) => (
                <div key={idx} className="p-4 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    log.type === 'user' ? 'bg-purple-100 text-purple-600' :
                    log.type === 'alert' ? 'bg-red-100 text-red-600' :
                    log.type === 'login' ? 'bg-green-100 text-green-600' :
                    log.type === 'report' ? 'bg-blue-100 text-blue-600' :
                    log.type === 'risk' ? 'bg-amber-100 text-amber-600' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {log.type === 'user' && <UserPlus size={14} />}
                    {log.type === 'alert' && <Bell size={14} />}
                    {log.type === 'login' && <LogOut size={14} />}
                    {log.type === 'report' && <FileText size={14} />}
                    {log.type === 'risk' && <AlertTriangle size={14} />}
                    {!['user', 'alert', 'login', 'report', 'risk'].includes(log.type) && <Activity size={14} />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-medium">{log.userName}</span>
                      <span className="text-slate-500"> {log.message}</span>
                    </p>
                    <div className="flex items-center flex-wrap gap-3 mt-1">
                      <p className="text-xs text-slate-400">
                        <Calendar size={10} className="inline mr-1" />
                        {new Date(log.createdAt).toLocaleString()}
                      </p>
                      {log.ipAddress && (
                        <p className="text-xs text-slate-400">IP: {log.ipAddress}</p>
                      )}
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        log.action === 'create' ? 'bg-green-100 text-green-600' :
                        log.action === 'delete' ? 'bg-red-100 text-red-600' :
                        log.action === 'login' ? 'bg-blue-100 text-blue-600' :
                        log.action === 'update' ? 'bg-amber-100 text-amber-600' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {log.action}
                      </span>
                    </div>
                    {log.details && Object.keys(log.details).length > 0 && (
                      <details className="mt-2">
                        <summary className="text-xs text-slate-400 cursor-pointer">Details</summary>
                        <pre className="text-xs text-slate-500 mt-1 p-2 bg-slate-50 dark:bg-slate-800 rounded">
                          {JSON.stringify(log.details, null, 2)}
                        </pre>
                      </details>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-slate-500">
              <Activity size={48} className="mx-auto mb-3 opacity-50" />
              <p>No system logs available</p>
              <p className="text-xs mt-1">Logs will appear as users interact with the system</p>
            </div>
          )}
        </div>
      )}

      {/* System Settings Tab */}
      {activeTab === 'settings' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Shield size={18} /> Security Settings
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-medium">Two-Factor Authentication</p>
                  <p className="text-xs text-slate-500">Require 2FA for all admin users</p>
                </div>
                <button className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm">Enable</button>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <p className="font-medium">Session Timeout</p>
                  <p className="text-xs text-slate-500">Auto logout after inactivity</p>
                </div>
                <select className="px-3 py-1 border rounded-lg text-sm">
                  <option>30 minutes</option>
                  <option>1 hour</option>
                  <option>2 hours</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Bell size={18} /> Notification Settings
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2">
                <div>
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-xs text-slate-500">Receive email alerts for critical events</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:bg-purple-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold">Add New User</h2>
            </div>
            <form onSubmit={handleAddUser} className="p-6 space-y-4">
              <input type="text" placeholder="Full Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-lg" required />
              <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full p-2 border rounded-lg" required />
              <input type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full p-2 border rounded-lg" required />
              <select value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} className="w-full p-2 border rounded-lg">
                {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
              </select>
              <input type="text" placeholder="Position" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} className="w-full p-2 border rounded-lg" />
              <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full p-2 border rounded-lg">
                {roles.map(role => <option key={role} value={role}>{role.charAt(0).toUpperCase() + role.slice(1)}</option>)}
              </select>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-semibold">Create User</button>
                <button type="button" onClick={() => setShowAddUserModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold">Edit User</h2>
            </div>
            <form onSubmit={handleUpdateUser} className="p-6 space-y-4">
              <input type="text" placeholder="Full Name" value={selectedUser.name} onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})} className="w-full p-2 border rounded-lg" required />
              <input type="email" placeholder="Email" value={selectedUser.email} onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})} className="w-full p-2 border rounded-lg" required />
              <select value={selectedUser.department} onChange={(e) => setSelectedUser({...selectedUser, department: e.target.value})} className="w-full p-2 border rounded-lg">
                {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
              </select>
              <input type="text" placeholder="Position" value={selectedUser.position} onChange={(e) => setSelectedUser({...selectedUser, position: e.target.value})} className="w-full p-2 border rounded-lg" />
              <select value={selectedUser.role} onChange={(e) => setSelectedUser({...selectedUser, role: e.target.value})} className="w-full p-2 border rounded-lg">
                {roles.map(role => <option key={role} value={role}>{role.charAt(0).toUpperCase() + role.slice(1)}</option>)}
              </select>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={selectedUser.isActive !== false} onChange={(e) => setSelectedUser({...selectedUser, isActive: e.target.checked})} className="w-4 h-4" />
                <label className="text-sm">Active Account</label>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-semibold">Update User</button>
                <button type="button" onClick={() => setShowEditUserModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};