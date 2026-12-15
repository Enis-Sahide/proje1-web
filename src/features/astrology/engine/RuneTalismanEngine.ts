import moment from 'moment-timezone';
import { elderFuthark1 } from '@/data/runes/elderFuthark1';
import { elderFuthark2 } from '@/data/runes/elderFuthark2';
import { elderFuthark3 } from '@/data/runes/elderFuthark3';
import { generateAstrologyChart } from './AstrologyEngine';
import { AstroCity } from './AstrologyConstants';

export const ALL_ELDER_FUTHARK = [...elderFuthark1, ...elderFuthark2, ...elderFuthark3];

export type RuneIntentionType = 'abundance' | 'protection' | 'love_harmony' | 'wisdom_clarity' | 'healing_vitality' | 'victory_career';

export type BindruneWeightTier = 'stafr' | 'dominant' | 'kvistr';

export interface BindruneSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Indices (0 = Kök, 1 = Kalp, 2 = Taç) of formula runes that own or share this stroke */
  owners?: number[];
  /** Authentic Erilaz carving hierarchy: 'stafr' (4.8px), 'dominant' (3.6px), 'kvistr' (2.4px) */
  weightTier?: BindruneWeightTier;
}

export interface RuneItemDetail {
  id: number;
  name: string;
  symbol: string;
  aettName: string;
  element: string;
  stone: string;
  plant: string;
  astrology: string;
  tarot: string;
  meaning: string;
  usage: string;
  ritual: string;
}

export interface BindruneSealItem {
  intention: RuneIntentionType;
  intentionLabel: string;
  title: string;
  formulaNames: [string, string, string];
  formulaSymbols: [string, string, string];
  segments: BindruneSegment[];
  jointNodes: { x: number; y: number }[];
  jointFlowSteps: [string, string, string];
  consecrationGuide: string;
  carryingAdvice: string;
  drawingDoctrine: {
    heading: string;
    rootToCrownRule: string;
    crownToRootMasterRule: string;
    egoInertWarning: string;
    thicknessHierarchyRule: string;
    openFieldNoCircleRule: string;
  };
}

export interface RuneTalismanResult {
  personalInfo: {
    fullName: string;
    birthDate: string;
    birthTime: string;
    cityName: string;
    intention: RuneIntentionType;
    intentionLabel: string;
  };
  birthSolarRune: RuneItemDetail;
  soulLunarRune: RuneItemDetail | null;
  ascendantHourRune: RuneItemDetail | null;
  aettBalance: {
    freyaPercent: number;
    heimdallPercent: number;
    tyrPercent: number;
    dominantAettTitle: string;
    dominantAettSummary: string;
  } | null;
  bindrune: BindruneSealItem | null;
  allBindrunes: BindruneSealItem[] | null;
  isUnlocked: boolean;
}

const INTENTION_CONFIG: Record<RuneIntentionType, { label: string; catalystRuneId: number; titlePrefix: string; advice: string }> = {
  abundance: {
    label: 'Bolluk, Rızık & Maddi Akış',
    catalystRuneId: 1, // Fehu
    titlePrefix: 'Kişisel Bereket ve Rızık Mührü',
    advice: 'Yeşil veya altın tonlu küçük bir parşömene/kağıda, kökten göğe yükselen akışla aşağıdan yukarıya doğru çizip cüzdanınızda veya çalışma masanızda bulundurun.',
  },
  protection: {
    label: 'Psişik Kalkan & Aura Korunması',
    catalystRuneId: 15, // Algiz
    titlePrefix: 'Kişisel Aura Kalkanı ve Korunma Mührü',
    advice: 'Beyaz kağıda koyu mürekkeple aşağıdan yukarıya doğru çizerek çantanızda taşıyabilir veya yaşam alanınızın giriş eşiğine yakın tutabilirsiniz.',
  },
  love_harmony: {
    label: 'Kalp Uyumu, Muhabbet & Denge',
    catalystRuneId: 7, // Gebo
    titlePrefix: 'Kalp Birliği ve Kutsal Alma-Verme Mührü',
    advice: 'Pembe veya açık yeşil doğal bir kağıda aşağıdan yukarıya doğru çizip başucunuzda ya da kalbinize yakın bir cepte taşıyabilirsiniz.',
  },
  wisdom_clarity: {
    label: 'Sezgi, İlim & Zihinsel Berraklık',
    catalystRuneId: 4, // Ansuz
    titlePrefix: 'İdrak, Hitabet ve Yüksek Rehberlik Mührü',
    advice: 'Aşağıdan yukarıya doğru çizerek çalışma defterinizin ilk sayfasına veya yastığınızın altına yerleştirip rüya ve analiz berraklığını destekleyebilirsiniz.',
  },
  healing_vitality: {
    label: 'Yaşam Gücü, Şifa & Yenilenme',
    catalystRuneId: 2, // Uruz
    titlePrefix: 'Bedensel Canlılık, Şifa ve Köklenme Mührü',
    advice: 'Doğal keten kumaş veya kağıt üzerine aşağıdan yukarıya doğru çizip dinlenme alanınızda ya da su sürahinizin altında konumlandırabilirsiniz.',
  },
  victory_career: {
    label: 'Zafer, Liderlik & Yol Açıcı İrade',
    catalystRuneId: 17, // Tiwaz
    titlePrefix: 'Adil Zafer ve Kariyer Yükseliş Mührü',
    advice: 'Önemli görüşme, sınav ve anlaşmalara giderken gündüz Güneş veya Jüpiter saatinde aşağıdan yukarıya doğru çizip yanınızda taşıyın.',
  },
};

interface GridSeg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  owners: number[];
}

