/**
 * 40-Song Live Retrieval ("אימון שליפות") Dataset & Strict Unique-Song Balanced Generator.
 * 4 modal categories: Minor (29), Major (2), Hijaz (5), Phrygian (4).
 *
 * STRICT INVARIANT: Every generated session contains ZERO duplicate songs.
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
 * without EVER exceeding each category's unique song cap.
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
 * Generate a strictly duplicate-free shuffled retrieval setlist.
 *
 * - `distributionMode === 'all40'`: All 40 unique songs (29 minor, 2 major, 5 hijaz, 4 phrygian), each once.
 * - `distributionMode === 'weighted'`:
 *     • H = 0%: 0 Hijaz + all 35 other unique songs (each once).
 *     • H = 100%: ONLY the 5 unique Hijaz songs (each once).
 *     • 0 < H < 100%: Respects hard caps per category (max 5 hijaz, 2 major, 4 phrygian, 29 minor)
 *       so NO song ever repeats, while matching the target Hijaz percentage as closely as possible
 *       and splitting the remaining (100 - H)% equally among minor, major, and phrygian.
 */
export function generateRetrievalSetlist({
  hijazPercent = 25,
  distributionMode = 'all40', // 'all40' (default) | 'weighted'
}) {
  const maxHijaz = SONG_CATEGORIES.hijaz.songs.length; // 5
  const maxNonHijaz =
    SONG_CATEGORIES.minor.songs.length +
    SONG_CATEGORIES.major.songs.length +
    SONG_CATEGORIES.phrygian.songs.length; // 35

  let counts;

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
        hijaz: maxHijaz,
        minor: 0,
        major: 0,
        phrygian: 0,
      };
    } else if (h <= (maxHijaz / (maxHijaz + maxNonHijaz)) * 100) {
      // Below natural 12.5% share: keep all 35 non-Hijaz songs and scale Hijaz count down (1..5)
      const hijazCount = Math.max(
        1,
        Math.min(maxHijaz, Math.round((maxNonHijaz * h) / (100 - h)))
      );
      counts = {
        hijaz: hijazCount,
        minor: SONG_CATEGORIES.minor.songs.length,
        major: SONG_CATEGORIES.major.songs.length,
        phrygian: SONG_CATEGORIES.phrygian.songs.length,
      };
    } else {
      // Above natural 12.5% share: use all 5 unique Hijaz songs and scale non-Hijaz count to match H%
      const nonHijazTarget = Math.min(
        maxNonHijaz,
        Math.max(1, Math.round((maxHijaz * (100 - h)) / h))
      );
      const nonHijazCounts = distributeNonHijazFairly(nonHijazTarget);
      counts = {
        hijaz: maxHijaz,
        ...nonHijazCounts,
      };
    }
  }

  const items = [];
  const batchSeed = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  let seq = 0;

  for (const catId of ['minor', 'major', 'hijaz', 'phrygian']) {
    const count = counts[catId];
    if (count <= 0) continue;

    const cat = SONG_CATEGORIES[catId];
    // Strict unique slice (count <= cat.songs.length is guaranteed)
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

  return {
    items: shuffleArray(items),
    counts,
  };
}
