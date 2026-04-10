// src/languages/translations.js
const translations = {
  english: {
    // App
    appTitle: "🏥 AI Hospital Scheduler",
    booking: "Booking",
    doctors: "Doctors",
    queue: "Queue",
    admin: "Admin",
    
    // Booking Form
    bookAppointment: "Book Appointment",
    patientName: "Patient Name",
    age: "Age",
    phone: "Phone Number",
    symptoms: "Symptoms",
    selectDoctor: "Select Doctor",
    bookNow: "Book Now",
    
    // Doctor Availability
    available: "Available",
    unavailable: "Unavailable",
    doctor: "Doctor",
    specialty: "Specialty",
    
    // Queue
    tokenNumber: "Token Number",
    waitingTime: "Waiting Time",
    estimatedWait: "Estimated Wait Time",
    sendSMS: "Send SMS Alert",
    smsSent: "SMS Sent Successfully!",
    
    // Admin
    adminDashboard: "Admin Dashboard",
    totalPatients: "Total Patients",
    waiting: "Waiting",
    completed: "Completed",
    actions: "Actions",
    markComplete: "Mark Complete",
    
    // Chatbot
    chatbotGreeting: "Hello! I'm your AI health assistant. How can I help you?",
    chatbotAppointment: "To book an appointment, go to the Booking section and select a doctor.",
    chatbotWaitTime: "Current wait time is {time} minutes.",
    chatbotDoctor: "We have doctors in General Medicine, Cardiology, Pediatrics, Orthopedics, and Dermatology.",
    chatbotFees: "Government hospital services are subsidized. General OPD consultation is ₹10-50.",
    chatbotTimings: "Hospital OPD timings: 9:00 AM to 2:00 PM, Monday to Saturday.",
    chatbotDefault: "I can help you with appointments, doctors, wait times, fees, and hospital timings."
  },
  
  hindi: {
    // App
    appTitle: "🏥 एआई अस्पताल अपॉइंटमेंट",
    booking: "बुकिंग",
    doctors: "डॉक्टर",
    queue: "कतार",
    admin: "एडमिन",
    
    // Booking Form
    bookAppointment: "अपॉइंटमेंट बुक करें",
    patientName: "मरीज का नाम",
    age: "उम्र",
    phone: "फोन नंबर",
    symptoms: "लक्षण",
    selectDoctor: "डॉक्टर चुनें",
    bookNow: "अभी बुक करें",
    
    // Doctor Availability
    available: "उपलब्ध",
    unavailable: "अनुपलब्ध",
    doctor: "डॉक्टर",
    specialty: "विशेषता",
    
    // Queue
    tokenNumber: "टोकन नंबर",
    waitingTime: "प्रतीक्षा समय",
    estimatedWait: "अनुमानित प्रतीक्षा समय",
    sendSMS: "एसएमएस भेजें",
    smsSent: "एसएमएस सफलतापूर्वक भेजा गया!",
    
    // Admin
    adminDashboard: "एडमिन डैशबोर्ड",
    totalPatients: "कुल मरीज",
    waiting: "प्रतीक्षा कर रहे",
    completed: "पूर्ण हुए",
    actions: "कार्रवाई",
    markComplete: "पूर्ण करें",
    
    // Chatbot
    chatbotGreeting: "नमस्ते! मैं आपका एआई स्वास्थ्य सहायक हूं। मैं आपकी कैसे मदद कर सकता हूं?",
    chatbotAppointment: "अपॉइंटमेंट बुक करने के लिए, बुकिंग सेक्शन में जाएं और डॉक्टर चुनें।",
    chatbotWaitTime: "वर्तमान प्रतीक्षा समय {time} मिनट है।",
    chatbotDoctor: "हमारे पास जनरल मेडिसिन, कार्डियोलॉजी, पीडियाट्रिक्स, ऑर्थोपेडिक्स और डर्मेटोलॉजी के डॉक्टर हैं।",
    chatbotFees: "सरकारी अस्पताल की सेवाएं सब्सिडी वाली हैं। सामान्य ओपीडी परामर्श ₹10-50 है।",
    chatbotTimings: "अस्पताल ओपीडी समय: सोमवार से शनिवार, सुबह 9:00 बजे से दोपहर 2:00 बजे तक।",
    chatbotDefault: "मैं आपको अपॉइंटमेंट, डॉक्टर, प्रतीक्षा समय, फीस और अस्पताल के समय के बारे में जानकारी दे सकता हूं।"
  },
  
  marathi: {
    // App
    appTitle: "🏥 एआय रुग्णालय अपॉइंटमेंट",
    booking: "बुकिंग",
    doctors: "डॉक्टर",
    queue: "रांग",
    admin: "प्रशासक",
    
    // Booking Form
    bookAppointment: "अपॉइंटमेंट बुक करा",
    patientName: "रुग्णाचे नाव",
    age: "वय",
    phone: "फोन नंबर",
    symptoms: "लक्षणे",
    selectDoctor: "डॉक्टर निवडा",
    bookNow: "आता बुक करा",
    
    // Doctor Availability
    available: "उपलब्ध",
    unavailable: "अनुपलब्ध",
    doctor: "डॉक्टर",
    specialty: "वैशिष्ट्य",
    
    // Queue
    tokenNumber: "टोकन क्रमांक",
    waitingTime: "प्रतीक्षा वेळ",
    estimatedWait: "अंदाजित प्रतीक्षा वेळ",
    sendSMS: "एसएमएस पाठवा",
    smsSent: "एसएमएस यशस्वीरित्या पाठवला!",
    
    // Admin
    adminDashboard: "प्रशासक डॅशबोर्ड",
    totalPatients: "एकूण रुग्ण",
    waiting: "प्रतीक्षेत",
    completed: "पूर्ण",
    actions: "क्रिया",
    markComplete: "पूर्ण करा",
    
    // Chatbot
    chatbotGreeting: "नमस्कार! मी तुमचा एआय आरोग्य सहाय्यक आहे. मी तुम्हाला कशी मदत करू शकते?",
    chatbotAppointment: "अपॉइंटमेंट बुक करण्यासाठी, बुकिंग विभागात जा आणि डॉक्टर निवडा.",
    chatbotWaitTime: "सध्याची प्रतीक्षा वेळ {time} मिनिटे आहे.",
    chatbotDoctor: "आमच्याकडे जनरल मेडिसिन, कार्डिओलॉजी, पेडियाट्रिक्स, ऑर्थोपेडिक्स आणि डर्मेटोलॉजीचे डॉक्टर आहेत.",
    chatbotFees: "सरकारी रुग्णालय सेवा अनुदानित आहेत. सामान्य ओपीडी सल्ला ₹10-50 आहे.",
    chatbotTimings: "रुग्णालय ओपीडी वेळ: सोमवार ते शनिवार, सकाळी ९:०० ते दुपारी २:००.",
    chatbotDefault: "मी तुम्हाला अपॉइंटमेंट, डॉक्टर, प्रतीक्षा वेळ, फी आणि रुग्णालयाच्या वेळेबद्दल मदत करू शकतो."
  }
};

export default translations;