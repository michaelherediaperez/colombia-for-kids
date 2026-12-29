/* Colombia for kids: slide builders and presentation engine. */
(() => {
const D = window.MAPDATA, M = window.MEDIA;
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const css = t => { const s = document.createElement('style'); s.textContent = t; document.head.appendChild(s); };
const src = key => M.photo[key] || `media/${key}.jpg`;
const ph = (key, label, cls = '', style = '') =>
  `<div class="ph ${cls}" data-photo="${key}" style="${style}"><span class="lbl">${label}<small>${src(key)}</small></span></div>`;

/* ---------- colours ---------- */
const NAT = {
  car: { c: '#F2B33D', n: 'Caribbean' },
  and: { c: '#C47A52', n: 'Andes' },
  pac: { c: '#2BA39A', n: 'Pacific' },
  orin: { c: '#A6C25A', n: 'Orinoquía' },
  ama: { c: '#3FA566', n: 'Amazon' },
  ins: { c: '#49A9DE', n: 'Insular Region' },
};
const PAC_SPLIT = ['76', '19', '52']; // only the coastal part of these departments is Pacific
const INSET = [102, 148];            // San Andrés inside the map's inset box

/* ---------- Colombia map builder ---------- */
function mapSVG(el, o) {
  const fill = o.fill || (() => '#2A3753');
  let s = `<defs><clipPath id="pc-${el.id}"><path d="${D.pacClipD}"/></clipPath></defs>`;
  D.depts.forEach((d, i) => {
    s += `<path class="dp ${o.anim ? 'fillin' : ''}" style="fill:${fill(d)};--i:${o.order ? o.order(d) : i % 12}" d="${d.d}"/>`;
  });
  if (o.pacFill) {
    s += `<g clip-path="url(#pc-${el.id})">`;
    D.depts.filter(d => PAC_SPLIT.includes(d.c)).forEach(d => {
      s += `<path class="dp ${o.anim ? 'fillin' : ''}" style="fill:${o.pacFill};--i:${o.pacOrder || 3}" d="${d.d}"/>`;
    });
    s += `</g>`;
  }
  if (o.inset) {
    const st = o.insetStroke || '#3A4A6B';
    s += `<g transform="translate(40,40)"><rect width="170" height="170" rx="12" fill="none" stroke="${st}" stroke-width="2"/>` +
      `<ellipse cx="62" cy="108" rx="16" ry="26" fill="${o.inset}"/><ellipse cx="120" cy="44" rx="11" ry="15" fill="${o.inset}"/>` +
      `<text x="85" y="160" text-anchor="middle" fill="${st}" style="font:600 22px 'Baloo 2',sans-serif">San Andrés</text></g>`;
  }
  if (o.extra) s += o.extra;
  el.innerHTML = s;
}


const NAME = (n, sub) => `<p class="name">${n}${sub ? `<small>${sub}</small>` : ''}</p>`;
const box = (key, name, sub, x, y, w, h, cls, attr = '', style = '') =>
  `<div class="box ${cls}" ${attr} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${style}">${ph(key, name, 'sq')}${name ? NAME(name, sub) : ''}</div>`;
// a small plane seen from above, pointing right, centred on 0,0
const PLANE = 'M30 0C30-4 24-5 18-5L8-5-6-26-13-26-6-5-18-5-24-12-29-12-25 0-29 12-24 12-18 5-6 5-13 26-6 26 8 5 18 5C24 5 30 4 30 0Z';

/* title */
mapSVG($('#titleMap'), {});
$$('#titleMap path.dp').forEach(p => { p.style.fill = 'rgba(244,180,26,.08)'; p.style.stroke = 'rgba(244,180,26,.45)'; p.style.strokeWidth = '1.5'; });
$('#titlePlane').innerHTML = `<g class="plane"><path transform="scale(2.4)" d="${PLANE}"/></g>`;

/* who am I */
{
  const [x, y] = D.pins.manizales;
  mapSVG($('#meMap'), { fill: d => d.c === '17' ? '#D64933' : '#D9CFBB',
    extra: `<circle class="pulse" cx="${x}" cy="${y}" r="10" fill="none" stroke="#D64933" stroke-width="6"/><circle cx="${x}" cy="${y}" r="16" fill="#D64933" stroke="#F5EFE3" stroke-width="4"/>` });
}

/* world: the map is centred on 150°E, like world maps in China (Miller projection, 1700 wide).
   The plane follows the real shortest route from Shanghai to Bogotá while the kilometres count up. */
let startFlight, stopFlight;
{
  const w = D.world, [ax, ay] = w.china, [bx, by] = w.col, rad = Math.PI / 180;
  const fill = n => n === 'Colombia' ? '#F4B41A' : n === 'China' ? '#D64933' : '#2A3A5A';
  const label = (x, y, t, c) => `<text x="${x}" y="${y}" text-anchor="middle" style="font:700 54px 'Baloo 2','Microsoft YaHei',sans-serif;fill:${c};stroke:#0F1B2D;stroke-width:10;paint-order:stroke">${t}</text>`;
  $('#worldMap').innerHTML = `<path d="${w.sphere}" fill="#16243B"/>` +
    w.countries.map(c => `<path d="${c.d}" fill="${fill(c.n)}" stroke="#0F1B2D" stroke-width="1"/>`).join('') +
    `<circle class="pulse" cx="${bx}" cy="${by}" r="10" fill="none" stroke="#F4B41A" stroke-width="5"/>` +
    `<polyline class="route" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 13"/>` +
    label(ax - 10, ay + 20, '中国', '#F5EFE3') + label(bx - 140, by + 62, 'Colombia', '#F4B41A') +
    `<g class="plane"><path transform="scale(1.7)" d="${PLANE}"/></g>`;
  // great circle between the two cities, as unit vectors
  const vec = (lat, lon) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)];
  const A = vec(31.23, 121.47), B = vec(4.71, -74.07), ang = Math.acos(A[0] * B[0] + A[1] * B[1] + A[2] * B[2]);
  const KM = 6371 * ang, R = 1700 / (2 * Math.PI);
  const miller = lat => R * 1.25 * Math.log(Math.tan(Math.PI / 4 + .4 * lat * rad));
  const y0 = by + miller(4);   // the equator on this map
  const at = t => {
    const p = Math.sin((1 - t) * ang) / Math.sin(ang), q = Math.sin(t * ang) / Math.sin(ang);
    const [x, y, z] = A.map((v, i) => p * v + q * B[i]);
    return [((Math.atan2(y, x) / rad + 30 + 360) % 360) / 360 * 1700, y0 - miller(Math.asin(z) / rad)];
  };
  const plane = $('#worldMap .plane'), route = $('#worldMap .route'), km = $('#km');
  const draw = t => {
    const [x, y] = at(t), [x1, y1] = at(Math.max(0, t - .005)), [x2, y2] = at(Math.min(1, t + .005));
    plane.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(y2 - y1, x2 - x1) / rad}) scale(${1 - .6 * t ** 12})`);   // smaller as it lands, so Colombia stays visible
    const n = Math.ceil(t * 80);
    route.setAttribute('points', Array.from({ length: n + 1 }, (_, i) => at(n ? t * i / n : 0).map(v => v.toFixed(1)).join()).join(' '));
    km.firstChild.data = (t === 1 ? Math.round(KM / 100) * 100 : Math.round(KM * t)).toLocaleString('en-US');
    km.classList.toggle('done', t === 1);
  };
  let raf = 0;
  stopFlight = () => { cancelAnimationFrame(raf); draw(0); };
  startFlight = () => {
    stopFlight();
    const t0 = performance.now() + 1800, dur = 8000;
    const tick = now => {
      const u = Math.min(1, Math.max(0, (now - t0) / dur));
      draw(u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));
      if (u < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
}

/* 4 · how big: Europe, Africa, China */
{
  const hiEU = ['Spain', 'France', 'Portugal'];
  const ov = (o, hi) => o.countries.map(c => `<path class="ov ${hi.includes(c.n) ? 'ovhi' : ''}" d="${c.d}"/>`).join('') +
    `<g transform="translate(${o.at[0]},${o.at[1]})"><g class="colfly"><path d="${o.col}"/></g></g>`;
  $('#euMap').innerHTML = ov(D.europe, hiEU);
  $('#afMap').innerHTML = ov(D.africa, ['Ethiopia']);
  const c = D.china;
  $('#chMap').innerHTML = `<path class="ch" d="${c.d}"/><g transform="translate(450,330)"><path class="c2" d="${c.col}"/></g><circle class="sh" cx="${c.shanghai[0]}" cy="${c.shanghai[1]}" r="9"/>`;
  css(`
   #s-size .ov{fill:#22314D;stroke:#0F1B2D;stroke-width:1.2;transition:fill .8s}
   #s-size .colfly path{fill:rgba(244,180,26,.55);stroke:#F4B41A;stroke-width:4}
   #s-size .colfly{opacity:0;transform:translate(-1400px,300px);transition:transform 1.6s cubic-bezier(.3,.8,.2,1),opacity .6s}
   #s-size[data-s="1"] #euMap .colfly, #s-size[data-s="2"] #euMap .colfly{opacity:1;transform:none}
   #s-size[data-s="2"] #euMap .ovhi{fill:#5A79B8}
   #afMap .colfly{transform:translate(-900px,0)}
   #s-size[data-s="3"] #afMap .colfly{opacity:1;transform:none;transition-delay:.5s}
   #s-size[data-s="3"] #afMap .ovhi{fill:#5A79B8;transition-delay:1.6s}
   #chMap .ch{fill:#22314D;stroke:#5A79B8;stroke-width:3}
   #chMap .c2{fill:#F4B41A;stroke:#0F1B2D;stroke-width:2}
   #chMap .sh{fill:#D64933}`);
}

