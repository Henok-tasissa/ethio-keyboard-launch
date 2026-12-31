// Amharic from English letters, in the browser. Same rules as the Mac and Windows keyboards, with a short word list.
// Nothing typed here leaves the page.
(function (root) {
  const isVowel = c => 'aeiou'.includes(c);
  const ROWS = { h: 0x1200, l: 0x1208, m: 0x1218, r: 0x1228, s: 0x1230, sh: 0x1238, q: 0x1240, b: 0x1260, v: 0x1268, t: 0x1270, ch: 0x1278, n: 0x1290, ny: 0x1298, k: 0x12A8, kh: 0x12B8, w: 0x12C8, z: 0x12D8, zh: 0x12E0, y: 0x12E8, d: 0x12F0, j: 0x1300, g: 0x1308, ts: 0x1338, f: 0x1348, p: 0x1350, c: 0x12A8, '': 0x12A0 };
  const PAIRS = { sh: 'sh', ch: 'ch', zh: 'zh', ny: 'ny', ts: 'ts', kh: 'kh', th: 't', ph: 'f', gn: 'ny', ck: 'k', wh: 'w' };
  const ORDER = { e: 0, u: 1, i: 2, a: 3, ie: 4, '': 5, o: 6 };
  const SPELL = ['e', 'u', 'i', 'a', 'ie', '', 'o'], LONE = ['a', 'u', 'i', null, 'ee', 'e', 'o'];

  // Syllables as [consonant, vowel].
  function units(s, splitGn) {
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (isVowel(c)) {
        if ((c === 'e' || c === 'i') && s[i + 1] === 'e') { out.push(['', 'ie']); i += 2; continue; }
        out.push(['', c]); i++;
        if (s[i] === c) i++;
        continue;
      }
      let cons = c === 'x' ? 'ts' : c, used = 1;
      const two = s.slice(i, i + 2);
      if (PAIRS[two] && !(splitGn && two === 'gn')) { cons = PAIRS[two]; used = 2; }
      i += used;
      if (used === 1 && s[i] === c) continue; // a doubled letter is not marked in Amharic
      let v = '';
      const n = s[i];
      if ((n === 'i' || n === 'e') && s[i + 1] === 'e') { v = 'ie'; i += 2; }
      else if (n && isVowel(n)) { v = n; i++; if (s[i] === n) i++; }
      out.push([cons, v]);
    }
    return out;
  }
  const orderOf = ([c, v]) => c ? ORDER[v] : v === 'a' ? 0 : v === 'e' ? 5 : ORDER[v];
  const literal = s => units(s).map(u => String.fromCodePoint(ROWS[u[0]] + orderOf(u))).join('');

  const REWRITES = [['gn', 'ny'], ['th', 't'], ['ph', 'f'], ['ia', 'ya'], ['io', 'yo'], ['k', 'q'], ['i', 'ay', 1], ['i', 'y', 1], ['ye', 'ay', 1], ['ie', 'ay', 1], ['igh', 'ay'], ['oo', 'u'], ['ou', 'u'], ['ck', 'k'], ['wh', 'w']];
  function rewrite([from, to, end], s) {
    if (!end) return s.includes(from) ? s.split(from).join(to) : null;
    if (s.length <= from.length || !s.endsWith(from)) return null;
    const stem = s.slice(0, -from.length);
    return isVowel(stem[stem.length - 1]) ? null : stem + to;
  }
  function keys(typed) {
    const base = typed.replace(/kh/g, 'h').replace(/x/g, 'ks').replace(/c(?!h)/g, 'k');
    let all = [base];
    for (const rule of REWRITES) {
      const more = [];
      for (const s of all) { const r = rewrite(rule, s); if (r !== null && !all.includes(r)) more.push(r); }
      all = all.concat(more);
      if (all.length >= 8) { all.length = 8; break; }
    }
    return [...new Set(all.map(s => s.replace(/(.)\1+/g, '$1').replace(/[ei]/g, '')))].filter(Boolean);
  }

  function letter(ch) {
    const code = ch.codePointAt(0);
    return code < 0x1200 || code > 0x1357 ? null : { order: code % 8, vowel: (code & ~7) === 0x12A0 || (code & ~7) === 0x12D0 };
  }
  function fair(v, o, lone, last) {
    switch (v) {
      case '': return o === 5;
      case 'e': return o === 4 || (o === 0 && !lone) || (o === 5 && (lone || !last));
      case 'i': return o === 2 || (o === 5 && !last);
      case 'a': return o === 3 || (lone && o === 0);
      default: return o === ORDER[v];
    }
  }
  function couldSpell(typed, word) {
    return [false, true].some(split => {
      const u = units(typed, split);
      return u.length === word.length && u.every(([c, v], i) => {
        const l = letter(word[i]);
        return l && l.vowel === !c && fair(v, l.order, !c, i + 1 === u.length);
      });
    });
  }
  const FIT = { '': { 5: 1, 0: .5, 4: .3 }, e: { 0: 1, 4: .7, 5: .7 }, eSixth: { 5: 1, 0: .3, 4: .2 }, eLone: { 5: 1, 0: .7, 4: .3 }, i: { 2: 1, 5: .8, 4: 0 }, a: { 3: 1, 0: .4 }, aLone: { 0: 1, 3: 1 }, u: { 1: 1 }, o: { 6: 1 }, ie: { 4: 1, 0: .3, 2: .3 } };
  function agreement(u, word) {
    if (u.length !== word.length) return 0;
    let a = 0, b = 0;
    for (let i = 0; i < u.length; i++) {
      const [c, v] = u[i], l = letter(word[i]);
      if (!l || l.vowel !== !c || l.order === 7) return 0;
      const fit = name => { const f = FIT[name][l.order]; return f === undefined ? -3 : f; };
      const plain = v === 'e' && !c ? 'eLone' : v === 'a' && !c ? 'aLone' : v;
      a += fit(plain); b += fit(v === 'e' && c ? 'eSixth' : plain);
    }
    return Math.max(a, b);
  }

  let freq = new Map(), byKey = new Map(), sorted = [];
  // One word per line, most common first: word, key, frequency.
  function load(text) {
    freq = new Map(); byKey = new Map();
    for (const line of text.split('\n')) {
      const [word, key, f] = line.split(' ');
      if (!f) continue;
      freq.set(word, +f);
      if (byKey.has(key)) byKey.get(key).push(word); else byKey.set(key, [word]);
    }
    sorted = [...byKey.keys()].sort();
  }
  const exact = key => byKey.get(key) || [];
  function starting(key) {
    let lo = 0, hi = sorted.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] < key) lo = mid + 1; else hi = mid; }
    const out = [];
    for (; lo < sorted.length && sorted[lo].startsWith(key); lo++) for (const w of byKey.get(sorted[lo])) out.push([w, sorted[lo]]);
    return out.sort((x, y) => freq.get(y[0]) - freq.get(x[0])).slice(0, 10);
  }
  const withA = (typed, key) => typed[0] === 'a' && key[0] === 'a' && key.length > 1;

  // Names people write the English way, which the letters alone get wrong.
  const NAMES = { ethiopia: 'ኢትዮጵያ', etiopia: 'ኢትዮጵያ', ethiopian: 'ኢትዮጵያን', ethio: 'ኢትዮ', eritrea: 'ኤርትራ', oromia: 'ኦሮሚያ', amhara: 'አማራ', amharic: 'አማርኛ', amharigna: 'አማርኛ', gondar: 'ጎንደር', axum: 'አክሱም', jimma: 'ጅማ', harar: 'ሐረር', somalia: 'ሶማሊያ', kenya: 'ኬንያ', egypt: 'ግብፅ', europe: 'አውሮፓ', england: 'እንግሊዝ', london: 'ለንደን', jesus: 'ኢየሱስ', christ: 'ክርስቶስ', mariam: 'ማርያም', facebook: 'ፌስቡክ', telegram: 'ቴሌግራም', google: 'ጉግል' };

  function correction(typed) {
    if (Object.hasOwn(NAMES, typed)) return NAMES[typed];
    if (units(typed).length < 2) return '';
    const lit = literal(typed), known = freq.get(lit) || 0;
    if (known > 100) return '';
    let best = '', most = Math.max(50, known * 300) - 1;
    const look = words => { for (const w of words) if (freq.get(w) > most && w !== lit && couldSpell(typed, w)) { best = w; most = freq.get(w); } };
    for (const key of keys(typed)) {
      look(exact(key));
      if (withA(typed, key)) look(exact(key.slice(1)).filter(w => w[0] === 'አ'));
    }
    return best;
  }
  function suggestions(typed) {
    const u = units(typed), scores = new Map();
    const add = (w, extra, variant, whole) => {
      const s = Math.log(freq.get(w)) + (whole ? 3.5 : 0) - 1.5 * variant - .3 * extra + (variant ? 0 : .8 * agreement(u, w));
      if (!(scores.get(w) >= s)) scores.set(w, s);
    };
    const look = (key, n, ok) => {
      exact(key).filter(ok).slice(0, 12).forEach(w => add(w, 0, n, true));
      if (key.length > 1) starting(key).filter(([w]) => ok(w)).forEach(([w, k]) => add(w, k.length - key.length, n, false));
    };
    keys(typed).forEach((key, n) => {
      look(key, n, () => true);
      if (withA(typed, key)) look(key.slice(1), n, w => w[0] === 'አ');
    });
    return [...scores].sort((x, y) => y[1] - x[1]).map(e => e[0]);
  }
  // What the keyboard would offer, best first.
  function candidates(typed) {
    const lit = literal(typed);
    const list = units(typed).length < 2 ? [lit] : [correction(typed), lit, ...suggestions(typed)];
    return [...new Set(list.filter(Boolean))].slice(0, 5);
  }
  // The forms of the last letter, each with the spelling that gives it.
  function forms(typed) {
    const u = units(typed);
    if (!u.length) return null;
    const last = u[u.length - 1], lone = !last[0];
    const stem = lone ? typed.replace(/(ee|ie|([aeiou])\2?)$/, '') : typed.replace(/[aeiou]+$/, '');
    return SPELL.map((v, i) => {
      const s = lone ? LONE[i] : v;
      return { letter: String.fromCodePoint(ROWS[last[0]] + i), label: s === '' ? '–' : s, typed: s === null ? null : stem + s, on: i === orderOf(last) };
    });
  }
  const PUNCTUATION = { '.': '።', ',': '፣', ';': '፤', ':': '፥', '?': '፧' };
  const api = { load, literal, correction, candidates, forms, PUNCTUATION };
  if (typeof module !== 'undefined') module.exports = api; else root.Typing = api;
})(this);
