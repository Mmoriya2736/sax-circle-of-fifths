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
 *     • H = 0%: 0 Hijaz + all 35 unique non-Hijaz songs (each strictly once).
 *     • H = 100%: 20 Hijaz cards cycling through the 5 Hijaz songs in DIFFERENT Hijaz scales.
 *     • 0 < H < 100%: 30-card session with H% Hijaz (repeats allowed ONLY in different Hijaz scales)
 *       and (100 - H)% split equally across minor, major, and phrygian (strictly NO repeats).
 */
export function generateRetrievalSetlist({
  hijazPercent = 25,
  distributionMode = 'all40',
}) {
  let counts;
  const CUSTOM_ROUND_SIZE = 30;
  const FULL_HIJAZ_SIZE = 20;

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
    } else if (h === 100) {
      counts = {
        hijaz: FULL_HIJAZ_SIZE,
        minor: 0,
        major: 0,
        phrygian: 0,
      };
    } else {
      const hijazCount = Math.max(
        1,
        Math.min(CUSTOM_ROUND_SIZE - 1, Math.round((CUSTOM_ROUND_SIZE * h) / 100))
      );
      const nonHijazTarget = CUSTOM_ROUND_SIZE - hijazCount;
      const nonHijazCounts = distributeNonHijazFairly(nonHijazTarget);
      counts = {
        hijaz: hijazCount,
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

  // Shuffle combined list and separate any consecutive identical Hijaz song names
  const shuffled = shuffleArray(items);
  for (let i = 1; i < shuffled.length; i++) {
    if (shuffled[i].song === shuffled[i - 1].song) {
      const swapIdx = shuffled.findIndex(
        (cand, idx) =>
          idx > i &&
          cand.song !== shuffled[i - 1].song &&
          cand.song !== shuffled[i].song
      );
      if (swapIdx !== -1) {
        [shuffled[i], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[i]];
      }
    }
  }

  return {
    items: shuffled,
    counts,
  };
}