interface CanonicalRuneDef {
  /** Segments in integer grid coords where gy increases UPWARD from 0 */
  segs: Array<[number, number, number, number]>;
  /**
   * 'strict': no stroke from another rune may enter (minX..maxX, minY..maxY)
   * 'axial_ok': symmetric diamond/cross (Ingwaz, Othala, Gebo) that allows ONLY a centered vertical spine x === centerX
   */
  hollowMode?: 'strict' | 'axial_ok';
}

/**
 * All 24 Elder Futhark glyphs defined ONLY by their authentic strokes on an integer 45° grid (gy upward).
 * Staveless runes (Kenaz, Gebo, Jera, Sowilo, Ingwaz, Othala) and twin-stave runes (Hagalaz, Ehwaz, Mannaz, Dagaz)
 * have ZERO central vertical stave, completely eliminating phantom Isa lines.
 * Staved runes terminate their stave strictly at their top/bottom branch vertices (zero protruding stick).
 */
const CANONICAL_RUNES: Record<number, CanonicalRuneDef> = {
  1: {
    // Fehu ᚠ (stave rises flush with the top branch tip at gy=6)
    segs: [
      [0, 0, 0, 6],
      [0, 2, 2, 4],
      [0, 4, 2, 6],
    ],
  },
  2: {
    // Uruz ᚢ
    segs: [
      [0, 0, 0, 6],
      [0, 6, 2, 4],
      [2, 0, 2, 4],
    ],
    hollowMode: 'strict',
  },
  3: {
    // Thurisaz ᚦ
    segs: [
      [0, 0, 0, 6],
      [0, 1, 2, 3],
      [2, 3, 0, 5],
    ],
  },
  4: {
    // Ansuz ᚨ
    segs: [
      [0, 0, 0, 5],
      [0, 3, 2, 1],
      [0, 5, 2, 3],
    ],
  },
  5: {
    // Raidho ᚱ
    segs: [
      [0, 0, 0, 7],
      [0, 7, 2, 5],
      [2, 5, 0, 3],
      [0, 3, 2, 1],
    ],
  },
  6: {
    // Kenaz ᚲ (strictly staveless '<' opening right)
    segs: [
      [2, 0, 0, 2],
      [0, 2, 2, 4],
    ],
  },
  7: {
    // Gebo ᚷ (staveless symmetric X; permits centered vertical axis)
    segs: [
      [-2, 0, 0, 2],
      [0, 2, 2, 4],
      [2, 0, 0, 2],
      [0, 2, -2, 4],
    ],
    hollowMode: 'axial_ok',
  },
  8: {
    // Wunjo ᚹ
    segs: [
      [0, 0, 0, 6],
      [0, 2, 2, 4],
      [2, 4, 0, 6],
    ],
  },
  9: {
    // Hagalaz ᚺ (twin outer staves, no center line)
    segs: [
      [-2, 0, -2, 6],
      [2, 0, 2, 6],
      [-2, 5, 0, 3],
      [0, 3, 2, 1],
    ],
    hollowMode: 'strict',
  },
  10: {
    // Nauthiz ᚾ
    segs: [
      [0, 0, 0, 6],
      [-2, 5, 0, 3],
      [0, 3, 2, 1],
    ],
  },
  11: {
    // Isa ᛁ (pure vertical stave ONLY when Isa itself is in the formula)
    segs: [[0, 0, 0, 4]],
  },
  12: {
    // Jera ᛃ (staveless interlocking harvest chevrons)
    segs: [
      [0, 0, 2, 2],
      [2, 2, 1, 3],
      [-1, 3, -2, 4],
      [-2, 4, 0, 6],
    ],
    hollowMode: 'strict',
  },
  13: {
    // Eihwaz ᛇ
    segs: [
      [0, 0, 0, 6],
      [0, 0, -2, 2],
      [0, 6, 2, 4],
    ],
  },
  14: {
    // Perthro ᛈ
    segs: [
      [0, 0, 0, 6],
      [0, 0, 2, 2],
      [2, 2, 1, 3],
      [1, 3, 2, 4],
      [2, 4, 0, 6],
    ],
    hollowMode: 'strict',
  },
  15: {
    // Algiz ᛉ
    segs: [
      [0, 0, 0, 5],
      [0, 3, -2, 5],
      [0, 3, 2, 5],
    ],
  },
  16: {
    // Sowilo ᛊ (staveless S-lightning — never skewered by a vertical pole)
    segs: [
      [-1, 0, 0, 1],
      [0, 1, 1, 2],
      [1, 2, 0, 3],
      [0, 3, -1, 4],
      [-1, 4, 0, 5],
      [0, 5, 1, 6],
    ],
    hollowMode: 'strict',
  },
  17: {
    // Tiwaz ᛏ
    segs: [
      [0, 0, 0, 6],
      [-2, 4, 0, 6],
      [2, 4, 0, 6],
    ],
  },
  18: {
    // Berkano ᛒ
    segs: [
      [0, 0, 0, 8],
      [0, 0, 2, 2],
      [2, 2, 0, 4],
      [0, 4, 2, 6],
      [2, 6, 0, 8],
    ],
  },
  19: {
    // Ehwaz ᛖ
    segs: [
      [-2, 0, -2, 6],
      [2, 0, 2, 6],
      [-2, 6, 0, 4],
      [0, 4, 2, 6],
    ],
    hollowMode: 'strict',
  },
  20: {
    // Mannaz ᛗ
    segs: [
      [-2, 0, -2, 6],
      [2, 0, 2, 6],
      [-2, 6, 0, 4],
      [0, 4, 2, 2],
      [2, 6, 0, 4],
      [0, 4, -2, 2],
    ],
    hollowMode: 'strict',
  },
  21: {
    // Laguz ᛚ
    segs: [
      [0, 0, 0, 5],
      [0, 5, 2, 3],
    ],
  },
  22: {
    // Ingwaz ᛜ (staveless diamond; permits symmetric central spine like classical Prosperity bindrune)
    segs: [
      [0, 0, 2, 2],
      [2, 2, 0, 4],
      [0, 4, -2, 2],
      [-2, 2, 0, 0],
    ],
    hollowMode: 'axial_ok',
  },
  23: {
    // Dagaz ᛞ (twin staves + hourglass)
    segs: [
      [-2, 0, -2, 4],
      [2, 0, 2, 4],
      [-2, 0, 0, 2],
      [0, 2, 2, 4],
      [2, 0, 0, 2],
      [0, 2, -2, 4],
    ],
    hollowMode: 'strict',
  },
  24: {
    // Othala ᛟ (staveless heritage diamond + legs; permits symmetric central spine like Courage bindrune)
    segs: [
      [-2, 0, 0, 2],
      [2, 0, 0, 2],
      [0, 2, 2, 4],
      [2, 4, 0, 6],
      [0, 6, -2, 4],
      [-2, 4, 0, 2],
    ],
    hollowMode: 'axial_ok',
  },
};

