// Every surface by name. c: colour the corner colours are multiplied with, r: roughness, m: metalness,
// k: surface structure drawn in the shader (see materials.js), emit: lamp A or B, noBlock: lets light through, noBake: not in the light baking.
export const MATS = {
  plaster: { r: 0.86, k: 'plaster' }, extwall: { r: 0.93, k: 'ext' }, concrete: { r: 0.92, k: 'ext' }, floor: { r: 0.34, k: 'terrazzo' }, stone: { r: 0.38, k: 'stone' },
  wood: { r: 0.42, k: 'wood' }, paint: { r: 0.36, k: 'paint' }, iron: { r: 0.5, k: 'paint', m: 0 }, bars: { r: 0.5, k: 'paint' }, steel: { c: '#d5d6da', r: 0.2, m: 1, k: 'steel' }, alu: { c: '#9a9ca3', r: 0.42, m: 1 },
  plastic: { r: 0.34 }, matte: { r: 0.88 }, rubber: { r: 0.7 }, paper: { r: 0.93 }, pages: { r: 0.95, k: 'pages' }, print: { r: 0.72, k: 'print' }, cloth: { r: 0.95, k: 'cloth' }, sheet: { r: 0.96, k: 'sheet' }, curtain: { r: 0.95, k: 'curtain' }, shirt: { r: 0.94, k: 'shirt' },
  tile: { r: 0.16, k: 'tile' }, granite: { r: 0.2, k: 'granite' }, food: { r: 0.4, k: 'food' }, leaf: { r: 0.55, k: 'leaf' }, skin: { r: 0.5 },
  glass: { c: '#cfe0dd', r: 0.05, k: 'glass', noBlock: true, noBake: true }, clear: { c: '#dfe8e8', r: 0.08, k: 'clear', noBlock: true, noBake: true },
  steam: { k: 'steam', noBake: true, noBlock: true }, rain: { k: 'rain', noBake: true, noBlock: true }, water: { r: 0.12, k: 'water' }, ink: { k: 'ink', noBake: true, noBlock: true }, phoneglass: { c: '#000000', r: 0.06, k: 'phoneglass', noBlock: true, noBake: true }, lampA: { emit: 'A', k: 'emitA' }, lampB: { emit: 'B', k: 'emitB' }, flame: { k: 'flame', noBlock: true, noBake: true }, fake: { k: 'fake', noBake: true }, ground: { r: 0.95, k: 'ground' }, foliage: { r: 0.8, k: 'foliage', noBake: true, noBlock: true },
};
// Places in the one printed sheet (2048 x 2048): x, y, w, h
export const PRINTS = {
  letter: [0, 0, 640, 905], notesBlue: [640, 0, 460, 650], notesRed: [1100, 0, 460, 650], notesGreen: [1560, 0, 460, 650], timetable: [0, 905, 520, 740], card: [520, 905, 560, 354], slip: [1080, 650, 394, 600], calendar: [1500, 650, 400, 560],
  bookA: [520, 1259, 300, 440], bookAs: [520, 1700, 960, 170], bookB: [890, 1259, 300, 440], bookBs: [520, 1872, 960, 174], salt: [1630, 1210, 300, 300], chords: [1630, 1510, 400, 520], lanyard: [0, 1645, 240, 380], noodle: [240, 1645, 280, 380], 
};
export const uvOf = (n) => { const [x, y, w, h] = PRINTS[n], p = 2; return [(x + p) / 2048, 1 - (y + h - p) / 2048, (x + w - p) / 2048, 1 - (y + p) / 2048]; };
Object.assign(MATS, { bakeA: { emit: 'A', noBlock: true, k: 'hidden' }, bakeB: { emit: 'B', noBlock: true, k: 'hidden' }, house: { r: 0.95, k: 'house', noBake: true }, razai: { r: 0.97, k: 'razai' }, unseen: { k: 'hidden' }, hill: { k: 'hill', noBake: true }, crown: { k: 'crown', noBake: true, noBlock: true } });
