import type { LanguageCode } from '../types';

export const LANGUAGES: Array<{ code: LanguageCode; label: string; nativeLabel: string }> = [
  { code: 'zh', label: 'Chinese', nativeLabel: '中文' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ms', label: 'Malay', nativeLabel: 'Bahasa Melayu' },
];

const dictionary: Record<LanguageCode, Record<string, string>> = {
  en: {
    '你好': 'Hi',
    '这个价格可以便宜一点吗': 'Could you lower the price a little?',
    '你好，请问这个还在吗': 'Hi, is this still available?',
    '可以在哪里见面': 'Where can we meet?',
    '下午4点后可以在图书馆附近见面吗': 'Can we meet near the library after 4 pm?',
    'boleh kurang sikit': 'Could you lower the price a little?',
    'barang ini masih ada': 'Is this item still available?',
    'boleh jumpa di mana': 'Where can we meet?',
    'can meet near the library after 4 pm?': 'Can meet near the library after 4 pm?',
  },
  ms: {
    '你好': 'Hai',
    '这个价格可以便宜一点吗': 'Boleh kurangkan harga sedikit?',
    '你好，请问这个还在吗': 'Hai, barang ini masih ada?',
    '可以在哪里见面': 'Boleh jumpa di mana?',
    '下午4点后可以在图书馆附近见面吗': 'Boleh jumpa dekat perpustakaan selepas pukul 4 petang?',
    'could you lower the price a little?': 'Boleh kurangkan harga sedikit?',
    'is this item still available?': 'Barang ini masih ada?',
    'where can we meet?': 'Boleh jumpa di mana?',
    'can meet near the library after 4 pm?': 'Boleh jumpa dekat perpustakaan selepas pukul 4 petang?',
    'yes, still available. it has a few highlights.': 'Ya, masih ada. Ada beberapa tanda highlight.',
  },
  zh: {
    hai: '你好',
    hi: '你好',
    'boleh kurang sikit': '可以便宜一点吗？',
    'barang ini masih ada': '这个商品还在吗？',
    'boleh jumpa di mana': '可以在哪里见面？',
    'could you lower the price a little?': '这个价格可以便宜一点吗？',
    'is this item still available?': '这个商品还在吗？',
    'where can we meet?': '可以在哪里见面？',
    'can meet near the library after 4 pm?': '下午 4 点后可以在图书馆附近见面吗？',
    'yes, still available. it has a few highlights.': '还在，有几处划线。',
  },
};

const normalizeDictionaryKey = (text: string) => text.trim().toLowerCase().replace(/[。！？!?.,，]+$/u, '');

export function getLanguageName(language: LanguageCode) {
  return LANGUAGES.find((item) => item.code === language)?.nativeLabel ?? language;
}

export function detectLanguage(text: string): LanguageCode {
  const normalized = text.toLowerCase();

  if (/[\u3400-\u9fff]/.test(text)) {
    return 'zh';
  }

  const malaySignals = [
    'boleh',
    'saya',
    'awak',
    'barang',
    'masih',
    'ada',
    'harga',
    'kurang',
    'jumpa',
    'dekat',
    'terima kasih',
  ];

  if (malaySignals.some((signal) => normalized.includes(signal))) {
    return 'ms';
  }

  return 'en';
}

export function translateMessage(text: string, targetLanguage: LanguageCode) {
  const sourceLanguage = detectLanguage(text);

  if (sourceLanguage === targetLanguage) {
    return text;
  }

  const normalized = normalizeDictionaryKey(text);
  const translated = dictionary[targetLanguage][normalized];

  if (translated) {
    return translated;
  }

  return `[${getLanguageName(targetLanguage)} translation preview] ${text}`;
}

export function polishMessage(text: string, targetLanguage: LanguageCode) {
  const trimmed = text.trim();

  if (!trimmed) {
    return '';
  }

  const translated = translateMessage(trimmed, targetLanguage);
  const translatedInTargetLanguage = !translated.startsWith('[');
  const baseText = translatedInTargetLanguage ? translated : trimmed;
  const baseWithoutEnding = baseText.trim().replace(/[。！？!?.,，]+$/u, '');

  if (baseText.length <= 12 && translatedInTargetLanguage) {
    return baseText;
  }

  if (targetLanguage === 'zh') {
    return `你好，请问${baseWithoutEnding}？谢谢。`;
  }

  if (targetLanguage === 'ms') {
    return `Hai, ${baseWithoutEnding}. Terima kasih.`;
  }

  const first = baseWithoutEnding.charAt(0).toUpperCase() + baseWithoutEnding.slice(1);
  return `Hi, ${first}. Thank you.`;
}