function expandUnitStaves(raw: Array<[number, number, number, number]>, ownerIdx: number): GridSeg[] {
  const out: GridSeg[] = [];
  for (const [x1, y1, x2, y2] of raw) {
    if (x1 === x2 && Math.abs(y2 - y1) > 1) {
      const lo = Math.min(y1, y2);
      const hi = Math.max(y1, y2);
      for (let y = lo; y < hi; y++) {
        out.push({ x1, y1: y, x2, y2: y + 1, owners: [ownerIdx] });
      }
    } else {
      out.push({ x1, y1, x2, y2, owners: [ownerIdx] });
    }
  }
  return out;
}

function mod360(x: number): number {
  return ((x % 360) + 360) % 360;
}

/**
 * Traditional Runic Half-Month Solar Wheel:
 * Fehu (1) begins at 97.5° ecliptic longitude (7.5° Cancer / June 29), advancing 15° per rune around the 360° ecliptic.
 */
function longitudeToRuneId(lon: number): number {
  const shifted = mod360(lon - 97.5);
  const idx = Math.floor(shifted / 15) % 24;
  return idx + 1;
}

function getAettName(id: number): string {
  if (id <= 8) return '1. Rune Ailesi: Madde & Bereket Kuşağı (Freya Aett • 1–8. Runeler)';
  if (id <= 16) return '2. Rune Ailesi: Sınav & Dönüşüm Kuşağı (Heimdall Aett • 9–16. Runeler)';
  return '3. Rune Ailesi: Bilgelik & Ustalık Kuşağı (Tyr Aett • 17–24. Runeler)';
}

function toDetail(id: number): RuneItemDetail {
  const r = ALL_ELDER_FUTHARK.find((x) => x.id === id) || ALL_ELDER_FUTHARK[0];
  return {
    id: r.id,
    name: r.name,
    symbol: r.symbol,
    aettName: getAettName(r.id),
    element: r.element,
    stone: r.stone,
    plant: r.plant,
    astrology: r.astrology,
    tarot: (r as any).tarot || '',
    meaning: r.meaning,
    usage: r.usage,
    ritual: r.ritual,
  };
}

function sameEdge(a: GridSeg, b: GridSeg): boolean {
  return (
    (a.x1 === b.x1 && a.y1 === b.y1 && a.x2 === b.x2 && a.y2 === b.y2) ||
    (a.x1 === b.x2 && a.y1 === b.y2 && a.x2 === b.x1 && a.y2 === b.y1)
  );
}

function ccw(ax: number, ay: number, bx: number, by: number, cx: number, cy: number): number {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

function ptOnSeg(px: number, py: number, s: GridSeg): boolean {
  if (ccw(s.x1, s.y1, s.x2, s.y2, px, py) !== 0) return false;
  return (
    px >= Math.min(s.x1, s.x2) &&
    px <= Math.max(s.x1, s.x2) &&
    py >= Math.min(s.y1, s.y2) &&
    py <= Math.max(s.y1, s.y2)
  );
}

function classifyPair(
  a: GridSeg,
  b: GridSeg
): 'identical' | 'vertex_touch' | 'disjoint' | 'illegal' {
  if (sameEdge(a, b)) return 'identical';

  const shareEndpoint =
    (a.x1 === b.x1 && a.y1 === b.y1) ||
    (a.x1 === b.x2 && a.y1 === b.y2) ||
    (a.x2 === b.x1 && a.y2 === b.y1) ||
    (a.x2 === b.x2 && a.y2 === b.y2);

  const d1 = ccw(a.x1, a.y1, a.x2, a.y2, b.x1, b.y1);
  const d2 = ccw(a.x1, a.y1, a.x2, a.y2, b.x2, b.y2);
  const d3 = ccw(b.x1, b.y1, b.x2, b.y2, a.x1, a.y1);
  const d4 = ccw(b.x1, b.y1, b.x2, b.y2, a.x2, a.y2);

  if (d1 === 0 && d2 === 0 && d3 === 0 && d4 === 0) {
    const overlapX =
      Math.min(Math.max(a.x1, a.x2), Math.max(b.x1, b.x2)) -
      Math.max(Math.min(a.x1, a.x2), Math.min(b.x1, b.x2));
    const overlapY =
      Math.min(Math.max(a.y1, a.y2), Math.max(b.y1, b.y2)) -
      Math.max(Math.min(a.y1, a.y2), Math.min(b.y1, b.y2));
    if (overlapX < 0 || overlapY < 0) return 'disjoint';
    if (overlapX === 0 && overlapY === 0) return 'vertex_touch';
    return 'illegal';
  }

  if (shareEndpoint) return 'vertex_touch';

  if (
    ptOnSeg(a.x1, a.y1, b) ||
    ptOnSeg(a.x2, a.y2, b) ||
    ptOnSeg(b.x1, b.y1, a) ||
    ptOnSeg(b.x2, b.y2, a)
  ) {
    return 'illegal';
  }

  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    return 'illegal';
  }

  return 'disjoint';
}

