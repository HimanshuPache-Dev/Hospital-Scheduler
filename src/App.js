// src/App.js
import React, { useState } from 'react';

// Module 1 & 2: Patient Booking + Doctor Availability
import PatientBooking from './components/Module1_Booking/PatientBooking';
import DoctorAvailability from './components/Module2_Doctors/DoctorAvailability';

// Module 3: AI Queue Prediction + SMS
import QueuePredictor from './components/Module3_Queue/QueuePredictor';

// Module 4: Notification Alerts
import NotificationAlerts from './components/Module4_Notifications/NotificationAlerts';

// Module 5: Admin Dashboard
import AdminDashboard from './components/Module5_Admin/AdminDashboard';

// Module 6: Appointment Scheduler
import AppointmentScheduler from './components/Module6_Scheduler/AppointmentScheduler';

// Module 7: AI Chatbot / Virtual Assistant
import VirtualAssistant from './components/Module7_Chatbot/VirtualAssistant';

// Language Translations
import translations from './languages/translations';


function App() {
  const [language, setLanguage] = useState('english');
  const [activeTab, setActiveTab] = useState('booking');
  
  const t = translations[language];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navigation Bar */}
      <nav className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 shadow-lg sticky top-0 z-40">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center">
          {/* Logo / Title */}
          <h1 className="text-2xl font-bold flex items-center mb-2 md:mb-0">
            <span className="mr-2 text-3xl">🏥</span>
            {language === 'hindi' ? 'एआई अस्पताल' :
             language === 'marathi' ? 'एआय रुग्णालय' :
             'AI Hospital Scheduler'}
          </h1>
          
          {/* Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setActiveTab('booking')}
              className={`px-3 py-1 rounded-lg transition flex items-center ${
                activeTab === 'booking' 
                  ? 'bg-white text-blue-600 font-bold' 
                  : 'text-white hover:bg-blue-700'
              }`}
            >
              <span className="mr-1">📅</span>
              {t.booking || 'Booking'}
            </button>
            
            <button
              onClick={() => setActiveTab('doctors')}
              className={`px-3 py-1 rounded-lg transition flex items-center ${
                activeTab === 'doctors' 
                  ? 'bg-white text-blue-600 font-bold' 
                  : 'text-white hover:bg-blue-700'
              }`}
            >
              <span className="mr-1">👨‍⚕️</span>
              {t.doctors || 'Doctors'}
            </button>
            
            <button
              onClick={() => setActiveTab('queue')}
              className={`px-3 py-1 rounded-lg transition flex items-center ${
                activeTab === 'queue' 
                  ? 'bg-white text-blue-600 font-bold' 
                  : 'text-white hover:bg-blue-700'
              }`}
            >
              <span className="mr-1">🔄</span>
              {t.queue || 'Queue'}
            </button>
            
            <button
              onClick={() => setActiveTab('scheduler')}
              className={`px-3 py-1 rounded-lg transition flex items-center ${
                activeTab === 'scheduler' 
                  ? 'bg-white text-blue-600 font-bold' 
                  : 'text-white hover:bg-blue-700'
              }`}
            >
              <span className="mr-1">📆</span>
              Schedule
            </button>
            
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3 py-1 rounded-lg transition flex items-center ${
                activeTab === 'admin' 
                  ? 'bg-white text-blue-600 font-bold' 
                  : 'text-white hover:bg-blue-700'
              }`}
            >
              <span className="mr-1">📊</span>
              {t.admin || 'Admin'}
            </button>
            
            {/* Language Selector */}
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-white text-black px-3 py-1 rounded-lg border-0 focus:ring-2 focus:ring-blue-300 text-sm ml-2"
            >
              <option value="english">🇬🇧 English</option>
              <option value="hindi">🇮🇳 हिन्दी</option>
              <option value="marathi">🇮🇳 मराठी</option>
            </select>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="container mx-auto p-4 relative min-h-[calc(100vh-200px)]">
        {/* Render Active Tab */}
        {activeTab === 'booking' && <PatientBooking language={language} />}
        
        {activeTab === 'doctors' && <DoctorAvailability language={language} />}
        
        {activeTab === 'queue' && <QueuePredictor language={language} />}
        
        {activeTab === 'scheduler' && <AppointmentScheduler language={language} />}
        
        {activeTab === 'admin' && <AdminDashboard language={language} />}
      </div>

      {/* Module 4: Notification Alerts - Always visible */}
      <NotificationAlerts language={language} />

      {/* Module 7: Virtual Assistant - Always visible */}
      <VirtualAssistant language={language} />

      {/* Footer */}
      <footer className="bg-gray-800 text-white text-center py-6 mt-8">
        <div className="container mx-auto px-4">
          <p className="text-sm">
            © 2024 AI Hospital Scheduler | 
            {language === 'hindi' ? ' सभी 7 मॉड्यूल तैयार' :
             language === 'marathi' ? ' सर्व 7 मॉड्यूल तयार' :
             ' All 7 Modules Ready'}
          </p>
          <p className="text-xs text-gray-400 mt-2">
            {language === 'hindi' ? 'सरकारी अस्पतालों के लिए AI-संचालित अपॉइंटमेंट सिस्टम' :
             language === 'marathi' ? 'सरकारी रुग्णालयांसाठी AI-चालित अपॉइंटमेंट प्रणाली' :
             'AI-Powered Appointment System for Government Hospitals'}
          </p>
          <div className="flex justify-center space-x-4 mt-3 text-xs text-gray-500">
            <span>🏥 Module 1: Booking</span>
            <span>👨‍⚕️ Module 2: Doctors</span>
            <span>🔄 Module 3: Queue</span>
            <span>📆 Module 4: Scheduler</span>
            <span>📊 Module 5: Admin</span>
            <span>🤖 Module 6: Chatbot</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;