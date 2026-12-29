// Compare complete words, preserving vowel order and word boundaries.
// No edit-distance or consonant-only suggestions are used for auto-save.
const consonant: Record<string, string> = {
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  ङ: 'ng',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ञ: 'ny',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'ph',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  ळ: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
};
const vowel: Record<string, string> = {
  अ: 'a',
  आ: 'a',
  इ: 'i',
  ई: 'i',
  उ: 'u',
  ऊ: 'u',
  ऋ: 'ru',
  ए: 'e',
  ऐ: 'ai',
  ओ: 'o',
  औ: 'au',
  'ा': 'a',
  'ि': 'i',
  'ी': 'i',
  'ु': 'u',
  'ू': 'u',
  'ृ': 'ru',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ॅ': 'a',
  'ॉ': 'o',
  '्': '',
};
const latin = (s: string) => s.replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/w/g, 'v');

function romanMatches(dev: string, roman: string) {
  if (!/^[a-z]+$/.test(roman) || !/^[\u0900-\u097f]+$/.test(dev)) return false;
  const target = latin(roman);
  // Only retain paths that are still prefixes of the actual stored spelling.
  let prefixes = [''];
  for (let i = 0; i < dev.length; i++) {
    const ch = dev[i],
      next = dev[i + 1];
    let parts: string[];
    if (consonant[ch]) {
      const base = consonant[ch];
      if (next && next in vowel && /[\u093e-\u094d]/.test(next)) {
        parts = [base + vowel[next]];
        i++;
      } else if (!next) parts = [base];
      else if (i > 0 && consonant[next] && dev[i - 1] !== '्') parts = [base + 'a', base];
      else parts = [base + 'a'];
    } else if (ch in vowel) parts = [vowel[ch]];
    else if (ch === 'ं' || ch === 'ँ') parts = ['n', 'm'];
    else return false;
    prefixes = [
      ...new Set(
        prefixes.flatMap((prefix) => parts.map((part) => prefix + part)).filter((p) => target.startsWith(p)),
      ),
    ];
    if (!prefixes.length) return false;
  }
  return prefixes.includes(target);
}

export function sameWord(a: string, b: string) {
  return a === b || romanMatches(a, b) || romanMatches(b, a);
}
export function sameName(a: string, b: string) {
  const left = a.split(' '),
    right = b.split(' ');
  return left.length === right.length && left.every((w, i) => sameWord(w, right[i]));
}
