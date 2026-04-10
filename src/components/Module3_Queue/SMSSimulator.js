// src/components/Module3_Queue/SMSSimulator.js
import React, { useState } from 'react';
import { sendRealSMS, getSMSTemplate, validateIndianNumber } from '../../utils/smsService';
import translations from '../../languages/translations';
import { 
  FaPhone, FaSms, FaHistory, FaCheckCircle, FaClock, 
  FaPaperPlane, FaCopy, FaMobileAlt, FaExclamationTriangle,
  FaWhatsapp, FaTelegram, FaEnvelope, FaCreditCard
} from 'react-icons/fa';
import { MdMessage, MdAccessTime, MdWarning, MdSimCard, MdError, MdCheckCircle } from 'react-icons/md';
import { BsChatDots } from 'react-icons/bs';


function SMSSimulator({ 
  language = 'english', 
  token = 42, 
  waitTime = 30, 
  phoneNumber = '',
  patientName = 'Patient',
  doctorName = 'Dr. Sharma',
  appointmentDate = new Date().toLocaleDateString(),
  appointmentTime = '10:30 AM'
}) {
  const [smsSent, setSmsSent] = useState(false);
  const [smsHistory, setSmsHistory] = useState([]);
  const [customPhone, setCustomPhone] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [messageType, setMessageType] = useState('confirmation');
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deliveryReport, setDeliveryReport] = useState(null);
  const [phoneError, setPhoneError] = useState('');
  const [smsProvider, setSmsProvider] = useState('fast2sms');
  const [apiKey, setApiKey] = useState('');
  const [showApiInput, setShowApiInput] = useState(false);
  
  const t = translations[language];

  // Validate phone number
  const handlePhoneChange = (e) => {
    let value = e.target.value.replace(/\D/g, '').slice(0, 10);
    setCustomPhone(value);
    
    if (value.length > 0) {
      if (!validateIndianNumber(value)) {
        setPhoneError('Invalid Indian mobile number (must start with 6-9)');
      } else if (value.length < 10) {
        setPhoneError(`Need ${10 - value.length} more digits`);
      } else {
        setPhoneError('');
      }
    } else {
      setPhoneError('');
    }
  };

  // Handle send SMS
  // Replace the handleSendSMS function with this:

