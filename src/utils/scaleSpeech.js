/**
 * Single-Voice Israeli Hebrew (`he-IL`) TTS helper for live saxophone retrieval ("אימון שליפות").
 * Preloads & caches the best Hebrew voice on module load for zero desktop latency,
 * and uses `"A."` inside `he-IL` so both Android Google Hebrew TTS and Windows Hebrew TTS
 * pronounce the letter A cleanly without collapsing into "אי" (E).
 */

const HEBREW_NOTE_ROOTS = {
  A: 'A.',
  B: 'בִּי',
  C: 'סִי',
  D: 'דִּי',
  E: 'אִי',
  F: 'אֶף',
  G: "גִ'י",
};

const SONG_SPEECH_OVERRIDES = {
  'אי אי אי אי (עוווד ישמע)': 'עוֹד יִשָּׁמַע',
  'שמח תשמח(תיניניני)': 'שַׂמֵּחַ תְּשַׂמַּח',
  '4 בבות': 'אַרְבַּע בָּבוֹת',
  'ניגון הבעש"ט': 'נִיגּוּן הַבַּעַל שֵׁם טוֹב',
  'ממקומך קדושה': 'מִמְּקוֹמְךָ קְדוּשָּׁה',
  'ממקומך רמת גן': 'מִמְּקוֹמְךָ רָמַת גַּן',
  'אם אשכחך(שוואקי)': 'אִם אֶשְׁכָּחֵךְ',
  'אם אשכחך סעודה שלישית': 'אִם אֶשְׁכָּחֵךְ סְעוּדָה שְׁלִישִׁית',
  'אשת חיל(שוואקי)': 'אֵשֶׁת חַיִל',
  'ברכת כלה(שוואקי)': 'בִּרְכַּת כַּלָּה',
  'בואי בשלום(שוואקי)': 'בּוֹאִי בְּשָׁלוֹם',
};

let cachedHebrewVoice = null;

function refreshCachedHebrewVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return cachedHebrewVoice;

  const heVoices = voices.filter(
    (v) => v.lang && v.lang.toLowerCase().startsWith('he')
  );
  if (heVoices.length === 0) return null;

  cachedHebrewVoice =
    heVoices.find((v) => /google|microsoft|asaf|hila|avri/i.test(v.name)) ||
    heVoices.find((v) => v.lang.toLowerCase() === 'he-il') ||
    heVoices[0];

  return cachedHebrewVoice;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshCachedHebrewVoice();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', refreshCachedHebrewVoice);
  } else {
    window.speechSynthesis.onvoiceschanged = refreshCachedHebrewVoice;
  }
}

export function formatSongForSpeech(rawTitle) {
  if (!rawTitle) return '';
  if (SONG_SPEECH_OVERRIDES[rawTitle]) {
    return SONG_SPEECH_OVERRIDES[rawTitle];
  }

  return rawTitle
    .replace(/\s*\((חיג'אז|מינור|פריג'י|מז'ור)\)\s*/g, ' ')
    .replace(/(^|\s)ה'(?=\s|$)/g, '$1הַשֵּׁם')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatScaleForSpeech(rawScale, categoryId) {
  if (!rawScale) return '';
  const cleaned = rawScale.replace(/\s*\([^)]*\)\s*/g, '').trim();

  const match = cleaned.match(/^([A-Ga-g])([#♯b♭]?)(m?)$/);
  if (!match) return cleaned;

  const root = HEBREW_NOTE_ROOTS[match[1].toUpperCase()] || match[1].toUpperCase();
  const accRaw = match[2];
  const accWord =
    accRaw === '#' || accRaw === '♯'
      ? ' דִיאֶז'
      : accRaw === 'b' || accRaw === '♭'
      ? ' בֶּמוֹל'
      : '';

  let modeWord = "מָז'וֹר";
  if (categoryId === 'hijaz') {
    modeWord = "חִיגָ'אז";
  } else if (categoryId === 'phrygian') {
    modeWord = 'פְרִיגִי';
  } else if (categoryId === 'minor' || match[3] === 'm') {
    modeWord = 'מִינוֹר';
  }

  return `${root}${accWord} ${modeWord}`;
}

export function formatCueForSpeech(item, saxMode = 'concert') {
  if (!item) return '';
  const targetScaleStr =
    saxMode === 'eb'
      ? item.info.ebWritten
      : saxMode === 'bb'
      ? item.info.bbWritten
      : item.scale;

  const songPart = formatSongForSpeech(item.song);
  const scalePart = formatScaleForSpeech(targetScaleStr, item.categoryId);

  if (songPart && scalePart) {
    return `${songPart}, ${scalePart}`;
  }
  return songPart || scalePart;
}

export function cancelScaleSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakRetrievalScale(item, saxMode = 'concert') {
  if (!item || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  const phrase = formatCueForSpeech(item, saxMode);
  if (!phrase) return;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(phrase);
  utterance.lang = 'he-IL';
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const voice = cachedHebrewVoice || refreshCachedHebrewVoice();
  if (voice) {
    utterance.voice = voice;
  }

  window.speechSynthesis.speak(utterance);
}
