/**
 * 40-Song Live Retrieval ("אימון שליפות") Dataset & Balanced Random Generator.
 * 4 modal categories: Minor (29), Major (2), Hijaz (5), Phrygian (4).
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

/**
 * Key signature & saxophone transposition metadata for every allowed retrieval scale.
 * Transposition offsets on the Circle of Fifths:
 * - Eb Sax (Alto/Bari): +3 fifths (major 6th up)
 * - Bb Sax (Tenor/Soprano): +2 fifths (major 2nd up)
 */
const SCALE_META = {
  // Major / Hijaz roots
  C: { sig: '0', eb: 'A', bb: 'D' },
  G: { sig: '1♯', eb: 'E', bb: 'A' },
  D: { sig: '2♯', eb: 'B', bb: 'E' },
  A: { sig: '3♯', eb: 'F♯', bb: 'B' },
  E: { sig: '4♯', eb: 'C♯', bb: 'F♯' },
  F: { sig: '1♭', eb: 'D', bb: 'G' },
  Bb: { sig: '2♭', eb: 'G', bb: 'C' },
  Eb: { sig: '3♭', eb: 'C', bb: 'F' },
  // Minor / Phrygian roots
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

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Draw `count` items from `source` using a shuffled round-robin deck so
 * every item appears equally (±1) and no duplicates appear until all items are exhausted.
 */
function drawBalancedDeck(source, count) {
  const result = [];
  while (result.length < count) {
    const batch = shuffleArray(source);
    // Avoid immediate back-to-back repeat across deck boundaries
    if (result.length > 0 && batch.length > 1 && batch[0] === result[result.length - 1]) {
      [batch[0], batch[1]] = [batch[1], batch[0]];
    }
    for (const item of batch) {
      if (result.length < count) {
        result.push(item);
      }
    }
  }
  return result;
}

/**
 * Generate a shuffled retrieval setlist.
 *
 * - If `mode === 'all40'`: includes all 40 unique songs exactly once, with round-robin balanced scales per category.
 * - If `mode === 'weighted'`: allocates `hijazPercent`% to Hijaz, splits `(100 - hijazPercent)`% equally
 *   among Minor, Major, and Phrygian, avoids duplicate songs until category exhaustion,
 *   and assigns allowed scales in a balanced round-robin shuffled order.
 */
export function generateRetrievalSetlist({
  hijazPercent = 25,
  totalSlots = 40,
  distributionMode = 'weighted', // 'weighted' | 'all40'
}) {
  let counts;

  if (distributionMode === 'all40') {
    counts = {
      minor: SONG_CATEGORIES.minor.songs.length,
      major: SONG_CATEGORIES.major.songs.length,
      hijaz: SONG_CATEGORIES.hijaz.songs.length,
      phrygian: SONG_CATEGORIES.phrygian.songs.length,
    };
  } else {
    const clampedH = Math.max(0, Math.min(100, hijazPercent));
    const hijazCount = Math.round((totalSlots * clampedH) / 100);
    const remaining = totalSlots - hijazCount;
    const baseOther = Math.floor(remaining / 3);
    const extra = remaining % 3;

    const otherKeys = shuffleArray(['minor', 'major', 'phrygian']);
    counts = {
      hijaz: hijazCount,
      minor: baseOther,
      major: baseOther,
      phrygian: baseOther,
    };
    for (let i = 0; i < extra; i++) {
      counts[otherKeys[i]] += 1;
    }
  }

  const items = [];
  let seq = 0;

  for (const catId of ['minor', 'major', 'hijaz', 'phrygian']) {
    const count = counts[catId];
    if (count <= 0) continue;

    const cat = SONG_CATEGORIES[catId];
    const pickedSongs = drawBalancedDeck(cat.songs, count);
    const pickedScales = drawBalancedDeck(cat.allowedScales, count);

    for (let i = 0; i < count; i++) {
      const scale = pickedScales[i];
      items.push({
        id: `${catId}-${seq++}-${Date.now()}`,
        song: pickedSongs[i],
        categoryId: catId,
        categoryLabel: cat.label,
        scale,
        modeTag: cat.modeTag,
        info: getRetrievalScaleInfo(scale, catId),
      });
    }
  }

  // Shuffle combined list and lightly separate identical consecutive song names if any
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
