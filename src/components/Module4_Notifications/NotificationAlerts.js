// src/components/Module4_Notifications/NotificationAlerts.js
import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/config';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { sendMockSMS, getWaitTimeMessage } from '../../utils/aiQueueLogic';
import translations from '../../languages/translations';
import { 
  FaBell, FaCheckCircle, FaSms, FaClock, 
  FaUser, FaCalendarAlt, FaTimes, FaCheck,
  FaExclamationTriangle, FaInfoCircle
} from 'react-icons/fa';
import { MdNotifications, MdMessage, MdAccessTime } from 'react-icons/md';
import { BsBellFill, BsCalendarCheck } from 'react-icons/bs';

function NotificationAlerts({ language = 'english' }) {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [smsHistory, setSmsHistory] = useState([]);
  const [filter, setFilter] = useState('all'); // all, unread, sms, appointments
  
  const t = translations[language];

  // Listen for new appointments and queue updates
  useEffect(() => {
    const newAppointmentsQuery = query(
      collection(db, "appointments"),
      where("status", "==", "waiting")
    );

    const unsubscribe = onSnapshot(newAppointmentsQuery, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added') {
          const newAppointment = {
            id: change.doc.id,
            ...change.doc.data()
          };
          
          addNotification({
            type: 'appointment',
            title: language === 'hindi' ? 'नया अपॉइंटमेंट' :
                    language === 'marathi' ? 'नवीन अपॉइंटमेंट' :
                    'New Appointment',
            message: `${newAppointment.patientName || 'Patient'} - Token #${newAppointment.token || 'N/A'}`,
            timestamp: new Date().toISOString(),
            data: newAppointment,
            read: false,
            icon: '📅'
          });
        }
      });
    });

    return () => unsubscribe();
  }, [language]);

  // Add new notification
  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev].slice(0, 50));
    setUnreadCount(prev => prev + 1);
    
    // Show browser notification if supported
    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico'
      });
    }
  };

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  }, []);

  // Mark notification as read
  const markAsRead = (timestamp) => {
    setNotifications(prev =>
      prev.map(n =>
        n.timestamp === timestamp ? { ...n, read: true } : n
      )
    );
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  // Mark all as read
  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
    setUnreadCount(0);
  };

  // Clear all notifications
  const clearAll = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  // Send SMS notification
  const handleSendSMS = (phoneNumber, token, waitTime) => {
    const result = sendMockSMS(phoneNumber, token, waitTime, language);
    setSmsHistory(prev => [result, ...prev].slice(0, 10));
    
    addNotification({
      type: 'sms',
      title: language === 'hindi' ? 'एसएमएस भेजा गया' :
              language === 'marathi' ? 'एसएमएस पाठवला' :
              'SMS Sent',
      message: `Token #${token} - ${getWaitTimeMessage(waitTime, language)}`,
      timestamp: new Date().toISOString(),
      data: result,
      read: false,
      icon: '📱'
    });
  };

  // Filter notifications
  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'unread') return !notif.read;
    if (filter === 'sms') return notif.type === 'sms';
    if (filter === 'appointments') return notif.type === 'appointment';
    return true;
  });

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour ago`;
    return `${diffDays} days ago`;
  };

  // Get notification style based on type
  const getNotificationStyle = (type, read) => {// Fix: Rename function to avoid conflict
const getAlertStyle = (type) => {
  switch(type) {
    case 'new_appointment': return 'bg-blue-50 border-blue-200';
    case 'sms_sent': return 'bg-green-50 border-green-200';
    case 'queue_update': return 'bg-yellow-50 border-yellow-200';
    case 'alert': return 'bg-red-50 border-red-200';
    default: return 'bg-gray-50 border-gray-200';
  }
};
    const baseStyle = 'p-4 border-l-4 cursor-pointer hover:bg-gray-100 transition-all';
};

  return (
    <div className="fixed top-20 right-4 z-50 w-96">
      {/* Notification Bell */}
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative float-right mb-2 bg-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110"
      >
        <BsBellFill className="text-2xl text-blue-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="mt-12 bg-white rounded-xl shadow-2xl border max-h-[600px] flex flex-col animate-slide-in">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 rounded-t-xl text-white">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg flex items-center">
                <MdNotifications className="mr-2" /> Notifications
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={markAllAsRead}
                  className="text-xs bg-white text-blue-600 px-3 py-1 rounded-full hover:bg-blue-50"
                  disabled={unreadCount === 0}
                >
                  Mark all read
                </button>
                <button
                  onClick={clearAll}
                  className="text-xs bg-red-500 text-white px-3 py-1 rounded-full hover:bg-red-600"
                >
                  Clear all
                </button>
              </div>
            </div>
            
            {/* Filter Tabs */}
            <div className="flex space-x-2 mt-3">
              {['all', 'unread', 'sms', 'appointments'].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-full text-xs ${
                    filter === f
                      ? 'bg-white text-blue-600'
                      : 'bg-blue-500 text-white hover:bg-blue-400'
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center">
                <BsBellFill className="text-5xl text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No notifications</p>
              </div>
            ) : (
              <div className="divide-y">
                {filteredNotifications.map((notif, index) => (
                  <div
                    key={index}
                    className={getNotificationStyle(notif.type, notif.read)}
                    onClick={() => markAsRead(notif.timestamp)}
                  >
                    <div className="flex items-start space-x-3">
                      <span className="text-2xl">{notif.icon}</span>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h4 className="font-semibold text-sm">{notif.title}</h4>
                          <span className="text-xs text-gray-500">
                            {formatTime(notif.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {notif.message}
                        </p>
                        
                        {/* Action buttons based on type */}
                        {notif.type === 'appointment' && notif.data && (
                          <div className="mt-2 flex space-x-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSendSMS(
                                  notif.data.phone || '+91XXXXXXXX',
                                  notif.data.token || 42,
                                  30
                                );
                              }}
                              className="text-xs bg-green-500 text-white px-3 py-1 rounded-full hover:bg-green-600 flex items-center"
                            >
                              <FaSms className="mr-1" /> Send SMS
                            </button>
                            <button
                              onClick={(e) => e.stopPropagation()}
                              className="text-xs bg-blue-500 text-white px-3 py-1 rounded-full hover:bg-blue-600 flex items-center"
                            >
                              <FaCheck className="mr-1" /> Mark Done
                            </button>
                          </div>
                        )}
                        
                        {!notif.read && (
                          <span className="inline-block w-2 h-2 bg-blue-600 rounded-full mt-2"></span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SMS History Section */}
          {smsHistory.length > 0 && (
            <div className="border-t p-4 bg-gray-50">
              <h4 className="font-bold text-sm text-gray-700 mb-3 flex items-center">
                <FaSms className="mr-2 text-green-600" /> Recent SMS
              </h4>
              <div className="space-y-2 max-h-32 overflow-y-auto custom-scrollbar">
                {smsHistory.map((sms, index) => (
                  <div key={index} className="text-xs bg-white p-3 rounded-lg shadow-sm">
                    <p className="text-green-600 font-medium flex items-center">
                      <FaSms className="mr-1" /> To: {sms.phoneNumber}
                    </p>
                    <p className="text-gray-600 mt-1 truncate">{sms.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationAlerts;