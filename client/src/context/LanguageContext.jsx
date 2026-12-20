import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  en: {
    shopPortal: "Shop Portal",
    newEntry: "New Mobile Registration",
    dashboard: "Shop Dashboard",
    myEntries: "Registered Mobiles",
    myEmployees: "Manage Staff",
    logout: "Log Out",
    welcome: "Welcome",
    todayEntries: "Today's Entries",
    monthEntries: "This Month",
    totalEntries: "Total Mobiles Registered",
    imei1Label: "Primary IMEI 1 (15 Digits)",
    imei2Label: "Secondary IMEI 2 (Optional)",
    brandLabel: "Brand",
    modelLabel: "Model Name / Number",
    colorLabel: "Color",
    typeLabel: "Transaction Type",
    buyFromPerson: "Buy from Citizen",
    sellToPerson: "Sell to Citizen",
    newStock: "New Stock Arrival",
    repairReceived: "Repair Received",
    personNameLabel: "Citizen Full Name",
    personCnicLabel: "Citizen CNIC (13 Digits)",
    personPhoneLabel: "Citizen Mobile Number",
    priceLabel: "Price (PKR)",
    notesLabel: "Notes / Description",
    submitButton: "Save Mobile Registration",
    submitting: "Registering Device...",
    entrySavedSuccess: "Entry saved successfully.",
    recentEntries: "Recent Registrations",
    searchPlaceholder: "Search by IMEI, Name, or Phone...",
    statusActive: "Active",
    statusSuspended: "Suspended",
    statusBlocked: "Blocked",
    changePassword: "Change Password"
  },
  ur: {
    shopPortal: "دکان پورٹل",
    newEntry: "نیا موبائل درج کریں",
    dashboard: "ڈیش بورڈ",
    myEntries: "رجسٹرڈ شدہ موبائلز",
    myEmployees: "اسٹاف کا انتظام",
    logout: "لاگ آؤٹ",
    welcome: "خوش آمدید",
    todayEntries: "آج کے اندراجات",
    monthEntries: "اس ماہ کے اندراجات",
    totalEntries: "کل رجسٹرڈ موبائلز",
    imei1Label: "پرائمری آئی ایم ای آئی (15 ہندسے)",
    imei2Label: "دوسرا آئی ایم ای آئی (اختیاری)",
    brandLabel: "موبائل کمپنی (برانڈ)",
    modelLabel: "ماڈل کا نام",
    colorLabel: "رنگ",
    typeLabel: "لین دین کی قسم",
    buyFromPerson: "شہری سے موبائل خریدا",
    sellToPerson: "شہری کو موبائل بیچا",
    newStock: "نیا اسٹاک وصول ہوا",
    repairReceived: "مرمت کیلئے وصول ہوا",
    personNameLabel: "شہری کا مکمل نام",
    personCnicLabel: "شہری کا شناختی کارڈ نمبر",
    personPhoneLabel: "شہری کا موبائل نمبر",
    priceLabel: "رقم (روپے)",
    notesLabel: "اضافی تفصیلات / حالت",
    submitButton: "موبائل اندراج محفوظ کریں",
    submitting: "محفوظ ہو رہا ہے...",
    entrySavedSuccess: "اندراج کامیابی سے محفوظ ہو گیا ہے۔",
    recentEntries: "حالیہ اندراجات",
    searchPlaceholder: "آئی ایم ای آئی، نام، یا فون سے تلاش کریں...",
    statusActive: "فعال",
    statusSuspended: "معطل",
    statusBlocked: "بلاک",
    changePassword: "پاس ورڈ تبدیل کریں"
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('smts-lang') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('smts-lang', lang);
  }, [lang]);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ur' : 'en'));
  };

  const t = (key) => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  const isRTL = lang === 'ur';

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
