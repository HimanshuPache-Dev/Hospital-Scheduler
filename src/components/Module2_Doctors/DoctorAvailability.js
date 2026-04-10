// src/components/Module2_Doctors/DoctorAvailability.js
import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, onSnapshot, updateDoc, doc } from 'firebase/firestore';
import translations from '../../languages/translations';
import { 
  FaUserMd, FaCheckCircle, FaClock, FaStar, 
  FaLanguage, FaGraduationCap, FaMapMarkerAlt,
  FaSearch, FaPhone, FaGlobe
} from 'react-icons/fa';
import { GiStethoscope } from 'react-icons/gi';
import { MdLocationCity } from 'react-icons/md';
import { BsCalendarCheck } from 'react-icons/bs';
import LoadingSpinner, { LoadingCard } from '../LoadingSpinner';

function DoctorAvailability({ language: uiLanguage = 'english' }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [specialtyFilter, setSpecialtyFilter] = useState('all');
  const [specialties, setSpecialties] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  const t = translations[uiLanguage];

  // Load doctors with real-time updates from Firebase
  useEffect(() => {
    setLoading(true);
    
    const q = query(collection(db, "doctors"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      console.log("Doctors loaded from Firebase:", docs);
      setDoctors(docs);
      
      // Extract unique specialties
      const uniqueSpecialties = [...new Set(docs.map(d => d.specialty).filter(Boolean))];
      setSpecialties(uniqueSpecialties);
      
      setLoading(false);
    }, (error) => {
      console.error("Error fetching doctors:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Toggle doctor availability
  const toggleAvailability = async (doctorId, currentStatus) => {
    try {
      await updateDoc(doc(db, "doctors", doctorId), {
        available: !currentStatus,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error updating doctor availability:", error);
      alert(uiLanguage === 'hindi' ? 'स्थिति बदलने में त्रुटि' :
            uiLanguage === 'marathi' ? 'स्थिती बदलण्यात त्रुटी' :
            'Error updating status');
    }
  };

  // Filter doctors
  const filteredDoctors = doctors.filter(doctor => {
    // Search filter
    if (searchTerm) {
      const nameMatch = doctor.name?.toLowerCase().includes(searchTerm.toLowerCase());
      const specialtyMatch = doctor.specialty?.toLowerCase().includes(searchTerm.toLowerCase());
      if (!nameMatch && !specialtyMatch) return false;
    }
    
    // Availability filter
    if (filter === 'available' && !doctor.available) return false;
    if (filter === 'unavailable' && doctor.available) return false;
    
    // Specialty filter
    if (specialtyFilter !== 'all' && doctor.specialty !== specialtyFilter) return false;
    
    return true;
  });

  // Get status badge color
  const getStatusBadge = (available) => {
    return available 
      ? 'bg-green-100 text-green-800 border-green-200' 
      : 'bg-red-100 text-red-800 border-red-200';
  };

  // Get status text based on UI language
  const getStatusText = (available) => {
    if (available) {
      return uiLanguage === 'hindi' ? 'उपलब्ध' :
             uiLanguage === 'marathi' ? 'उपलब्ध' :
             'Available';
    } else {
      return uiLanguage === 'hindi' ? 'अनुपलब्ध' :
             uiLanguage === 'marathi' ? 'अनुपलब्ध' :
             'Unavailable';
    }
  };

  // Get status icon
  const getStatusIcon = (available) => {
    return available ? '✅' : '⏳';
  };

  // Display doctor's languages from Firebase
  const getDoctorLanguage = (doctorLanguage) => {
    if (!doctorLanguage || doctorLanguage.length === 0) {
      return 'English';
    }
    if (Array.isArray(doctorLanguage)) {
      return doctorLanguage.join(' • ');
    }
    return doctorLanguage;
  };

  if (loading) {
    return <LoadingCard />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-2xl mb-8 p-8 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-lg mr-4">
              <FaUserMd className="text-5xl" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">
                {uiLanguage === 'hindi' ? 'डॉक्टर उपलब्धता' :
                 uiLanguage === 'marathi' ? 'डॉक्टर उपलब्धता' :
                 'Doctor Availability'}
              </h1>
              <p className="text-purple-100 text-lg flex items-center">
                <FaGlobe className="mr-2" />
                {uiLanguage === 'hindi' ? 'इंटरफ़ेस भाषा: हिन्दी' :
                 uiLanguage === 'marathi' ? 'इंटरफ़ेस भाषा: मराठी' :
                 `Interface Language: English`}
              </p>
            </div>
          </div>
          <div className="bg-white/10 px-6 py-3 rounded-xl backdrop-blur-lg">
            <p className="text-2xl font-bold flex items-center">
              <BsCalendarCheck className="mr-2" />
              {doctors.length} {uiLanguage === 'hindi' ? 'डॉक्टर' :
                               uiLanguage === 'marathi' ? 'डॉक्टर' :
                               'Doctors'}
            </p>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {uiLanguage === 'hindi' ? 'खोजें' :
               uiLanguage === 'marathi' ? 'शोधा' :
               'Search'}
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={uiLanguage === 'hindi' ? 'डॉक्टर का नाम...' :
                            uiLanguage === 'marathi' ? 'डॉक्टरचे नाव...' :
                            'Doctor name...'}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {/* Availability Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {uiLanguage === 'hindi' ? 'स्थिति' :
               uiLanguage === 'marathi' ? 'स्थिती' :
               'Status'}
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">
                {uiLanguage === 'hindi' ? 'सभी डॉक्टर' :
                 uiLanguage === 'marathi' ? 'सर्व डॉक्टर' :
                 'All Doctors'}
              </option>
              <option value="available">
                {uiLanguage === 'hindi' ? 'उपलब्ध' :
                 uiLanguage === 'marathi' ? 'उपलब्ध' :
                 'Available'}
              </option>
              <option value="unavailable">
                {uiLanguage === 'hindi' ? 'अनुपलब्ध' :
                 uiLanguage === 'marathi' ? 'अनुपलब्ध' :
                 'Unavailable'}
              </option>
            </select>
          </div>

          {/* Specialty Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {uiLanguage === 'hindi' ? 'विशेषता' :
               uiLanguage === 'marathi' ? 'वैशिष्ट्य' :
               'Specialty'}
            </label>
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">
                {uiLanguage === 'hindi' ? 'सभी विशेषताएं' :
                 uiLanguage === 'marathi' ? 'सर्व वैशिष्ट्ये' :
                 'All Specialties'}
              </option>
              {specialties.map((specialty, index) => (
                <option key={`specialty-${index}-${specialty}`} value={specialty}>
                  {specialty}
                </option>
              ))}
            </select>
          </div>

          {/* Stats Summary */}
          <div className="bg-purple-50 rounded-lg p-3">
            <p className="text-sm text-purple-600 font-medium">
              {uiLanguage === 'hindi' ? 'कुल डॉक्टर' :
               uiLanguage === 'marathi' ? 'एकूण डॉक्टर' :
               'Total Doctors'}
            </p>
            <div className="flex justify-between mt-1">
              <span className="text-lg font-bold text-purple-800">{doctors.length}</span>
              <span className="text-sm text-purple-600">
                {doctors.filter(d => d.available).length} {uiLanguage === 'hindi' ? 'उपलब्ध' :
                                                            uiLanguage === 'marathi' ? 'उपलब्ध' :
                                                            'available'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      {filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
          <FaUserMd className="text-6xl text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">
            {uiLanguage === 'hindi' ? 'कोई डॉक्टर नहीं मिला' :
             uiLanguage === 'marathi' ? 'कोणतेही डॉक्टर सापडले नाहीत' :
             'No doctors found'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doctor, index) => (
            <div
              key={doctor.id || `doctor-${index}`}
              className={`bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                doctor.available ? 'border-l-8 border-green-500' : 'border-l-8 border-red-500'
              }`}
            >
              {/* Doctor Card Header */}
              <div className={`p-6 ${doctor.available ? 'bg-gradient-to-r from-green-50 to-emerald-50' : 'bg-gradient-to-r from-red-50 to-pink-50'}`}>
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center text-5xl shadow-md">
                    {doctor.image || '👨‍⚕️'}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-800">Dr. {doctor.name}</h3>
                    <p className="text-gray-600 flex items-center">
                      <GiStethoscope className="mr-1 text-purple-500" />
                      {doctor.specialty}
                    </p>
                    <div className="flex items-center mt-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center border ${getStatusBadge(doctor.available)}`}>
                        {getStatusIcon(doctor.available)} {getStatusText(doctor.available)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Doctor Card Body */}
              <div className="p-6 space-y-4">
                {/* Languages */}
                <div className="flex items-center text-sm bg-purple-50 p-3 rounded-lg">
                  <FaLanguage className="mr-2 text-purple-500 text-lg" />
                  <div>
                    <span className="text-xs text-gray-500 block">
                      {uiLanguage === 'hindi' ? 'भाषाएं:' :
                       uiLanguage === 'marathi' ? 'भाषा:' :
                       'Languages:'}
                    </span>
                    <span className="font-medium text-gray-700">
                      {getDoctorLanguage(doctor.language)}
                    </span>
                  </div>
                </div>

                {/* City */}
                {doctor.city && (
                  <div className="flex items-center text-sm bg-blue-50 p-3 rounded-lg">
                    <MdLocationCity className="mr-2 text-blue-500 text-lg" />
                    <div>
                      <span className="text-xs text-gray-500 block">
                        {uiLanguage === 'hindi' ? 'शहर:' :
                         uiLanguage === 'marathi' ? 'शहर:' :
                         'City:'}
                      </span>
                      <span className="font-medium text-gray-700">{doctor.city}</span>
                    </div>
                  </div>
                )}

                {/* Experience & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center text-sm bg-gray-50 p-3 rounded-lg">
                    <FaClock className="mr-2 text-blue-500" />
                    <div>
                      <span className="text-xs text-gray-500 block">
                        {uiLanguage === 'hindi' ? 'समय:' :
                         uiLanguage === 'marathi' ? 'वेळ:' :
                         'Time:'}
                      </span>
                      <span className="font-medium text-gray-700">
                        {doctor.avgConsultTime || 15} {uiLanguage === 'hindi' ? 'मिनट/रोगी' :
                                                          uiLanguage === 'marathi' ? 'मिनिटे/रुग्ण' :
                                                          'min/patient'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center text-sm bg-gray-50 p-3 rounded-lg">
                    <FaStar className="mr-2 text-yellow-500" />
                    <div>
                      <span className="text-xs text-gray-500 block">
                        {uiLanguage === 'hindi' ? 'अनुभव:' :
                         uiLanguage === 'marathi' ? 'अनुभव:' :
                         'Experience:'}
                      </span>
                      <span className="font-medium text-gray-700">{doctor.experience || '5+ years'}</span>
                    </div>
                  </div>
                </div>

                {/* Qualifications */}
                {doctor.qualifications && (
                  <div className="flex items-center text-sm bg-green-50 p-3 rounded-lg">
                    <FaGraduationCap className="mr-2 text-green-500" />
                    <div>
                      <span className="text-xs text-gray-500 block">
                        {uiLanguage === 'hindi' ? 'योग्यता:' :
                         uiLanguage === 'marathi' ? 'पात्रता:' :
                         'Qualifications:'}
                      </span>
                      <span className="font-medium text-gray-700">{doctor.qualifications}</span>
                    </div>
                  </div>
                )}

                {/* Contact */}
                {doctor.phone && (
                  <div className="flex items-center text-sm bg-yellow-50 p-3 rounded-lg">
                    <FaPhone className="mr-2 text-yellow-500" />
                    <div>
                      <span className="text-xs text-gray-500 block">
                        {uiLanguage === 'hindi' ? 'संपर्क:' :
                         uiLanguage === 'marathi' ? 'संपर्क:' :
                         'Contact:'}
                      </span>
                      <span className="font-medium text-gray-700">{doctor.phone}</span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2 mt-4">
                  <button
                    onClick={() => toggleAvailability(doctor.id, doctor.available)}
                    className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all transform hover:scale-105 ${
                      doctor.available
                        ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white hover:from-red-600 hover:to-pink-600'
                        : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:from-green-600 hover:to-emerald-600'
                    }`}
                  >
                    {doctor.available
                      ? (uiLanguage === 'hindi' ? 'अनुपलब्ध करें' :
                         uiLanguage === 'marathi' ? 'अनुपलब्ध करा' :
                         'Mark Unavailable')
                      : (uiLanguage === 'hindi' ? 'उपलब्ध करें' :
                         uiLanguage === 'marathi' ? 'उपलब्ध करा' :
                         'Mark Available')}
                  </button>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 px-6 py-2 text-xs text-gray-400 border-t flex justify-between">
                <span>ID: {doctor.id?.slice(0, 8)}...</span>
                <span>
                  {uiLanguage === 'hindi' ? 'अपडेट:' :
                   uiLanguage === 'marathi' ? 'अपडेट:' :
                   'Updated:'} {new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DoctorAvailability;