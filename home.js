(function () {
  const $ = id => document.getElementById(id);
  const input = $('latin'), output = $('amharic'), forms = $('forms'), words = $('words'), copy = $('copy');

  // The main button goes straight to the visitor's own device.
  const agent = navigator.userAgent;
  const device = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1) ? 'ios'
    : /Android/.test(agent) ? 'android' : /Macintosh/.test(agent) ? 'mac' : /Windows/.test(agent) ? 'windows' : '';
  const label = { ios: 'Get it on the App Store', android: 'Get it on Google Play', mac: 'Download for Mac', windows: 'Download for Windows' }[device];
  if (label) {
    $('main-download').href = document.querySelector('[data-device="' + device + '"] .btn').href;
    $('main-download').textContent = label;
    $('other-devices').textContent = 'Other devices';
  }

  const chosen = new Map(); // typed word -> the word picked for it
  const best = typed => chosen.get(typed) || Typing.candidates(typed)[0] || '';
  const convert = text => text.toLowerCase().replace(/[a-z]+|[.,;:?]/g, t => Typing.PUNCTUATION[t] || best(t));
  const lastWord = () => (input.value.toLowerCase().match(/([a-z]+)[^a-z]*$/) || [])[1] || '';
  const replaceLast = typed => { input.value = input.value.replace(/[a-zA-Z]+([^a-zA-Z]*)$/, (all, end) => typed + end); };

  function button(text, on, click) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (on) b.setAttribute('aria-pressed', 'true');
    b.addEventListener('mousedown', e => e.preventDefault()); // keeps the cursor in the box
    b.addEventListener('click', click);
    return b;
  }
  function show() {
    const typed = lastWord(), now = typed && best(typed);
    output.textContent = convert(input.value) || '\u00a0';
    output.scrollLeft = output.scrollWidth;
    forms.replaceChildren(...((typed && Typing.forms(typed)) || Typing.forms('se')).map(f => {
      const b = button(f.letter, typed && now.endsWith(f.letter), () => {
        const picked = now.slice(0, -1) + f.letter;
        replaceLast(f.typed);
        chosen.set(f.typed, picked);
        show();
      });
      const key = document.createElement('small');
      key.textContent = f.label === null ? '' : f.label;
      b.append(key);
      b.disabled = !typed || f.typed === null;
      return b;
    }));
    const list = typed ? [...new Set([now, ...Typing.candidates(typed)])].slice(0, 5) : [];
    words.replaceChildren(...list.map(w => button(w, w === now, () => { chosen.set(typed, w); show(); })));
  }

  let loading;
  const load = () => loading = loading || fetch('/words.txt').then(r => r.ok ? r.text() : '').then(t => { Typing.load(t); show(); }).catch(() => {});
  input.addEventListener('input', () => { load(); show(); });
  input.addEventListener('focus', () => { load(); if (input.value === 'selam') input.select(); });
  if (document.readyState === 'complete') load(); else addEventListener('load', load);

  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(convert(input.value)); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Could not copy'; }
    setTimeout(() => { copy.textContent = 'Copy'; }, 1500);
  });
  show();
})();
