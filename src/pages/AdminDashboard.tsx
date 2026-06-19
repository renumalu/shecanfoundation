import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { 
  Users, Award, Mail, ListPlus, Search, Filter, Trash2, 
  RefreshCw, CheckCircle, Eye, Shield, ArrowUpDown, Download, 
  Loader2, BadgeHelp, CheckSquare, Hourglass, HelpCircle
} from 'lucide-react';
import { User, Volunteer, ContactMessage, DashboardStats } from '../types.js';

export default function AdminDashboard({ 
  addToast, 
  onNavigate 
}: { 
  addToast: (type: 'success' | 'error' | 'info', text: string) => void;
  onNavigate: (page: string) => void;
}) {
  const { user, token, isAuthenticated } = useAuth();
  
  // Dashboard state variables
  const [activeTab, setActiveTab] = useState<'overview' | 'messages' | 'volunteers' | 'users'>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Searches state
  const [messageSearch, setMessageSearch] = useState('');
  const [messageFilterStatus, setMessageFilterStatus] = useState<string>('all');
  const [messageSortOrder, setMessageSortOrder] = useState<'latest' | 'oldest'>('latest');

  const [volunteerSearch, setVolunteerSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // 1. Guard check
  useEffect(() => {
    if (!isAuthenticated || !user || user.role !== 'admin') {
      addToast('error', 'Authentication required. Administrative access denied.');
      onNavigate('login');
    }
  }, [isAuthenticated, user, onNavigate, addToast]);

  // 2. Fetch Data
  const fetchDashboardData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Parallel fetches
      const [statsRes, msgRes, volRes, usrRes] = await Promise.all([
        fetch('/api/dashboard/stats', { headers }),
        fetch('/api/contact', { headers }),
        fetch('/api/volunteers', { headers }),
        fetch('/api/users', { headers })
      ]);

      if (statsRes.ok && msgRes.ok && volRes.ok && usrRes.ok) {
        const statsData = await statsRes.json();
        const msgData = await msgRes.json();
        const volData = await volRes.json();
        const usrData = await usrRes.json();

        setStats(statsData);
        setMessages(msgData);
        setVolunteers(volData);
        setUsers(usrData);
      } else {
        addToast('error', 'Error loading administrative logs from the database.');
      }
    } catch (err) {
      console.error(err);
      addToast('error', 'Failed to connect to full-stack API schema server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && user && user.role === 'admin') {
      fetchDashboardData();
    }
  }, [isAuthenticated, user]);

  // 3. Actions handlers
  
  // Update Contact Status
  const handleUpdateContactStatus = async (msgId: string, status: 'unread' | 'read' | 'replied') => {
    try {
      const response = await fetch(`/api/contact/${msgId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        addToast('success', `Status updated to ${status}.`);
        // Local state update
        setMessages(prev => prev.map(m => m._id === msgId ? { ...m, status } : m));
        // Refresh overview stats
        const updatedStatsRes = await fetch('/api/dashboard/stats', { headers: { 'Authorization': `Bearer ${token}` } });
        if (updatedStatsRes.ok) {
          const statsData = await updatedStatsRes.json();
          setStats(statsData);
        }
      } else {
        addToast('error', 'Failed to update message status.');
      }
    } catch (err) {
      addToast('error', 'Unable to complete role adjustment network call.');
    }
  };

  // Delete Contact
  const handleDeleteContact = async (msgId: string) => {
    if (!window.confirm('Are you absolute sure you want to delete this message record?')) return;
    try {
      const response = await fetch(`/api/contact/${msgId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        addToast('success', 'Message log deleted successfully.');
        setMessages(prev => prev.filter(m => m._id !== msgId));
        // Refresh local stats
        setStats(prev => prev ? { ...prev, totalMessages: prev.totalMessages - 1 } : null);
      } else {
        addToast('error', 'Unable to delete message database record.');
      }
    } catch (err) {
      addToast('error', 'Server error. Action aborted.');
    }
  };

  // Delete Volunteer
  const handleDeleteVolunteer = async (volId: string) => {
    if (!window.confirm('Delete this volunteer registry?')) return;
    try {
      const response = await fetch(`/api/volunteers/${volId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        addToast('success', 'Volunteer registry entry removed.');
        setVolunteers(prev => prev.filter(v => v._id !== volId));
        setStats(prev => prev ? { ...prev, totalVolunteers: prev.totalVolunteers - 1 } : null);
      } else {
        addToast('error', 'Could not delete entry.');
      }
    } catch (err) {
      addToast('error', 'Network failure.');
    }
  };

  // Update User Role
  const handleUpdateUserRole = async (userId: string, targetRole: 'admin' | 'user') => {
    try {
      const response = await fetch(`/api/users/${userId}/role`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ role: targetRole })
      });

      if (response.ok) {
        addToast('success', `User role successfully assigned to ${targetRole}.`);
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: targetRole } : u));
      } else {
        addToast('error', 'Failed to adjust system authorization level.');
      }
    } catch (err) {
      addToast('error', 'Authentication command failed.');
    }
  };

  // 4. Search and Filters Logic

  // Filter Messages
  const filteredMessages = messages.filter(msg => {
    const term = messageSearch.toLowerCase();
    const matchesSearch = msg.name.toLowerCase().includes(term) || 
                          msg.email.toLowerCase().includes(term) ||
                          msg.subject.toLowerCase().includes(term);
    
    const matchesFilter = messageFilterStatus === 'all' || msg.status === messageFilterStatus;
    
    return matchesSearch && matchesFilter;
  }).sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime();
    const timeB = new Date(b.createdAt).getTime();
    return messageSortOrder === 'latest' ? timeB - timeA : timeA - timeB;
  });

  // Filter Volunteers
  const filteredVolunteers = volunteers.filter(vol => {
    const term = volunteerSearch.toLowerCase();
    return vol.name.toLowerCase().includes(term) || 
           vol.email.toLowerCase().includes(term) ||
           vol.skills.toLowerCase().includes(term);
  });

  // Filter Users
  const filteredUsers = users.filter(usr => {
    const term = userSearch.toLowerCase();
    return usr.name.toLowerCase().includes(term) || usr.email.toLowerCase().includes(term);
  });

  // 5. Exporter to CSV
  const handleExportCSV = (dataType: 'volunteers' | 'messages') => {
    const targetSource = dataType === 'volunteers' ? volunteers : messages;
    if (targetSource.length === 0) {
      addToast('info', 'No registers found to export.');
      return;
    }

    // Prepare headers and structures
    let headers: string[] = [];
    let serializedRows: string[] = [];

    if (dataType === 'volunteers') {
      headers = ['ID', 'Name', 'Email', 'Phone', 'Skills', 'Availability', 'Motivation', 'CreatedAt'];
      serializedRows = targetSource.map((v: any) => [
        v._id || v.id,
        v.name,
        v.email,
        v.phone,
        v.skills,
        v.availability,
        v.motivation.replace(/\n/g, ' '),
        v.createdAt
      ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(','));
    } else {
      headers = ['ID', 'Name', 'Email', 'Phone', 'Subject', 'Message', 'Status', 'CreatedAt'];
      serializedRows = targetSource.map((m: any) => [
        m._id || m.id,
        m.name,
        m.email,
        m.phone,
        m.subject,
        m.message.replace(/\n/g, ' '),
        m.status,
        m.createdAt
      ].map(field => `"${String(field).replace(/"/g, '""')}"`).join(','));
    }

    const csvContent = "\uFEFF" + [headers.join(','), ...serializedRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `SheCan_${dataType}_Export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    addToast('success', `Exported all ${targetSource.length} entries as CSV successfully.`);
  };

  // If page load auth fails / check
  if (!user || user.role !== 'admin') {
    return (
      <div className="py-24 text-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-4" />
        <p className="text-gray-500 text-sm">Validating administrative authentication protocols...</p>
      </div>
    );
  }

  return (
    <div className="py-8 max-w-7xl mx-auto px-6 relative space-y-8">
      
      {/* Header and Sync Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 dark:border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold font-display text-gray-900 dark:text-white flex items-center gap-2.5">
            <Shield className="w-8 h-8 text-primary fill-primary/10" /> Admin Dashboard
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            System overview, volunteer registration matrix, and client communications.
          </p>
        </div>
        
        <div className="flex items-center gap-2.5">
          <button 
            onClick={fetchDashboardData}
            disabled={loading}
            className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 font-bold text-xs rounded-xl text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            Refresh DB Logs
          </button>
        </div>
      </div>

      {loading && !stats ? (
        <div className="py-24 text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <h3 className="text-lg font-bold font-display">Syncing MongoDB Atlas Databases...</h3>
          <p className="text-xs text-gray-400">Evaluating schema updates and loading records securely.</p>
        </div>
      ) : (
        <>
          {/* Dashboard Summary Statistics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Total Users */}
            <div className="glass-card p-5 rounded-2xl shadow-sm border-gray-150 dark:border-slate-800 flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="text-xs text-gray-400 uppercase font-bold tracking-wide">Total Users</span>
                <h3 className="text-3xl font-extrabold font-display leading-none text-gray-900 dark:text-white">
                  {stats?.totalUsers || 0}
                </h3>
                <p className="text-[10px] text-gray-400">Registered on web portal</p>
              </div>
              <div className="p-3.5 bg-primary/10 text-primary rounded-xl">
                <Users className="w-6 h-6" />
              </div>
            </div>

            {/* Total Volunteers */}
            <div className="glass-card p-5 rounded-2xl shadow-sm border-gray-150 dark:border-slate-800 flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="text-xs text-gray-400 uppercase font-bold tracking-wide">Volunteers</span>
                <h3 className="text-3xl font-extrabold font-display leading-none text-gray-900 dark:text-white">
                  {stats?.totalVolunteers || 0}
                </h3>
                <p className="text-[10px] text-gray-400">Signups in database schema</p>
              </div>
              <div className="p-3.5 bg-secondary/10 text-secondary rounded-xl">
                <Award className="w-6 h-6" />
              </div>
            </div>

            {/* Total Messages */}
            <div className="glass-card p-5 rounded-2xl shadow-sm border-gray-150 dark:border-slate-800 flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="text-xs text-gray-400 uppercase font-bold tracking-wide">Messages</span>
                <h3 className="text-3xl font-extrabold font-display leading-none text-gray-900 dark:text-white">
                  {stats?.totalMessages || 0}
                </h3>
                <p className="text-[10px] text-gray-400">Total inquiries submitted</p>
              </div>
              <div className="p-3.5 bg-indigo-500/10 text-indigo-500 rounded-xl">
                <Mail className="w-6 h-6" />
              </div>
            </div>

            {/* Unread Messaging ratio */}
            <div className="glass-card p-5 rounded-2xl shadow-sm border-gray-150 dark:border-slate-800 flex items-center justify-between">
              <div className="space-y-1.5">
                <span className="text-xs text-gray-400 uppercase font-bold tracking-wide">Unread Messages</span>
                <h3 className="text-3xl font-extrabold font-display leading-none text-red-500">
                  {stats?.unreadMessages || 0}
                </h3>
                <p className="text-[10px] text-gray-400">Require direct response status</p>
              </div>
              <div className="p-3.5 bg-rose-500/10 text-rose-500 rounded-xl animate-pulse">
                <ListPlus className="w-6 h-6" />
              </div>
            </div>

          </div>

          {/* Navigation sub-tabs inside dashboard */}
          <div className="flex border-b border-gray-200 dark:border-slate-800 gap-1 overflow-x-auto">
            {[
              { id: 'overview', label: 'Insights & Logs' },
              { id: 'messages', label: `Inquiries (${messages.length})` },
              { id: 'volunteers', label: `Volunteers (${volunteers.length})` },
              { id: 'users', label: 'User Roles' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-3 px-6 text-sm font-semibold border-b-2 font-display transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id 
                    ? 'border-primary text-primary bg-primary/5 dark:bg-slate-800/10' 
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 hover:bg-gray-50 dark:hover:bg-slate-800/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab contents */}
          <div className="space-y-6">
            
            {/* OVERVIEW SECTION TABLE */}
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* Left Side: Recent Activity Logs feed */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="glass-card p-6 rounded-2xl shadow-sm border-gray-150 dark:border-slate-800">
                    <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white mb-4">
                      Recent Activity Audit Feed
                    </h3>
                    
                    <div className="flow-root">
                      <ul className="-mb-8">
                        {(stats?.recentActivity || []).length === 0 ? (
                          <p className="text-xs text-gray-400 py-6 text-center">No system logs registered currently.</p>
                        ) : (
                          (stats?.recentActivity || []).map((act: any, idx: number) => (
                            <li key={act.id || idx}>
                              <div className="relative pb-8">
                                {idx !== (stats?.recentActivity?.length - 1) && (
                                  <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200 dark:bg-slate-700" aria-hidden="true" />
                                )}
                                <div className="relative flex space-x-3">
                                  <div>
                                    <span className={`h-8 w-8 rounded-full flex items-center justify-center text-white ring-8 ring-white dark:ring-slate-900 ${
                                      act.type === 'user' ? 'bg-primary' : act.type === 'volunteer' ? 'bg-secondary' : 'bg-indigo-500'
                                    }`}>
                                      {act.type === 'user' ? <Users className="w-4 h-4" /> : act.type === 'volunteer' ? <Award className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                                    </span>
                                  </div>
                                  <div className="flex-1 min-w-0 pt-1.5 flex justify-between space-x-4">
                                    <div>
                                      <p className="text-xs font-bold text-gray-950 dark:text-white leading-tight">{act.title}</p>
                                      <p className="text-[11px] text-gray-400 mt-0.5">{act.description}</p>
                                    </div>
                                    <div className="text-right text-[10px] whitespace-nowrap text-gray-500 self-center">
                                      {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(act.timestamp).toLocaleDateString()}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </li>
                          ))
                        )}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Right Side: Quick Action Quick Tips */}
                <div className="lg:col-span-6 space-y-6">
                  <div className="glass-card p-6 rounded-2xl border-gray-150 dark:border-slate-800 space-y-4">
                    <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white">Admin Management Actions</h3>
                    <p className="text-xs text-gray-500">Fast action hooks for common system requirements:</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                      <button 
                        onClick={() => handleExportCSV('volunteers')}
                        className="p-4 bg-primary/10 hover:bg-primary/20 rounded-2xl text-left space-y-2 border border-primary/15 transition-all text-primary cursor-pointer"
                      >
                        <Download className="w-6 h-6 shrink-0" />
                        <h4 className="text-xs font-bold font-display leading-tight">Export Volunteers</h4>
                        <p className="text-[10px] opacity-80 leading-tight">Generate fully compatible spreadsheet CSV files.</p>
                      </button>

                      <button 
                        onClick={() => handleExportCSV('messages')}
                        className="p-4 bg-secondary/10 hover:bg-secondary/20 rounded-2xl text-left space-y-2 border border-secondary/15 transition-all text-secondary cursor-pointer"
                      >
                        <Download className="w-6 h-6 shrink-0" />
                        <h4 className="text-xs font-bold font-display leading-tight">Export Message Logs</h4>
                        <p className="text-[10px] opacity-80 leading-tight">Format support data to Excel/CSV matrix.</p>
                      </button>
                    </div>

                    <div className="p-4 bg-gray-50 dark:bg-slate-800/40 rounded-xl space-y-2 text-xs border border-gray-200/50 dark:border-slate-700/50 text-gray-600 dark:text-gray-300">
                      <h4 className="font-bold text-gray-900 dark:text-white leading-tight flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-emerald-500" /> Database Integration Integrity Check
                      </h4>
                      <p className="text-[11px]">
                        The server database connection is running: 
                        <strong className="text-indigo-600 dark:text-indigo-400"> {stats?.isMongo ? 'MongoDB Atlas Live Server' : 'Container Local JSON File DB'}</strong>.
                      </p>
                      <p className="text-[10px] text-gray-400">
                        *Note: If local JSON database fallback is active, all registers remain securely persistent within the web container cache automatically!
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* MESSAGES TAB */}
            {activeTab === 'messages' && (
              <div className="space-y-4">
                {/* Filters Row */}
                <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-150 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                  
                  {/* Search query input */}
                  <div className="relative flex-1">
                    <input 
                      type="text"
                      placeholder="Search inquiries by full name, email, or subject keywords..."
                      value={messageSearch}
                      onChange={(e) => setMessageSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-900/60 rounded-xl text-xs border border-gray-150 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-gray-800 dark:text-slate-100"
                    />
                    <Search className="absolute left-3 top-3 w-4.5 h-4.5 text-gray-400" />
                  </div>

                  {/* Filter options selectors */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    
                    <div className="flex items-center gap-1.5 text-xs">
                      <Filter className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-500 font-bold">Status:</span>
                      <select
                        value={messageFilterStatus}
                        onChange={(e) => setMessageFilterStatus(e.target.value)}
                        className="p-2 border border-gray-150 dark:border-slate-800 rounded-lg text-xs bg-gray-50 dark:bg-slate-900"
                      >
                        <option value="all">View All Inquiries</option>
                        <option value="unread">Unread Only</option>
                        <option value="read">Read logs</option>
                        <option value="replied">Replied status</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs">
                      <ArrowUpDown className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-500 font-bold">Sort:</span>
                      <select
                        value={messageSortOrder}
                        onChange={(e) => setMessageSortOrder(e.target.value as any)}
                        className="p-2 border border-gray-150 dark:border-slate-800 rounded-lg text-xs bg-gray-50 dark:bg-slate-900"
                      >
                        <option value="latest">Latest First</option>
                        <option value="oldest">Oldest First</option>
                      </select>
                    </div>

                    <button 
                      onClick={() => handleExportCSV('messages')}
                      className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer border border-indigo-200/40"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Logs
                    </button>

                  </div>
                </div>

                {/* Table list */}
                <div className="overflow-x-auto rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-slate-800/40 border-b border-gray-150 dark:border-slate-800 text-gray-900 dark:text-white uppercase tracking-wider text-[10px] font-bold">
                        <th className="p-4">Contact Sender</th>
                        <th className="p-4">Phone Matrix</th>
                        <th className="p-4">Subject</th>
                        <th className="p-4">Message Segment</th>
                        <th className="p-4">Timestamp</th>
                        <th className="p-4">Status Toggle</th>
                        <th className="p-4 text-center">Deletions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
                      {filteredMessages.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-12 text-center text-gray-400">
                            No matching user inquiries found in she-can database schemas.
                          </td>
                        </tr>
                      ) : (
                        filteredMessages.map((msg: any) => (
                          <tr key={msg._id} className="hover:bg-gray-50/40 dark:hover:bg-slate-800/20 transition-all">
                            <td className="p-4">
                              <h4 className="font-bold text-gray-950 dark:text-white font-display text-sm">{msg.name}</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5">{msg.email}</p>
                            </td>
                            <td className="p-4 font-mono text-[11px] text-gray-600 dark:text-gray-300">
                              {msg.phone}
                            </td>
                            <td className="p-4 font-semibold text-gray-800 dark:text-gray-100">
                              {msg.subject}
                            </td>
                            <td className="p-4 max-w-xs truncate text-[11px] text-gray-500 dark:text-gray-400" title={msg.message}>
                              {msg.message}
                            </td>
                            <td className="p-4 text-gray-400 text-[10px] whitespace-nowrap">
                              {new Date(msg.createdAt).toLocaleDateString()} {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td className="p-4">
                              <select
                                value={msg.status}
                                onChange={(e) => handleUpdateContactStatus(msg._id, e.target.value as any)}
                                className={`p-1.5 rounded-lg font-bold text-[10.5px] uppercase ${
                                  msg.status === 'replied' 
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/45 dark:text-emerald-300' 
                                    : msg.status === 'read' 
                                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/45 dark:text-indigo-350' 
                                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/45 dark:text-rose-300'
                                } border-none focus:outline-none`}
                              >
                                <option value="unread">🔴 Unread</option>
                                <option value="read">🔵 Read</option>
                                <option value="replied">🟢 Replied</option>
                              </select>
                            </td>
                            <td className="p-4 text-center">
                              <button 
                                onClick={() => handleDeleteContact(msg._id)}
                                className="p-1.5 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-all cursor-pointer inline-flex items-center"
                                title="Delete inquiry record permanently"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* VOLUNTEERS TAB */}
            {activeTab === 'volunteers' && (
              <div className="space-y-4">
                {/* Search & Export Row */}
                <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-150 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                  
                  {/* Search query input */}
                  <div className="relative flex-1">
                    <input 
                      type="text"
                      placeholder="Search volunteer registries by name, email, or core skills keywords..."
                      value={volunteerSearch}
                      onChange={(e) => setVolunteerSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-slate-900/60 rounded-xl text-xs border border-gray-150 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-gray-800 dark:text-slate-100"
                    />
                    <Search className="absolute left-3 top-3 w-4.5 h-4.5 text-gray-400" />
                  </div>

                  <button 
                    onClick={() => handleExportCSV('volunteers')}
                    className="px-4 py-2.5 bg-secondary text-white hover:bg-secondary/95 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer border-none shadow-md"
                  >
                    <Download className="w-4 h-4" /> Export Volunteers CSV List
                  </button>
                </div>

                {/* Table representation */}
                <div className="overflow-x-auto rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-slate-800/40 border-b border-gray-150 dark:border-slate-800 text-gray-900 dark:text-white uppercase tracking-wider text-[10px] font-bold">
                        <th className="p-4">Volunteer Candidate</th>
                        <th className="p-4">Phone Number</th>
                        <th className="p-4">Expertise / Skills Matrix</th>
                        <th className="p-4">Availabilities</th>
                        <th className="p-4">Motivation Goals Summary</th>
                        <th className="p-4">Registered Date</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
                      {filteredVolunteers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-12 text-center text-gray-400">
                            No volunteer signups found matching search criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredVolunteers.map((vol: any) => (
                          <tr key={vol._id} className="hover:bg-gray-50/40 dark:hover:bg-slate-800/20 transition-all">
                            <td className="p-4">
                              <h4 className="font-bold text-gray-950 dark:text-white font-display text-sm leading-tight">{vol.name}</h4>
                              <p className="text-[10px] text-gray-400 mt-0.5">{vol.email}</p>
                            </td>
                            <td className="p-4 font-mono text-[11px] text-gray-600 dark:text-gray-300">
                              {vol.phone}
                            </td>
                            <td className="p-4">
                              <span className="px-2 py-1 bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300 font-semibold rounded-lg text-[10.5px]">
                                {vol.skills}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-lg font-bold text-[10px] uppercase ${
                                vol.availability === 'flexible' 
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' 
                                  : vol.availability === 'weekend' 
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300' 
                                  : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300'
                              }`}>
                                {vol.availability}
                              </span>
                            </td>
                            <td className="p-4 max-w-sm truncate text-gray-500 dark:text-gray-400" title={vol.motivation}>
                              {vol.motivation}
                            </td>
                            <td className="p-4 text-gray-400 text-[10px] whitespace-nowrap">
                              {new Date(vol.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-4 text-center">
                              <button 
                                onClick={() => handleDeleteVolunteer(vol._id)}
                                className="p-1.5 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/35 rounded-lg cursor-pointer inline-flex items-center"
                                title="Delete volunteer record"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* USERS ROLES TAB */}
            {activeTab === 'users' && (
              <div className="space-y-4">
                {/* Search Row */}
                <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm flex items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <input 
                      type="text"
                      placeholder="Search users/roles by name or email address..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-slate-900/60 rounded-xl text-xs border border-gray-150 dark:border-slate-800 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all text-gray-800 dark:text-slate-100"
                    />
                    <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-gray-400" />
                  </div>
                  <div className="text-[10px] text-gray-400 font-mono">
                    Total: {users.length} unique logins
                  </div>
                </div>

                {/* Table list */}
                <div className="overflow-x-auto rounded-2xl border border-gray-150 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-800 max-w-3xl mx-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-slate-800/40 border-b border-gray-150 dark:border-slate-800 text-gray-900 dark:text-white uppercase tracking-wider text-[10px] font-bold">
                        <th className="p-4">Profile Name</th>
                        <th className="p-4">Role Access</th>
                        <th className="p-4">Account Creation</th>
                        <th className="p-4 text-center">Modify Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800/60">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-10 text-center text-gray-400">
                            No matching user accounts found.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((usr: any) => (
                          <tr key={usr._id} className="hover:bg-gray-50/40 dark:hover:bg-slate-800/20 transition-all">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300">
                                  {usr.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                  <h4 className="font-bold text-gray-950 dark:text-white font-display text-sm leading-tight">{usr.name}</h4>
                                  <p className="text-[10px] text-gray-400 leading-none mt-0.5">{usr.email}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded-lg font-bold text-[10.5px] uppercase tracking-wide flex items-center gap-1 w-fit ${
                                usr.role === 'admin' 
                                  ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-300 font-bold border border-rose-100/30' 
                                  : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-300'
                              }`}>
                                <Shield className="w-3 h-3" /> {usr.role}
                              </span>
                            </td>
                            <td className="p-4 text-gray-400 font-mono text-[11px]">
                              {new Date(usr.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-4 text-center">
                              {usr.email === 'admin@shecanfoundation.org' ? (
                                <span className="text-[10px] text-gray-400 italic">Protected Primary Admin</span>
                              ) : (
                                <button
                                  onClick={() => handleUpdateUserRole(usr._id, usr.role === 'admin' ? 'user' : 'admin')}
                                  className="px-3 py-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-primary hover:text-white rounded-lg text-[10px] font-bold transition-all border-none cursor-pointer"
                                >
                                  Switch to {usr.role === 'admin' ? 'user' : 'admin'} Role
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        </>
      )}

    </div>
  );
}
