'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Activity, AlertTriangle, Layers, TrendingUp, Globe, DollarSign, ShieldCheck, Bell, FileText, User, LogOut, Settings, ChevronDown, Camera, Moon, Sun, Key, Save, X, Shield } from 'lucide-react';
import { OverviewTab } from '@/components/dashboard/OverviewTab';
import { RiskTab } from '@/components/dashboard/RiskTab';
import { HeatmapTab } from '@/components/dashboard/HeatmapTab';
import { ValuationTab } from '@/components/dashboard/ValuationTab';
import { ScoringTab } from '@/components/dashboard/ScoringTab';
import { ForecastingTab } from '@/components/dashboard/ForecastingTab';
import { ComplianceTab } from '@/components/dashboard/ComplianceTab';
import { AdminPanel } from '@/components/dashboard/AdminPanel';
import { ReportGenerator } from '@/components/dashboard/ReportGenerator';
import { NotificationCenter } from '@/components/dashboard/NotificationCenter';
import { useBanks } from '@/hooks/useBanks';
import { useAlerts } from '@/hooks/useAlerts';
import { useWebSocket } from '@/hooks/useWebSocket';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function Dashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [showReportModal, setShowReportModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [darkMode, setDarkMode] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  
  // Password change form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [changingPassword, setChangingPassword] = useState(false);
  
  const { banks, loading: banksLoading } = useBanks();
  const { alerts, loading: alertsLoading } = useAlerts();
  
  const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null;
  const { lastNotification } = useWebSocket(userId);

  // Load user data and preferences from localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
    } else {
      setIsAuthenticated(true);
      setUser({
        name: localStorage.getItem('userName'),
        department: localStorage.getItem('userDepartment'),
        role: localStorage.getItem('userRole'),
        permissions: JSON.parse(localStorage.getItem('userPermissions') || '{}')
      });
      
      // Load dark mode preference
      const savedDarkMode = localStorage.getItem('darkMode') === 'true';
      setDarkMode(savedDarkMode);
      if (savedDarkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      
      // Load profile image
      const savedImage = localStorage.getItem('profileImage');
      if (savedImage) {
        setProfileImage(savedImage);
      }
    }
  }, [router]);

  // Get tabs based on user role
  const getTabs = () => {
    const baseTabs = [
      { id: 'overview', label: 'Overview', icon: <Activity size={14} /> },
      { id: 'scoring', label: 'ESG Scoring', icon: <Layers size={14} /> },
      { id: 'risk', label: 'Risk Engine', icon: <AlertTriangle size={14} /> },
      { id: 'forecasting', label: 'Forecasting', icon: <TrendingUp size={14} /> },
      { id: 'heatmap', label: 'Heatmap', icon: <Globe size={14} /> },
      { id: 'valuation', label: 'Impact Valuation', icon: <DollarSign size={14} /> },
      { id: 'compliance', label: 'Compliance', icon: <ShieldCheck size={14} /> },
    ];
    
    // Add Admin tab only for admin users
    if (user?.role === 'admin') {
      baseTabs.push({ id: 'admin', label: 'Admin', icon: <Shield size={14} /> });
    }
    
    return baseTabs;
  };

  const tabs = getTabs();

  const getToken = () => {
    return localStorage.getItem('token');
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get(`${API_URL}/notifications?unreadOnly=true&limit=1`, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      setUnreadCount(response.data.unreadCount);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success('Logged out successfully!', { duration: 3000, position: 'top-right', icon: '👋' });
    setTimeout(() => router.push('/login'), 1000);
  };

  const handleOpenSettings = () => {
    setShowUserMenu(false);
    setShowSettingsModal(true);
  };

  // Handle profile picture upload
  const handleProfilePictureUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageData = reader.result;
        setProfileImage(imageData);
        localStorage.setItem('profileImage', imageData);
        toast.success('Profile picture updated!', { duration: 3000, position: 'top-right' });
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle dark mode toggle
  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode);
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    toast.success(`${newDarkMode ? 'Dark' : 'Light'} mode activated!`, { duration: 2000, position: 'top-right' });
  };

  // Handle password change
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match!', { duration: 3000, position: 'top-right' });
      return;
    }
    
    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters!', { duration: 3000, position: 'top-right' });
      return;
    }
    
    setChangingPassword(true);
    
    try {
      const response = await axios.post(`${API_URL}/auth/change-password`, {
        userId: localStorage.getItem('userId'),
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }, {
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      
      if (response.data.success) {
        toast.success('Password changed successfully!', { duration: 3000, position: 'top-right' });
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        setShowSettingsModal(false);
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to change password', { duration: 3000, position: 'top-right' });
    } finally {
      setChangingPassword(false);
    }
  };

  // Show toast for new notifications
  useEffect(() => {
    if (lastNotification) {
      const toastType = lastNotification.type === 'critical_alert' ? 'error' : 
                        lastNotification.type === 'risk_alert' ? 'warning' : 'success';
      
      toast[toastType](lastNotification.title, {
        duration: 5000,
        position: 'top-right',
        icon: lastNotification.type === 'critical_alert' ? '🔴' : 
              lastNotification.type === 'risk_alert' ? '⚠️' : '🔔',
      });
      fetchUnreadCount();
    }
  }, [lastNotification]);

  useEffect(() => {
    if (getToken()) fetchUnreadCount();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showUserMenu && !event.target.closest('.user-menu')) setShowUserMenu(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showUserMenu]);

  if (!isAuthenticated || banksLoading || alertsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-slate-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const getDepartmentInfo = () => {
    const dept = user?.department;
    switch(dept) {
      case 'Risk Management': return { icon: '⚠️', bg: 'bg-red-50', text: 'text-red-700' };
      case 'ESG Compliance': return { icon: '🌱', bg: 'bg-emerald-50', text: 'text-emerald-700' };
      case 'Executive': return { icon: '👔', bg: 'bg-blue-50', text: 'text-blue-700' };
      case 'IT': return { icon: '💻', bg: 'bg-purple-50', text: 'text-purple-700' };
      case 'Operations': return { icon: '⚙️', bg: 'bg-amber-50', text: 'text-amber-700' };
      default: return { icon: '👤', bg: 'bg-slate-50', text: 'text-slate-700' };
    }
  };

  const deptInfo = getDepartmentInfo();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <Toaster />
      
      <header className="bg-[#0A2342] text-white px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 sticky top-0 z-50 shadow-lg">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <ShieldCheck className="text-emerald-400" size={20} />
            <h1 className="text-lg font-bold tracking-tight">ESG-FP Real-Time Monitoring</h1>
            <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30 animate-pulse">LIVE</span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium">Zimbabwe Commercial Banks · N={banks.length} · Fixed Effects Model · v3.0 Powered</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Global Sector Avg</span>
            <span className="text-sm font-bold text-emerald-400">{(banks.reduce((acc, b) => acc + b.esg, 0) / banks.length).toFixed(2)} / 12.0</span>
          </div>
          
          <button onClick={() => setShowNotificationsModal(true)} className="bg-slate-700/50 hover:bg-slate-700 p-2 rounded-lg transition-colors relative">
            <Bell size={18} />
            {unreadCount > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">{unreadCount > 9 ? '9+' : unreadCount}</span>}
          </button>
          
          <button onClick={() => setShowReportModal(true)} className="bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2">
            <FileText size={14} /> Generate Report
          </button>

          {/* User Profile Menu */}
          <div className="relative user-menu">
            <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 bg-slate-700/50 hover:bg-slate-700 px-3 py-2 rounded-lg transition-all">
              {profileImage ? (
                <img src={profileImage} alt="Profile" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <div className={`w-8 h-8 rounded-full ${deptInfo.bg} flex items-center justify-center text-sm font-bold ${deptInfo.text}`}>
                  {user?.name?.charAt(0) || 'U'}
                </div>
              )}
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold">{user?.name}</p>
                <p className="text-[10px] text-slate-400">{user?.department}</p>
              </div>
              <ChevronDown size={14} className={`transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
                <div className={`p-4 ${deptInfo.bg} border-b border-slate-200 dark:border-slate-700`}>
                  <div className="flex items-center gap-3">
                    {profileImage ? (
                      <img src={profileImage} alt="Profile" className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className={`w-12 h-12 rounded-full ${deptInfo.bg} flex items-center justify-center text-2xl font-bold ${deptInfo.text}`}>
                        {deptInfo.icon}
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">{user?.name}</h3>
                      <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded-full ${deptInfo.text} ${deptInfo.bg}`}>{user?.department}</span>
                    </div>
                  </div>
                </div>

                <div className="py-2">
                  <button onClick={handleOpenSettings} className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-3 text-slate-700 dark:text-slate-300">
                    <Settings size={16} className="text-slate-500" />
                    <span>Settings</span>
                  </button>
                  <div className="border-t border-slate-200 dark:border-slate-700 my-1"></div>
                  <button onClick={handleLogout} className="w-full px-4 py-2.5 text-left text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-3 text-red-600 dark:text-red-400">
                    <LogOut size={16} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <nav className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar sticky top-[68px] z-40">
        <div className="flex px-4 py-1.5 gap-1 min-w-max">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700' 
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      <main className="p-4 md:p-6 max-w-7xl mx-auto space-y-6">
        {activeTab === 'overview' && <OverviewTab banks={banks} alerts={alerts} />}
        {activeTab === 'scoring' && <ScoringTab banks={banks} />}
        {activeTab === 'risk' && <RiskTab banks={banks} alerts={alerts} />}
        {activeTab === 'forecasting' && <ForecastingTab banks={banks} />}
        {activeTab === 'heatmap' && <HeatmapTab banks={banks} />}
        {activeTab === 'valuation' && <ValuationTab banks={banks} />}
        {activeTab === 'compliance' && <ComplianceTab banks={banks} />}
        {activeTab === 'admin' && <AdminPanel />}
      </main>

      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 px-6 py-3 flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-auto">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div><span>System Operational</span></div>
          <div className="hidden sm:flex items-center gap-2"><Globe size={12} /><span>HC1 Robust SE Enabled</span></div>
        </div>
        <div className="flex items-center gap-1">
          <span>Logged in as: </span>
          <span className="text-slate-600 dark:text-slate-300 font-medium">{user?.name}</span>
          {user?.role === 'admin' && (
            <span className="ml-2 px-2 py-0.5 text-[10px] bg-purple-100 text-purple-700 rounded-full">Admin</span>
          )}
          <span className="text-slate-400 mx-1">|</span>
          <span>{new Date().toLocaleString()}</span>
        </div>
      </footer>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-slate-900 p-6 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Settings size={20} className="text-slate-700 dark:text-slate-300" /> 
                  Settings
                </h2>
                <button 
                  onClick={() => setShowSettingsModal(false)} 
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Profile Picture */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Camera size={16} className="text-slate-500 dark:text-slate-400" /> 
                  Profile Picture
                </h3>
                <div className="flex items-center gap-4">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500" />
                  ) : (
                    <div className={`w-20 h-20 rounded-full ${deptInfo.bg} flex items-center justify-center text-3xl font-bold ${deptInfo.text}`}>
                      {deptInfo.icon}
                    </div>
                  )}
                  <label className="cursor-pointer bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
                    <Camera size={14} /> Change Photo
                    <input type="file" accept="image/*" onChange={handleProfilePictureUpload} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Dark Mode */}
              <div className="space-y-3 border-t border-slate-200 dark:border-slate-700 pt-4">
                <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  {darkMode ? <Moon size={16} className="text-slate-500 dark:text-slate-400" /> : <Sun size={16} className="text-slate-500 dark:text-slate-400" />} 
                  Appearance
                </h3>
                <button 
                  onClick={toggleDarkMode} 
                  className="flex items-center justify-between w-full p-3 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {darkMode ? <Moon size={18} className="text-slate-600 dark:text-slate-300" /> : <Sun size={18} className="text-slate-600 dark:text-slate-300" />}
                    <span className="text-slate-700 dark:text-slate-300">{darkMode ? 'Dark Mode' : 'Light Mode'}</span>
                  </div>
                  <div className={`w-10 h-5 rounded-full transition-colors ${darkMode ? 'bg-emerald-500' : 'bg-slate-400'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform mt-0.5 ${darkMode ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
                  </div>
                </button>
              </div>

              {/* Change Password */}
              <div className="space-y-3 border-t border-slate-200 dark:border-slate-700 pt-4">
                <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Key size={16} className="text-slate-500 dark:text-slate-400" /> 
                  Change Password
                </h3>
                <form onSubmit={handlePasswordChange} className="space-y-3">
                  <input 
                    type="password" 
                    placeholder="Current Password" 
                    value={passwordForm.currentPassword} 
                    onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})} 
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required 
                  />
                  <input 
                    type="password" 
                    placeholder="New Password" 
                    value={passwordForm.newPassword} 
                    onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})} 
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required 
                  />
                  <input 
                    type="password" 
                    placeholder="Confirm New Password" 
                    value={passwordForm.confirmPassword} 
                    onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})} 
                    className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required 
                  />
                  <button 
                    type="submit" 
                    disabled={changingPassword} 
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 rounded-lg font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {changingPassword ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div> 
                        Changing...
                      </>
                    ) : (
                      <>
                        <Save size={16} /> 
                        Update Password
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {showReportModal && <ReportGenerator onClose={() => setShowReportModal(false)} />}
      {showNotificationsModal && <NotificationCenter onClose={() => setShowNotificationsModal(false)} />}
    </div>
  );
}