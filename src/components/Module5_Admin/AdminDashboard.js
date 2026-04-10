// src/components/Module5_Admin/AdminDashboard.js
import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, onSnapshot, updateDoc, doc, query, orderBy } from 'firebase/firestore';
import translations from '../../languages/translations';
import AdminCharts from './AdminCharts';
import { 
  FaCalendarCheck, FaUserClock, FaCheckCircle, 
  FaClock, FaSearch, FaDownload, FaEye, 
  FaCheck, FaTimes, FaEllipsisV, FaHospital,
  FaFilter, FaSync, FaFileExport
} from 'react-icons/fa';
import { MdWarning, MdAccessTime } from 'react-icons/md';
import { BsCalendarCheck, BsArrowRepeat } from 'react-icons/bs';
import LoadingSpinner, { LoadingTable } from '../LoadingSpinner';

function AdminDashboard({ language = 'english' }) {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    waiting: 0,
    completed: 0,
    cancelled: 0,
    todayCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [refreshing, setRefreshing] = useState(false);
  
  const t = translations[language];

  // Real-time listener for appointments
  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "appointments"), orderBy("bookingTime", "desc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const apps = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setAppointments(apps);
      
      // Calculate stats
      const today = new Date().toDateString();
      const todayApps = apps.filter(apt => 
        apt.bookingTime && new Date(apt.bookingTime).toDateString() === today
      );
      
      setStats({
        total: apps.length,
        waiting: apps.filter(a => a.status === 'waiting').length,
        completed: apps.filter(a => a.status === 'completed').length,
        cancelled: apps.filter(a => a.status === 'cancelled').length,
        todayCount: todayApps.length
      });
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Fetch doctors
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "doctors"), (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setDoctors(docs);
    });

    return () => unsubscribe();
  }, []);

  // Update appointment status
  const updateStatus = async (id, newStatus) => {
    try {
      await updateDoc(doc(db, "appointments", id), {
        status: newStatus,
        updatedTime: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  // Filter appointments
  const filteredAppointments = appointments.filter(apt => {
    if (filter !== 'all' && apt.status !== filter) return false;
    
    if (searchTerm) {
      const patientName = (apt.patientName || apt.name || '').toLowerCase();
      const token = apt.token?.toString() || '';
      return patientName.includes(searchTerm.toLowerCase()) || token.includes(searchTerm);
    }
    
    return true;
  });

  // Refresh data
  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  // Export data
  const exportToCSV = () => {
    const headers = ['Token', 'Patient Name', 'Age', 'Phone', 'Doctor', 'Status', 'Booking Time', 'Wait Time'];
    const csvData = filteredAppointments.map(apt => [
      apt.token || 'N/A',
      apt.patientName || apt.name || 'N/A',
      apt.age || 'N/A',
      apt.phone || 'N/A',
      doctors.find(d => d.id === apt.doctorId)?.name || 'Unknown',
      apt.status || 'N/A',
      apt.bookingTime ? new Date(apt.bookingTime).toLocaleString() : 'N/A',
      apt.estimatedWaitTime || 'N/A'
    ]);
    
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  // Get status badge
  const getStatusBadge = (status) => {
    const config = {
      waiting: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: FaClock },
      completed: { bg: 'bg-green-100', text: 'text-green-800', icon: FaCheckCircle },
      cancelled: { bg: 'bg-red-100', text: 'text-red-800', icon: FaTimes }
    };
    
    const { bg, text, icon: Icon } = config[status] || config.waiting;
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bg} ${text}`}>
        <Icon className="mr-1" /> {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="large" message="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-t-xl shadow-lg mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center">
            <FaHospital className="mr-3" />
            {t.adminDashboard || 'Admin Dashboard'}
          </h1>
          <button
            onClick={handleRefresh}
            className="bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition flex items-center"
          >
            <BsArrowRepeat className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
        <p className="text-blue-100 mt-2">Hospital Management Dashboard</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">{t.totalPatients || 'Total'}</p>
              <p className="text-3xl font-bold text-blue-800">{stats.total}</p>
            </div>
            <FaCalendarCheck className="text-4xl text-blue-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 font-medium">{t.waiting || 'Waiting'}</p>
              <p className="text-3xl font-bold text-yellow-800">{stats.waiting}</p>
            </div>
            <FaUserClock className="text-4xl text-yellow-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">{t.completed || 'Completed'}</p>
              <p className="text-3xl font-bold text-green-800">{stats.completed}</p>
            </div>
            <FaCheckCircle className="text-4xl text-green-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 font-medium">Cancelled</p>
              <p className="text-3xl font-bold text-red-800">{stats.cancelled}</p>
            </div>
            <FaTimes className="text-4xl text-red-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium">Today</p>
              <p className="text-3xl font-bold text-purple-800">{stats.todayCount}</p>
            </div>
            <BsCalendarCheck className="text-4xl text-purple-400" />
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <AdminCharts appointments={appointments} doctors={doctors} />

      {/* Filters */}
      <div className="bg-white p-6 rounded-xl shadow-lg mt-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <FaFilter className="text-gray-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="waiting">Waiting</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          
          <div className="flex-1 max-w-md">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by patient name or token..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <button
            onClick={exportToCSV}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition flex items-center"
          >
            <FaFileExport className="mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-6">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Token</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Wait</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAppointments.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-8 text-center text-gray-500">
                    No appointments found
                  </td>
                </tr>
              ) : (
                filteredAppointments.map((apt, index) => (
                  <tr key={apt.id} className="hover:bg-gray-50 transition table-row animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        #{apt.token || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium">
                      {apt.patientName || apt.name || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {apt.age || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {apt.phone || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                      {doctors.find(d => d.id === apt.doctorId)?.name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {apt.bookingTime ? new Date(apt.bookingTime).toLocaleTimeString() : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {apt.estimatedWaitTime || 'N/A'} min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(apt.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <div className="flex items-center space-x-2">
                        {apt.status === 'waiting' && (
                          <>
                            <button
                              onClick={() => updateStatus(apt.id, 'completed')}
                              className="text-green-600 hover:text-green-900 bg-green-50 p-2 rounded-full hover:bg-green-100 transition"
                              title="Mark completed"
                            >
                              <FaCheck />
                            </button>
                            <button
                              onClick={() => updateStatus(apt.id, 'cancelled')}
                              className="text-red-600 hover:text-red-900 bg-red-50 p-2 rounded-full hover:bg-red-100 transition"
                              title="Cancel appointment"
                            >
                              <FaTimes />
                            </button>
                          </>
                        )}
                        <button
                          className="text-blue-600 hover:text-blue-900 bg-blue-50 p-2 rounded-full hover:bg-blue-100 transition"
                          title="View details"
                        >
                          <FaEye />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Table Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t">
          <p className="text-sm text-gray-600">
            Showing {filteredAppointments.length} of {appointments.length} appointments
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;