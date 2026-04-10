// src/components/Module3_Queue/QueuePredictor.js
import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { predictWaitTime, getStatusColor, getWaitTimeMessage } from '../../utils/aiQueueLogic';
import translations from '../../languages/translations';
import SMSSimulator from './SMSSimulator';
import { FaUsers, FaClock, FaHourglassHalf, FaBell, FaChartLine, FaUserMd, FaHospital } from 'react-icons/fa';
import { MdAccessTime, MdWarning, MdHealthAndSafety } from 'react-icons/md';
import { BsArrowRepeat, BsCalendarCheck } from 'react-icons/bs';
import LoadingSpinner from '../LoadingSpinner';

function QueuePredictor({ language = 'english' }) {
  const [queueData, setQueueData] = useState({
    totalWaiting: 0,
    doctors: [],
    predictions: {}
  });
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  
  const t = translations[language];

  // Real-time queue monitoring
  useEffect(() => {
    const q = query(collection(db, "appointments"), where("status", "==", "waiting"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const waiting = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Group by doctor
      const doctorsQueue = {};
      waiting.forEach(apt => {
        if (!doctorsQueue[apt.doctorId]) {
          doctorsQueue[apt.doctorId] = [];
        }
        doctorsQueue[apt.doctorId].push(apt);
      });
      
      // Calculate predictions for each doctor
      const predictions = {};
      Object.keys(doctorsQueue).forEach(doctorId => {
        const queueLength = doctorsQueue[doctorId].length;
        predictions[doctorId] = predictWaitTime(queueLength);
      });
      
      setQueueData({
        totalWaiting: waiting.length,
        doctors: doctorsQueue,
        predictions
      });
      setLastUpdated(new Date());
    });

    return () => unsubscribe();
  }, []);

  // Manual refresh
  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  // Get overall average wait time
  const getAverageWaitTime = () => {
    const times = Object.values(queueData.predictions).map(p => p.minutes);
    if (times.length === 0) return 0;
    return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <FaChartLine className="text-4xl text-blue-600 mr-3" />
          <h2 className="text-3xl font-bold text-gray-800">
            {language === 'hindi' ? 'कतार भविष्यवाणी' :
             language === 'marathi' ? 'रांग अंदाज' :
             'Queue Prediction System'}
          </h2>
        </div>
        <div className="flex items-center space-x-4">
          <div className="bg-blue-50 px-4 py-2 rounded-full flex items-center">
            <FaClock className="text-blue-600 mr-2" />
            <span className="text-blue-800 font-medium">
              {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
          <button
            onClick={handleRefresh}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center transition-all hover:scale-105"
          >
            <BsArrowRepeat className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>
      
      {/* Overall Queue Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-blue-600 font-medium">Total Waiting</p>
              <p className="text-4xl font-bold text-blue-800">{queueData.totalWaiting}</p>
            </div>
            <FaUsers className="text-4xl text-blue-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-600 font-medium">Active Doctors</p>
              <p className="text-4xl font-bold text-yellow-800">
                {Object.keys(queueData.doctors).length}
              </p>
            </div>
            <FaUserMd className="text-4xl text-yellow-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-purple-600 font-medium">Avg Wait Time</p>
              <p className="text-4xl font-bold text-purple-800">{getAverageWaitTime()} min</p>
            </div>
            <FaHourglassHalf className="text-4xl text-purple-400" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl shadow-md hover-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-600 font-medium">Peak Hours</p>
              <p className="text-4xl font-bold text-green-800">
                {new Date().getHours() >= 9 && new Date().getHours() <= 11 ? '🔴' : '🟢'}
              </p>
            </div>
            <MdAccessTime className="text-4xl text-green-400" />
          </div>
        </div>
      </div>
      
      {/* Doctor-wise Queue */}
      <div className="space-y-6 mb-8">
        <h3 className="text-2xl font-semibold text-gray-800 flex items-center">
          <FaHospital className="mr-3 text-blue-600" />
          {language === 'hindi' ? 'डॉक्टर-वार कतार' :
           language === 'marathi' ? 'डॉक्टर-निहाय रांग' :
           'Doctor-wise Queue'}
        </h3>
        
        {Object.keys(queueData.doctors).length === 0 ? (
          <div className="bg-gray-50 p-12 rounded-xl text-center">
            <MdHealthAndSafety className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No patients in queue</p>
          </div>
        ) : (
          Object.keys(queueData.doctors).map((doctorId, index) => {
            const patients = queueData.doctors[doctorId];
            const prediction = queueData.predictions[doctorId] || predictWaitTime(patients.length);
            const statusColor = getStatusColor(prediction.status);
            
            return (
              <div
                key={doctorId}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover-card animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-lg text-white flex items-center">
                      <FaUserMd className="mr-2" /> Doctor {doctorId.slice(0, 8)}...
                    </h4>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColor}`}>
                      {prediction.status} Queue
                    </span>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-sm text-blue-600">Patients</p>
                      <p className="text-2xl font-bold text-blue-800">{patients.length}</p>
                    </div>
                    <div className="bg-yellow-50 p-3 rounded-lg">
                      <p className="text-sm text-yellow-600">Wait Time</p>
                      <p className="text-2xl font-bold text-yellow-800">{prediction.minutes} min</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-sm text-purple-600">Status</p>
                      <p className="text-2xl font-bold text-purple-800">{prediction.status}</p>
                    </div>
                  </div>
                  
                  {/* Patient List */}
                  <div className="mt-4">
                    <h5 className="font-semibold text-gray-700 mb-3 flex items-center">
                      <BsCalendarCheck className="mr-2" /> Current Queue
                    </h5>
                    <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                      {patients.slice(0, 5).map((patient, idx) => (
                        <div key={patient.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
                          <div className="flex items-center">
                            <span className="font-mono bg-blue-100 text-blue-800 px-2 py-1 rounded mr-3">
                              #{patient.token || idx + 1}
                            </span>
                            <span className="font-medium">{patient.patientName || 'Patient'}</span>
                          </div>
                          <span className="text-sm text-gray-600">
                            {idx * 15} min wait
                          </span>
                        </div>
                      ))}
                      {patients.length > 5 && (
                        <p className="text-sm text-gray-500 text-center py-2">
                          +{patients.length - 5} more patients
                        </p>
                      )}
                    </div>
                  </div>
                  
                  {/* Wait Time Message */}
                  <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                    <div className="flex items-center">
                      <FaClock className="text-blue-600 mr-3" />
                      <p className="text-blue-800 font-medium">
                        {getWaitTimeMessage(patients.length * 15, language)}
                      </p>
                    </div>
                  </div>
                  
                  {/* View Details Button */}
                  <button
                    onClick={() => setSelectedDoctor(doctorId)}
                    className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center"
                  >
                    <FaBell className="mr-2" />
                    {language === 'hindi' ? 'एसएमएस भेजें' :
                     language === 'marathi' ? 'एसएमएस पाठवा' :
                     'Send SMS Alert'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {/* SMS Simulator Modal */}
      {selectedDoctor && queueData.doctors[selectedDoctor] && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-4">
              <h3 className="text-xl font-bold text-white flex items-center">
                <FaBell className="mr-2" /> Send SMS Alert
              </h3>
            </div>
            <div className="p-6">
              <SMSSimulator
                language={language}
                token={queueData.doctors[selectedDoctor][0]?.token || 42}
                waitTime={queueData.predictions[selectedDoctor]?.minutes || 30}
                phoneNumber={queueData.doctors[selectedDoctor][0]?.phone || '+91XXXXXXXX'}
              />
              <button
                onClick={() => setSelectedDoctor(null)}
                className="mt-4 w-full bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QueuePredictor;