const handleSendSMS = async () => {
  const phone = customPhone || phoneNumber;
  
  if (!validateIndianNumber(phone)) {
    alert('❌ Please enter a valid 10-digit Indian mobile number');
    return;
  }

  setSending(true);

  const messageData = {
    token,
    patientName,
    doctorName,
    date: appointmentDate,
    time: appointmentTime,
    waitTime,
    ahead: Math.floor(Math.random() * 5) + 1
  };

  let templateType = 'confirmation';
  if (messageType === 'waitTime') templateType = 'waitTime';
  if (messageType === 'reminder') templateType = 'reminder';
  if (messageType === 'update') templateType = 'update';

  const message = getSMSTemplate(templateType, messageData, language);

  // Use the demo SMS service (no CORS errors!)
  const result = await sendRealSMS(phone, message, {
    type: templateType,
    language
  });

  if (result.success) {
    const smsRecord = {
      phone: `+91${phone}`,
      message,
      timestamp: new Date().toISOString(),
      type: messageType,
      token
    };

    setSmsHistory(prev => [smsRecord, ...prev].slice(0, 10));
    setSmsSent(true);
  }

  setSending(false);
  setTimeout(() => setSmsSent(false), 3000);
};

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
        <div className="bg-green-100 p-2 rounded-lg mr-3">
          <FaSms className="text-green-600" />
        </div>
        Send SMS Alert
      </h3>
      
      <div className="space-y-6">
        {/* Current Queue Info */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-xl border border-green-200">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-600 flex items-center">
                <FaClock className="mr-2 text-green-600" /> Token Number
              </p>
              <p className="text-4xl font-bold text-green-600">#{token}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 flex items-center justify-end">
                <MdAccessTime className="mr-2 text-orange-600" /> Wait Time
              </p>
              <p className="text-4xl font-bold text-orange-600">{waitTime} min</p>
            </div>
          </div>
        </div>

        {/* API Key Input (for real SMS) */}
        <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
          <button
            onClick={() => setShowApiInput(!showApiInput)}
            className="flex items-center justify-between w-full text-yellow-800 font-medium"
          >
            <span className="flex items-center">
              <FaCreditCard className="mr-2" />
              {showApiInput ? 'Hide API Key' : 'Add Fast2SMS API Key for Real SMS'}
            </span>
            <span>{showApiInput ? '▼' : '▶'}</span>
          </button>
          
          {showApiInput && (
            <div className="mt-3">
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Fast2SMS API Key"
                className="w-full p-2 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-500"
              />
              <p className="text-xs text-yellow-600 mt-2">
                Get free API key from <a href="https://www.fast2sms.com" target="_blank" className="underline">Fast2SMS</a> (₹50 free credits)
              </p>
            </div>
          )}
        </div>
        
        {/* Message Type Selection */}
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-3">
            Message Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {['confirmation', 'waitTime', 'reminder'].map((type) => (
              <button
                key={type}
                onClick={() => setMessageType(type)}
                className={`p-3 rounded-lg border-2 transition-all ${
                  messageType === type 
                    ? 'border-green-500 bg-green-50 shadow-md' 
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <div className={`text-2xl mx-auto mb-1 ${
                  messageType === type ? 'text-green-600' : 'text-gray-400'
                }`}>
                  {type === 'confirmation' && '✅'}
                  {type === 'waitTime' && '⏱️'}
                  {type === 'reminder' && '⏰'}
                </div>
                <span className="text-xs capitalize">{type}</span>
              </button>
            ))}
          </div>
        </div>
        
        {/* Phone Input */}
        <div>
          <label className="block text-gray-700 text-sm font-bold mb-2">
            Mobile Number <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              <FaMobileAlt />
            </div>
            <input
              type="tel"
              value={customPhone}
              onChange={handlePhoneChange}
              placeholder="9876543210"
              className={`w-full pl-10 pr-16 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 ${
                phoneError 
                  ? 'border-red-300 focus:ring-red-500' 
                  : customPhone.length === 10 && !phoneError
                    ? 'border-green-300 focus:ring-green-500'
                    : 'border-gray-200 focus:ring-blue-500'
              }`}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <span className={`text-sm font-medium ${
                customPhone.length === 10 ? 'text-green-600' : 'text-gray-400'
              }`}>
                {customPhone.length}/10
              </span>
            </div>
          </div>
          
          {phoneError && (
            <p className="text-sm text-red-600 mt-2 flex items-center">
              <MdError className="mr-1" /> {phoneError}
            </p>
          )}
          
          {customPhone.length === 10 && !phoneError && (
            <p className="text-sm text-green-600 mt-2 flex items-center">
              <MdCheckCircle className="mr-1" /> Valid Indian mobile number
            </p>
          )}
        </div>
        
        {/* Message Preview */}
        <div className="bg-gray-50 p-4 rounded-xl border">
          <div className="flex justify-between items-center mb-2">
            <span className="font-medium">Message Preview:</span>
            <button
              onClick={() => {
                const msg = getSMSTemplate(messageType, {
                  token, patientName, doctorName,
                  date: appointmentDate,
                  time: appointmentTime,
                  waitTime
                }, language);
                navigator.clipboard.writeText(msg);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <div className="bg-white p-4 rounded-lg border font-mono text-sm whitespace-pre-line">
            {getSMSTemplate(messageType, {
              token, patientName, doctorName,
              date: appointmentDate,
              time: appointmentTime,
              waitTime
            }, language)}
          </div>
          <div className="mt-2 text-xs text-gray-400 flex justify-between">
            <span>Characters: {
              getSMSTemplate(messageType, {
                token, patientName, doctorName,
                date: appointmentDate,
                time: appointmentTime,
                waitTime
              }, language).length
            }</span>
            <span>SMS credits: 1</span>
          </div>
        </div>
        
        {/* Send Button */}
        <button
          onClick={handleSendSMS}
          disabled={sending || customPhone.length !== 10 || !!phoneError}
          className={`w-full py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center transition-all ${
            sending || customPhone.length !== 10 || phoneError
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-gradient-to-r from-green-600 to-green-700 text-white hover:from-green-700 hover:to-green-800 hover:scale-105 shadow-lg'
          }`}
        >
          {sending ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
              Sending...
            </>
          ) : (
            <>
              <FaPaperPlane className="mr-3" />
              {apiKey ? 'Send Real SMS' : 'Send Demo SMS'}
            </>
          )}
        </button>
        
        {/* Delivery Report */}
        {deliveryReport && (
          <div className={`p-4 rounded-xl flex items-center ${
            deliveryReport.success ? 'bg-green-100' : 'bg-red-100'
          }`}>
            {deliveryReport.success ? (
              <FaCheckCircle className="text-green-600 mr-3 text-xl" />
            ) : (
              <FaExclamationTriangle className="text-red-600 mr-3 text-xl" />
            )}
            <div>
              <p className="font-medium">{deliveryReport.message}</p>
              <p className="text-xs text-gray-600 mt-1">
                To: {deliveryReport.phone} at {deliveryReport.time}
              </p>
            </div>
          </div>
        )}
        
        {/* History */}
        {smsHistory.length > 0 && (
          <div className="border-t pt-4">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center text-blue-600 font-medium"
            >
              <FaHistory className="mr-2" />
              {showHistory ? 'Hide' : 'Show'} History ({smsHistory.length})
            </button>
            
            {showHistory && (
              <div className="mt-4 space-y-3 max-h-60 overflow-y-auto">
                {smsHistory.map((sms, i) => (
                  <div key={i} className="bg-gray-100 p-3 rounded-lg text-sm">
                    <div className="flex justify-between">
                      <span className="font-medium text-green-600">To: {sms.phone}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(sms.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-gray-700 mt-1 truncate">{sms.message}</p>
                    <span className="text-xs text-gray-500 mt-1 block">
                      via {sms.provider}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SMSSimulator;