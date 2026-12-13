// Весілля Юлії та Євгенія. Вставте весь файл у Code.gs.
// У редакторі запустіть лише setupWedding. Запити гостей обробляє doPost.
const RSVP_KEY = 'WEDDING_SPREADSHEET_ID';
const TAB = 'Відповіді';
const SPIRITS = ['Віскі', 'Ром', 'Джин', 'Горілка'];
const OPTIONS = ['Біле вино', 'Червоне вино', 'Ігристе', ...SPIRITS, 'Без алкоголю'];
const LEGACY = 'Міцні напої';
const ACCEPTED = [...OPTIONS, LEGACY];
const HEADERS = ['Час за Києвом', 'Ім’я та прізвище', 'Присутність', 'Напої', 'Коментар', 'ID', 'Контрольна сума'];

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
    checkHeaders_(sheet);
    sheet.setFrozenRows(1);
    sheet.setTabColor('#58613f');
    sheet.setRowHeight(1, 38);
    sheet.getRange('A1:G1').setBackground('#424c33').setFontColor('#ffffff').setFontWeight('bold');
    [170,240,135,270,360,260,300].forEach((width,i) => sheet.setColumnWidth(i+1,width));
    sheet.getRange('A2:A').setNumberFormat('dd.MM.yyyy HH:mm:ss');
    sheet.getRange('B2:G').setNumberFormat('@');
    sheet.getRange('A2:E').setWrap(true).setVerticalAlignment('middle');
    sheet.hideColumns(6,2);
    if (!sheet.getFilter()) sheet.getRange('A1:G').createFilter();

    const totals = book.getSheetByName('Підсумок') || book.insertSheet('Підсумок');
    const rows = [
      ['Юлія та Євгеній · 10 липня 2027', 'Кількість'],
      ['Відповіли', "=COUNTA('Відповіді'!F2:F)"],
      ['Будуть', "=COUNTIF('Відповіді'!C2:C,\"Так\")"],
      ['Не зможуть прийти', "=COUNTIF('Відповіді'!C2:C,\"Ні\")"],
      ['Вибір напоїв', 'Гостей']
    ];
    OPTIONS.forEach(drink => {
      let count = `=COUNTIF('Відповіді'!D2:D,"*${drink}*")`;
      // Earlier deployments wrote exact choices on the first line of column E.
      if (SPIRITS.includes(drink)) {
        count += `+SUMPRODUCT(N(REGEXMATCH('Відповіді'!D2:D&"","Міцні напої")),N(REGEXMATCH('Відповіді'!E2:E&"","^Міцні напої — [^\\n]*${drink}")))`;
      }
      rows.push([drink, count]);
    });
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
    console.log('Таблиця для вас: ' + book.getUrl());
  } finally {
    lock.releaseLock();
  }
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
  return json_({service:'wedding-rsvp', version:1, spirits:SPIRITS,
    configured: !!PropertiesService.getScriptProperties().getProperty(RSVP_KEY)});
}

function validate_(data) {
  if (!data || data.version !== 1 || data.website !== '' ||
      typeof data.id !== 'string' || !/^[a-f0-9]{32}$/.test(data.id) ||
      typeof data.guestName !== 'string' || data.guestName.length > 120 ||
      typeof data.comment !== 'string' || data.comment.length > 1000 ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(data.guestName + data.comment) ||
      !['yes','no'].includes(data.attendance) || !Array.isArray(data.drinks) ||
      data.drinks.length > ACCEPTED.length || data.drinks.some(d => !ACCEPTED.includes(d)) ||
      (data.attendance === 'no' && data.drinks.length)) return null;
  const parts = data.guestName.trim().split(/\s+/u);
  if (parts.length < 2 || !parts.every(part => /\p{L}/u.test(part))) return null;
  let drinks = data.drinks;
  let comment = data.comment;
  if (data.spirits !== undefined) {
    if (!Array.isArray(data.spirits) || !data.spirits.length || !drinks.includes(LEGACY)
        || data.spirits.length > SPIRITS.length || data.spirits.some(d => !SPIRITS.includes(d))) return null;
    const prefix = LEGACY + ' — ' + data.spirits.join(', ');
    if (comment !== prefix && !comment.startsWith(prefix + '\n')) return null;
    drinks = drinks.filter(d => d !== LEGACY).concat(data.spirits);
    comment = comment.slice(prefix.length);
  }
  return [parts.join(' '), data.attendance === 'yes' ? 'Так' : 'Ні',
    ACCEPTED.filter(d => drinks.includes(d)).join(', '), comment.trim()];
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
    const found = last > 1 && sheet.getRange(2,6,last-1,1)
      .createTextFinder(data.id).matchEntireCell(true).matchCase(true).findNext();
    if (found) {
      if (sheet.getRange(found.getRow(),7).getValue() !== hash)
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
    if (sheet.getRange(last+1,6).getValue() !== data.id)
      return json_({ok:false, error:'unavailable'});
    return json_({ok:true, id:data.id});
  } catch (_) {
    return json_({ok:false, error:'unavailable'});
  } finally {
    lock.releaseLock();
  }
}
