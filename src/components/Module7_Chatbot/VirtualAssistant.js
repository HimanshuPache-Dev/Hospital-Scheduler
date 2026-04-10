// src/components/Module7_Chatbot/VirtualAssistant.js
import React, { useState, useRef, useEffect } from 'react';
import { 
  FaRobot, FaUser, FaPaperPlane, FaTimes, 
  FaComment, FaQuestionCircle, FaCalendarAlt,
  FaClock, FaUserMd, FaRupeeSign, FaHospital
} from 'react-icons/fa';
import { MdAccessTime, MdMessage, MdChat } from 'react-icons/md';
import { BsChatDots, BsChatSquareText } from 'react-icons/bs';
import translations from '../../languages/translations';

function VirtualAssistant({ language = 'english' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [quickReplies, setQuickReplies] = useState([]);
  const messagesEndRef = useRef(null);
  
  const t = translations[language];

  // Initial greeting message
  useEffect(() => {
    if (messages.length === 0) {
      const greeting = getGreeting();
      setMessages([
        {
          id: 1,
          text: greeting,
          sender: 'bot',
          timestamp: new Date().toISOString()
        }
      ]);
      
      setQuickReplies([
        { id: 'appointment', text: getTranslation('appointment', 'Book Appointment') },
        { id: 'doctor', text: getTranslation('doctor', 'Find Doctor') },
        { id: 'waitTime', text: getTranslation('waitTime', 'Wait Time') },
        { id: 'fees', text: getTranslation('fees', 'Consultation Fees') },
        { id: 'timings', text: getTranslation('timings', 'Hospital Timings') },
        { id: 'emergency', text: getTranslation('emergency', 'Emergency') }
      ]);
    }
  }, [language]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Get greeting based on time and language
  const getGreeting = () => {
    const hour = new Date().getHours();
    let timeGreeting = '';
    
    if (hour < 12) timeGreeting = 'Good Morning';
    else if (hour < 17) timeGreeting = 'Good Afternoon';
    else timeGreeting = 'Good Evening';

    if (language === 'hindi') {
      if (hour < 12) return 'सुप्रभात! मैं आपका AI स्वास्थ्य सहायक हूं। मैं आपकी कैसे मदद कर सकता हूं?';
      if (hour < 17) return 'नमस्ते! मैं आपका AI स्वास्थ्य सहायक हूं। क्या मैं आपकी मदद कर सकता हूं?';
      return 'शुभ संध्या! मैं आपका AI स्वास्थ्य सहायक हूं। आज मैं आपकी क्या मदद कर सकता हूं?';
    }
    
    if (language === 'marathi') {
      if (hour < 12) return 'शुभ प्रभात! मी तुमचा AI आरोग्य सहाय्यक आहे. मी तुम्हाला कशी मदत करू शकते?';
      if (hour < 17) return 'नमस्कार! मी तुमचा AI आरोग्य सहाय्यक आहे. मी तुम्हाला कशी मदत करू शकते?';
      return 'शुभ संध्या! मी तुमचा AI आरोग्य सहाय्यक आहे. आज मी तुम्हाला कशी मदत करू शकते?';
    }
    
    return `${timeGreeting}! I'm your AI health assistant. How can I help you today?`;
  };

  // Get translation helper
  const getTranslation = (key, defaultValue) => {
    if (language === 'hindi') {
      const hindiMap = {
        appointment: 'अपॉइंटमेंट बुक करें',
        doctor: 'डॉक्टर खोजें',
        waitTime: 'प्रतीक्षा समय',
        fees: 'परामर्श शुल्क',
        timings: 'अस्पताल का समय',
        emergency: 'आपातकालीन'
      };
      return hindiMap[key] || defaultValue;
    }
    if (language === 'marathi') {
      const marathiMap = {
        appointment: 'अपॉइंटमेंट बुक करा',
        doctor: 'डॉक्टर शोधा',
        waitTime: 'प्रतीक्षा वेळ',
        fees: 'सल्ला शुल्क',
        timings: 'रुग्णालयाची वेळ',
        emergency: 'आणीबाणी'
      };
      return marathiMap[key] || defaultValue;
    }
    return defaultValue;
  };

  // Handle sending message
  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate bot typing
    setTimeout(() => {
      const botResponse = generateResponse(inputMessage);
      const botMessage = {
        id: Date.now() + 1,
        text: botResponse,
        sender: 'bot',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1500);
  };

  // Handle quick reply click
  const handleQuickReply = (replyId) => {
    let message = '';
    
    switch(replyId) {
      case 'appointment':
        message = language === 'hindi' ? 'मैं अपॉइंटमेंट कैसे बुक करूं?' :
                  language === 'marathi' ? 'मी अपॉइंटमेंट कसे बुक करू?' :
                  'How do I book an appointment?';
        break;
      case 'doctor':
        message = language === 'hindi' ? 'कौन से डॉक्टर उपलब्ध हैं?' :
                  language === 'marathi' ? 'कोणते डॉक्टर उपलब्ध आहेत?' :
                  'Which doctors are available?';
        break;
      case 'waitTime':
        message = language === 'hindi' ? 'वर्तमान प्रतीक्षा समय क्या है?' :
                  language === 'marathi' ? 'सध्याचा प्रतीक्षा वेळ किती आहे?' :
                  'What is the current wait time?';
        break;
      case 'fees':
        message = language === 'hindi' ? 'परामर्श शुल्क क्या है?' :
                  language === 'marathi' ? 'सल्ला शुल्क किती आहे?' :
                  'What are the consultation fees?';
        break;
      case 'timings':
        message = language === 'hindi' ? 'अस्पताल कब खुला रहता है?' :
                  language === 'marathi' ? 'रुग्णालय कधी उघडे असते?' :
                  'What are hospital timings?';
        break;
      case 'emergency':
        message = language === 'hindi' ? 'आपातकालीन नंबर क्या है?' :
                  language === 'marathi' ? 'आणीबाणी क्रमांक काय आहे?' :
                  'What is the emergency number?';
        break;
      default:
        return;
    }

    // Add user message
    const userMessage = {
      id: Date.now(),
      text: message,
      sender: 'user',
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Generate response
    setTimeout(() => {
      const botResponse = generateResponse(message);
      const botMessage = {
        id: Date.now() + 1,
        text: botResponse,
        sender: 'bot',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  };

  // Generate bot response based on user input
  const generateResponse = (input) => {
    const lowerInput = input.toLowerCase();
    
    // Appointment related queries
    if (lowerInput.includes('appointment') || lowerInput.includes('book') || 
        lowerInput.includes('अपॉइंटमेंट') || lowerInput.includes('बुक')) {
      if (language === 'hindi') {
        return 'अपॉइंटमेंट बुक करने के लिए, "बुकिंग" टैब पर जाएं और अपनी जानकारी भरें। आप डॉक्टर, तारीख और समय चुन सकते हैं। बुकिंग के बाद आपको टोकन नंबर मिलेगा।';
      }
      if (language === 'marathi') {
        return 'अपॉइंटमेंट बुक करण्यासाठी, "बुकिंग" टॅबवर जा आणि तुमची माहिती भरा. तुम्ही डॉक्टर, तारीख आणि वेळ निवडू शकता. बुकिंग नंतर तुम्हाला टोकन क्रमांक मिळेल.';
      }
      return 'To book an appointment, go to the "Booking" tab and fill in your details. You can select doctor, date and time. You will receive a token number after booking.';
    }
    
    // Doctor related queries
    if (lowerInput.includes('doctor') || lowerInput.includes('डॉक्टर')) {
      if (language === 'hindi') {
        return 'हमारे पास जनरल मेडिसिन, कार्डियोलॉजी, पीडियाट्रिक्स, ऑर्थोपेडिक्स और डर्मेटोलॉजी के डॉक्टर हैं। सभी डॉक्टरों की सूची "डॉक्टर्स" टैब में देख सकते हैं।';
      }
      if (language === 'marathi') {
        return 'आमच्याकडे जनरल मेडिसिन, कार्डिओलॉजी, पेडियाट्रिक्स, ऑर्थोपेडिक्स आणि डर्मेटोलॉजीचे डॉक्टर आहेत. सर्व डॉक्टरांची यादी "डॉक्टर्स" टॅबमध्ये पाहू शकता.';
      }
      return 'We have doctors in General Medicine, Cardiology, Pediatrics, Orthopedics, and Dermatology. You can see all doctors in the "Doctors" tab.';
    }
    
    // Wait time queries
    if (lowerInput.includes('wait') || lowerInput.includes('time') || 
        lowerInput.includes('प्रतीक्षा') || lowerInput.includes('वेळ')) {
      if (language === 'hindi') {
        return 'वर्तमान प्रतीक्षा समय 30-45 मिनट है। आप "क्यू" टैब में रियल-टाइम कतार देख सकते हैं। पीक आवर्स (सुबह 9-11 बजे) में प्रतीक्षा समय अधिक हो सकता है।';
      }
      if (language === 'marathi') {
        return 'सध्याचा प्रतीक्षा वेळ 30-45 मिनिटे आहे. तुम्ही "क्यू" टॅबमध्ये रिअल-टाइम रांग पाहू शकता. पीक आवर्स (सकाळी 9-11) मध्ये प्रतीक्षा वेळ जास्त असू शकतो.';
      }
      return 'Current wait time is 30-45 minutes. You can see real-time queue in the "Queue" tab. Wait time may be higher during peak hours (9-11 AM).';
    }
    
    // Fees related queries
    if (lowerInput.includes('fee') || lowerInput.includes('cost') || 
        lowerInput.includes('शुल्क') || lowerInput.includes('पैसे')) {
      if (language === 'hindi') {
        return 'सरकारी अस्पताल में सेवाएं सब्सिडी वाली हैं। सामान्य ओपीडी परामर्श ₹10-50 है। विशेषज्ञ परामर्श ₹100-200 तक हो सकता है। आपातकालीन सेवाएं निःशुल्क हैं।';
      }
      if (language === 'marathi') {
        return 'सरकारी रुग्णालयात सेवा अनुदानित आहेत. सामान्य ओपीडी सल्ला ₹10-50 आहे. तज्ञ सल्ला ₹100-200 पर्यंत असू शकतो. आणीबाणी सेवा मोफत आहेत.';
      }
      return 'Government hospital services are subsidized. General OPD consultation is ₹10-50. Specialist consultation may be ₹100-200. Emergency services are free.';
    }
    
    // Timings related queries
    if (lowerInput.includes('time') || lowerInput.includes('hour') || 
        lowerInput.includes('समय') || lowerInput.includes('वेळ')) {
      if (language === 'hindi') {
        return 'अस्पताल ओपीडी समय: सोमवार से शनिवार, सुबह 9:00 बजे से दोपहर 2:00 बजे तक। आपातकालीन सेवाएं 24/7 उपलब्ध हैं।';
      }
      if (language === 'marathi') {
        return 'रुग्णालय ओपीडी वेळ: सोमवार ते शनिवार, सकाळी ९:०० ते दुपारी २:००. आणीबाणी सेवा २४/७ उपलब्ध आहेत.';
      }
      return 'Hospital OPD timings: Monday to Saturday, 9:00 AM to 2:00 PM. Emergency services are available 24/7.';
    }
    
    // Emergency related queries
    if (lowerInput.includes('emergency') || lowerInput.includes('आपातकालीन') || 
        lowerInput.includes('आणीबाणी') || lowerInput.includes('108')) {
      if (language === 'hindi') {
        return 'आपातकालीन स्थिति में 108 या 102 डायल करें। एम्बुलेंस सेवा निःशुल्क है। अस्पताल में 24/7 आपातकालीन विभाग उपलब्ध है।';
      }
      if (language === 'marathi') {
        return 'आणीबाणी परिस्थितीत 108 किंवा 102 डायल करा. रुग्णवाहिका सेवा मोफत आहे. रुग्णालयात २४/७ आणीबाणी विभाग उपलब्ध आहे.';
      }
      return 'In emergency, dial 108 or 102. Ambulance service is free. Hospital has 24/7 emergency department available.';
    }
    
    // Default response
    if (language === 'hindi') {
      return 'माफ करें, मैं समझ नहीं पाया। कृपया अपॉइंटमेंट, डॉक्टर, प्रतीक्षा समय, फीस, या अस्पताल के समय के बारे में पूछें।';
    }
    if (language === 'marathi') {
      return 'क्षमस्व, मला समजले नाही. कृपया अपॉइंटमेंट, डॉक्टर, प्रतीक्षा वेळ, फी, किंवा रुग्णालयाच्या वेळेबद्दल विचारा.';
    }
    return 'Sorry, I didn\'t understand. Please ask about appointments, doctors, wait time, fees, or hospital timings.';
  };

  // Handle Enter key press
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300 z-50"
        >
          <BsChatDots className="text-3xl" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
            1
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 bg-white rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4 text-white flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="bg-white p-2 rounded-full">
                <FaRobot className="text-blue-600 text-xl" />
              </div>
              <div>
                <h3 className="font-bold">
                  {language === 'hindi' ? 'AI स्वास्थ्य सहायक' :
                   language === 'marathi' ? 'AI आरोग्य सहाय्यक' :
                   'AI Health Assistant'}
                </h3>
                <p className="text-xs text-blue-200 flex items-center">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></span>
                  {language === 'hindi' ? 'ऑनलाइन' :
                   language === 'marathi' ? 'ऑनलाइन' :
                   'Online'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-blue-700 p-1 rounded-full transition"
            >
              <FaTimes className="text-xl" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="h-96 overflow-y-auto p-4 bg-gray-50 custom-scrollbar">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'} mb-4 animate-fade-in`}
              >
                {message.sender === 'bot' && (
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                    <FaRobot className="text-blue-600 text-sm" />
                  </div>
                )}
                <div
                  className={`max-w-xs p-3 rounded-2xl ${
                    message.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-none'
                      : 'bg-white text-gray-800 shadow-md rounded-bl-none'
                  }`}
                >
                  <p className="text-sm">{message.text}</p>
                  <p className={`text-xs mt-1 ${message.sender === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>
                    {formatTime(message.timestamp)}
                  </p>
                </div>
                {message.sender === 'user' && (
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center ml-2">
                    <FaUser className="text-gray-600 text-sm" />
                  </div>
                )}
              </div>
            ))}
            
            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start mb-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                  <FaRobot className="text-blue-600 text-sm" />
                </div>
                <div className="bg-white p-3 rounded-2xl shadow-md">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          <div className="px-4 py-2 bg-white border-t">
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((reply) => (
                <button
                  key={reply.id}
                  onClick={() => handleQuickReply(reply.id)}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-full transition"
                >
                  {reply.text}
                </button>
              ))}
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t">
            <div className="flex items-center space-x-2">
              <div className="flex-1 relative">
                <textarea
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={language === 'hindi' ? 'अपना संदेश लिखें...' :
                             language === 'marathi' ? 'तुमचा संदेश लिहा...' :
                             'Type your message...'}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows="1"
                />
              </div>
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim()}
                className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                <FaPaperPlane className="text-lg" />
              </button>
            </div>
            
            {/* Info Bar */}
            <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
              <div className="flex items-center">
                <FaQuestionCircle className="mr-1" />
                <span>
                  {language === 'hindi' ? 'सहायता के लिए पूछें' :
                   language === 'marathi' ? 'मदतीसाठी विचारा' :
                   'Ask for help'}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <FaClock className="text-xs" />
                <span>
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default VirtualAssistant;