interface PlacedRuneBox {
  runeId: number;
  ownerIdx: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  hollowMode?: 'strict' | 'axial_ok';
}

function getAnchorPriority(runeId: number): number {
  if ([9, 19, 20, 23, 2].includes(runeId)) return 100; // Twin-stave / arch frames
  if ([18, 5, 14, 3, 8, 24].includes(runeId)) return 85; // Closed-pocket / structural body runes
  if ([17, 15, 1, 4, 13, 10, 21].includes(runeId)) return 70; // Single-stave crown/branch runes
  if ([22, 7, 12, 16, 6].includes(runeId)) return 45; // Staveless diamond/chevron/cross runes
  return 20; // Isa (11)
}

function segViolatesBox(seg: GridSeg, box: PlacedRuneBox): boolean {
  const midX = (seg.x1 + seg.x2) / 2;
  const midY = (seg.y1 + seg.y2) / 2;

  // Never allow a vertical stave from another rune to span behind Kenaz '<' apex OR close its open mouth '<|'
  if (box.runeId === 6 && seg.x1 === seg.x2 && (seg.x1 === box.minX || seg.x1 === box.maxX)) {
    if (midY > box.minY && midY < box.maxY) return true;
  }

  if (!box.hollowMode) return false;
  const strictlyInside =
    midX > box.minX && midX < box.maxX && midY > box.minY && midY < box.maxY;
  if (!strictlyInside) return false;

  if (box.hollowMode === 'axial_ok') {
    const centerX = (box.minX + box.maxX) / 2;
    // Allow ONLY a pure vertical spine passing symmetrically through centerX
    if (seg.x1 === seg.x2 && seg.x1 === centerX) return false;
  }
  return true;
}

function coalesceUnitStaves(segs: GridSeg[]): GridSeg[] {
  const verticals = segs
    .filter((s) => s.x1 === s.x2)
    .map((s) => ({
      x1: s.x1,
      y1: Math.min(s.y1, s.y2),
      x2: s.x2,
      y2: Math.max(s.y1, s.y2),
      owners: [...s.owners].sort(),
    }))
    .sort((a, b) => (a.x1 !== b.x1 ? a.x1 - b.x1 : a.y1 - b.y1));

  const mergedVerts: GridSeg[] = [];
  for (const v of verticals) {
    const prev = mergedVerts[mergedVerts.length - 1];
    if (
      prev &&
      prev.x1 === v.x1 &&
      prev.y2 === v.y1 &&
      prev.owners.join(',') === v.owners.join(',')
    ) {
      prev.y2 = v.y2;
    } else {
      mergedVerts.push(v);
    }
  }

  const nonVerticals = segs.filter((s) => s.x1 !== s.x2);
  return [...mergedVerts, ...nonVerticals];
}

/**
 * 7Layers Compact Center-Balanced Bandrúnir Solver (Bureus 1636 & Samstavsrunor Law):
 * Unifies 3 personal runes around a balanced central heart axis ("merkez noktanın dengede olması"),
 * sharing a single compact stave or diagonal joints with zero phantom Isa tails and zero illegal crossings.
 */
