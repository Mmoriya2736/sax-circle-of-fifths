/**
 * 40-Song Live Retrieval ("אימון שליפות") Dataset & Dual-Mode Balanced Generator.
 *
 * Mode A (`all40`, default):
 *   All 40 unique songs (29 minor, 2 major, 5 hijaz, 4 phrygian), each strictly ONCE.
 *
 * Mode B (`weighted`, custom Hijaz % slider 0%-100%):
 *   - Non-Hijaz songs (minor, major, phrygian) NEVER repeat within a round.
 *   - Hijaz songs CAN repeat across the session to hit the target H%, but every
 *     repeat of a Hijaz song is guaranteed to use a DIFFERENT Hijaz scale (using a
 *     randomized Latin-rectangle pairing across all 6 Hijaz scales).
 *   - No song ever changes its native modal category.
 */

export const SONG_CATEGORIES = {
  minor: {
    id: 'minor',
    label: 'מינור',
    modeTag: null,
    allowedScales: ['Gm', 'Em', 'Am', 'Dm', 'Cm', 'Fm', 'Bm'],
    songs: [
      'אשר ברא',
      'בורא עולם',
      'אשר ברא - מזמור שיר',
      'עוד ישמע קלאסי',
      'מהרה (מינור)',
      'הטוב הטוב',
      'בואי בשלום',
      'בואי כלה',
      'כיצד מרקדים',
      'אשת חיל',
      'מזמור לתודה',
      'ועל הכל',
      'הצמח צדק',
      'והראנו',
      'בנה ביתך',
      'ותבנהו מהרה',
      'לעורר ליבי/כי אורך ימים',
      'בואו שעריו',
      "ברוך ה'",
      'אי אי אי אי (עוווד ישמע)',
      'ימים על ימי מלך',
      'ובכן צדיקים רמת גן',
      'אחד יחיד',
      'לפיכך',
      'זכור אהבת קדומים',
      'אהללה',
      'אנת הוא זן',
      "ה' יתברך",
      'יה הרם לחתן',
    ],
  },
  major: {
    id: 'major',
    label: "מז'ור",
    modeTag: null,
    allowedScales: ['C', 'G', 'F', 'Bb', 'D', 'A', 'Eb'],
    songs: [
      'מהרה מהרה',
      'שמח תשמח(תיניניני)',
    ],
  },
  hijaz: {
    id: 'hijaz',
    label: "חיג'אז",
    modeTag: "(חיג'אז)",
    allowedScales: ['D', 'G', 'E', 'F', 'A', 'C'],
    songs: [
      "מהרה (חיג'אז)",
      'ישיש עלייך',
      'והריקותי',
      'מחשבות טובות',
      'הי צמאה',
    ],
  },
  phrygian: {
    id: 'phrygian',
    label: "פריג'י",
    modeTag: "(פריג'י)",
    allowedScales: ['Gm', 'Dm', 'Am', 'Em', 'Fm', 'Cm'],
    songs: [
      'אעופה אשכונה',
      'הלילה הלילה',
      'עוד ישמע מזרחי',
      'ישמח חתני',
    ],
  },
};

export const QUIET_SONG_CATEGORIES = {
  minor: {
    id: 'minor',
    label: 'מינור',
    modeTag: null,
    allowedScales: ['Gm', 'Em', 'Am', 'Dm', 'Cm', 'Fm', 'Bm'],
    songs: [
      "ניגון ברדיצ'ב",
      'ניגון הבעש"ט',
      'שערי שמיים',
      'התנערי',
      'יהי שלום',
      'ממקומך קדושה',
      'ממקומך רמת גן',
      'אלי אתה',
      'תתן אחרית',
      'אם אשכחך(שוואקי)',
      'אם אשכחך סעודה שלישית',
      'אהבת עולם',
      'לב טהור',
      'השבעתי',
    ],
  },
  major: {
    id: 'major',
    label: "מז'ור",
    modeTag: null,
    allowedScales: ['C', 'G', 'F', 'Bb', 'D', 'A', 'Eb'],
    songs: [
      'ניגון חופה',
      'אשת חיל(שוואקי)',
      'ברכת כלה(שוואקי)',
      'בואי בשלום(שוואקי)',
      'אחותנו',
    ],
  },
  hijaz: {
    id: 'hijaz',
    label: "חיג'אז",
    modeTag: "(חיג'אז)",
    allowedScales: ['D', 'G', 'E', 'F', 'A', 'C'],
    songs: ['4 בבות'],
  },
};

