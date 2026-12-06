/**
 * Dual-language (`he-IL` song title -> `en-US` scale) TTS helper for live saxophone retrieval ("אימון שליפות").
 *
 * Part 1: Speaks the Hebrew song title using `he-IL`.
 * Part 2: Immediately on `onend`, speaks the target scale using literal English note letters
 *         (`A minor`, `B flat major`, `F sharp minor`, `D Hijaz`, `G Phrygian`) in `en-US`
 *         so root `A` is always pronounced cleanly on both desktop and Android/iOS.
 */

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

let activeSpeechToken = 0;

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

export function formatCueForSpeech(item, saxMode = 'concert') {
  if (!item) return { songPhrase: '', scalePhrase: '' };
  const targetScaleStr =
    saxMode === 'eb'
      ? item.info.ebWritten
      : saxMode === 'bb'
      ? item.info.bbWritten
      : item.scale;

  return {
    songPhrase: formatSongForSpeech(item.song),
    scalePhrase: formatScaleForSpeech(targetScaleStr, item.categoryId),
  };
}

export function cancelScaleSpeech() {
  activeSpeechToken += 1;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakRetrievalScale(item, saxMode = 'concert') {
  if (!item || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  const { songPhrase, scalePhrase } = formatCueForSpeech(item, saxMode);
  if (!songPhrase && !scalePhrase) return;

  // Invalidate any previously queued onend callback before cancelling
  activeSpeechToken += 1;
  const myToken = activeSpeechToken;

  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  const heVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('he'));
  const enVoice =
    voices.find((v) => v.lang && v.lang.toLowerCase() === 'en-us') ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));

  const speakScalePart = () => {
    if (myToken !== activeSpeechToken || !scalePhrase) return;
    const scaleUtterance = new SpeechSynthesisUtterance(scalePhrase);
    scaleUtterance.lang = enVoice ? enVoice.lang : 'en-US';
    if (enVoice) {
      scaleUtterance.voice = enVoice;
    }
    scaleUtterance.rate = 0.95;
    scaleUtterance.pitch = 1.0;
    scaleUtterance.volume = 1.0;
    window.speechSynthesis.speak(scaleUtterance);
  };

  if (songPhrase) {
    const songUtterance = new SpeechSynthesisUtterance(songPhrase);
    songUtterance.lang = 'he-IL';
    if (heVoice) {
      songUtterance.voice = heVoice;
    }
    songUtterance.rate = 0.95;
    songUtterance.pitch = 1.0;
    songUtterance.volume = 1.0;
    songUtterance.onend = () => speakScalePart();
    songUtterance.onerror = () => speakScalePart();
    window.speechSynthesis.speak(songUtterance);
  } else {
    speakScalePart();
  }
}