export function buildFusedBindruneSegments(
  rootRuneId: number,
  heartSolarRuneId: number,
  crownCatalystRuneId: number
): { segments: BindruneSegment[]; jointNodes: { x: number; y: number }[] } {
  const slots = [
    { runeId: rootRuneId, ownerIdx: 0 },
    { runeId: heartSolarRuneId, ownerIdx: 1 },
    { runeId: crownCatalystRuneId, ownerIdx: 2 },
  ];

  // Order placement from structural center frame outward, while preserving exact ownerIdx (0, 1, 2)
  const orderedSlots = [...slots].sort((a, b) => {
    const pDiff = getAnchorPriority(b.runeId) - getAnchorPriority(a.runeId);
    if (pDiff !== 0) return pDiff;
    // Tie-break: Solar Heart (1) first, then Crown (2), then Root (0)
    const tieOrder = [1, 2, 0];
    return tieOrder.indexOf(a.ownerIdx) - tieOrder.indexOf(b.ownerIdx);
  });

  const acc: GridSeg[] = [];
  const boxes: PlacedRuneBox[] = [];
  const placedTransforms = new Map<number, { dx: number; dy: number }>();

  for (const { runeId, ownerIdx } of orderedSlots) {
    const def = CANONICAL_RUNES[runeId] || CANONICAL_RUNES[1];
    const baseSegs = expandUnitStaves(def.segs, ownerIdx);

    // Authentic Tvístafr (Reinforced Double Rune): if the exact same rune appears twice in the formula,
    // empower its existing strokes in-place instead of stacking a redundant duplicate copy.
    if (placedTransforms.has(runeId)) {
      const tf = placedTransforms.get(runeId)!;
      for (const s of baseSegs) {
        const shiftedSeg: GridSeg = {
          x1: s.x1 + tf.dx,
          y1: s.y1 + tf.dy,
          x2: s.x2 + tf.dx,
          y2: s.y2 + tf.dy,
          owners: [ownerIdx],
        };
        const match = acc.find((es) => sameEdge(es, shiftedSeg));
        if (match && !match.owners.includes(ownerIdx)) {
          match.owners.push(ownerIdx);
        }
      }
      continue;
    }

    if (acc.length === 0) {
      acc.push(...baseSegs);
      const xs = baseSegs.flatMap((s) => [s.x1, s.x2]);
      const ys = baseSegs.flatMap((s) => [s.y1, s.y2]);
      boxes.push({
        runeId,
        ownerIdx,
        minX: Math.min(...xs),
        maxX: Math.max(...xs),
        minY: Math.min(...ys),
        maxY: Math.max(...ys),
        hollowMode: def.hollowMode,
      });
      placedTransforms.set(runeId, { dx: 0, dy: 0 });
      continue;
    }

    const accXs = acc.flatMap((s) => [s.x1, s.x2]);
    const accYs = acc.flatMap((s) => [s.y1, s.y2]);
    const accMinX = Math.min(...accXs);
    const accMaxX = Math.max(...accXs);
    const accMinY = Math.min(...accYs);
    const accMaxY = Math.max(...accYs);
    const accCenterY = (accMinY + accMaxY) / 2;

    const candYs = baseSegs.flatMap((s) => [s.y1, s.y2]);
    const candHeight = Math.max(1, Math.max(...candYs) - Math.min(...candYs));

    let bestScore = -Infinity;
    let bestShifted: GridSeg[] | null = null;
    let bestTf = { dx: 0, dy: 0 };

    const minDy = accMinY - candHeight;
    const maxDy = accMaxY;

    for (const dx of [0, 2, -2, 1, -1, 4, -4]) {
      for (let dy = minDy; dy <= maxDy; dy++) {
        const shifted: GridSeg[] = baseSegs.map((s) => ({
          x1: s.x1 + dx,
          y1: s.y1 + dy,
          x2: s.x2 + dx,
          y2: s.y2 + dy,
          owners: [ownerIdx],
        }));

        const sXs = shifted.flatMap((s) => [s.x1, s.x2]);
        const sYs = shifted.flatMap((s) => [s.y1, s.y2]);
        const sBox: PlacedRuneBox = {
          runeId,
          ownerIdx,
          minX: Math.min(...sXs),
          maxX: Math.max(...sXs),
          minY: Math.min(...sYs),
          maxY: Math.max(...sYs),
          hollowMode: def.hollowMode,
        };

        let violatesHollow = false;
        for (const b of boxes) {
          for (const seg of shifted) {
            if (segViolatesBox(seg, b)) {
              violatesHollow = true;
              break;
            }
          }
          if (violatesHollow) break;
        }
        if (violatesHollow) continue;

        for (const seg of acc) {
          if (segViolatesBox(seg, sBox)) {
            violatesHollow = true;
            break;
          }
        }
        if (violatesHollow) continue;

        let illegal = false;
        let sharedDiagonals = 0;
        let sharedVerticals = 0;
        let vertexTouches = 0;
        let newNonVertStrokes = 0;
        let newVertStrokes = 0;

        for (const ns of shifted) {
          let isIdentical = false;
          for (const es of acc) {
            const rel = classifyPair(ns, es);
            if (rel === 'illegal') {
              illegal = true;
              break;
            }
            if (rel === 'identical') {
              isIdentical = true;
              if (ns.x1 !== ns.x2) sharedDiagonals++;
              else sharedVerticals++;
            } else if (rel === 'vertex_touch') {
              vertexTouches++;
            }
          }
          if (illegal) break;
          if (!isIdentical) {
            if (ns.x1 !== ns.x2) newNonVertStrokes++;
            else newVertStrokes++;
          }
        }

        if (illegal) continue;
        if (sharedDiagonals === 0 && sharedVerticals === 0 && vertexTouches === 0) continue;

        // Distinctiveness Guard: every rune must remain visually readable (never 100% swallowed inside Berkano/Mannaz)
        if (runeId !== 11 && newNonVertStrokes === 0) continue;
        if (runeId === 11 && newVertStrokes === 0 && sharedVerticals === 0) continue;

        const unionMinX = Math.min(accMinX, sBox.minX);
        const unionMaxX = Math.max(accMaxX, sBox.maxX);
        const unionMinY = Math.min(accMinY, sBox.minY);
        const unionMaxY = Math.max(accMaxY, sBox.maxY);
        const unionSpanY = unionMaxY - unionMinY;
        const unionSpanX = unionMaxX - unionMinX;
        const unionCenterX = (unionMinX + unionMaxX) / 2;
        const candCenterY = (sBox.minY + sBox.maxY) / 2;

        // Crown-Flush Law: Summit/horn runes (Tiwaz 17, Algiz 15, Fehu 1) belong at the top of their stave column,
        // never buried underneath a taller vertical pole on the same x-axis.
        let crownSummitBonus = 0;
        if (runeId === 1 || runeId === 15 || runeId === 17) {
          const candStaveX = runeId === 1 ? sBox.minX : (sBox.minX + sBox.maxX) / 2;
          const existingColVertYs = acc
            .filter((es) => es.x1 === es.x2 && es.x1 === candStaveX)
            .flatMap((es) => [es.y1, es.y2]);
          if (existingColVertYs.length > 0) {
            const colMaxVertY = Math.max(...existingColVertYs);
            if (sBox.maxY >= colMaxVertY) {
              crownSummitBonus = runeId === 1 ? 115 : 135;
            } else {
              crownSummitBonus = -140;
            }
          }
        }
        // Conversely, if a non-summit rune tries to extend a vertical pole above an already-placed crown rune on the same x
        for (const b of boxes) {
          if (b.runeId === 1 || b.runeId === 15 || b.runeId === 17) {
            const bStaveX = b.runeId === 1 ? b.minX : (b.minX + b.maxX) / 2;
            const extendsAboveCrown = shifted.some(
              (ns) => ns.x1 === ns.x2 && ns.x1 === bStaveX && Math.max(ns.y1, ns.y2) > b.maxY
            );
            if (extendsAboveCrown) {
              crownSummitBonus -= 150;
            }
          }
        }

        // Subtle role bias: Root (0) prefers lower/heart half, Crown Catalyst (2) prefers upper/heart half
        const roleBias =
          ownerIdx === 2
            ? candCenterY >= accCenterY
              ? 22
              : -12
            : ownerIdx === 0
            ? candCenterY <= accCenterY
              ? 18
              : -8
            : 12 - Math.abs(candCenterY - accCenterY) * 4;

        // Compact Balanced-Center Scoring
        const heightPenalty =
          Math.max(0, unionSpanY - 9) * 28 + Math.max(0, unionSpanY - 12) * 30;
        const widthPenalty = Math.max(0, unionSpanX - 4) * 26;
        const centerBalancePenalty =
          Math.abs(unionCenterX) * 14 + Math.abs(candCenterY - accCenterY) * 6;

        const score =
          sharedDiagonals * 155 +
          Math.min(sharedVerticals, 6) * 82 +
          Math.min(vertexTouches, 4) * 34 +
          roleBias +
          crownSummitBonus -
          heightPenalty -
          widthPenalty -
          centerBalancePenalty;

        if (score > bestScore) {
          bestScore = score;
          bestShifted = shifted;
          bestTf = { dx, dy };
        }
      }
    }

    if (!bestShifted) {
      let topPt = { x: 0, y: accMaxY };
      for (const es of acc) {
        if (es.y1 === accMaxY) topPt = { x: es.x1, y: es.y1 };
        if (es.y2 === accMaxY) topPt = { x: es.x2, y: es.y2 };
      }
      let botPt = { x: baseSegs[0].x1, y: baseSegs[0].y1 };
      for (const ns of baseSegs) {
        if (ns.y1 < botPt.y) botPt = { x: ns.x1, y: ns.y1 };
        if (ns.y2 < botPt.y) botPt = { x: ns.x2, y: ns.y2 };
      }
      const fDx = topPt.x - botPt.x;
      const fDy = topPt.y - botPt.y;
      bestTf = { dx: fDx, dy: fDy };
      bestShifted = baseSegs.map((s) => ({
        x1: s.x1 + fDx,
        y1: s.y1 + fDy,
        x2: s.x2 + fDx,
        y2: s.y2 + fDy,
        owners: [ownerIdx],
      }));
    }

    placedTransforms.set(runeId, bestTf);

    for (const ns of bestShifted) {
      const match = acc.find((es) => sameEdge(es, ns));
      if (match) {
        if (!match.owners.includes(ownerIdx)) match.owners.push(ownerIdx);
      } else {
        acc.push(ns);
      }
    }

    const bXs = bestShifted.flatMap((s) => [s.x1, s.x2]);
    const bYs = bestShifted.flatMap((s) => [s.y1, s.y2]);
    boxes.push({
      runeId,
      ownerIdx,
      minX: Math.min(...bXs),
      maxX: Math.max(...bXs),
      minY: Math.min(...bYs),
      maxY: Math.max(...bYs),
      hollowMode: def.hollowMode,
    });
  }

  const merged = coalesceUnitStaves(acc);

  const allXs = merged.flatMap((s) => [s.x1, s.x2]);
  const allYs = merged.flatMap((s) => [s.y1, s.y2]);
  const minX = Math.min(...allXs);
  const maxX = Math.max(...allXs);
  const minY = Math.min(...allYs);
  const maxY = Math.max(...allYs);

  // Broad classical Elder Futhark carving ratio (~51° branch angle) for balanced medallion presence
  const horizBreadth = 1.24;
  const spanX = Math.max(1.5, (maxX - minX) * horizBreadth);
  const spanY = Math.max(3, maxY - minY);
  const scaleY = Math.min(22.5, 134 / Math.max(spanX, spanY));
  const scaleX = scaleY * horizBreadth;

  const cxGrid = (minX + maxX) / 2;
  const cyGrid = (minY + maxY) / 2;

  const toSvgX = (gx: number) => Math.round((100 + (gx - cxGrid) * scaleX) * 10) / 10;
  const toSvgY = (gy: number) => Math.round((100 - (gy - cyGrid) * scaleY) * 10) / 10;

  const segments: BindruneSegment[] = merged.map((s) => {
    const isVerticalStave = s.x1 === s.x2;
    const isSharedEdge = s.owners.length > 1;
    const isDominantIntent = s.owners.includes(2);
    const weightTier: BindruneWeightTier =
      isVerticalStave || isSharedEdge ? 'stafr' : isDominantIntent ? 'dominant' : 'kvistr';
    return {
      x1: toSvgX(s.x1),
      y1: toSvgY(s.y1),
      x2: toSvgX(s.x2),
      y2: toSvgY(s.y2),
      owners: s.owners,
      weightTier,
    };
  });

  return { segments, jointNodes: [] };
}

