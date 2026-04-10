// src/utils/smsProxy.js
// This uses a public CORS proxy for development
const CORS_PROXY = 'https://cors-anywhere.herokuapp.com/';

export const sendSMSWithProxy = async (phoneNumber, message) => {
  const API_KEY = "C78vxbWD3NVA5LaZEUkGiIXTt0ohHSYw9rmfd6sj2pcRuFel4Kn0aqhDyUjKbk37WgCliB6Lv2VAcXsz";
  const cleanNumber = phoneNumber.replace(/\D/g, '').slice(-10);
  
  try {
    const response = await fetch(`${CORS_PROXY}https://www.fast2sms.com/dev/bulkV2`, {
      method: 'POST',
      headers: {
        'authorization': API_KEY,
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify({
        sender_id: 'HOSPPT',
        message: message,
        route: 'q',
        numbers: cleanNumber
      })
    });
    
    const data = await response.json();
    console.log('SMS Response:', data);
    return { success: true, data };
  } catch (error) {
    console.error('SMS Error:', error);
    return { success: false, error: error.message };
  }
};