/* small flags, all drawn 30 x 20 */
{
  // a star with one point towards the angle a (degrees)
  const star = (cx, cy, r, a = -90) => `<polygon points="${Array.from({ length: 10 }, (_, i) => {
    const q = (a + i * 36) * Math.PI / 180, d = i % 2 ? r * .382 : r; return (cx + d * Math.cos(q)).toFixed(2) + ',' + (cy + d * Math.sin(q)).toFixed(2); }).join(' ')}"/>`;
  const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  const FLAG = {
    spain: R(0, 0, 30, 20, '#AA151B') + R(0, 5, 30, 10, '#F1BF00') + R(6.2, 7.6, 1, 5, '#C8B1A0') + R(12.8, 7.6, 1, 5, '#C8B1A0') +
      '<path d="M8 7.6h4v3.4a2 2 0 0 1-4 0z" fill="#AA151B"/><path d="M10 7.6h2v2.4h-2zM8 10h2v2.9a2 2 0 0 1-2-1.9z" fill="#F4EDE4"/><path d="M8 7.3l-.3-1.5 1.2.5L10 5.4l1.1.9 1.2-.5L12 7.3z" fill="#AA151B"/>',
    france: R(0, 0, 10, 20, '#0055A4') + R(10, 0, 10, 20, '#fff') + R(20, 0, 10, 20, '#EF4135'),
    portugal: R(0, 0, 12, 20, '#006600') + R(12, 0, 18, 20, '#FF0000') + '<circle cx="12" cy="10" r="4.6" fill="none" stroke="#FFE000" stroke-width="1.3"/><path d="M7.4 10h9.2M12 5.4v9.2" stroke="#FFE000" stroke-width=".9"/>' +
      '<path d="M9.2 7h5.6v3.6a2.8 2.8 0 0 1-5.6 0z" fill="#FF0000" stroke="#fff" stroke-width=".5"/><path d="M10.4 8.1h3.2v2.5a1.6 1.6 0 0 1-3.2 0z" fill="#fff"/>' +
      [[12, 8.8], [11.1, 9.9], [12, 9.9], [12.9, 9.9], [12, 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".38" fill="#003399"/>`).join(''),
    ethiopia: R(0, 0, 30, 6.67, '#078930') + R(0, 6.67, 30, 6.67, '#FCDD09') + R(0, 13.33, 30, 6.67, '#DA121A') + '<circle cx="15" cy="10" r="6" fill="#0F47AF"/>' +
      `<polygon fill="none" stroke="#FCDD09" stroke-width=".7" points="${[0, 2, 4, 1, 3].map(i => { const q = (-90 + i * 72) * Math.PI / 180; return (15 + 4.6 * Math.cos(q)).toFixed(2) + ',' + (10 + 4.6 * Math.sin(q)).toFixed(2); }).join(' ')}"/>` +
      `<path stroke="#FCDD09" stroke-width=".6" d="${[0, 1, 2, 3, 4].map(i => { const q = (-54 + i * 72) * Math.PI / 180, p = d => (15 + d * Math.cos(q)).toFixed(2) + ' ' + (10 + d * Math.sin(q)).toFixed(2); return `M${p(2.6)}L${p(4.6)}`; }).join('')}"/>`,
    // the four small stars each point to the centre of the big one
    china: R(0, 0, 30, 20, '#EE1C25') + `<g fill="#FFFF00">${star(5, 5, 3)}${[[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => star(x, y, 1, Math.atan2(5 - y, 5 - x) * 180 / Math.PI)).join('')}</g>`,
  };
  $$('.flag').forEach(f => { f.innerHTML = `<svg viewBox="0 0 30 20">${FLAG[f.dataset.flag]}</svg>`; });
}

/* natural regions */
{
  const order = { car: 0, and: 1, pac: 2, orin: 3, ama: 4, ins: 5 };
  mapSVG($('#regMap'), { anim: true, fill: d => NAT[d.nat].c, order: d => order[d.nat] * 2,
    pacFill: NAT.pac.c, pacOrder: 4, inset: NAT.ins.c, insetStroke: '#B8AA90' });
  $('#regLegend').innerHTML = Object.values(NAT).map((v, i) => `<div class="in" style="--i:${i + 2};display:flex;gap:30px;align-items:center">
    <span class="dot" style="--i:${i};width:64px;height:64px;border-radius:50%;background:${v.c}"></span><p style="font:600 60px/1 var(--sans)">${v.n}</p></div>`).join('');
}

/* stacks of postcards: the first card is there on arrival, then one per click. w: a narrower card, for upright photos */
const stack = cards => cards.map((c, i) => `<div class="pc st" data-at="${i}" style="--tilt:${[-1.5, 1.2, -.8, 1.6][i % 4]}deg">${
  box(c.k, c.t, c.s || '', (1100 - (c.w || 1100)) / 2, 0, c.w || 1100, 820, '')}</div>`).join('');
// one pin per card on the map; each hides when the next card comes, the last one stays
const pins = cards => cards.map((c, i) => `<g class="st fade ${i < cards.length - 1 ? `until" data-until="${i + 1}` : ''}" data-at="${i}">
  <circle class="pulse" cx="${c.at[0]}" cy="${c.at[1]}" r="10" fill="none" stroke="#D64933" stroke-width="10"/><circle cx="${c.at[0]}" cy="${c.at[1]}" r="24" fill="#D64933" stroke="#fff" stroke-width="8"/></g>`).join('');
const P = D.pins;

/* postcards */
{
  const cards = [
    { k: 'sierra', t: 'Snow near the beach', at: P.sierra }, { k: 'ruiz', t: 'A volcano', at: P.ruiz }, { k: 'tatacoa', t: 'A desert', at: P.tatacoa },
    { k: 'cano', t: 'A river of colours', at: P.cano }, { k: 'lajas', t: 'A church on a bridge', at: P.lajas }, { k: 'pacific', t: 'Whales!', at: P.nuqui },
    { k: 'amazon', t: 'Giant trees', at: P.leticia }, { k: 'sanandres', t: 'The sea of seven colours', at: INSET },
  ];
  // two piles: the hummingbirds slide comes in between, right after the volcano
  [['', cards.slice(0, 2)], ['2', cards.slice(2)]].forEach(([n, pile]) => {
    mapSVG($('#postMap' + n), { fill: d => NAT[d.nat].c, pacFill: NAT.pac.c, inset: NAT.ins.c, extra: pins(pile) });
    $('#postcards' + n).innerHTML = stack(pile);
  });
}

/* cities */
{
  // same Mercator fit as the map, taken from two places it already has (Manizales and Leticia)
  const my = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)), A = [-75.517, 5.07], B = [-69.94, -4.215];
  const ll = (lon, lat) => [P.manizales[0] + (lon - A[0]) * (P.leticia[0] - P.manizales[0]) / (B[0] - A[0]),
    P.manizales[1] + (my(lat) - my(A[1])) * (P.leticia[1] - P.manizales[1]) / (my(B[1]) - my(A[1]))];
  const cards = [
    { k: 'city-bogota', t: 'Bogotá', s: 'our giant capital', at: ll(-74.08, 4.61) },
    { k: 'city-medellin', t: 'Medellín', s: 'spring all year long', at: ll(-75.57, 6.25) },
    { k: 'city-cartagena', t: 'Cartagena', s: 'old walls and tall towers', at: ll(-75.51, 10.4) },
    { k: 'manizales4', t: 'Manizales', s: 'my home!', at: P.manizales },
  ];
  mapSVG($('#cityMap'), { fill: d => NAT[d.nat].c, pacFill: NAT.pac.c, inset: NAT.ins.c, insetStroke: '#B8AA90', extra: pins(cards) });
  $('#cities').innerHTML = stack(cards);
  $('#birds').innerHTML = [1, 2, 3, 4].map(n => box('colibri-' + n, '', '', 60 + (n - 1) * 457, 300, 430, 700, 'pop', '', `--i:${n}`)).join('');
  const towns = [
    { k: 'town-salento', t: 'Salento', s: 'colourful houses', at: ll(-75.57, 4.64) },
    { k: 'town-guatape', t: 'Guatapé', s: 'next to a giant rock', at: ll(-75.16, 6.23) },
    { k: 'town-jardin', t: 'Jardín', s: 'its name means garden', at: ll(-75.82, 5.6) },
    { k: 'town-villa-de-leyva', t: 'Villa de Leyva', s: 'a very big square', at: ll(-73.52, 5.63) },
  ];
  mapSVG($('#townMap'), { fill: d => NAT[d.nat].c, pacFill: NAT.pac.c, inset: NAT.ins.c, insetStroke: '#B8AA90', extra: pins(towns) });
  $('#towns').innerHTML = stack(towns);
}

/* regions: a music slide, then a food slide if it has food: [photo, name, in a few words, width of the card for upright photos].
   The Amazon comes last, after its own divider, and is followed by the animals instead of food. */
const REGIONS = [
  { id: 'caribe', nat: 'car', name: 'Caribbean', at: [420, 215], land: 'Mompox', dance: 'Cumbia',
    food: [['food-pescado-frito', 'Fried fish', 'with coconut rice and patacón'], ['food-fritos-costenos', 'Fritos costeños', 'crunchy fried snacks', 580]] },
  { id: 'pacifico', nat: 'pac', name: 'Pacific', at: [205, 560], land: 'Nuquí', dance: 'Currulao',
    food: [['food-encocado', 'Encocado', 'seafood in coconut sauce'], ['food-chontaduro', 'Chontaduro', 'a palm fruit']] },
  { id: 'andes', nat: 'and', name: 'Andes', at: [343, 479], land: 'Mountain farm', dance: 'Bambuco',
    food: [['food-huevos-pericos', 'Huevos pericos', 'our breakfast, with arepa', 660], ['food-bandeja-paisa', 'Bandeja paisa', 'a giant plate'],
      ['food-ajiaco', 'Ajiaco', 'chicken and potato soup'], ['food-tamal', 'Tamal Tolimense', 'a present to eat, in a leaf'],
      ['food-sancocho', 'Sancocho', 'a big family soup'], ['food-empanadas', 'Empanadas', 'crunchy corn pockets']],
    more: { title: 'Coffee land', cards: [{ k: 'coffee-farm', t: 'Hacienda', s: 'a coffee farm' },
      { k: 'coffee-picking', t: 'Picking coffee', s: 'by hand, one by one' }, { k: 'coffee-jeep', t: 'Jeep Willys', s: 'it carries the coffee' }] } },
  { id: 'llanos', nat: 'orin', name: 'Orinoquía', at: [641, 499], land: 'Horse land', dance: 'Joropo' },
  { id: 'islas', nat: 'ins', name: 'Insular Region', at: [290, 125], land: 'Providencia', dance: 'Island dress' },
  { id: 'amazonia', nat: 'ama', name: 'Amazon', at: [595, 850], land: 'Amazon river', dance: 'Indigenous people', danceSub: 'of the Amazon' },
];
{
  let from = P.manizales;
  const slidesOf = r => {
    const rc = NAT[r.nat].c;
    return `<section class="slide dark flight" id="s-${r.id}" style="--rc:${rc}">
      <h2 class="title in abs" style="--i:0;left:80px;top:80px;font-size:130px;color:var(--rc)">${r.name}</h2>
      ${box('region-' + r.id, r.land, '', 80, 290, 620, 600, 'pop', '', '--i:1')}
      ${box('dress-' + r.id, r.dance, r.danceSub || '', 735, 290, 790, 600, 'pop dancer', '', '--i:2')}
      <svg class="abs map" id="m-${r.id}" style="left:1555px;top:60px;width:340px;height:391px;overflow:visible" viewBox="0 0 1000 1150"></svg>
      <div class="aud tall in abs" data-audio="${r.id}" data-play-at="1" style="--i:4;left:1555px;top:600px;width:340px"></div>
    </section>${r.more ? `
    <section class="slide light flip" id="x-${r.id}" style="--rc:${rc}">
      <h2 class="title in abs" style="--i:0;left:1270px;top:80px;font-size:104px">${r.more.title}</h2>
      <svg class="abs map" id="xm-${r.id}" style="left:1250px;top:330px;width:600px;height:690px" viewBox="0 0 1000 1150"></svg>
      ${stack(r.more.cards)}
    </section>` : ''}${r.food ? `
    <section class="slide light" id="f-${r.id}" style="--rc:${rc}">
      <h2 class="title in abs" style="--i:0;left:80px;top:80px;font-size:130px">¡Qué rico!</h2>
      <p class="in abs" style="--i:4;left:84px;top:215px;font:700 72px/1 var(--sans);color:var(--red)">Yummy!</p>
      <svg class="abs map" id="fm-${r.id}" style="left:90px;top:360px;width:570px;height:655px" viewBox="0 0 1000 1150"></svg>
      ${stack(r.food.map(([k, t, s, w]) => ({ k, t, s, w })))}
    </section>` : ''}`;
  };
  $('#spots').outerHTML = REGIONS.filter(r => r.id !== 'amazonia').map(slidesOf).join('');
  $('#jungle').outerHTML = slidesOf(REGIONS.find(r => r.id === 'amazonia'));
  REGIONS.forEach(r => {
    const c = NAT[r.nat].c, [x0, y0] = from, [x1, y1] = r.at;
    const paint = off => ({ fill: d => d.nat === r.nat ? c : off, pacFill: r.nat === 'pac' ? c : off, inset: r.nat === 'ins' ? c : off });
    mapSVG($('#m-' + r.id), { ...paint('#2A3A5A'), insetStroke: r.nat === 'ins' ? c : '#3A4A6B',
      extra: `<g class="plane hop" style="--x0:${x0}px;--y0:${y0}px;--x1:${x1}px;--y1:${y1}px;--r:${Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI}deg"><path d="${PLANE}"/></g>` });
    if (r.food) mapSVG($('#fm-' + r.id), { ...paint('#DCD1BC'), insetStroke: r.nat === 'ins' ? c : '#B8AA90' });
    if (r.more) mapSVG($('#xm-' + r.id), { ...paint('#DCD1BC'), insetStroke: '#B8AA90' });
    from = r.at;
  });
}

/* Amazon animals: first the title, then the photo of the hills, then one row of round photos per click.
   All 15 live in the Amazon rainforest; the blue (hyacinth) macaw only in Brazil, Bolivia and Paraguay, not in Colombia. */
{
  const ROWS = [
    [['jaguar', 'Jaguar'], ['sloth', 'Sloth'], ['monkey', 'Woolly monkey'], ['uakari', 'Uakari'], ['dog', 'Jungle dog']],
    [['dolphin', 'Pink dolphin'], ['manatee', 'Manatee'], ['otter', 'Giant otter'], ['piranha', 'Piranha'], ['eel', 'Electric eel']],
    [['anaconda', 'Anaconda'], ['caiman', 'Black caiman'], ['toad', 'Giant toad'], ['macaw', 'Blue macaw'], ['eagle', 'Harpy eagle']],
  ];
  $('#animals').innerHTML = box('amazon-mavicure', 'Cerros de Mavicure', 'giant old rocks', 40, 185, 600, 800, 'pop', '', '--i:9') +
    ROWS.map((row, r) => row.map(([k, n], i) => box('animal-' + k, n, '', 665 + i * 246, 180 + r * 288, 232, 232, 'an st', `data-at="${r + 1}"`, `--i:${i}`)).join('')).join('');
}

/* guess the sound: click 1 plays it, click 2 shows the answer. The guacharaca has a third click:
   the instrument is named after a bird whose call it is said to imitate (en.wikipedia.org/wiki/Guacharaca). */
{
  const INST = {
    accordion: ['Accordion', ''], marimba: ['Marimba', ''], guacharaca: ['Guacharaca', 'scratch, scratch!'],
    cununo: ['Cununo', 'a drum'], tiple: ['Tiple', 'a small guitar'],
  };
  // [answer, the three choices]. The guacharaca photo also shows an accordion: keep those two apart.
  const ROUNDS = [
    ['cununo', ['tiple', 'cununo', 'accordion']], ['accordion', ['accordion', 'marimba', 'tiple']],
    ['marimba', ['tiple', 'cununo', 'marimba']], ['guacharaca', ['marimba', 'guacharaca', 'cununo']],
    ['tiple', ['marimba', 'guacharaca', 'tiple']],
  ];
  const COL = Object.values(NAT).map(v => v.c);
  const confetti = Array.from({ length: 36 }, (_, i) => {
    const a = i * 2.4, d = 330 + (i * 83) % 330;
    return `<i class="confetti" style="--c:${COL[i % COL.length]};--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--rot:${i * 97 % 720}deg"></i>`;
  }).join('');
  $('#game').outerHTML = ROUNDS.map(([ans, ch], n) => `<section class="slide ${n % 2 ? 'light' : 'dark'} game" id="g-${ans}">
    <h2 class="title in abs" style="--i:0;left:80px;top:60px;font-size:110px">What is this sound?</h2>
    ${ch.map((k, i) => `<div class="choice ${k === ans ? 'yes' : ''}" ${k === ans ? 'data-at="2"' : ''} style="left:${85 + i * 605}px">
      ${box(k, INST[k][0], INST[k][1], 0, 0, 540, 540, 'pop', '', `--i:${i + 1}`)}${k === ans ? confetti : ''}</div>`).join('')}
    <div class="aud solo in abs" data-audio="${ans}" data-play-at="1" style="--i:4;left:875px;top:870px"></div>
    ${ans === 'guacharaca' ? box('bird-guacharaca', 'Guacharaca', 'a bird that sounds like this!', 920, 215, 860, 590, 'st', 'data-at="3"') : ''}
  </section>`).join('');
}

/* Christmas */
const boxes = list => list.map(([k, n, s, x, y, w, h], i) => box(k, n, s, x, y, w, h, 'pop', '', `--i:${i + 1}`)).join('');
$('#streets').innerHTML = boxes([['navidad2', 'Lights', '', 80, 260, 865, 720], ['navidad6', 'Candles', '', 975, 260, 865, 720]]);
// natilla: three tall photos. Buñuelos: dough (4:5), then frying and ready (square), each in a frame of its own shape.
$('#cooking').innerHTML = boxes([
  ['navidad3', '', '', 60, 280, 288, 660], ['navidad5', '', '', 362, 280, 288, 660], ['navidad4', '', '', 664, 280, 288, 660],
  ['navidad-bunuelos-1', '', '', 994, 280, 528, 660], ['navidad-bunuelos-2', '', '', 1538, 280, 322, 322], ['navidad-bunuelos-3', '', '', 1538, 618, 322, 322],
]) + [['Making natilla', 60, 892], ['Making buñuelos', 994, 866]].map(([n, x, w]) =>
  `<div class="abs pop" style="--i:7;left:${x}px;top:280px;width:${w}px;height:660px">${NAME(n)}</div>`).join('');
$('#home').innerHTML = boxes([['navidad-casa', 'Tree, lights and gifts', '', 80, 235, 780, 780], ['navidad1', 'Family dinner', '', 900, 235, 940, 780]]);
{
  // [name, in a few words, centre x, y, width, height of the ring], in % of the photo
  const foods = [['Natilla', 'a sweet milk pudding', 53.3, 67.6, 30, 40], ['Buñuelos', 'fried cheese balls', 71.5, 59, 17, 26],
    ['Pandebonos', 'warm cheese bread', 30.7, 58.5, 19, 28], ['Empanadas', 'crunchy corn pockets', 76.7, 80.5, 22, 32]];
  const lim = v => Math.max(0, Math.min(100, v));
  $('#tableZoom').innerHTML = foods.map(f => `<i class="ring" style="left:${f[2]}%;top:${f[3]}%;width:${f[4]}%;height:${f[5]}%"></i>`).join('');
  $('#tableNames').innerHTML = foods.map((f, i) => `<div class="st fade until" data-at="${i + 1}" data-until="${i + 2}">${NAME(f[0], f[1])}</div>`).join('') + `<i class="st" data-at="${foods.length + 1}"></i>`;
  css(foods.map((f, i) => `#s-table[data-s="${i + 1}"] .zoom{transform:scale(1.5);transform-origin:${lim(3 * f[2] - 100)}% ${lim(3 * f[3] - 100)}%}
    #s-table[data-s="${i + 1}"] .ring:nth-child(${i + 1}){opacity:1}`).join(''));
}
$$('.garland').forEach(g => { g.innerHTML = Array.from({ length: 26 }, (_, n) => `<i style="--n:${n % 3};--c:${['#F4B41A', '#D64933', '#49A9DE', '#A6C25A'][n % 4]}"></i>`).join(''); });

/* closing */
mapSVG($('#endMap'), { anim: true, fill: d => NAT[d.nat].c, pacFill: NAT.pac.c, inset: NAT.ins.c });

/* ---------- movement: title letters ---------- */
$$('h1, .title, #s-end .yay').forEach(t => {
  t.setAttribute('aria-label', t.textContent.trim());
  let c = 0;
  const walk = n => [...n.childNodes].forEach(k => {
    if (k.nodeType !== 3) return walk(k);
    const f = document.createElement('span');
    f.innerHTML = k.data.split(/(\s+)/).map(w => /\S/.test(w) ? `<span class="word">${[...w].map(x => `<span class="ch" style="--c:${c++}">${x}</span>`).join('')}</span>` : w ? ' ' : '').join('');
    k.replaceWith(...f.childNodes);
  });
  walk(t);
});
/* ---------- media ---------- */
$$('.ph[data-photo]').forEach(el => {
  const url = src(el.dataset.photo), im = new Image();
  im.onload = () => { el.insertAdjacentHTML('afterbegin', `<div class="img" style="background-image:url('${url}')"></div>`); el.classList.add('has'); };
  im.src = url;
});
const NOTES = [0, 1, 2, 3, 4, 5].map(n => `<b class="note" style="--n:${n};--nx:${[-150, 90, -60, 140, -110, 40][n]}px;--nr:${n % 2 ? 30 : -30}deg">${n % 2 ? '♪' : '♫'}</b>`).join('');
const PLAY = '<svg class="play" viewBox="0 0 40 40"><path d="M12 6 L34 20 L12 34 Z" fill="#0F1B2D"/></svg>';
$$('.aud[data-audio]').forEach(a => {
  const k = a.dataset.audio, lab = M.audioLabel[k] || '';
  a.innerHTML = `<div class="btn">${PLAY}<div class="eq"><i></i><i></i><i></i><i></i></div>${NOTES}</div><div><p class="t">${lab}</p><p class="s"></p></div>`;
  const au = new Audio(); au.preload = 'auto'; au.src = M.audio[k] || '';
  // if the .mp3 is not there yet, try the same name as .ogg before showing "add …"
  au.addEventListener('error', () => {
    if (/\.mp3$/.test(au.src)) { au.src = au.src.replace(/\.mp3$/, '.ogg'); return; }
    a.classList.add('missing'); $('.s', a).textContent = 'add ' + (M.audio[k] || '');
  });
  au.addEventListener('ended', () => a.classList.remove('playing'));
  a._au = au;
  a._play = () => {
    if (a.classList.contains('missing')) return;
    stopAudio(); au.currentTime = 0;
    const p = au.play(); if (p) p.catch(() => a.classList.remove('playing'));
    a.classList.add('playing');
  };
  a.addEventListener('click', e => {
    e.stopPropagation();
    if (!au.paused) { au.pause(); a.classList.remove('playing'); return; }
    a._play();
  });
});
function stopAudio() {
  $$('.aud').forEach(a => { if (a._au && !a._au.paused) a._au.pause(); a.classList.remove('playing'); });
}
// Intro music: plays while slide 1 is on screen, fades out when leaving it.
const intro = new Audio(); intro.preload = 'auto'; intro.src = M.audio.intro || '';
let introBlocked = false;
function playIntro() {
  clearInterval(intro._fade); intro.volume = 1;
  try { intro.currentTime = 0; } catch (_) {}
  const p = intro.play();
  if (p) p.then(() => { introBlocked = false; }, e => { introBlocked = e && e.name === 'NotAllowedError'; });
}
function fadeIntro() {
  clearInterval(intro._fade); introBlocked = false;
  if (intro.paused) return;
  intro._fade = setInterval(() => {
    intro.volume = Math.max(0, intro.volume - 0.08);
    if (intro.volume <= 0.01) { clearInterval(intro._fade); intro.pause(); }
  }, 60);
}
// Outro music: starts when the last slide comes on, fades out if you go back.
const outro = new Audio(); outro.preload = 'auto'; outro.src = M.audio.outro || '';
function playOutro() {
  clearInterval(outro._fade); outro.volume = 1;
  try { outro.currentTime = 0; } catch (_) {}
  const p = outro.play(); if (p) p.catch(() => {});
}
function fadeOutro() {
  clearInterval(outro._fade);
  if (outro.paused) return;
  outro._fade = setInterval(() => {
    outro.volume = Math.max(0, outro.volume - 0.08);
    if (outro.volume <= 0.01) { clearInterval(outro._fade); outro.pause(); }
  }, 60);
}
/* ---------- engine ---------- */
const slides = $$('#stage > section.slide');
let idx = 0, step = 0;
const maxStep = s => Math.max(0, ...$$('[data-at]', s).map(e => +e.dataset.at), ...$$('[data-play-at]', s).map(e => +e.dataset.playAt));
function applySteps(s, n) {
  s.dataset.s = n;
  $$('[data-at]', s).forEach(e => e.classList.toggle('on', n >= +e.dataset.at));
  $$('[data-until]', s).forEach(e => e.classList.toggle('off', n >= +e.dataset.until));
}
function go(i, n = 0) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  if (i !== idx) stopAudio();
  if (i === 0 && (i !== idx || intro.paused)) playIntro(); else if (i !== 0) fadeIntro();
  const last = slides.length - 1;
  if (i === last && (i !== idx || outro.paused)) playOutro(); else if (i !== last) fadeOutro();
  slides.forEach((s, j) => s.classList.toggle('active', j === i));
  if (slides[i].id === 's-world') startFlight(); else stopFlight();
  idx = i; step = n; applySteps(slides[i], n);
  $('#bar').style.width = ((i + 1) / slides.length * 100) + '%';
  $('#count').textContent = (i + 1) + ' / ' + slides.length;
  try { history.replaceState(null, '', '#' + (i + 1)); } catch (_) {}
}
function next() { if (idx === 0 && introBlocked) { playIntro(); return; } const s = slides[idx]; if (step < maxStep(s)) { step++; applySteps(s, step); const a = $(`.aud[data-play-at="${step}"]`, s); if (a) a._play(); } else if (idx < slides.length - 1) go(idx + 1, 0); }
function prev() { const s = slides[idx]; if (step > 0) { step--; applySteps(s, step); } else if (idx > 0) go(idx - 1, maxStep(slides[idx - 1])); }
document.addEventListener('keydown', e => {
  if (['ArrowRight', 'PageDown', ' ', 'Enter', 'ArrowDown'].includes(e.key)) { e.preventDefault(); next(); }
  else if (['ArrowLeft', 'PageUp', 'ArrowUp', 'Backspace'].includes(e.key)) { e.preventDefault(); prev(); }
  else if (e.key === 'f' || e.key === 'F') {
    try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (p) p.catch(() => {}); } catch (_) {}
  }
  else if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length - 1);
});
document.addEventListener('click', e => { if (e.target.closest('a')) return; (e.clientX < innerWidth * 0.25) ? prev() : next(); });
let tx = null;
document.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
document.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); tx = null; });
function fit() { $('#stage').style.setProperty('--k', Math.min(innerWidth / 1920, innerHeight / 1080)); }
addEventListener('resize', fit); fit();
const start = parseInt(location.hash.slice(1)); go(isNaN(start) ? 0 : start - 1, 0);
window.deck = { go, slides, maxStep, intro, outro };
})();