const SCALE_META = {
  C: { sig: '0', eb: 'A', bb: 'D' },
  G: { sig: '1♯', eb: 'E', bb: 'A' },
  D: { sig: '2♯', eb: 'B', bb: 'E' },
  A: { sig: '3♯', eb: 'F♯', bb: 'B' },
  E: { sig: '4♯', eb: 'C♯', bb: 'F♯' },
  F: { sig: '1♭', eb: 'D', bb: 'G' },
  Bb: { sig: '2♭', eb: 'G', bb: 'C' },
  Eb: { sig: '3♭', eb: 'C', bb: 'F' },
  Am: { sig: '0', eb: 'F♯m', bb: 'Bm' },
  Em: { sig: '1♯', eb: 'C♯m', bb: 'F♯m' },
  Bm: { sig: '2♯', eb: 'G♯m', bb: 'C♯m' },
  Dm: { sig: '1♭', eb: 'Bm', bb: 'Em' },
  Gm: { sig: '2♭', eb: 'Em', bb: 'Am' },
  Cm: { sig: '3♭', eb: 'Am', bb: 'Dm' },
  Fm: { sig: '4♭', eb: 'Dm', bb: 'Gm' },
};

const HIJAZ_SIGNATURE_HINT = {
  D: 'B♭, E♭, F♯',
  G: 'A♭, B♮, E♭',
  E: 'F♮, G♯',
  F: 'G♭, A♮, B♭, D♭, E♭',
  A: 'B♭, C♯',
  C: 'D♭, E♮, A♭, B♭',
};

const PHRYGIAN_SIGNATURE_HINT = {
  Gm: 'B♭, E♭, A♭',
  Dm: 'B♭, E♭',
  Am: 'B♭',
  Em: 'ללא סימנים (0)',
  Fm: 'B♭, E♭, A♭, D♭, G♭',
  Cm: 'B♭, E♭, A♭, D♭',
};

export function getRetrievalScaleInfo(scale, categoryId) {
  const base = SCALE_META[scale] || { sig: '—', eb: scale, bb: scale };
  const modeTag = SONG_CATEGORIES[categoryId]?.modeTag || null;

  let sigHint = base.sig;
  if (categoryId === 'hijaz') {
    sigHint = HIJAZ_SIGNATURE_HINT[scale] || base.sig;
  } else if (categoryId === 'phrygian') {
    sigHint = PHRYGIAN_SIGNATURE_HINT[scale] || base.sig;
  }

  return {
    scale,
    modeTag,
    sigHint,
    ebWritten: modeTag ? `${base.eb} ${modeTag}` : base.eb,
    bbWritten: modeTag ? `${base.bb} ${modeTag}` : base.bb,
  };
}

/**
 * Unbiased Fisher-Yates shuffle.
 */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Round-robin shuffled scale deck so every allowed scale in a category
 * appears an equal (or ±1) number of times.
 */
function drawBalancedScales(allowedScales, count) {
  const result = [];
  while (result.length < count) {
    const batch = shuffleArray(allowedScales);
    for (const s of batch) {
      if (result.length < count) result.push(s);
    }
  }
  return result;
}

/**
 * Fairly distribute `target` unique song slots across non-Hijaz categories
 * without EVER exceeding each category's unique song cap (29 minor, 2 major, 4 phrygian).
 */
function distributeNonHijazFairly(target) {
  const caps = {
    minor: SONG_CATEGORIES.minor.songs.length, // 29
    major: SONG_CATEGORIES.major.songs.length, // 2
    phrygian: SONG_CATEGORIES.phrygian.songs.length, // 4
  };
  const counts = { minor: 0, major: 0, phrygian: 0 };
  const order = shuffleArray(['minor', 'major', 'phrygian']);
  let remaining = Math.min(target, caps.minor + caps.major + caps.phrygian);

  while (remaining > 0) {
    let progressed = false;
    for (const catId of order) {
      if (remaining > 0 && counts[catId] < caps[catId]) {
        counts[catId] += 1;
        remaining -= 1;
        progressed = true;
      }
    }
    if (!progressed) break;
  }

  return counts;
}

