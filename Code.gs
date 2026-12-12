// Kolom tambahan di kanan jawaban form. Status, PIC, Catatan diisi di spreadsheet.
const EXTRA = ['Status', 'PIC', 'Mulai dikerjakan', 'Selesai', 'Catatan'];
const STATUSES = ['Baru', 'Dikerjakan', 'Menunggu', 'Selesai'];
const FIELDS = {
  tenant: 'tenant', unit: 'tower', type: 'type of problem', urgency: 'how urgent', desc: 'describe'
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Dashboard HP Tower')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function headers_(sheet) {
  const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(h => String(h).trim());
  EXTRA.filter(n => !head.includes(n)).forEach(n => {
    head.push(n);
    sheet.getRange(1, head.length).setValue(n);
    if (n === 'Status') sheet.getRange(2, head.length, sheet.getMaxRows() - 1)
      .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES).build());
  });
  return head;
}

// Dipakai halaman Apps Script; hanya pemilik skrip yang boleh.
function getJobs() {
  if (Session.getActiveUser().getEmail() !== Session.getEffectiveUser().getEmail()) throw new Error('Tidak diizinkan.');
  return jobs_();
}

// Dipakai server Vercel; wajib menyertakan API_TOKEN dari Script Properties.
function doPost(e) {
  const token = PropertiesService.getScriptProperties().getProperty('API_TOKEN');
  const ok = token && e.postData.contents === token;
  return ContentService.createTextOutput(JSON.stringify(ok ? { jobs: jobs_() } : { error: 'unauthorized' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function jobs_() {
  const sheets = SpreadsheetApp.getActive().getSheets();
  // Tanpa form tertaut (spreadsheet demo), pakai tab yang punya kolom tenant.
  const sheet = sheets.find(x => x.getFormUrl()) || sheets.find(x => x.getLastColumn() &&
    x.getRange(1, 1, 1, x.getLastColumn()).getValues()[0].some(h => String(h).startsWith('Tenant')));
  if (!sheet) throw new Error('Spreadsheet ini belum terhubung ke form. Buka form, tab Responses, lalu Link to Sheets.');
  const head = headers_(sheet);
  const col = prefix => head.findIndex(h => h.toLowerCase().startsWith(prefix));
  const ms = v => v instanceof Date ? v.getTime() : null;
  return sheet.getDataRange().getValues().slice(1).map(r => {
    if (!ms(r[0])) return null;
    const job = { created: ms(r[0]) };
    for (const [key, prefix] of Object.entries(FIELDS)) job[key] = String(r[col(prefix)] ?? '');
    job.status = r[head.indexOf('Status')] || 'Baru';
    job.pic = String(r[head.indexOf('PIC')] || '').trim();
    job.started = ms(r[head.indexOf('Mulai dikerjakan')]);
    job.done = ms(r[head.indexOf('Selesai')]);
    return job;
  }).filter(Boolean);
}

// Berjalan sendiri saat spreadsheet diedit: mencatat jam mulai dan selesai.
function onEdit(e) {
  const sheet = e.range.getSheet();
  const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const status = head.indexOf('Status') + 1;
  const start = head.indexOf('Mulai dikerjakan') + 1;
  const done = head.indexOf('Selesai') + 1;
  if (!status || !start || !done || status < e.range.getColumn() || status > e.range.getLastColumn()) return;
  for (let row = Math.max(2, e.range.getRow()); row <= e.range.getLastRow(); row++) {
    const value = sheet.getRange(row, status).getValue() || 'Baru';
    const began = sheet.getRange(row, start), ended = sheet.getRange(row, done);
    if (value === 'Baru') began.setValue('');
    else if (!began.getValue()) began.setValue(new Date());
    if (value !== 'Selesai') ended.setValue('');
    else if (!ended.getValue()) ended.setValue(new Date());
  }
}
