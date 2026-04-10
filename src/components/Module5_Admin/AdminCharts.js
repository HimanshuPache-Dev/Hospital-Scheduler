// src/components/Module5_Admin/AdminCharts.js
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { FaChartLine, FaChartPie, FaChartBar } from 'react-icons/fa';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

function AdminCharts({ appointments, doctors }) {
  // Calculate daily stats
  const getDailyData = () => {
    const last7Days = [...Array(7)].map((_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayApps = appointments.filter(apt => 
        apt.bookingTime && apt.bookingTime.split('T')[0] === date
      );
      return {
        date: new Date(date).toLocaleDateString('en-IN', { weekday: 'short' }),
        appointments: dayApps.length,
        completed: dayApps.filter(a => a.status === 'completed').length,
        waiting: dayApps.filter(a => a.status === 'waiting').length
      };
    });
  };

  // Calculate doctor workload
  const getDoctorWorkload = () => {
    const workload = {};
    appointments.forEach(apt => {
      if (apt.doctorId) {
        workload[apt.doctorId] = (workload[apt.doctorId] || 0) + 1;
      }
    });
    
    return Object.keys(workload).map(doctorId => ({
      name: doctors.find(d => d.id === doctorId)?.name?.split(' ')[1] || 'Unknown',
      patients: workload[doctorId]
    })).slice(0, 5);
  };

  // Calculate status distribution
  const getStatusDistribution = () => {
    const statuses = {
      waiting: appointments.filter(a => a.status === 'waiting').length,
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length
    };
    
    return Object.keys(statuses).map(key => ({
      name: key.charAt(0).toUpperCase() + key.slice(1),
      value: statuses[key]
    }));
  };

  const dailyData = getDailyData();
  const doctorData = getDoctorWorkload();
  const statusData = getStatusDistribution();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart */}
        <div className="bg-white p-6 rounded-xl shadow-lg hover-card">
          <div className="flex items-center mb-4">
            <FaChartLine className="text-2xl text-blue-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-800">Daily Trends</h3>
          </div>
          <div className="h-80">
            <LineChart width={500} height={300} data={dailyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="appointments" stroke="#8884d8" strokeWidth={2} />
              <Line type="monotone" dataKey="completed" stroke="#82ca9d" strokeWidth={2} />
              <Line type="monotone" dataKey="waiting" stroke="#ffc658" strokeWidth={2} />
            </LineChart>
          </div>
        </div>

        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow-lg hover-card">
          <div className="flex items-center mb-4">
            <FaChartBar className="text-2xl text-green-600 mr-2" />
            <h3 className="text-lg font-semibold text-gray-800">Doctor Workload</h3>
          </div>
          <div className="h-80">
            <BarChart width={500} height={300} data={doctorData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="patients" fill="#8884d8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </div>
        </div>
      </div>

      {/* Pie Chart */}
      <div className="bg-white p-6 rounded-xl shadow-lg hover-card">
        <div className="flex items-center mb-4">
          <FaChartPie className="text-2xl text-purple-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-800">Status Distribution</h3>
        </div>
        <div className="h-80 flex justify-center">
          <PieChart width={600} height={300}>
            <Pie
              data={statusData}
              cx={300}
              cy={150}
              labelLine={true}
              label={entry => `${entry.name}: ${entry.value}`}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {statusData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </div>
      </div>
    </div>
  );
}

export default AdminCharts;