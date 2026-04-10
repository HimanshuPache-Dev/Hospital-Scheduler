// src/utils/aiQueueLogic.js

/**
 * AI Queue Prediction System
 * Predicts wait times based on queue length, doctor speed, and peak hours
 */

// Peak hours for Indian hospitals (9-11 AM, 4-6 PM)
const PEAK_HOURS = [
  { start: 9, end: 11 },  // Morning peak
  { start: 16, end: 18 }  // Evening peak
];

// Lunch hour slowdown (1-2 PM)
const LUNCH_HOUR = { start: 13, end: 14 };

/**
 * Check if current time is peak hour
 * @returns {boolean} True if peak hour
 */
const isPeakHour = () => {
  const hour = new Date().getHours();
  return PEAK_HOURS.some(peak => hour >= peak.start && hour < peak.end);
};

/**
 * Check if current time is lunch hour
 * @returns {boolean} True if lunch hour
 */
const isLunchHour = () => {
  const hour = new Date().getHours();
  return hour >= LUNCH_HOUR.start && hour < LUNCH_HOUR.end;
};

/**
 * Calculate base wait time
 * @param {number} queueLength - Number of patients waiting
 * @param {number} avgConsultTime - Average consultation time per doctor
 * @returns {number} Base wait time in minutes
 */
const calculateBaseWait = (queueLength, avgConsultTime = 15) => {
  return queueLength * avgConsultTime;
};

/**
 * Apply peak hour multiplier
 * @param {number} baseWait - Base wait time
 * @returns {number} Adjusted wait time
 */
const applyPeakHourMultiplier = (baseWait) => {
  if (isPeakHour()) {
    return Math.round(baseWait * 1.5); // 50% more during peak hours
  }
  return baseWait;
};

/**
 * Apply lunch hour multiplier
 * @param {number} baseWait - Base wait time
 * @returns {number} Adjusted wait time
 */
const applyLunchHourMultiplier = (baseWait) => {
  if (isLunchHour()) {
    return Math.round(baseWait * 1.2); // 20% more during lunch
  }
  return baseWait;
};

/**
 * Apply weekend multiplier
 * @param {number} baseWait - Base wait time
 * @returns {number} Adjusted wait time
 */
const applyWeekendMultiplier = (baseWait) => {
  const day = new Date().getDay(); // 0 = Sunday, 6 = Saturday
  if (day === 0) { // Sunday
    return Math.round(baseWait * 0.3); // 70% less on Sunday
  }
  if (day === 6) { // Saturday
    return Math.round(baseWait * 0.7); // 30% less on Saturday
  }
  return baseWait;
};

/**
 * Main function to predict wait time
 * @param {number} queueLength - Number of patients waiting
 * @param {number} avgConsultTime - Average consultation time
 * @returns {Object} Wait time prediction with details
 */
export const predictWaitTime = (queueLength, avgConsultTime = 15) => {
  // Base calculation
  let waitTime = calculateBaseWait(queueLength, avgConsultTime);
  
  // Apply all multipliers
  waitTime = applyPeakHourMultiplier(waitTime);
  waitTime = applyLunchHourMultiplier(waitTime);
  waitTime = applyWeekendMultiplier(waitTime);
  
  // Get status based on wait time
  const status = getQueueStatus(waitTime);
  
  return {
    minutes: waitTime,
    hours: Math.floor(waitTime / 60),
    minutesRemaining: waitTime % 60,
    status: status,
    isPeakHour: isPeakHour(),
    isLunchHour: isLunchHour(),
    isWeekend: new Date().getDay() === 0 || new Date().getDay() === 6
  };
};

/**
 * Get queue status based on wait time
 * @param {number} waitTime - Wait time in minutes
 * @returns {string} Status (Low/Medium/High/Very High)
 */
export const getQueueStatus = (waitTime) => {
  if (waitTime < 15) return 'Low';
  if (waitTime < 30) return 'Medium';
  if (waitTime < 60) return 'High';
  return 'Very High';
};

/**
 * Get color based on queue status
 * @param {string} status - Queue status
 * @returns {string} Tailwind color class
 */
export const getStatusColor = (status) => {
  switch(status) {
    case 'Low': return 'text-green-600 bg-green-100';
    case 'Medium': return 'text-yellow-600 bg-yellow-100';
    case 'High': return 'text-orange-600 bg-orange-100';
    case 'Very High': return 'text-red-600 bg-red-100';
    default: return 'text-gray-600 bg-gray-100';
  }
};

/**
 * Get message in Hindi/English/Marathi
 * @param {number} waitTime - Wait time in minutes
 * @param {string} language - 'english', 'hindi', or 'marathi'
 * @returns {string} Formatted message
 */
export const getWaitTimeMessage = (waitTime, language = 'english') => {
  const { hours, minutesRemaining, status } = predictWaitTime(waitTime);
  
  if (language === 'hindi') {
    if (hours > 0) {
      return `⏱️ अनुमानित प्रतीक्षा: ${hours} घंटा ${minutesRemaining} मिनट (${status})`;
    }
    return `⏱️ अनुमानित प्रतीक्षा: ${waitTime} मिनट (${status})`;
  }
  
  if (language === 'marathi') {
    if (hours > 0) {
      return `⏱️ अंदाजित प्रतीक्षा: ${hours} तास ${minutesRemaining} मिनिटे (${status})`;
    }
    return `⏱️ अंदाजित प्रतीक्षा: ${waitTime} मिनिटे (${status})`;
  }
  
  // English default
  if (hours > 0) {
    return `⏱️ Estimated wait: ${hours} hour ${minutesRemaining} minutes (${status})`;
  }
  return `⏱️ Estimated wait: ${waitTime} minutes (${status})`;
};

/**
 * Mock SMS sender
 * @param {string} phoneNumber - Patient phone number
 * @param {number} token - Token number
 * @param {number} waitTime - Wait time in minutes
 * @param {string} language - Language for message
 * @returns {Object} SMS status
 */
export const sendMockSMS = (phoneNumber, token, waitTime, language = 'english') => {
  const message = getWaitTimeMessage(waitTime, language);
  const smsContent = `📱 TOKEN #${token}\n${message}`;
  
  console.log('📨 SMS Sent:');
  console.log(`To: ${phoneNumber}`);
  console.log(`Message: ${smsContent}`);
  
  return {
    success: true,
    phoneNumber,
    token,
    message: smsContent,
    timestamp: new Date().toISOString()
  };
};

// Export all functions as default object
const aiQueueLogic = {
  predictWaitTime,
  getQueueStatus,
  getStatusColor,
  getWaitTimeMessage,
  sendMockSMS
};

export default aiQueueLogic;