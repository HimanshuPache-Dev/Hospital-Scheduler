// src/components/Module1_Booking/PatientBooking.js
import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, where, getDocs, addDoc } from 'firebase/firestore';
import translations from '../../languages/translations';
import { 
  FaUser, FaCalendarAlt, FaPhone, FaStethoscope, 
  FaUserMd, FaClock, FaCheckCircle, FaExclamationCircle, 
  FaHospital, FaHeart, FaBriefcaseMedical, FaLanguage,
  FaStar, FaGraduationCap, FaCity, FaMapMarkerAlt
} from 'react-icons/fa';
import { MdAccessTime, MdLocalHospital, MdWarning, MdHealthAndSafety, MdLocationCity } from 'react-icons/md';
import { IoMdHeart, IoMdMedical } from 'react-icons/io';
import { GiMedicalPack, GiHealthNormal, GiStethoscope } from 'react-icons/gi';
import { BsCalendarCheck, BsPersonBadge, BsTelephone } from 'react-icons/bs';
import LoadingSpinner, { LoadingCard } from '../LoadingSpinner';

function PatientBooking({ language = 'english' }) {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedCity, setSelectedCity] = useState('mumbai');
  const [formData, setFormData] = useState({
    patientName: '',
    age: '',
    phone: '',
    symptoms: '',
    doctorId: ''
  });
  const [bookingStatus, setBookingStatus] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  
  const t = translations[language];

  // Cities in India
  const cities = [
    { id: 'mumbai', name: 'Mumbai', state: 'Maharashtra' },
    { id: 'delhi', name: 'Delhi', state: 'Delhi' },
    { id: 'bangalore', name: 'Bangalore', state: 'Karnataka' },
    { id: 'hyderabad', name: 'Hyderabad', state: 'Telangana' },
    { id: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat' },
    { id: 'chennai', name: 'Chennai', state: 'Tamil Nadu' },
    { id: 'kolkata', name: 'Kolkata', state: 'West Bengal' },
    { id: 'pune', name: 'Pune', state: 'Maharashtra' },
    { id: 'jaipur', name: 'Jaipur', state: 'Rajasthan' },
    { id: 'lucknow', name: 'Lucknow', state: 'Uttar Pradesh' }
  ];

  // Update time every second (dynamic)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Load available doctors - FIXED: Only show doctors from selected city
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        
        // Query doctors ONLY from selected city
        const q = query(
          collection(db, "doctors"), 
          where("available", "==", true),
          where("city", "==", selectedCity) // Strict filter by city
        );
        const snapshot = await getDocs(q);
        
        if (!snapshot.empty) {
          const doctorsList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setDoctors(doctorsList);
        } else {
          // No doctors in this city - show empty array, NOT all doctors
          console.log(`No doctors available in ${selectedCity}`);
          setDoctors([]);
        }
        
      } catch (error) {
        console.error("Error fetching doctors:", error);
        setDoctors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, [selectedCity]); // Re-fetch when city changes - NO FALLBACK

  // Format date in Indian format
  const formatIndianDate = (date) => {
    return date.toLocaleDateString('en-IN', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  // Format time with AM/PM
  const formatIndianTime = (date) => {
    return date.toLocaleTimeString('en-IN', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      hour12: true 
    });
  };

  // Generate token number
  const generateToken = async (doctorId) => {
    try {
      const q = query(
        collection(db, "appointments"),
        where("doctorId", "==", doctorId),
        where("status", "==", "waiting")
      );
      const snapshot = await getDocs(q);
      return snapshot.size + 1;
    } catch (error) {
      console.error("Error generating token:", error);
      return Math.floor(Math.random() * 100) + 1;
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.patientName.trim()) errors.patientName = 'Patient name is required';
    if (!formData.age) errors.age = 'Age is required';
    else if (formData.age < 1 || formData.age > 120) errors.age = 'Please enter valid age';
    if (!formData.phone.trim()) errors.phone = 'Phone number is required';
    else if (!/^\d{10}$/.test(formData.phone)) errors.phone = 'Enter 10 digit phone number';
    if (!formData.doctorId) errors.doctorId = 'Please select a doctor';
    
    return errors;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setBookingStatus({
        type: 'error',
        message: language === 'hindi' ? 'कृपया सभी जानकारी सही भरें' :
                 language === 'marathi' ? 'कृपया सर्व माहिती व्यवस्थित भरा' :
                 'Please fill all fields correctly'
      });
      return;
    }

    try {
      setBookingStatus({ type: 'loading', message: 'Booking appointment...' });
      
      const token = await generateToken(formData.doctorId);
      const selectedDoctor = doctors.find(d => d.id === formData.doctorId);
      const estimatedWaitTime = (token - 1) * (selectedDoctor?.avgConsultTime || 15);
      
      const appointmentData = {
        patientName: formData.patientName,
        age: parseInt(formData.age),
        phone: formData.phone,
        symptoms: formData.symptoms,
        doctorId: formData.doctorId,
        doctorName: selectedDoctor?.name,
        city: selectedCity,
        token,
        estimatedWaitTime,
        status: 'waiting',
        bookingTime: currentTime.toISOString(),
        language: language
      };
      
      await addDoc(collection(db, "appointments"), appointmentData);
      
      setBookingStatus({
        type: 'success',
        message: language === 'hindi' ? 
          `✅ अपॉइंटमेंट बुक हुआ! टोकन #${token} - ${estimatedWaitTime} मिनट प्रतीक्षा` :
          language === 'marathi' ?
          `✅ अपॉइंटमेंट बुक झाले! टोकन #${token} - ${estimatedWaitTime} मिनिटे प्रतीक्षा` :
          `✅ Appointment booked! Token #${token} - ${estimatedWaitTime} min wait`
      });
      
      setFormData({
        patientName: '',
        age: '',
        phone: '',
        symptoms: '',
        doctorId: ''
      });
      setFormErrors({});
      
      setTimeout(() => setBookingStatus(null), 5000);
      
    } catch (error) {
      console.error("Error booking appointment:", error);
      setBookingStatus({
        type: 'error',
        message: language === 'hindi' ? '❌ बुकिंग विफल हुई' :
                 language === 'marathi' ? '❌ बुकिंग अयशस्वी' :
                 '❌ Failed to book appointment'
      });
    }
  };

  if (loading) {
    return <LoadingCard />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header with Dynamic Time */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800 rounded-2xl shadow-2xl mb-8 p-8 text-white">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-lg mr-4">
              <MdLocalHospital className="text-5xl" />
            </div>
            <div>
              <h1 className="text-4xl font-bold mb-2">
                {language === 'hindi' ? 'एआई अस्पताल अपॉइंटमेंट' :
                 language === 'marathi' ? 'एआय रुग्णालय अपॉइंटमेंट' :
                 'AI Hospital Appointment System'}
              </h1>
              <div className="flex items-center space-x-4">
                <p className="text-blue-100 text-lg flex items-center">
                  <FaCalendarAlt className="mr-2" />
                  {formatIndianDate(currentTime)}
                </p>
                <p className="text-blue-100 text-lg flex items-center bg-white/10 px-4 py-1 rounded-full">
                  <FaClock className="mr-2 animate-pulse" />
                  {formatIndianTime(currentTime)}
                </p>
              </div>
            </div>
          </div>
          
          {/* City Selector */}
          <div className="bg-white/10 px-6 py-3 rounded-xl backdrop-blur-lg">
            <div className="flex items-center space-x-2">
              <FaCity className="text-xl" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="bg-transparent text-white border border-white/30 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-white"
              >
                {cities.map(city => (
                  <option key={city.id} value={city.id} className="text-black">
                    {city.name}, {city.state}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
      
      {/* Booking Status Message */}
      {bookingStatus && (
        <div className={`mb-6 p-4 rounded-xl flex items-center shadow-lg transform transition-all duration-500 ${
          bookingStatus.type === 'success' ? 'bg-green-50 text-green-800 border-l-8 border-green-500' :
          bookingStatus.type === 'error' ? 'bg-red-50 text-red-800 border-l-8 border-red-500' :
          'bg-blue-50 text-blue-800 border-l-8 border-blue-500'
        }`}>
          <div className="bg-white p-3 rounded-full mr-4 shadow-md">
            {bookingStatus.type === 'success' ? <FaCheckCircle className="text-3xl text-green-500" /> :
             bookingStatus.type === 'error' ? <FaExclamationCircle className="text-3xl text-red-500" /> :
             <MdAccessTime className="text-3xl text-blue-500 animate-spin-slow" />}
          </div>
          <div>
            <p className="font-bold text-lg">{bookingStatus.type === 'success' ? 'Success!' : 
               bookingStatus.type === 'error' ? 'Error!' : 'Processing...'}</p>
            <p className="text-base">{bookingStatus.message}</p>
          </div>
        </div>
      )}
      
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left Column - Booking Form */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden transform transition-all duration-300 hover:shadow-2xl">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
            <h3 className="text-2xl font-bold text-white flex items-center">
              <div className="bg-white/20 p-3 rounded-xl mr-3">
                <FaUser className="text-xl" />
              </div>
              {language === 'hindi' ? 'मरीज की जानकारी' :
               language === 'marathi' ? 'रुग्णाची माहिती' :
               'Patient Information'}
            </h3>
          </div>
          
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Patient Name */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center">
                <FaUser className="mr-2 text-blue-500" /> 
                {t.patientName || 'Patient Name'} <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors">
                  <FaUser />
                </div>
                <input
                  type="text"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
                    formErrors.patientName ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-blue-300'
                  }`}
                  placeholder={language === 'hindi' ? 'मरीज का नाम दर्ज करें' :
                              language === 'marathi' ? 'रुग्णाचे नाव प्रविष्ट करा' :
                              'Enter patient name'}
                />
              </div>
              {formErrors.patientName && (
                <p className="text-sm text-red-600 flex items-center mt-2">
                  <MdWarning className="mr-1" /> {formErrors.patientName}
                </p>
              )}
            </div>
            
            {/* Age & Phone Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Age */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center">
                  <FaCalendarAlt className="mr-2 text-blue-500" /> 
                  {t.age || 'Age'} <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500">
                    <FaCalendarAlt />
                  </div>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.age ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-blue-300'
                    }`}
                    placeholder={language === 'hindi' ? 'उम्र' :
                                language === 'marathi' ? 'वय' :
                                'Enter age'}
                    min="1"
                    max="120"
                  />
                </div>
                {formErrors.age && (
                  <p className="text-sm text-red-600 flex items-center mt-2">
                    <MdWarning className="mr-1" /> {formErrors.age}
                  </p>
                )}
              </div>
              
              {/* Phone */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 flex items-center">
                  <FaPhone className="mr-2 text-blue-500" /> 
                  {t.phone || 'Phone'} <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500">
                    <FaPhone />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      formErrors.phone ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-blue-300'
                    }`}
                    placeholder={language === 'hindi' ? '10 अंकों का मोबाइल नंबर' :
                                language === 'marathi' ? '10 अंकी मोबाइल क्रमांक' :
                                '10 digit mobile number'}
                  />
                </div>
                {formErrors.phone && (
                  <p className="text-sm text-red-600 flex items-center mt-2">
                    <MdWarning className="mr-1" /> {formErrors.phone}
                  </p>
                )}
              </div>
            </div>
            
            {/* Symptoms */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center">
                <FaStethoscope className="mr-2 text-blue-500" /> {t.symptoms || 'Symptoms'}
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-4 text-gray-400 group-focus-within:text-blue-500">
                  <FaStethoscope />
                </div>
                <textarea
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 hover:border-blue-300 transition-all"
                  placeholder={language === 'hindi' ? 'अपने लक्षणों का वर्णन करें' :
                              language === 'marathi' ? 'आपली लक्षणे वर्णन करा' :
                              'Describe your symptoms'}
                />
              </div>
            </div>
            
            {/* Doctor Selection */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 flex items-center">
                <FaUserMd className="mr-2 text-blue-500" /> 
                {t.selectDoctor || 'Select Doctor'} <span className="text-red-500 ml-1">*</span>
              </label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500">
                  <FaUserMd />
                </div>
                <select
                  name="doctorId"
                  value={formData.doctorId}
                  onChange={handleInputChange}
                  className={`w-full pl-12 pr-10 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none bg-white ${
                    formErrors.doctorId ? 'border-red-300 bg-red-50' : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <option value="">
                    {language === 'hindi' ? 'डॉक्टर चुनें' :
                     language === 'marathi' ? 'डॉक्टर निवडा' :
                     'Select a doctor'}
                  </option>
                  {doctors.map(doctor => (
                    <option key={doctor.id} value={doctor.id}>
                      Dr. {doctor.name} - {doctor.specialty}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                  ▼
                </div>
              </div>
              {formErrors.doctorId && (
                <p className="text-sm text-red-600 flex items-center mt-2">
                  <MdWarning className="mr-1" /> {formErrors.doctorId}
                </p>
              )}
            </div>
            
            {/* Submit Button */}
            <button
              type="submit"
              disabled={bookingStatus?.type === 'loading'}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 px-6 rounded-xl font-bold text-lg hover:from-blue-700 hover:to-indigo-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
            >
              {bookingStatus?.type === 'loading' ? (
                <>
                  <LoadingSpinner size="small" color="white" />
                  <span className="ml-3">
                    {language === 'hindi' ? 'बुक हो रहा है...' :
                     language === 'marathi' ? 'बुक होत आहे...' :
                     'Booking...'}
                  </span>
                </>
              ) : (
                <>
                  <FaCheckCircle className="mr-3 text-xl" />
                  {t.bookNow || 'Book Appointment Now'}
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column - Available Doctors */}
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl shadow-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="bg-white/20 p-3 rounded-xl mr-4">
                  <IoMdMedical className="text-3xl" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold">
                    {language === 'hindi' ? 'उपलब्ध डॉक्टर' :
                     language === 'marathi' ? 'उपलब्ध डॉक्टर' :
                     'Available Doctors'}
                  </h3>
                  <p className="text-green-100 flex items-center">
                    <FaMapMarkerAlt className="mr-1" />
                    {cities.find(c => c.id === selectedCity)?.name}, {cities.find(c => c.id === selectedCity)?.state}
                  </p>
                </div>
              </div>
              <div className="bg-white/20 px-4 py-2 rounded-xl">
                <span className="text-sm">{doctors.length} doctors available</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl overflow-hidden max-h-[600px] overflow-y-auto custom-scrollbar">
            {doctors.length === 0 ? (
              <div className="p-12 text-center">
                <MdHealthAndSafety className="text-6xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {language === 'hindi' ? `इस शहर में कोई डॉक्टर उपलब्ध नहीं` :
                   language === 'marathi' ? `या शहरात कोणतेही डॉक्टर उपलब्ध नाहीत` :
                   `No doctors available in this city`}
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  {cities.find(c => c.id === selectedCity)?.name}, {cities.find(c => c.id === selectedCity)?.state}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {doctors.map((doctor, index) => (
                  <div 
                    key={doctor.id} 
                    className="p-6 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 transform hover:scale-102"
                  >
                    <div className="flex items-start space-x-4">
                      {/* Doctor Avatar */}
                      <div className="relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center text-4xl shadow-md">
                          {doctor.image || '👨‍⚕️'}
                        </div>
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-4 border-white rounded-full"></div>
                      </div>
                      
                      {/* Doctor Info */}
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-xl font-bold text-gray-800">Dr. {doctor.name}</h4>
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium flex items-center">
                            <FaCheckCircle className="mr-1 text-xs" /> Available
                          </span>
                        </div>
                        
                        <p className="text-gray-600 flex items-center mb-3">
                          <GiStethoscope className="mr-2 text-blue-500" />
                          {doctor.specialty}
                        </p>
                        
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div className="flex items-center text-sm bg-gray-50 p-2 rounded-lg">
                            <FaClock className="mr-2 text-blue-500" />
                            <span className="text-gray-600">{doctor.avgConsultTime || 15} min/patient</span>
                          </div>
                          
                          <div className="flex items-center text-sm bg-gray-50 p-2 rounded-lg">
                            <FaStar className="mr-2 text-yellow-500" />
                            <span className="text-gray-600">{doctor.experience || '5+'} years</span>
                          </div>
                          
                          <div className="flex items-center text-sm bg-gray-50 p-2 rounded-lg col-span-2">
                            <FaLanguage className="mr-2 text-purple-500" />
                            <span className="text-gray-600">
                              {doctor.languages?.join(' • ') || 'English • Hindi'}
                            </span>
                          </div>
                        </div>
                        
                        {doctor.qualifications && (
                          <div className="mb-3 p-2 bg-blue-50 rounded-lg text-sm text-gray-600 flex items-center">
                            <FaGraduationCap className="mr-2 text-blue-500" />
                            {doctor.qualifications}
                          </div>
                        )}
                        
                        <button
                          onClick={() => {
                            setFormData(prev => ({ ...prev, doctorId: doctor.id }));
                            document.querySelector('[name="doctorId"]')?.scrollIntoView({ 
                              behavior: 'smooth',
                              block: 'center'
                            });
                          }}
                          className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-3 rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all transform hover:scale-105 font-medium flex items-center justify-center"
                        >
                          <FaCheckCircle className="mr-2" />
                          {language === 'hindi' ? 'इस डॉक्टर को चुनें' :
                           language === 'marathi' ? 'हा डॉक्टर निवडा' :
                           'Select this Doctor'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Info Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-100">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-3 rounded-lg">
                  <FaHospital className="text-2xl text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Hospital Type</p>
                  <p className="font-bold text-gray-800">Government</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-xl border border-green-100">
              <div className="flex items-center space-x-3">
                <div className="bg-green-100 p-3 rounded-lg">
                  <FaClock className="text-2xl text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">OPD Hours</p>
                  <p className="font-bold text-gray-800">9 AM - 2 PM</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-red-50 to-pink-50 p-4 rounded-xl border border-red-100">
              <div className="flex items-center space-x-3">
                <div className="bg-red-100 p-3 rounded-lg">
                  <FaPhone className="text-2xl text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Emergency</p>
                  <p className="font-bold text-gray-800">108</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientBooking;