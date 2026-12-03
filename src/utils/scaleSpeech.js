/**
 * Spoken Hebrew (`he-IL`) TTS helper for live saxophone scale announcements.
 * Uses browser native `window.speechSynthesis` (100% offline-capable, zero dependencies).
 */

const HEBREW_NOTE_ROOTS = {
  A: 'אֵיי',
  B: 'בִּי',
  C: 'סִי',
  D: 'דִּי',
  E: 'אִי',
  F: 'אֶף',
  G: "גִ'י",
};

export function formatScaleForSpeech(rawScale, categoryId) {
  if (!rawScale) return '';
  // Strip any parenthetical mode tag (e.g. "B (חיג'אז)" -> "B")
  const cleaned = rawScale.replace(/\s*\([^)]*\)\s*/g, '').trim();

  // Match root note (A-G), optional accidental (#, ♯, b, ♭), optional trailing 'm'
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

export function cancelScaleSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakRetrievalScale(item, saxMode = 'concert') {
  if (!item || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  const targetScaleStr =
    saxMode === 'eb'
      ? item.info.ebWritten
      : saxMode === 'bb'
      ? item.info.bbWritten
      : item.scale;

  const phrase = formatScaleForSpeech(targetScaleStr, item.categoryId);
  if (!phrase) return;

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(phrase);
  utterance.lang = 'he-IL';
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const heVoice = voices.find(
    (v) => v.lang && v.lang.toLowerCase().startsWith('he')
  );
  if (heVoice) {
    utterance.voice = heVoice;
  }

  window.speechSynthesis.speak(utterance);
}
