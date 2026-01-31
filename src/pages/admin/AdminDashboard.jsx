import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import Sidebar from '../../components/Sidebar';
import { toast } from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeSection === 'users') fetchUsers();
  }, [activeSection]);

  const fetchStats = async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data);
    } catch (error) {
      console.error('Error fetching admin stats:', error);
      toast.error('Failed to load system statistics');
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers();
      setUsers(res.data?.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load user records');
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    try {
      await adminAPI.updateUserStatus(userId, !currentStatus);
      toast.success(`User ${!currentStatus ? 'activated' : 'suspended'}`);
      fetchUsers();
    } catch (error) {
      toast.error('Operation failed');
    }
  };

  const renderDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
      {stats && (
        <>
          <StatCard title="Total Users" value={stats.counts.totalUsers} icon="👥" color="blue" />
          <StatCard title="Doctors" value={stats.counts.totalDoctors} icon="👨‍⚕️" color="indigo" />
          <StatCard title="Patients" value={stats.counts.totalPatients} icon="🤕" color="green" />
          <StatCard title="Appointments" value={stats.counts.totalAppointments} icon="📅" color="purple" />
          <StatCard title="New (7d)" value={stats.counts.recentAppointments} icon="📈" color="orange" />
          <StatCard title="Pending Approval" value={stats.counts.pendingDoctors} icon="⏳" color="red" />
        </>
      )}
    </div>
  );

  const renderUsers = () => {
    const filteredUsers = users.filter(u =>
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 animate-slide-up">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-2xl font-black text-gray-900">User Records</h2>
          <div className="relative w-72">
            <input
              type="text"
              placeholder="Search by name or email..."
              className="w-full bg-gray-50 border-none rounded-2xl px-6 py-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-50">
                <th className="pb-4 px-4">User</th>
                <th className="pb-4 px-4">Role</th>
                <th className="pb-4 px-4">Joined</th>
                <th className="pb-4 px-4">Status</th>
                <th className="pb-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredUsers.map(user => (
                <tr key={user._id} className="group hover:bg-gray-50/50 transition-colors">
                  <td className="py-5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-sm">
                        {user.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">{user.name}</p>
                        <p className="text-xs text-gray-400 font-medium">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-5 px-4 font-bold text-xs uppercase tracking-widest text-gray-400">
                    <span className={`px-3 py-1 rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="py-5 px-4 text-sm text-gray-500 font-medium">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-5 px-4">
                    <span className={`w-2 h-2 rounded-full inline-block mr-2 ${user.isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
                    <span className={`text-xs font-bold ${user.isActive ? 'text-green-600' : 'text-red-600'}`}>
                      {user.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-5 px-4 text-right">
                    {user.role !== 'admin' && (
                      <button
                        onClick={() => toggleUserStatus(user._id, user.isActive)}
                        className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${user.isActive ? 'text-red-500 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                      >
                        {user.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const [announcements, setAnnouncements] = useState([]);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', target: 'all' });
  const [appointments, setAppointments] = useState([]); // For audit

  useEffect(() => {
    if (activeSection === 'announcements') fetchAnnouncements();
  }, [activeSection]);

  const fetchAnnouncements = async () => {
    try {
      const res = await adminAPI.getAnnouncements();
      setAnnouncements(res.data?.announcements || []);
    } catch (error) {
      toast.error('Failed to load announcements');
    }
  };

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createAnnouncement(newAnnouncement);
      toast.success('Announcement broadcasted');
      setNewAnnouncement({ title: '', content: '', target: 'all' });
      fetchAnnouncements();
    } catch (error) {
      toast.error('Failed to post announcement');
    }
  };

  const renderAnnouncements = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
      <div className="lg:col-span-1 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
        <h3 className="text-xl font-black mb-6 text-gray-900 leading-tight">Post New Broadcast</h3>
        <form onSubmit={handleCreateAnnouncement} className="space-y-5">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Title</label>
            <input
              required
              className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-sm font-medium focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              value={newAnnouncement.title}
              onChange={e => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Content</label>
            <textarea
              required
              rows="4"
              className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-sm font-medium focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              value={newAnnouncement.content}
              onChange={e => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Target Audience</label>
            <select
              className="w-full bg-gray-50 border-none rounded-2xl px-5 py-3.5 text-sm font-medium focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              value={newAnnouncement.target}
              onChange={e => setNewAnnouncement({ ...newAnnouncement, target: e.target.value })}
            >
              <option value="all">Everyone</option>
              <option value="doctors">Doctors Only</option>
              <option value="patients">Patients Only</option>
            </select>
          </div>
          <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">
            Broadcast Now
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
        <h3 className="text-xl font-black mb-8 text-gray-900 leading-tight">Broadcast History</h3>
        <div className="space-y-4">
          {announcements.map(item => (
            <div key={item._id} className="p-6 bg-gray-50 rounded-3xl border border-gray-100 hover:border-indigo-100 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-gray-900">{item.title}</h4>
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">
                  Target: {item.target}
                </span>
              </div>
              <p className="text-sm text-gray-500 font-medium line-clamp-2 mb-4">{item.content}</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                Sent on {new Date(item.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
          {announcements.length === 0 && (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
              <p className="text-gray-400 font-bold italic">No broadcasts sent yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const [selectedChat, setSelectedChat] = useState(null);
  const [chatLogs, setChatLogs] = useState([]);

  useEffect(() => {
    if (activeSection === 'appointments') fetchAppointments();
  }, [activeSection]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getAppointments();
      setAppointments(res.data?.appointments || []);
    } catch (error) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const viewChatLogs = async (appointmentId) => {
    try {
      const res = await adminAPI.getChatLogs(appointmentId);
      setChatLogs(res.data?.messages || []);
      setSelectedChat(appointmentId);
    } catch (error) {
      toast.error('Failed to fetch chat logs');
    }
  };

  const renderAppointments = () => (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 animate-slide-up">
      <h2 className="text-2xl font-black text-gray-900 mb-10">System Appointment Monitor</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] border-b border-gray-50">
              <th className="pb-4 px-4">Patient</th>
              <th className="pb-4 px-4">Doctor</th>
              <th className="pb-4 px-4">Schedule</th>
              <th className="pb-4 px-4">Status</th>
              <th className="pb-4 px-4 text-right">Audit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {appointments.map(app => (
              <tr key={app._id} className="group hover:bg-gray-50/50 transition-colors text-sm">
                <td className="py-5 px-4">
                  <p className="font-bold text-gray-800">{app.patient?.name}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{app.patient?.email}</p>
                </td>
                <td className="py-5 px-4">
                  <p className="font-bold text-gray-800">Dr. {app.doctor?.user?.name}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{app.doctor?.specialization}</p>
                </td>
                <td className="py-5 px-4 font-medium text-gray-500">
                  {new Date(app.date).toLocaleDateString()}
                </td>
                <td className="py-5 px-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${app.status === 'accepted' ? 'bg-green-100 text-green-600' :
                    app.status === 'pending' ? 'bg-orange-100 text-orange-600' :
                      'bg-gray-100 text-gray-500'
                    }`}>
                    {app.status}
                  </span>
                </td>
                <td className="py-5 px-4 text-right">
                  <button
                    onClick={() => viewChatLogs(app._id)}
                    className="text-indigo-600 font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50 px-4 py-2 rounded-xl transition-all"
                  >
                    Audit Chat
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard': return renderDashboard();
      case 'users': return renderUsers();
      case 'announcements': return renderAnnouncements();
      case 'appointments': return renderAppointments();
      default: return (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-gray-100">
          <span className="text-5xl mb-6">🛠️</span>
          <h3 className="text-xl font-black text-gray-900 mb-2">Module Finalization</h3>
          <p className="text-gray-400 font-medium">The {activeSection} controls are being mapped to high-security protocols.</p>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">

      <Sidebar role="admin" activeSection={activeSection} onSectionChange={setActiveSection} />

      <div className="flex-1 lg:ml-64 p-8 md:p-12">
        <header className="mb-12 animate-fade-in flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">Intelligence Center</h1>
            <p className="text-gray-500 font-medium mt-1">Full-spectrum oversight of the medical ecosystem.</p>
          </div>
          <div className="hidden md:block bg-white px-6 py-3 rounded-2xl border border-gray-100 shadow-sm">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">System Integrity</p>
            <p className="text-sm font-bold text-green-500 flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              Live Protocols Active
            </p>
          </div>
        </header>

        <main>{renderContent()}</main>

        {/* Audit Chat Logs Modal */}
        {selectedChat && (
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
            <div className="bg-white w-full max-w-2xl h-[600px] rounded-[3rem] shadow-2xl flex flex-col overflow-hidden">
              <div className="p-8 border-b border-gray-50 flex justify-between items-center">
                <div>
                  <h3 className="font-black text-xl text-gray-900">Communication Audit</h3>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">Ref ID: {selectedChat.slice(-8)}</p>
                </div>
                <button
                  onClick={() => setSelectedChat(null)}
                  className="w-10 h-10 flex items-center justify-center bg-gray-50 text-gray-400 rounded-full hover:bg-gray-100 hover:text-gray-600 transition"
                >
                  ✕
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-gray-50/50">
                {chatLogs.map(msg => (
                  <div key={msg._id} className="flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{msg.sender?.name}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${msg.sender?.role === 'doctor' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-200 text-gray-600'}`}>
                        {msg.sender?.role}
                      </span>
                    </div>
                    <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-gray-100 max-w-[85%]">
                      <p className="text-sm text-gray-700 font-medium">{msg.message}</p>
                      <p className="text-[9px] text-gray-400 mt-2 font-bold">{new Date(msg.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                {chatLogs.length === 0 && (
                  <div className="text-center py-20 text-gray-400 italic">No communication logs found for this session.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all group">
    <div className="flex justify-between items-start mb-6">
      <div className={`p-4 bg-${color}-50 text-${color}-600 rounded-2xl text-2xl`}>{icon}</div>
      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full">Overview</div>
    </div>
    <div className="font-black text-4xl text-gray-900 mb-1">{value}</div>
    <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">{title}</div>
  </div>
);

export default AdminDashboard;