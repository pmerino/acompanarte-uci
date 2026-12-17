import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import common from './locales/es/common.json';
import conditions from './locales/es/conditions.json';
import devices from './locales/es/devices.json';
import info from './locales/es/info.json';
import help from './locales/es/help.json';
import social from './locales/es/social.json';
import glossary from './locales/es/glossary.json';
import faq from './locales/es/faq.json';
import emergency from './locales/es/emergency.json';
import emotional from './locales/es/emotional.json';
import safety from './locales/es/safety.json';
import feedback from './locales/es/feedback.json';

import commonEn from './locales/en/common.json';
import conditionsEn from './locales/en/conditions.json';
import devicesEn from './locales/en/devices.json';
import infoEn from './locales/en/info.json';
import helpEn from './locales/en/help.json';
import socialEn from './locales/en/social.json';
import glossaryEn from './locales/en/glossary.json';
import faqEn from './locales/en/faq.json';
import emergencyEn from './locales/en/emergency.json';
import emotionalEn from './locales/en/emotional.json';
import safetyEn from './locales/en/safety.json';
import feedbackEn from './locales/en/feedback.json';

const LANGUAGE_KEY = '@acompanarte_language';

const resources = {
  es: {
    common,
    conditions,
    devices,
    info,
    help,
    social,
    glossary,
    faq,
    emergency,
    emotional,
    safety,
    feedback,
  },
  en: {
    common: commonEn,
    conditions: conditionsEn,
    devices: devicesEn,
    info: infoEn,
    help: helpEn,
    social: socialEn,
    glossary: glossaryEn,
    faq: faqEn,
    emergency: emergencyEn,
    emotional: emotionalEn,
    safety: safetyEn,
    feedback: feedbackEn,
  },
};

export async function initI18n() {
  let savedLanguage: string | null = null;
  try {
    savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
  } catch {}

  const deviceLocale = getLocales()[0]?.languageCode ?? 'es';
  const language = savedLanguage || (deviceLocale === 'en' ? 'en' : 'es');

  await i18next.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: 'es',
    ns: ['common', 'conditions', 'devices', 'info', 'help', 'social', 'glossary', 'faq', 'emergency', 'emotional', 'safety', 'feedback'],
    defaultNS: 'common',
    interpolation: {
      escapeValue: false,
    },
    compatibilityJSON: 'v4',
  });
}

export async function changeLanguage(lng: string) {
  await i18next.changeLanguage(lng);
  try {
    await AsyncStorage.setItem(LANGUAGE_KEY, lng);
  } catch {}
}

export default i18next;
