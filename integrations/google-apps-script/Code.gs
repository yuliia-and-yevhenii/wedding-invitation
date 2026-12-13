// Весілля Юлії та Євгенія. Вставте весь файл у Code.gs.
// У редакторі запустіть лише setupWedding. Запити гостей обробляє doPost.
const RSVP_KEY = 'WEDDING_SPREADSHEET_ID';
const TAB = 'Відповіді';
const OPTIONS = ['Біле вино', 'Червоне вино', 'Ігристе', 'Віскі', 'Ром', 'Джин', 'Горілка', 'Без алкоголю'];
const HEADERS = ['Час за Києвом', 'Ім’я та прізвище', 'Присутність', 'Напої', 'ID', 'Контрольна сума'];
const SCHEMA_KEY = 'WEDDING_SCHEMA';

function setupWedding() {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const props = PropertiesService.getScriptProperties();
    const id = props.getProperty(RSVP_KEY);
    const book = id ? SpreadsheetApp.openById(id)
      : SpreadsheetApp.create('Юлія та Євгеній · Відповіді гостей · 10.07.2027');
    if (!id) {
      props.setProperty(RSVP_KEY, book.getId());
      book.setSpreadsheetLocale('en_US');
      book.setSpreadsheetTimeZone('Europe/Kyiv');
    }
    let sheet = book.getSheetByName(TAB);
    if (!sheet) {
      sheet = book.getSheets()[0];
      if (sheet.getLastRow() !== 0) throw new Error('Відновіть назву першої вкладки «Відповіді».');
      sheet.setName(TAB);
    }
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
    upgradeSheet_(sheet);
    checkHeaders_(sheet);
    sheet.setFrozenRows(1);
    sheet.setTabColor('#58613f');
    sheet.setRowHeight(1, 38);
    sheet.getRange('A1:F1').setBackground('#424c33').setFontColor('#ffffff').setFontWeight('bold');
    [170,240,135,365,260,300].forEach((width,i) => sheet.setColumnWidth(i+1,width));
    sheet.getRange('A2:A').setNumberFormat('dd.MM.yyyy HH:mm:ss');
    sheet.getRange('B2:F').setNumberFormat('@');
    sheet.getRange('A2:D').setWrap(true).setVerticalAlignment('middle');
    sheet.hideColumns(5,2);
    if (!sheet.getFilter()) sheet.getRange('A1:F').createFilter();

    const totals = book.getSheetByName('Підсумок') || book.insertSheet('Підсумок');
    const rows = [
      ['Юлія та Євгеній · 10 липня 2027', 'Кількість'],
      ['Відповіли', "=COUNTA('Відповіді'!E2:E)"],
      ['Будуть', "=COUNTIF('Відповіді'!C2:C,\"Так\")"],
      ['Не зможуть прийти', "=COUNTIF('Відповіді'!C2:C,\"Ні\")"],
      ['Вибір напоїв', 'Гостей']
    ];
    for (const drink of OPTIONS) {
      rows.push([drink, `=COUNTIF('Відповіді'!D2:D,"*${drink}*")`]);
    }
    totals.getRange(1,1,rows.length,2).setValues(rows).setVerticalAlignment('middle');
    totals.setColumnWidth(1,300);
    totals.setColumnWidth(2,120);
    totals.setRowHeights(1,rows.length,32);
    totals.setTabColor('#ad925f');
    totals.setFrozenRows(1);
    ['A1:B1','A5:B5'].forEach(range => totals.getRange(range)
      .setBackground('#424c33').setFontColor('#ffffff').setFontWeight('bold'));
    totals.getRange('A2:B4').setBackground('#f5efe2');
    SpreadsheetApp.flush();
    props.setProperty(SCHEMA_KEY, '2');
    console.log('Таблиця для вас: ' + book.getUrl());
  } finally {
    lock.releaseLock();
  }
}

