// src/utils/smsService.js

/**
 * SMS Service for Hospital Scheduler
 * DEMO MODE ONLY - No actual SMS sent
 * Use this for hackathon to avoid CORS errors
 */

// Validate Indian phone number (10 digits, starts with 6-9)
export const validateIndianNumber = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length !== 10) return false;
  const firstDigit = cleaned.charAt(0);
  return ['6', '7', '8', '9'].includes(firstDigit);
};

// Format phone number to Indian standard
export const formatIndianNumber = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  return `+91${cleaned}`;
};

// DEMO MODE SMS - NO ACTUAL API CALL
// This avoids CORS errors completely
export const sendRealSMS = async (phoneNumber, message, options = {}) => {
  const { type = 'confirmation', language = 'english' } = options;
  
  // Validate phone number
  if (!validateIndianNumber(phoneNumber)) {
    return {
      success: false,
      error: 'Invalid Indian phone number. Must be 10 digits starting with 6,7,8,9'
    };
  }
  
  const formattedNumber = formatIndianNumber(phoneNumber);
  
  // Log to console (visible in dev tools)
  console.log('📱 ===== HOSPITAL SCHEDULER SMS =====');
  console.log(`To: ${formattedNumber}`);
  console.log(`Type: ${type}`);
  console.log(`Language: ${language}`);
  console.log(`Message: ${message}`);
  console.log('📱 ================================');
  
  // Show alert for demo
  alert(`📱 DEMO MODE - SMS NOT ACTUALLY SENT\n\nTo: ${formattedNumber}\n\nMessage:\n${message}`);
  
  // Return success (demo mode)
  return {
    success: true,
    demo: true,
    message: 'Demo mode - SMS logged to console',
    data: {
      id: 'SMS' + Date.now().toString().slice(-6),
      to: formattedNumber,
      message,
      timestamp: new Date().toISOString()
    }
  };
};

// SMS Templates
export const getSMSTemplate = (type, data, language = 'english') => {
  const templates = {
    confirmation: {
      english: `🏥 Hospital Appointment Confirmed\n\nToken: #${data.token}\nPatient: ${data.patientName}\nDoctor: ${data.doctorName}\nDate: ${data.date}\nTime: ${data.time}\nWait time: ${data.waitTime} mins\n\nThank you.`,
      hindi: `🏥 अस्पताल अपॉइंटमेंट की पुष्टि\n\nटोकन: #${data.token}\nमरीज: ${data.patientName}\nडॉक्टर: ${data.doctorName}\nतारीख: ${data.date}\nसमय: ${data.time}\nप्रतीक्षा: ${data.waitTime} मिनट\n\nधन्यवाद।`,
      marathi: `🏥 रुग्णालय अपॉइंटमेंटची पुष्टी\n\nटोकन: #${data.token}\nरुग्ण: ${data.patientName}\nडॉक्टर: ${data.doctorName}\nतारीख: ${data.date}\nवेळ: ${data.time}\nप्रतीक्षा: ${data.waitTime} मिनिटे\n\nधन्यवाद।`
    },
    waitTime: {
      english: `🕐 Queue Update\n\nToken #${data.token}\nWait time: ${data.waitTime} mins\nPatients ahead: ${data.ahead || 3}\n\nThank you.`,
      hindi: `🕐 कतार अपडेट\n\nटोकन #${data.token}\nप्रतीक्षा: ${data.waitTime} मिनट\nआगे मरीज: ${data.ahead || 3}\n\nधन्यवाद।`,
      marathi: `🕐 रांग अपडेट\n\nटोकन #${data.token}\nप्रतीक्षा: ${data.waitTime} मिनिटे\nपुढील रुग्ण: ${data.ahead || 3}\n\nधन्यवाद।`
    },
    reminder: {
      english: `⏰ Appointment Reminder\n\nToken #${data.token}\nDoctor: ${data.doctorName}\nDate: ${data.date}\nTime: ${data.time}\n\nPlease arrive 15 mins early.`,
      hindi: `⏰ अपॉइंटमेंट रिमाइंडर\n\nटोकन #${data.token}\nडॉक्टर: ${data.doctorName}\nतारीख: ${data.date}\nसमय: ${data.time}\n\nकृपया 15 मिनट पहले आएं।`,
      marathi: `⏰ अपॉइंटमेंट रिमाइंडर\n\nटोकन #${data.token}\nडॉक्टर: ${data.doctorName}\nतारीख: ${data.date}\nवेळ: ${data.time}\n\nकृपया 15 मिनिटे आधी या।`
    },
    update: {
      english: `🔄 Appointment Update\n\nToken #${data.token}\nStatus: Your token is now ready\nWait time: ${data.waitTime} mins\n\nPlease proceed to doctor's room.`,
      hindi: `🔄 अपॉइंटमेंट अपडेट\n\nटोकन #${data.token}\nस्थिति: आपका टोकन अब तैयार है\nप्रतीक्षा: ${data.waitTime} मिनट\n\nकृपया डॉक्टर के कमरे में जाएं।`,
      marathi: `🔄 अपॉइंटमेंट अपडेट\n\nटोकन #${data.token}\nस्थिती: आपले टोकन आता तयार आहे\nप्रतीक्षा: ${data.waitTime} मिनिटे\n\nकृपया डॉक्टरच्या खोलीत जा।`
    }
  };

  return templates[type]?.[language] || templates[type]?.english || '';
};

// Get character count and SMS parts
export const getSMSInfo = (message) => {
  const characters = message.length;
  const parts = Math.ceil(characters / 160);
  return { characters, parts };
};

export default {
  sendRealSMS,
  validateIndianNumber,
  formatIndianNumber,
  getSMSTemplate,
  getSMSInfo
};