/**
 * Build `count` Hijaz (song, scale) pairs using a randomized Latin-rectangle deck.
 * Guarantees:
 * - Every Hijaz song appears equally (±1).
 * - Every Hijaz scale (D, G, E, F, A, C) appears equally (±1).
 * - For up to 30 Hijaz cards (5 songs × 6 scales), NO Hijaz song EVER repeats with the same scale!
 */
function buildHijazPairs(count) {
  const songs = shuffleArray(SONG_CATEGORIES.hijaz.songs); // 5 songs
  const scales = shuffleArray(SONG_CATEGORIES.hijaz.allowedScales); // 6 scales
  const pairs = [];

  for (let round = 0; pairs.length < count; round++) {
    const songOrder = shuffleArray([0, 1, 2, 3, 4]);
    for (const songIdx of songOrder) {
      if (pairs.length >= count) break;
      const scaleIdx = (songIdx + round) % scales.length;
      pairs.push({
        song: songs[songIdx],
        scale: scales[scaleIdx],
      });
    }
  }

  return pairs;
}

/**
 * Generate a shuffled retrieval setlist.
 *
 * - `distributionMode === 'all40'` (Default):
 *     All 40 unique songs (29 minor, 2 major, 5 hijaz, 4 phrygian), each strictly ONCE.
 * - `distributionMode === 'weighted'` (Custom Hijaz %):
 *     • H = 0%: 35 songs (all 35 unique non-Hijaz songs, each once).
 *     • H = 100%: 30 songs (all 5×6 = 30 unique Hijaz song+scale pairs, no back-to-back song repeats).
 *     • 5% <= H <= 95%: 40-song round (hijazCount = min(30, round(40 * H/100)), remaining slots filled
 *       with strictly unique non-Hijaz songs split evenly across minor, major, and phrygian up to 29/2/4).
 */
export function generateRetrievalSetlist({
  hijazPercent = 25,
  distributionMode = 'all40',
}) {
  let counts;
  const CUSTOM_ROUND_SIZE = 40;
  const MAX_UNIQUE_HIJAZ_PAIRS = 30; // 5 Hijaz songs × 6 Hijaz scales

  if (distributionMode === 'all40') {
    counts = {
      minor: SONG_CATEGORIES.minor.songs.length,
      major: SONG_CATEGORIES.major.songs.length,
      hijaz: SONG_CATEGORIES.hijaz.songs.length,
      phrygian: SONG_CATEGORIES.phrygian.songs.length,
    };
  } else {
    const h = Math.max(0, Math.min(100, hijazPercent));
    if (h === 0) {
      counts = {
        hijaz: 0,
        minor: SONG_CATEGORIES.minor.songs.length,
        major: SONG_CATEGORIES.major.songs.length,
        phrygian: SONG_CATEGORIES.phrygian.songs.length,
      };
    } else if (h <= 75) {
      // 5% <= H <= 75%: 40-song round with hijazCount = round(40 * H/100) (2..30)
      const hijazCount = Math.min(
        MAX_UNIQUE_HIJAZ_PAIRS,
        Math.max(1, Math.round((CUSTOM_ROUND_SIZE * h) / 100))
      );
      const nonHijazTarget = CUSTOM_ROUND_SIZE - hijazCount;
      const nonHijazCounts = distributeNonHijazFairly(nonHijazTarget);
      counts = {
        hijaz: hijazCount,
        ...nonHijazCounts,
      };
    } else {
      // 75% < H <= 100%: all 30 unique Hijaz pairs + scaled non-Hijaz count so 30/(30+n) ≈ H%
      const nonHijazTarget =
        h >= 100 ? 0 : Math.round((MAX_UNIQUE_HIJAZ_PAIRS * (100 - h)) / h);
      const nonHijazCounts = distributeNonHijazFairly(nonHijazTarget);
      counts = {
        hijaz: MAX_UNIQUE_HIJAZ_PAIRS,
        ...nonHijazCounts,
      };
    }
  }

  const items = [];
  const batchSeed = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  let seq = 0;

  // 1. Non-Hijaz categories (STRICTLY unique songs, zero duplicates ever)
  for (const catId of ['minor', 'major', 'phrygian']) {
    const count = counts[catId];
    if (count <= 0) continue;

    const cat = SONG_CATEGORIES[catId];
    const pickedSongs = shuffleArray(cat.songs).slice(0, count);
    const pickedScales = drawBalancedScales(cat.allowedScales, count);

    for (let i = 0; i < pickedSongs.length; i++) {
      const scale = pickedScales[i];
      items.push({
        id: `${catId}-${seq++}-${batchSeed}`,
        song: pickedSongs[i],
        categoryId: catId,
        categoryLabel: cat.label,
        scale,
        modeTag: cat.modeTag,
        info: getRetrievalScaleInfo(scale, catId),
      });
    }
  }

  // 2. Hijaz category (unique in all40; different-scale repeats in weighted mode)
  if (counts.hijaz > 0) {
    const cat = SONG_CATEGORIES.hijaz;
    const hijazPairs = buildHijazPairs(counts.hijaz);
    for (const pair of hijazPairs) {
      items.push({
        id: `hijaz-${seq++}-${batchSeed}`,
        song: pair.song,
        categoryId: 'hijaz',
        categoryLabel: cat.label,
        scale: pair.scale,
        modeTag: cat.modeTag,
        info: getRetrievalScaleInfo(pair.scale, 'hijaz'),
      });
    }
  }

  // Shuffle combined list and guarantee no two consecutive cards have the same song name
  const shuffled = shuffleArray(items);
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 1; i < shuffled.length; i++) {
      if (shuffled[i].song === shuffled[i - 1].song) {
        const swapIdx = shuffled.findIndex((cand, idx) => {
          if (idx === i || idx === i - 1) return false;
          const prevOk = idx === 0 || shuffled[idx - 1].song !== shuffled[i].song;
          const nextOk = idx === shuffled.length - 1 || shuffled[idx + 1].song !== shuffled[i].song;
          const targetOk =
            cand.song !== shuffled[i - 1].song &&
            (i === shuffled.length - 1 || cand.song !== shuffled[i + 1].song);
          return prevOk && nextOk && targetOk;
        });
        if (swapIdx !== -1) {
          [shuffled[i], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[i]];
        }
      }
    }
  }

  return {
    items: shuffled,
    counts,
  };
}

