const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

const VARIATION_SELECTOR_15 = 0xfe0e;
const VARIATION_SELECTOR_16 = 0xfe0f;
const ZERO_WIDTH_JOINER = 0x200d;

function isZeroWidthCodePoint(codePoint: number): boolean {
  if (codePoint <= 0x1f || (codePoint >= 0x7f && codePoint <= 0x9f)) {
    return true;
  }
  if (
    codePoint === ZERO_WIDTH_JOINER
    || codePoint === VARIATION_SELECTOR_15
    || codePoint === VARIATION_SELECTOR_16
    || (codePoint >= 0x200b && codePoint <= 0x200f)
    || (codePoint >= 0xfe00 && codePoint <= 0xfe0f)
  ) {
    return true;
  }
  const char = String.fromCodePoint(codePoint);
  return /\p{M}/u.test(char) || /\p{Default_Ignorable_Code_Point}/u.test(char);
}

function isEastAsianWide(codePoint: number): boolean {
  return (
    codePoint >= 0x1100
    && (
      codePoint <= 0x115f
      || codePoint === 0x2329
      || codePoint === 0x232a
      || (codePoint >= 0x2e80 && codePoint <= 0x3247 && codePoint !== 0x303f)
      || (codePoint >= 0x3250 && codePoint <= 0x4dbf)
      || (codePoint >= 0x4e00 && codePoint <= 0xa4c6)
      || (codePoint >= 0xa960 && codePoint <= 0xa97c)
      || (codePoint >= 0xac00 && codePoint <= 0xd7a3)
      || (codePoint >= 0xf900 && codePoint <= 0xfaff)
      || (codePoint >= 0xfe10 && codePoint <= 0xfe19)
      || (codePoint >= 0xfe30 && codePoint <= 0xfe6b)
      || (codePoint >= 0xff01 && codePoint <= 0xff60)
      || (codePoint >= 0xffe0 && codePoint <= 0xffe6)
      || (codePoint >= 0x1b000 && codePoint <= 0x1b001)
      || (codePoint >= 0x1f200 && codePoint <= 0x1f251)
      || (codePoint >= 0x20000 && codePoint <= 0x3fffd)
    )
  );
}

function isRegionalIndicator(codePoint: number): boolean {
  return codePoint >= 0x1f1e6 && codePoint <= 0x1f1ff;
}

function graphemeWidth(grapheme: string): number {
  if (grapheme === '') {
    return 0;
  }

  const codePoints = [...grapheme].map((char) => char.codePointAt(0) ?? 0);
  if (codePoints.includes(VARIATION_SELECTOR_15)) {
    return 1;
  }
  if (
    codePoints.includes(VARIATION_SELECTOR_16)
    || codePoints.some(isRegionalIndicator)
    || /\p{Extended_Pictographic}/u.test(grapheme)
    || /\p{Emoji_Presentation}/u.test(grapheme)
    || codePoints.some((codePoint) => codePoint >= 0x1f000 && codePoint <= 0x1ffff)
  ) {
    return 2;
  }

  let width = 0;
  for (const codePoint of codePoints) {
    if (isZeroWidthCodePoint(codePoint)) {
      continue;
    }
    width += isEastAsianWide(codePoint) ? 2 : 1;
  }
  return width;
}

/** Terminal-style column width: emoji and East Asian wide characters count as 2. */
export function displayWidth(text: string): number {
  let width = 0;
  for (const { segment } of graphemeSegmenter.segment(text)) {
    if (segment === '\n' || segment === '\r') {
      continue;
    }
    width += graphemeWidth(segment);
  }
  return width;
}

export function padEndDisplay(text: string, width: number): string {
  const current = displayWidth(text);
  if (current >= width) {
    return text;
  }
  return text + ' '.repeat(width - current);
}
