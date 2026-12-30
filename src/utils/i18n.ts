export type AppLanguage = 'en' | 'ta' | 'hi';

export const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    appTitle: 'Hinata — Smarter Solar. Brighter Tomorrow.',
    hubTitle: 'Master Centerline Hub',
    commandPlaceholder: 'Jump to portal, module, or metric...',
    registerPortal: 'Register Portal',
    signOut: 'Sign Out',
    complianceCenter: 'GIGW v2.0 Compliance & Policies',
    privacyBoundaries: 'My Data Privacy Boundaries',
    activeRole: 'Active Executive Role',
    notifications: 'Notifications & Approvals',
  },
  ta: {
    appTitle: 'Hinata — ஸ்மார்ட் சோலார். பிரகாசமான நாளை.',
    hubTitle: 'முதன்மை மைய மையம்',
    commandPlaceholder: 'போர்டல், தொகுதி அல்லது அளவீட்டிற்குச் செல்லவும்...',
    registerPortal: 'புதிய போர்டல் பதிவு',
    signOut: 'வெளியேறு',
    complianceCenter: 'GIGW v2.0 இணக்கம் & கொள்கைகள்',
    privacyBoundaries: 'எனது தரவு தனியுரிமை வரம்புகள்',
    activeRole: 'செயலில் உள்ள நிர்வாகப் பங்கு',
    notifications: 'அறிவிப்புகள் & ஒப்புதல்கள்',
  },
  hi: {
    appTitle: 'Hinata — स्मार्ट सोलर। उज्जवल कल।',
    hubTitle: 'मास्टर सेंटरलाइन हब',
    commandPlaceholder: 'पोर्टल, मॉड्यूल या मेट्रिक पर जाएं...',
    registerPortal: 'पोर्टल पंजीकृत करें',
    signOut: 'साइन आउट',
    complianceCenter: 'GIGW v2.0 अनुपालन और नीतियां',
    privacyBoundaries: 'मेरी डेटा गोपनीयता सीमाएँ',
    activeRole: 'सक्रिय कार्यकारी भूमिका',
    notifications: 'सूचनाएं और स्वीकृतियां',
  },
};
