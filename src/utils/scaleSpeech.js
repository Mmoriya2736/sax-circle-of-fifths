/**
 * Spoken English TTS helper for live saxophone scale announcements.
 * Uses browser native `window.speechSynthesis` (100% offline-capable, zero dependencies).
 */

export function formatScaleForSpeech(rawScale, categoryId) {
  if (!rawScale) return '';
  // Strip any Hebrew mode tag in parentheses (e.g. "B (חיג'אז)" -> "B")
  const cleaned = rawScale.replace(/\s*\([^)]*\)\s*/g, '').trim();

  // Match root note (A-G), optional accidental (#, ♯, b, ♭), optional trailing 'm'
  const match = cleaned.match(/^([A-Ga-g])([#♯b♭]?)(m?)$/);
  if (!match) return cleaned;

  const root = match[1].toUpperCase();
  const accRaw = match[2];
  const accWord =
    accRaw === '#' || accRaw === '♯'
      ? ' sharp'
      : accRaw === 'b' || accRaw === '♭'
      ? ' flat'
      : '';

  let modeWord = 'major';
  if (categoryId === 'hijaz') {
    modeWord = 'Hijaz';
  } else if (categoryId === 'phrygian') {
    modeWord = 'Phrygian';
  } else if (categoryId === 'minor' || match[3] === 'm') {
    modeWord = 'minor';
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
  utterance.lang = 'en-US';
  utterance.rate = 0.95;
  utterance.pitch = 1.0;
  utterance.volume = 1.0;
  window.speechSynthesis.speak(utterance);
}