// Одноразове оновлення попередньої структури. Інші колонки не змінюємо.
function upgradeSheet_(sheet) {
  const old = HEADERS.slice();
  old.splice(4,0,'Коментар');
  const header = sheet.getRange(1,1,1,old.length).getValues()[0];
  if (!old.every((title,i) => header[i] === title)) return;

  const count = sheet.getLastRow() - 1;
  if (count > 0) {
    const changes = [];
    const rows = sheet.getRange(2,4,count,2).getValues();
    rows.forEach(([current, note],i) => {
      const chosen = String(current).split(', ');
      const first = String(note).split(/\r?\n/)[0];
      const prefix = 'Міцні напої — ';
      if (!chosen.includes('Міцні напої') || !first.startsWith(prefix)) return;
      const extra = first.slice(prefix.length).split(', ');
      if (!extra.every(d => OPTIONS.includes(d)) ||
          !chosen.every(d => d === 'Міцні напої' || OPTIONS.includes(d))) {
        throw new Error('Перевірте назви напоїв у рядку ' + (i+2) + '.');
      }
      const drinks = OPTIONS.filter(d => chosen.includes(d) || extra.includes(d));
      changes.push([i+2, drinks.join(', ')]);
    });
    for (const [row,value] of changes) sheet.getRange(row,4).setValue(value);
    SpreadsheetApp.flush();
  }
  const filter = sheet.getFilter();
  if (filter) filter.remove();
  sheet.deleteColumn(5);
  SpreadsheetApp.flush();
}

function checkHeaders_(sheet) {
  if (!sheet || sheet.getRange(1,1,1,HEADERS.length).getValues()[0].join('|') !== HEADERS.join('|')) {
    throw new Error('Перевірте заголовки вкладки «Відповіді».');
  }
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// Перевірка стану не повертає ані посилання на таблицю, ані даних гостей.
function doGet() {
  const props = PropertiesService.getScriptProperties();
  return json_({service:'wedding-rsvp', version:2,
    configured: !!props.getProperty(RSVP_KEY) && props.getProperty(SCHEMA_KEY) === '2'});
}

function validate_(data) {
  if (!data || data.version !== 2 || data.website !== '' ||
      typeof data.id !== 'string' || !/^[a-f0-9]{32}$/.test(data.id) ||
      typeof data.guestName !== 'string' || data.guestName.length > 120 ||
      /[\u0000-\u001f]/.test(data.guestName) ||
      !['yes','no'].includes(data.attendance) || !Array.isArray(data.drinks) ||
      data.drinks.length > OPTIONS.length || data.drinks.some(d => !OPTIONS.includes(d)) ||
      (data.attendance === 'no' && data.drinks.length)) return null;
  const parts = data.guestName.trim().split(/\s+/u);
  if (parts.length < 2 || !parts.every(part => /\p{L}/u.test(part))) return null;
  return [parts.join(' '), data.attendance === 'yes' ? 'Так' : 'Ні',
    OPTIONS.filter(d => data.drinks.includes(d)).join(', ')];
}

function literal_(value) {
  // Введений текст не може стати формулою в таблиці.
  return /^[\s\u200b-\u200f]*[=+@'\-]/.test(value) ? "'" + value : value;
}

function doPost(e) {
  let data;
  try {
    if (!e || !e.postData || e.contentLength > 8192 || e.postData.contents.length > 8192)
      return json_({ok:false, error:'invalid'});
    data = JSON.parse(e.postData.contents);
  } catch (_) {
    return json_({ok:false, error:'invalid'});
  }
  const fields = validate_(data);
  if (!fields) return json_({ok:false, error:'invalid'});
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ok:false, error:'busy'});
  try {
    const id = PropertiesService.getScriptProperties().getProperty(RSVP_KEY);
    if (!id) return json_({ok:false, error:'unavailable'});
    const hash = Utilities.base64EncodeWebSafe(Utilities.computeDigest(
      Utilities.DigestAlgorithm.SHA_256, JSON.stringify(fields), Utilities.Charset.UTF_8));
    const sheet = SpreadsheetApp.openById(id).getSheetByName(TAB);
    checkHeaders_(sheet);
    const last = sheet.getLastRow();
    const found = last > 1 && sheet.getRange(2,5,last-1,1)
      .createTextFinder(data.id).matchEntireCell(true).matchCase(true).findNext();
    if (found) {
      if (sheet.getRange(found.getRow(),6).getValue() !== hash)
        return json_({ok:false, error:'conflict'});
      return json_({ok:true, id:data.id});
    }
    // М’яке обмеження для публічної форми. Повтори з тим самим ID дозволено.
    const cache = CacheService.getScriptCache();
    const key = 'writes-' + Math.floor(Date.now()/60000);
    const count = Number(cache.get(key) || 0);
    if (count >= 60) return json_({ok:false, error:'busy'});
    cache.put(key, String(count+1), 120);
    sheet.appendRow([new Date()].concat(fields.map(literal_), [data.id,hash]));
    SpreadsheetApp.flush();
    if (sheet.getRange(last+1,5).getValue() !== data.id)
      return json_({ok:false, error:'unavailable'});
    return json_({ok:true, id:data.id});
  } catch (_) {
    return json_({ok:false, error:'unavailable'});
  } finally {
    lock.releaseLock();
  }
}
