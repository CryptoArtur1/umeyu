// Рисунки этикеток и геометрия невозможного треугольника
const TRI = (() => {
  const a = 2.6, h = 30, r = a * h / 3, cx = 200, cy = 218;
  const n = [90, 210, 330].map(d => [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)]);
  // точка пересечения линий: сторона i на расстоянии u, сторона j на расстоянии v
  const P = (i, u, j, v) => {
    i %= 3; j %= 3;
    const A = n[i], B = n[j], p = r + u * h, q = r + v * h, D = A[0] * B[1] - A[1] * B[0];
    return [cx + (p * B[1] - q * A[1]) / D, cy + (A[0] * q - B[0] * p) / D];
  };
  const all = f => [0, 1, 2].map(f);
  return {
    hole: all(i => [P(i, 0, i + 1, 0), P(i, 0, i + 2, 0)]),
    ext: all(i => [P(i + 1, 0, i, 0), P(i + 1, 0, i, 1)]),
    mid: all(i => [P(i + 1, 1, i + 2, 0), P(i + 1, 1, i, 2)]),
    out: all(i => [P(i, 2, i + 2, 1), P(i, 2, i + 1, 1)]),
    clip: all(i => [P(i, 1, i + 2, 2), P(i, 2, i + 2, 1)]),
    piece: all(i => [P(i, 2, i + 1, 1), P(i + 1, 1, i + 2, 0), P(i + 1, 0, i + 2, 0), P(i + 1, 0, i, 1), P(i, 1, i + 2, 2), P(i, 2, i + 2, 1)])
  };
})();
const pts = p => p.map(q => q.map(v => v.toFixed(1)).join()).join(' ');
const match = (x, y, rot = 0, lit) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-6" y="0" width="12" height="170" fill="#f6dfae"/><rect x="2" y="0" width="4" height="170" fill="#d9b678"/><ellipse cy="-4" rx="12" ry="18" fill="#e2432e"/>${lit ? '<path d="M0-78C28-46 26-8 0-6-26-8-24-34-8-48-8-58-6-66 0-78Z" fill="#ffd23f"/><path d="M1-44c12 14 10 34-1 35-12-1-10-18 1-35Z" fill="#fff"/>' : ''}</g>`;
const ARTS = {
  number: () => `<g stroke="#ffd23f" stroke-width="9">${Array.from({ length: 24 }, (_, i) => { const t = i * Math.PI / 12, c = Math.cos(t), s = Math.sin(t); return `<path d="M${150 + c * 122} ${150 + s * 98}L${150 + c * 190} ${150 + s * 160}"/>`; }).join('')}</g><path d="M28 150Q150 32 272 150 150 268 28 150Z" fill="#fff"/><path d="M28 150Q150 32 272 150 150 72 28 150Z" fill="#17191f"/><circle cx="150" cy="156" r="56" fill="#ffd23f"/><circle cx="150" cy="156" r="40" fill="#17191f"/><text x="150" y="174" text-anchor="middle" font-size="52" font-weight="900" fill="#fff" font-family="Sofia Sans Extra Condensed,Arial Narrow,sans-serif">13</text>`,
  penrose: () => `<g transform="translate(-50 -48)">${TRI.piece.map((p, i) => `<polygon points="${pts(p)}" fill="${['#fff', '#ffd23f', '#0d2a5c'][i]}"/>`).join('')}</g>`,
  weekday: () => `<rect x="70" y="62" width="172" height="196" fill="#b97f00"/><rect x="60" y="50" width="172" height="196" fill="#fff"/><rect x="60" y="50" width="172" height="46" fill="#d8321f"/><g fill="#17191f"><rect x="92" y="34" width="12" height="36" rx="6"/><rect x="188" y="34" width="12" height="36" rx="6"/></g><text x="146" y="82" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="Sofia Sans Extra Condensed,Arial Narrow,sans-serif">мая</text><text x="146" y="218" text-anchor="middle" font-size="150" font-weight="900" fill="#17191f" font-family="Sofia Sans Extra Condensed,Arial Narrow,sans-serif">9</text><path d="M232 246l-44 0 44-42Z" fill="#f2b61d"/><path d="M188 246l8-40 36-2Z" fill="#d9d9d4"/>`,
  matches: () => match(54, 100, -6) + match(100, 96, 3) + match(150, 92, 0, 1) + match(202, 97, -3) + match(248, 100, 7),
  tictac: () => `<g stroke="#17191f" stroke-width="10" stroke-linecap="round"><path d="M112 42V258M188 42V258M42 112H258M42 188H258"/></g><g stroke="#d8321f" stroke-width="17" stroke-linecap="round"><path d="M58 58l38 38M96 58L58 96M131 131l38 38M169 131l-38 38M204 204l38 38M242 204l-38 38"/></g><g fill="none" stroke="#fff" stroke-width="16"><circle cx="223" cy="77" r="20"/><circle cx="77" cy="223" r="20"/></g>`,
  juggle: () => `<circle cx="150" cy="176" r="34" fill="#17191f"/><path d="M84 300Q88 224 150 222 212 224 216 300Z" fill="#17191f"/><path d="M98 254Q40 250 46 200M202 254Q260 250 254 200" fill="none" stroke="#17191f" stroke-width="24" stroke-linecap="round"/><path d="M52 176Q90 30 206 66M248 176Q210 30 94 66" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/><g><circle cx="48" cy="170" r="23" fill="#fff"/><circle cx="150" cy="54" r="23" fill="#d8321f"/><circle cx="232" cy="104" r="23" fill="#ffd23f"/></g>`,
  morse: () => `<path d="M120 84L300 20V160Z" fill="#ffe27a"/><path d="M0 252Q40 236 80 252T160 252 240 252 320 252V300H0Z" fill="#3f78b5"/><path d="M40 262Q60 226 104 226 150 226 164 262Z" fill="#0a1629"/><path d="M78 116h52l14 120H64Z" fill="#fff"/><path d="M75 142h58l3 26H72ZM69 194h70l3 26H66Z" fill="#d8321f"/><rect x="70" y="104" width="68" height="13" fill="#d8321f"/><rect x="82" y="66" width="44" height="38" fill="#ffe27a"/><path d="M74 66Q104 26 134 66Z" fill="#d8321f"/><g fill="#14284b"><circle cx="172" cy="86" r="6"/><circle cx="192" cy="86" r="6"/><circle cx="212" cy="86" r="6"/><rect x="226" y="80" width="24" height="12" rx="6"/><rect x="256" y="80" width="24" height="12" rx="6"/></g>`
};
// Этикетки курсов
Object.assign(ARTS, {
  chess: () => `<path d="M0 230H300V300H0Z" fill="#f0c98b"/><g fill="#4a2412"><path d="M0 230h38v35H0zM76 230h38v35H76zM152 230h38v35h-38zM228 230h38v35h-38zM38 265h38v35H38zM114 265h38v35h-38zM190 265h38v35h-38zM266 265h34v35h-34z"/></g><g transform="translate(33 14) scale(5.2)" stroke="#17191f" stroke-width="1.3" stroke-linejoin="round" fill="#fff"><path d="M14 34c0-9 7-9 7-15l-7 5-4-5 7-10 2-4 4 4c9 2 12 11 10 25z"/><path d="M27 12c6 5 6 13 5 22h-6c3-8 4-14 1-22z" fill="#f0c98b" stroke="none"/><circle cx="20" cy="14" r="1.3" fill="#17191f"/><path d="M11 34h25v6H11z"/></g>`,
  electro: () => `<g stroke="#d8321f" stroke-width="11" stroke-linecap="round"><path d="M150 14v22M52 54l16 16M248 54l-16 16M16 138h24M260 138h24"/></g><path d="M150 52c50 0 86 36 86 82 0 36-24 52-34 76H98c-10-24-34-40-34-76 0-46 36-82 86-82z" fill="#fff"/><path d="M178 58c36 12 58 42 58 76 0 36-24 52-34 76h-26c14-30 34-46 34-76 0-32-12-60-32-76z" fill="#ffe9a0"/><path d="M160 82l-44 62h28l-10 48 48-66h-30z" fill="#17191f"/><path d="M100 216h100v14H100zM104 236h92v14h-92zM110 256h80l-14 24h-52z" fill="#17191f"/>`
});
const art = id => `<svg class="art" viewBox="0 0 300 300" aria-hidden="true">${ARTS[id]()}</svg>`;