export class RuneTalismanEngine {
  public static async analyze(
    fullName: string,
    birthDate: string,
    birthTime: string,
    birthCity: AstroCity,
    intention: RuneIntentionType = 'abundance'
  ): Promise<Omit<RuneTalismanResult, 'isUnlocked'>> {
    const dateObj = moment
      .tz(`${birthDate} ${birthTime || '12:00'}`, birthCity.tz || 'Europe/Istanbul')
      .toDate();

    const chart = await generateAstrologyChart(dateObj, birthCity);
    const sun = chart.planets.find((p) => p.name === 'Güneş') || chart.ascendant;
    const moon = chart.planets.find((p) => p.name === 'Ay') || chart.ascendant;
    const asc = chart.ascendant;

    const solarRuneId = longitudeToRuneId(sun.longitude);
    const lunarRuneId = longitudeToRuneId(moon.longitude);
    const ascRuneId = longitudeToRuneId(asc.longitude);

    const birthSolarRune = toDetail(solarRuneId);
    const soulLunarRune = toDetail(lunarRuneId);
    const ascendantHourRune = toDetail(ascRuneId);

    // 3 Aett Distribution across personal planets + Ascendant
    let freya = 0;
    let heimdall = 0;
    let tyr = 0;
    const samplePoints = [...chart.planets.slice(0, 7), asc];
    for (const pt of samplePoints) {
      const rId = longitudeToRuneId(pt.longitude);
      if (rId <= 8) freya++;
      else if (rId <= 16) heimdall++;
      else tyr++;
    }
    const total = Math.max(1, samplePoints.length);
    const freyaPercent = Math.round((freya / total) * 100);
    const heimdallPercent = Math.round((heimdall / total) * 100);
    const tyrPercent = Math.max(0, 100 - freyaPercent - heimdallPercent);

    const maxCount = Math.max(freya, heimdall, tyr);
    const topFamilies: string[] = [];
    if (freya === maxCount) topFamilies.push('freya');
    if (heimdall === maxCount) topFamilies.push('heimdall');
    if (tyr === maxCount) topFamilies.push('tyr');

    let dominantAettTitle = '1. Kuşak Baskın • Madde, Yaratılış & Bereket Ailesi (Freya Aett)';
    let dominantAettSummary =
      'Haritanızdaki gezegen yerleşimleri ağırlıklı olarak ilk 8 Rune ailesinde toplanıyor; fikirleri somut maddeye, sanata, bedensel canlılığa ve rızık bereketine dönüştürme gücünüz baskın.';

    if (topFamilies.length === 2 && topFamilies.includes('freya') && topFamilies.includes('heimdall')) {
      dominantAettTitle = 'Dengeli Çift Kuşak • Madde İnşası (1. Aile) & Kriz Dönüşümü (2. Aile) Dengesi';
      dominantAettSummary =
        'Haritanızda 1. Kuşak (Madde & Bereket — Freya) ile 2. Kuşak (Sınav & Dönüşüm — Heimdall) eşit ağırlıkta çalışıyor. Hem somut dünyada üretip köklenme hem de hayatın fırtınalarını simyasal bir sıçrama tahtasına çevirme yeteneğini bir arada taşıyorsunuz.';
    } else if (topFamilies.length === 2 && topFamilies.includes('freya') && topFamilies.includes('tyr')) {
      dominantAettTitle = 'Dengeli Çift Kuşak • Yaratıcı Bereket (1. Aile) & Ruhsal Ustalık (3. Aile) Dengesi';
      dominantAettSummary =
        'Haritanızda 1. Kuşak (Madde & Bereket — Freya) ile 3. Kuşak (Bilgelik & Nizam — Tyr) eşit ağırlıkta buluşuyor. Dünyevi üretim ve maddi bereketi yüksek ahlaki adalet ve toplumsal rehberlikle birleştiren dengeli bir yapıdasınız.';
    } else if (topFamilies.length === 2 && topFamilies.includes('heimdall') && topFamilies.includes('tyr')) {
      dominantAettTitle = 'Dengeli Çift Kuşak • Simyasal Dönüşüm (2. Aile) & Ruhsal Üstatlık (3. Aile) Dengesi';
      dominantAettSummary =
        'Haritanızda 2. Kuşak (Sınav & Dönüşüm — Heimdall) ile 3. Kuşak (Bilgelik & Nizam — Tyr) eşit güçte çalışıyor. Zorlu yaşam eşiklerinden geçerek kazandığınız içsel dayanıklılığı doğrudan bilgelik, adalet ve kolektif rehberliğe dönüştürüyorsunuz.';
    } else if (topFamilies.length === 3) {
      dominantAettTitle = 'Tam Üçlü Denge • Madde, Dönüşüm ve Üstatlık Kuşakları Eşit';
      dominantAettSummary =
        'Gezegenleriniz üç sekizli Rune ailesine de dengeli dağılmış durumda; maddi tezahür, kriz yönetimi ve ruhsal bilgelik basamakları arasında doğal bir köprü kurabiliyorsunuz.';
    } else if (topFamilies[0] === 'heimdall') {
      dominantAettTitle = '2. Kuşak Baskın • Sınav, Korunma & Simyasal Dönüşüm Ailesi (Heimdall Aett)';
      dominantAettSummary =
        'Gezegenleriniz ağırlıklı olarak ikinci 8 Rune ailesini aktive ediyor; fırtınalardan güçlenerek çıkma, psişik korunma ve krizleri köklü bir uyanışa çevirme ustalığınız öne çıkıyor.';
    } else if (topFamilies[0] === 'tyr') {
      dominantAettTitle = '3. Kuşak Baskın • Adalet, Bilgelik & Ustalık Ailesi (Tyr Aett)';
      dominantAettSummary =
        'Gezegenleriniz üçüncü 8 Rune ailesinde yoğunlaşıyor; toplumsal sorumluluk, ruhsal olgunluk, aile mirası ve yüksek adalet bilinciniz baskın.';
    }

    const orderedIntentions: RuneIntentionType[] = [
      'abundance',
      'protection',
      'love_harmony',
      'wisdom_clarity',
      'healing_vitality',
      'victory_career',
    ];

    const secondBindId = ascRuneId !== solarRuneId ? ascRuneId : lunarRuneId;
    const secondRune = toDetail(secondBindId);

    const buildSealForIntention = (intKey: RuneIntentionType): BindruneSealItem => {
      const iMeta = INTENTION_CONFIG[intKey] || INTENTION_CONFIG.abundance;
      const catRune = toDetail(iMeta.catalystRuneId);
      // Pick distinct Ascendant/Lunar companion whenever possible so 3 distinct archetypes fuse cleanly
      const effectiveRootId =
        ascRuneId !== solarRuneId && ascRuneId !== catRune.id
          ? ascRuneId
          : lunarRuneId !== solarRuneId && lunarRuneId !== catRune.id
          ? lunarRuneId
          : secondBindId;
      const rootCompanionRune = toDetail(effectiveRootId);

      const { segments, jointNodes } = buildFusedBindruneSegments(
        rootCompanionRune.id,
        solarRuneId,
        catRune.id
      );
      const sharedCount = segments.filter((s) => (s.owners?.length || 0) > 1).length;
      const jointFlowSteps: [string, string, string] = [
        `1. Merkez Kalp Omurgası (${birthSolarRune.symbol} ${birthSolarRune.name}): Öz Güneş Runeniz, mührün ağırlık merkezini dengede tutan ana yaşam eksenini kurar.`,
        `2. Kök ve Aura Bağı (${rootCompanionRune.symbol} ${rootCompanionRune.name}): Kendi özgün geometrisiyle ana gövdenin boğumuna kenetlenerek doğum haritanızın sezgisel ve dışsal akışını merkeze bağlar.`,
        `3. Niyet Mührü (${catRune.symbol} ${catRune.name}): Ana eksen ve ortak birleşim hatlarını paylaşarak frekansı "${iMeta.label}" odağına yönlendirir${
          sharedCount > 0 ? ` (${sharedCount} ortak birleşim hattı aktif)` : ''
        }.`,
      ];

      return {
        intention: intKey,
        intentionLabel: iMeta.label,
        title: iMeta.titlePrefix,
        formulaNames: [rootCompanionRune.name, birthSolarRune.name, catRune.name],
        formulaSymbols: [rootCompanionRune.symbol, birthSolarRune.symbol, catRune.symbol],
        segments,
        jointNodes,
        jointFlowSteps,
        consecrationGuide: `Bu kişisel Bindrune, kadim merkez-denge ve ortak-gövde birleşim yasasına göre; ${rootCompanionRune.name} (${rootCompanionRune.symbol}), Öz Güneş Runeniz ${birthSolarRune.name} (${birthSolarRune.symbol}) ve hedef niyet anahtarınız ${catRune.name} (${catRune.symbol}) tek bir dengeli merkez ekseninde kenetlenerek oluşturulmuştur.`,
        carryingAdvice: iMeta.advice,
        drawingDoctrine: {
          heading: 'Kadim Çizim Yönü & Bilinç Frekansı Yasası',
          rootToCrownRule:
            '1. Kökten Göğe Çizim (Aşağıdan Yukarıya • Önerilen Güvenli Akış): Günlük yaşam stresinde olan, çakra ve nefes inisiyasyonunu henüz tamamlamamış veya frekansı dalgalanan kişiler sembolü mutlaka Kök Çakra’dan Taç Çakra’ya (önce merkez çıtayı, ardından dalları aşağıdan yukarıya) çizmelidir. Ağacın topraktan filizlenmesi gibi mevcut yaşam enerjinizi uyandırır ve her seviyede güvenle çalışır.',
          crownToRootMasterRule:
            '2. Gökten Yere Mühürleme (Yukarıdan Aşağıya • Üstat / Yüksek Frekans Ehliyeti): Yukarıdan aşağıya çizim; yalnızca üst çakraları ve kanal iletkenliği tam açılmış, nefs/ego tepkilerinden arınmış ve yüksek kozmik akımı bedeninde taşıma kapasitesine ulaşmış Üstat (3. Derece) bilincindeki uygulayıcılara tavsiye edilir.',
          egoInertWarning:
            '3. Önemli Ego & İşlevsizlik Uyarısı: Henüz bu üst bilinç yetisi ve kanal açıklığı oluşmadığı halde "Ben yukarıdaki gücü aşağı indireyim" düşüncesiyle yukarıdan aşağıya çizim yapılması hiçbir kozmik enerji indirmez; yukarıda temas kurulan açık bir kanal bulunmadığı için yapılan çizim enerjisiz (ölü mürekkep izi) kalır ve hiçbir etki üretmez. Tereddüt ettiğiniz her durumda aşağıdan yukarıya çizim uygulayın.',
          thicknessHierarchyRule: `4. Kadim Çizgi Kalınlığı Yasası (Ana Omurga & Yan Dallar): Kadim Rune kazıma geleneğinde dikey ana çıta, iki runenin ortak birleşim kenarı ve hedef niyet runeniz (${catRune.name} ${catRune.symbol}) tılsımın ana nehir yatağı olduğu için kalemle üzerinden iki kez geçilerek daha kalın/belirgin; destekleyici yan dallar ise tek ve daha zarif çizgiyle işlenir.`,
          openFieldNoCircleRule:
            '5. Çembersiz Açık Çizim Yasası: Ekrandaki yuvarlak madalyon yalnızca görsel sunum çerçevesidir. Kağıda, ahşaba veya doğal taşa işlerken sembolün etrafına kapalı çember/daire çizmeyin; kapalı daire frekansı kendi içine hapseder. Enerjinin auranıza ve yaşam alanınıza serbestçe yayılması için yalnızca merkezdeki birleşik rün çizgilerini açık olarak çizin.',
        },
      };
    };

    const allBindrunes = orderedIntentions.map((k) => buildSealForIntention(k));
    const activeSeal = allBindrunes.find((b) => b.intention === intention) || allBindrunes[0];

    return {
      personalInfo: {
        fullName,
        birthDate,
        birthTime: birthTime || '12:00',
        cityName: birthCity.name,
        intention: activeSeal.intention,
        intentionLabel: activeSeal.intentionLabel,
      },
      birthSolarRune,
      soulLunarRune,
      ascendantHourRune,
      aettBalance: {
        freyaPercent,
        heimdallPercent,
        tyrPercent,
        dominantAettTitle,
        dominantAettSummary,
      },
      bindrune: activeSeal,
      allBindrunes,
    };
  }
}