/**
 * Generalized randomized Latin-rectangle pairing for any (songs, scales) pool.
 * Guarantees zero duplicate (song, scale) pairs up to songs.length * scales.length.
 */
function buildLatinPairs(songPool, scalePool, count) {
  const songs = shuffleArray(songPool);
  const scales = shuffleArray(scalePool);
  const pairs = [];
  const indices = songs.map((_, i) => i);

  for (let round = 0; pairs.length < count; round++) {
    const songOrder = shuffleArray(indices);
    for (const songIdx of songOrder) {
      if (pairs.length >= count) break;
      const scaleIdx = (songIdx + round) % scales.length;
      pairs.push({
        song: songs[songIdx],
        scale: scales[scaleIdx],
      });
    }
  }
  return pairs;
}

/**
 * Generate a shuffled Quiet/Ballad (`שקט`) retrieval setlist (20 unique songs total).
 *
 * - `distributionMode === 'all20'` (Default):
 *     All 20 unique quiet songs (14 minor, 5 major, 1 hijaz), each strictly ONCE.
 * - `distributionMode === 'weighted'` (Custom Major % slider 0%-100%):
 *     • M = 0%: 0 Major + all 15 unique non-Major songs (14 minor + 1 hijaz) = 15 songs.
 *     • 5% <= M <= 75%: 20-song round (majorCount = round(20 * M/100), remaining unique minor+hijaz).
 *     • 75% < M <= 100%: smoothly scales up to 35 unique (Major song, Major scale) pairs at 100%.
 *     Zero duplicate (song, scale) pairs and no back-to-back same song!
 */
