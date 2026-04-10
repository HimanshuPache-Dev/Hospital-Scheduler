// src/components/Module4_Notifications/SMSTestPage.js
import React, { useState } from 'react';
import { sendMockSMS } from '../../utils/aiQueueLogic';
import translations from '../../languages/translations';

function SMSTestPage({ language = 'english' }) {
  const [formData, setFormData] = useState({
    phone: '',
    token: 42,
    waitTime: 30
  });
  const [result, setResult] = useState(null);
  
  const t = translations[language];

  const handleSend = () => {
    const smsResult = sendMockSMS(
      formData.phone || '+91XXXXXXXX',
      formData.token,
      formData.waitTime,
      language
    );
    setResult(smsResult);
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">📱 SMS Test Page</h2>
      
      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <div>
          <label className="block text-sm font-bold mb-2">Phone Number</label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
            placeholder="+91XXXXXXXXXX"
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-bold mb-2">Token Number</label>
          <input
            type="number"
            value={formData.token}
            onChange={(e) => setFormData({...formData, token: parseInt(e.target.value)})}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <div>
          <label className="block text-sm font-bold mb-2">Wait Time (minutes)</label>
          <input
            type="number"
            value={formData.waitTime}
            onChange={(e) => setFormData({...formData, waitTime: parseInt(e.target.value)})}
            className="w-full p-2 border rounded"
          />
        </div>
        
        <button
          onClick={handleSend}
          className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
        >
          Send Test SMS
        </button>
        
        {result && (
          <div className="mt-4 p-3 bg-green-50 rounded">
            <p className="font-bold text-green-800">✅ SMS Sent!</p>
            <p className="text-sm mt-2">To: {result.phoneNumber}</p>
            <p className="text-sm">Message: {result.message}</p>
            <p className="text-xs text-gray-500 mt-2">
              {new Date(result.timestamp).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default SMSTestPage;