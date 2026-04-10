// src/components/Module6_Scheduler/AppointmentScheduler.js
import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, where, getDocs, addDoc, onSnapshot } from 'firebase/firestore';
import translations from '../../languages/translations';
import { 
  FaUser, FaCalendarAlt, FaPhone, FaStethoscope, 
  FaUserMd, FaClock, FaCheckCircle, FaExclamationCircle,
  FaArrowLeft, FaArrowRight
} from 'react-icons/fa';
import { MdAccessTime, MdWarning, MdEvent, MdMedicalServices } from 'react-icons/md';
import { BsCalendarCheck, BsClockHistory, BsCalendarDate } from 'react-icons/bs';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

// Simple LoadingSpinner component (if not imported)
const LoadingSpinner = ({ size = 'medium', color = 'blue', message = '' }) => {
  const sizeClasses = {
    small: 'h-4 w-4',
    medium: 'h-8 w-8',
    large: 'h-12 w-12'
  };
  
  return (
    <div className="flex flex-col items-center">
      <div className={`animate-spin rounded-full border-b-2 border-${color}-600 ${sizeClasses[size]}`}></div>
      {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}
    </div>
  );
};

function AppointmentScheduler({ language = 'english' }) {
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [timeSlots, setTimeSlots] = useState([]);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [patientInfo, setPatientInfo] = useState({
    name: '',
    age: '',
    phone: '',
    symptoms: ''
  });
  const [bookingStatus, setBookingStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [step, setStep] = useState(1); // 1: Select Doctor/Date, 2: Select Time, 3: Patient Info
  
  const t = translations[language];

  // Animation classes (define if not in globals.css)
  const animations = {
    fadeIn: 'animate-fade-in',
    slideIn: 'animate-slide-in',
    hoverCard: 'hover-card'
  };

  // Generate time slots (9 AM to 2 PM, 30 min intervals)
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 13; hour++) {
      for (let min = 0; min < 60; min += 30) {
        const timeString = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
        const displayTime = `${hour > 12 ? hour - 12 : hour}:${min.toString().padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;
        slots.push({
          value: timeString,
          display: displayTime,
          hour: hour,
          minute: min,
          available: true
        });
      }
    }
    return slots;
  };

  // Load doctors
  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const q = query(collection(db, "doctors"), where("available", "==", true));
        const snapshot = await getDocs(q);
        const docs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setDoctors(docs);
      } catch (error) {
        console.error("Error loading doctors:", error);
      }
    };
    
    loadDoctors();
  }, []);

  // Load booked slots
  useEffect(() => {
    if (!selectedDoctor || !selectedDate) return;

    setLoading(true);
    
    const dateStr = selectedDate.toISOString().split('T')[0];
    const startOfDay = new Date(dateStr);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(dateStr);
    endOfDay.setHours(23, 59, 59, 999);

    const q = query(
      collection(db, "appointments"),
      where("doctorId", "==", selectedDoctor),
      where("bookingTime", ">=", startOfDay.toISOString()),
      where("bookingTime", "<=", endOfDay.toISOString())
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const booked = snapshot.docs.map(doc => {
        const data = doc.data();
        const bookingTime = new Date(data.bookingTime);
        return {
          id: doc.id,
          time: `${bookingTime.getHours().toString().padStart(2, '0')}:${bookingTime.getMinutes().toString().padStart(2, '0')}`,
          ...data
        };
      });
      
      setBookedSlots(booked);
      
      const slots = generateTimeSlots().map(slot => ({
        ...slot,
        available: !booked.some(b => b.time === slot.value)
      }));
      
      setTimeSlots(slots);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [selectedDoctor, selectedDate]);

  // Handle slot selection
  const handleSlotSelect = (slot) => {
    if (!slot.available) {
      alert(language === 'hindi' ? 'यह समय पहले से बुक है' :
            language === 'marathi' ? 'ही वेळ आधीच बुक आहे' :
            'This slot is already booked');
      return;
    }
    setSelectedSlot(slot);
    setStep(3);
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!patientInfo.name.trim()) errors.name = 'Name is required';
    if (!patientInfo.age) errors.age = 'Age is required';
    else if (patientInfo.age < 1 || patientInfo.age > 120) errors.age = 'Invalid age';
    if (!patientInfo.phone.trim()) errors.phone = 'Phone is required';
    else if (!/^\d{10}$/.test(patientInfo.phone)) errors.phone = '10 digits required';
    return errors;
  };

  // Handle booking
  const handleBooking = async () => {
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setBookingStatus({ type: 'loading', message: 'Booking...' });
      
      const [hours, minutes] = selectedSlot.value.split(':');
      const bookingDateTime = new Date(selectedDate);
      bookingDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      const queueQuery = query(
        collection(db, "appointments"),
        where("doctorId", "==", selectedDoctor),
        where("status", "==", "waiting")
      );
      const queueSnapshot = await getDocs(queueQuery);
      const token = queueSnapshot.size + 1;

      const selectedDoctorData = doctors.find(d => d.id === selectedDoctor);
      const estimatedWaitTime = (token - 1) * (selectedDoctorData?.avgConsultTime || 15);

      const appointmentData = {
        patientName: patientInfo.name,
        age: parseInt(patientInfo.age),
        phone: patientInfo.phone,
        symptoms: patientInfo.symptoms,
        doctorId: selectedDoctor,
        doctorName: selectedDoctorData?.name,
        token,
        estimatedWaitTime,
        status: 'waiting',
        bookingTime: bookingDateTime.toISOString(),
        timeSlot: selectedSlot.value,
        date: selectedDate.toISOString().split('T')[0],
        language,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, "appointments"), appointmentData);

      setBookingStatus({
        type: 'success',
        message: language === 'hindi' ? 
          `✅ टोकन #${token} - ${estimatedWaitTime} मिनट` :
          language === 'marathi' ?
          `✅ टोकन #${token} - ${estimatedWaitTime} मिनिटे` :
          `✅ Token #${token} - ${estimatedWaitTime} min`
      });

      // Reset form
      setPatientInfo({ name: '', age: '', phone: '', symptoms: '' });
      setSelectedSlot(null);
      setStep(1);
      setFormErrors({});

      setTimeout(() => setBookingStatus(null), 5000);

    } catch (error) {
      console.error("Booking error:", error);
      setBookingStatus({
        type: 'error',
        message: language === 'hindi' ? '❌ बुकिंग विफल' :
                 language === 'marathi' ? '❌ बुकिंग अयशस्वी' :
                 '❌ Booking failed'
      });
    }
  };

  // Check if slot is in past
  const isSlotInPast = (slot) => {
    const now = new Date();
    const slotTime = new Date(selectedDate);
    const [hours, minutes] = slot.value.split(':');
    slotTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    return slotTime < now;
  };

  // Define button classes inline
  const btnPrimary = "inline-flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition duration-200 disabled:bg-blue-300";
  const btnOutline = "inline-flex items-center justify-center px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition duration-200";

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center mb-8">
        <BsCalendarCheck className="text-4xl text-blue-600 mr-3" />
        <h2 className="text-3xl font-bold text-gray-800">
          {language === 'hindi' ? 'अपॉइंटमेंट शेड्यूलर' :
           language === 'marathi' ? 'अपॉइंटमेंट शेड्यूलर' :
           'Appointment Scheduler'}
        </h2>
      </div>

      {/* Status Message */}
      {bookingStatus && (
        <div className={`mb-6 p-4 rounded-lg flex items-center ${
          bookingStatus.type === 'success' ? 'bg-green-100 text-green-800 border-l-4 border-green-500' :
          bookingStatus.type === 'error' ? 'bg-red-100 text-red-800 border-l-4 border-red-500' :
          'bg-blue-100 text-blue-800 border-l-4 border-blue-500'
        }`}>
          {bookingStatus.type === 'success' ? <FaCheckCircle className="mr-3" /> :
           bookingStatus.type === 'error' ? <FaExclamationCircle className="mr-3" /> :
           <MdAccessTime className="mr-3 animate-spin" />}
          <span>{bookingStatus.message}</span>
        </div>
      )}

      {/* Progress Steps */}
      <div className="flex justify-between mb-8">
        {[1, 2, 3].map((s) => (
          <div
            key={s}
            className={`flex-1 text-center ${s < 3 ? 'border-b-2' : ''} ${
              step >= s ? 'border-blue-600 text-blue-600' : 'border-gray-300 text-gray-400'
            }`}
          >
            <span className={`inline-block w-8 h-8 rounded-full bg-white border-2 mb-2 leading-7
              ${step >= s ? 'border-blue-600 text-blue-600' : 'border-gray-300 text-gray-400'}`}>
              {s}
            </span>
            <p className="text-sm">
              {s === 1 ? 'Doctor & Date' : s === 2 ? 'Select Time' : 'Patient Info'}
            </p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column - Selection */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-6 py-4">
            <h3 className="text-xl font-bold text-white flex items-center">
              <MdEvent className="mr-2" />
              {step === 1 ? 'Select Doctor & Date' : 
               step === 2 ? 'Select Time Slot' : 
               'Review Selection'}
            </h3>
          </div>
          
          <div className="p-6">
            {step === 1 && (
              <>
                {/* Doctor Selection */}
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2 flex items-center">
                    <FaUserMd className="mr-2 text-purple-500" /> Doctor *
                  </label>
                  <select
                    value={selectedDoctor || ''}
                    onChange={(e) => setSelectedDoctor(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Choose a doctor</option>
                    {doctors.map(doctor => (
                      <option key={doctor.id} value={doctor.id}>
                        Dr. {doctor.name} - {doctor.specialty}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Calendar */}
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2 flex items-center">
                    <BsCalendarDate className="mr-2 text-purple-500" /> Date *
                  </label>
                  <Calendar
                    onChange={setSelectedDate}
                    value={selectedDate}
                    minDate={new Date()}
                    className="rounded-lg border shadow w-full"
                  />
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={!selectedDoctor}
                  className={btnPrimary + " w-full mt-4"}
                >
                  Next <FaArrowRight className="ml-2" />
                </button>
              </>
            )}

            {step === 2 && selectedDoctor && (
              <>
                {/* Time Slots */}
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2 flex items-center">
                    <BsClockHistory className="mr-2 text-purple-500" /> Available Slots
                  </label>
                  {loading ? (
                    <div className="flex justify-center p-4">
                      <LoadingSpinner size="medium" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 max-h-96 overflow-y-auto p-2 border rounded-lg">
                      {timeSlots.map((slot, index) => {
                        const isPast = isSlotInPast(slot);
                        const isBooked = !slot.available;
                        const isSelected = selectedSlot?.value === slot.value;
                        
                        let buttonClass = "p-2 text-sm rounded-lg transition-all ";
                        if (isPast || isBooked) {
                          buttonClass += "bg-gray-100 text-gray-400 cursor-not-allowed";
                        } else if (isSelected) {
                          buttonClass += "bg-purple-600 text-white shadow-lg";
                        } else {
                          buttonClass += "bg-green-100 text-green-800 hover:bg-green-200 hover:scale-105";
                        }
                        
                        return (
                          <button
                            key={index}
                            onClick={() => !isPast && !isBooked && handleSlotSelect(slot)}
                            disabled={isPast || isBooked}
                            className={buttonClass}
                          >
                            {slot.display}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex space-x-2 mt-4">
                  <button
                    onClick={() => setStep(1)}
                    className={btnOutline + " flex-1"}
                  >
                    <FaArrowLeft className="mr-2" /> Back
                  </button>
                </div>
              </>
            )}

            {step === 3 && selectedSlot && (
              <div className="space-y-4">
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="font-medium text-green-800 mb-2">Selected Slot:</p>
                  <p className="text-green-700">
                    {doctors.find(d => d.id === selectedDoctor)?.name} - {selectedSlot.display}
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    {selectedDate.toLocaleDateString()}
                  </p>
                </div>

                <button
                  onClick={() => setStep(2)}
                  className={btnOutline + " w-full"}
                >
                  <FaArrowLeft className="mr-2" /> Change Time
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Patient Info */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
            <h3 className="text-xl font-bold text-white flex items-center">
              <FaUser className="mr-2" /> Patient Information
            </h3>
          </div>
          
          <div className="p-6">
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2 flex items-center">
                <FaUser className="mr-2 text-blue-500" /> Name *
              </label>
              <input
                type="text"
                value={patientInfo.name}
                onChange={(e) => setPatientInfo({...patientInfo, name: e.target.value})}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  formErrors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter patient name"
              />
              {formErrors.name && <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>}
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2 flex items-center">
                <FaCalendarAlt className="mr-2 text-blue-500" /> Age *
              </label>
              <input
                type="number"
                value={patientInfo.age}
                onChange={(e) => setPatientInfo({...patientInfo, age: e.target.value})}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  formErrors.age ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter age"
                min="1"
                max="120"
              />
              {formErrors.age && <p className="mt-1 text-sm text-red-600">{formErrors.age}</p>}
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2 flex items-center">
                <FaPhone className="mr-2 text-blue-500" /> Phone *
              </label>
              <input
                type="tel"
                value={patientInfo.phone}
                onChange={(e) => setPatientInfo({...patientInfo, phone: e.target.value})}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  formErrors.phone ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="10 digit mobile number"
              />
              {formErrors.phone && <p className="mt-1 text-sm text-red-600">{formErrors.phone}</p>}
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2 flex items-center">
                <FaStethoscope className="mr-2 text-blue-500" /> Symptoms
              </label>
              <textarea
                value={patientInfo.symptoms}
                onChange={(e) => setPatientInfo({...patientInfo, symptoms: e.target.value})}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe symptoms"
              />
            </div>

            <button
              onClick={handleBooking}
              disabled={step < 3 || !selectedSlot || !patientInfo.name || !patientInfo.age || !patientInfo.phone}
              className={btnPrimary + " w-full mt-4 text-lg py-3"}
            >
              {bookingStatus?.type === 'loading' ? (
                <span className="flex items-center justify-center">
                  <LoadingSpinner size="small" color="white" />
                  <span className="ml-2">Booking...</span>
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <BsCalendarCheck className="mr-2" />
                  Book Appointment
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AppointmentScheduler;