export function generateQuietSetlist({
  majorPercent = 30,
  distributionMode = 'all20',
}) {
  const MAX_MINOR = QUIET_SONG_CATEGORIES.minor.songs.length; // 14
  const MAX_HIJAZ = QUIET_SONG_CATEGORIES.hijaz.songs.length; // 1
  const MAX_NON_MAJOR = MAX_MINOR + MAX_HIJAZ; // 15
  const MAX_UNIQUE_MAJOR_PAIRS =
    QUIET_SONG_CATEGORIES.major.songs.length *
    QUIET_SONG_CATEGORIES.major.allowedScales.length; // 5 * 7 = 35

  let counts;

  if (distributionMode === 'all20' || distributionMode === 'all19') {
    counts = {
      minor: MAX_MINOR,
      major: QUIET_SONG_CATEGORIES.major.songs.length,
      hijaz: MAX_HIJAZ,
    };
  } else {
    const m = Math.max(0, Math.min(100, majorPercent));
    if (m === 0) {
      counts = { major: 0, minor: MAX_MINOR, hijaz: MAX_HIJAZ };
    } else if (m <= 75) {
      const majorCount = Math.max(1, Math.round((20 * m) / 100));
      const nonMajorTarget = Math.min(MAX_NON_MAJOR, 20 - majorCount);
      const hijazCount =
        nonMajorTarget >= 2 ? 1 : nonMajorTarget === 1 && Math.random() < 1 / 15 ? 1 : 0;
      const minorCount = Math.min(MAX_MINOR, nonMajorTarget - hijazCount);
      counts = { major: majorCount, minor: minorCount, hijaz: hijazCount };
    } else if (m >= 100) {
      counts = { major: MAX_UNIQUE_MAJOR_PAIRS, minor: 0, hijaz: 0 };
    } else {
      // Smooth step progression from 80% to 95% up to 35 unique Major pairs
      const stepMap = {
        80: 28,
        85: 30,
        90: 32,
        95: 34,
      };
      const majorCount =
        stepMap[m] || Math.min(MAX_UNIQUE_MAJOR_PAIRS, Math.round(20 + ((m - 75) / 25) * 15));
      const nonMajorTarget = Math.min(
        MAX_NON_MAJOR,
        Math.max(1, Math.round((majorCount * (100 - m)) / m))
      );
      const hijazCount = nonMajorTarget >= 2 ? 1 : 0;
      const minorCount = Math.min(MAX_MINOR, nonMajorTarget - hijazCount);
      counts = { major: majorCount, minor: minorCount, hijaz: hijazCount };
    }
  }

  const items = [];
  const batchSeed = `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  let seq = 0;

  // Non-Major categories (strictly unique songs)
  for (const catId of ['minor', 'hijaz']) {
    const count = counts[catId];
    if (count <= 0) continue;
    const cat = QUIET_SONG_CATEGORIES[catId];
    const pickedSongs = shuffleArray(cat.songs).slice(0, count);
    const pickedScales = drawBalancedScales(cat.allowedScales, count);

    for (let i = 0; i < pickedSongs.length; i++) {
      const scale = pickedScales[i];
      items.push({
        id: `${catId}-${seq++}-${batchSeed}`,
        song: pickedSongs[i],
        categoryId: catId,
        categoryLabel: cat.label,
        scale,
        modeTag: cat.modeTag,
        info: getRetrievalScaleInfo(scale, catId),
      });
    }
  }

  // Major category (unique in all19; Latin-rectangle different-scale pairs in weighted mode)
  if (counts.major > 0) {
    const cat = QUIET_SONG_CATEGORIES.major;
    const majorPairs = buildLatinPairs(cat.songs, cat.allowedScales, counts.major);
    for (const pair of majorPairs) {
      items.push({
        id: `major-${seq++}-${batchSeed}`,
        song: pair.song,
        categoryId: 'major',
        categoryLabel: cat.label,
        scale: pair.scale,
        modeTag: cat.modeTag,
        info: getRetrievalScaleInfo(pair.scale, 'major'),
      });
    }
  }

  // Shuffle combined list and guarantee no two consecutive cards share the same song name
  const shuffled = shuffleArray(items);
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 1; i < shuffled.length; i++) {
      if (shuffled[i].song === shuffled[i - 1].song) {
        const swapIdx = shuffled.findIndex((cand, idx) => {
          if (idx === i || idx === i - 1) return false;
          const prevOk = idx === 0 || shuffled[idx - 1].song !== shuffled[i].song;
          const nextOk = idx === shuffled.length - 1 || shuffled[idx + 1].song !== shuffled[i].song;
          const targetOk =
            cand.song !== shuffled[i - 1].song &&
            (i === shuffled.length - 1 || cand.song !== shuffled[i + 1].song);
          return prevOk && nextOk && targetOk;
        });
        if (swapIdx !== -1) {
          [shuffled[i], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[i]];
        }
      }
    }
  }

  return {
    items: shuffled,
    counts,
  };
}
