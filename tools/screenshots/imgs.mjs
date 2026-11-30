import fs from 'node:fs';
import sharp from 'sharp';
// [name, crop in 1x px (x,y,w,h) or null for full]
// The document area: from the Navigation Pane's right edge (x 304 with the rail), the command bar and the document,
// at 5:3. Starting any further left shows the pane's "+" buttons down the edge.
const DOC = [304, 44, 1136, 682];
// The window less the top bar and the rail, at 5:3: the Navigation Pane and all of the document.
const PANE_DOC = [64, 44, 1376, 826];
const list = [
  ['continuous-form', null], ['form-view', null], ['form-design', null], ['pivottable', null], ['pivotchart', null],
  ['query-totals', null], ['query-criteria', null], ['sql-view', null], ['table-design', null], ['datasheet', null],
  ['form-code', null], ['debugger', null], ['intellisense', null], ['conditional-formatting', null], ['import-access', null],
  ['users', null], ['user-view', null], ['property-sheet', null],
  ['report-view', null], ['report-preview', null], ['report-design', null], ['chart-dashboard', null], ['treeview-listview', null], ['help-guides', null],
  ['demo-signin', null], ['demo-menu', null], ['demo-dashboard', null], ['demo-orders', null], ['share', null], ['runtime-view', null], ['macro-design', null], ['relationships', null], ['spreadsheet', null], ['spreadsheet-design', null], ['spreadsheet-code', null], ['spreadsheet-runtime', null],
  ['appearance', null], ['assistant', null], ['listview', null],
  ['report-wizard', null], ['report-wizard-result', null], ['button-wizard', null], ['rule-picker', null],
  ['barcode', null], ['server-module', null],
  ['event-msgbox', null], ['event-form', null], ['event-boxes', null], ['choose-builder', null], ['event-python', null], ['event-js', null],
  ['link-connection', null], ['link-tables', null], ['linked-query', null], ['linked-manager', null], ['write-conflict', null],
  ['vba-additions', null], ['vba-constructor', null], ['python-module', null], ['js-module', null], ['references', null], ['python-form', null], ['python-chart', null],
];
const crops = {
  'continuous-form': DOC, 'form-view': DOC, 'form-design': DOC, 'pivottable': DOC, 'pivotchart': DOC, 'query-totals': DOC,
  'query-criteria': DOC, 'sql-view': [304, 44, 1136, 398], 'table-design': [304, 44, 1136, 856] /* down to the field properties */, 'datasheet': DOC, 'form-code': DOC, 'debugger': DOC,
  'intellisense': DOC, 'conditional-formatting': [304, 130, 1136, 560], 'import-access': [230, 190, 980, 518] /* the dialog alone */, 'users': [304, 44, 1136, 398],
  'user-view': [0, 0, 1200, 720],
  'runtime-view': [0, 0, 1440, 900], // the whole window: the point is what isn't there
  'property-sheet': DOC,
  'report-view': DOC, 'report-preview': DOC, 'report-design': DOC, 'chart-dashboard': DOC, 'treeview-listview': DOC, 'help-guides': DOC,
  'demo-signin': [120, 90, 1200, 720], 'demo-menu': DOC, 'demo-dashboard': DOC, 'demo-orders': DOC, 'macro-design': DOC, 'relationships': DOC, 'spreadsheet': DOC, 'spreadsheet-design': DOC, 'spreadsheet-code': DOC,
  'spreadsheet-runtime': [0, 0, 1136, 682], // a User's window: no rail or pane to leave out
  'share': [0, 44, 1200, 720],
  'appearance': [232, 370, 780, 468], // Tools > Options: the Appearance section of the dialog
  'assistant': DOC, 'listview': DOC,
  'report-wizard': DOC, 'report-wizard-result': DOC, 'button-wizard': DOC, 'rule-picker': DOC,
  'barcode': DOC, 'server-module': DOC,
  'event-msgbox': DOC, 'event-form': DOC, 'event-boxes': DOC, 'choose-builder': DOC, 'event-python': DOC, 'event-js': DOC,
  // linked tables (linked-shoot.mjs): the linked tables' arrows in the Navigation Pane matter
  'link-connection': PANE_DOC, 'link-tables': PANE_DOC, 'linked-query': PANE_DOC, 'linked-manager': PANE_DOC, 'write-conflict': PANE_DOC,
  'vba-additions': DOC, 'vba-constructor': DOC, 'python-module': DOC, 'js-module': DOC, 'python-form': DOC, 'python-chart': DOC,
  'references': [446, 210, 548, 480], // the dialog, scrolled to the Python libraries
};
const out = new URL('../../public/img/', import.meta.url).pathname;
for (const [n] of list) {
  const src = `shots/${n}.png`;
  if (!fs.existsSync(src)) { console.log(`no ${src}: keeping the published ${n} images`); continue; }
  await sharp(src).resize(2880).webp({ quality: 78 }).toFile(`${out}${n}-full@2x.webp`);
  await sharp(src).resize(1440).webp({ quality: 80 }).toFile(`${out}${n}-full.webp`);
  const [x, y, w, h] = crops[n];
  const c = sharp(src).extract({ left: x * 2, top: y * 2, width: w * 2, height: h * 2 });
  await c.clone().webp({ quality: 78 }).toFile(`${out}${n}@2x.webp`);
  await c.clone().resize(w).webp({ quality: 80 }).toFile(`${out}${n}.webp`);
}
// social card
// the picture shown when the site is shared: the spreadsheet, as the home page leads with it
await sharp(fs.existsSync('shots/spreadsheet.png') ? 'shots/spreadsheet.png' : 'shots/continuous-form.png').resize(1200, 630, { fit: 'cover', position: 'top' }).png().toFile(out + 'og.png');
console.log('done');
