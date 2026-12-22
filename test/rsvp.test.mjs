import test from 'node:test';
import { prepareRequest } from '../src/lib/rsvp.mjs';
import { drinks } from '../src/lib/drinks.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const script = readFileSync(new URL('../integrations/google-apps-script/Code.gs', import.meta.url), 'utf8');
const sample = { version:2, id:'a'.repeat(32), website:'', guestName:'Юлія  Тестова',
  attendance:'yes', drinks:['Біле вино','Ігристе'] };

// Execute the actual Apps Script with in-memory Sheets and LockService substitutes.
function mock() {
  const books = [], cache = new Map();
  let locked = false;
  const lock = {
    tryLock: () => locked ? false : (locked = true),
    waitLock() { assert.equal(locked,false); locked=true; },
    releaseLock() { locked=false; }
  };
  const sheetFactory = name => ({
    name, rows:[],
    getLastRow() { return this.rows.length; },
    deleteColumn(n) { this.rows.forEach(row=>row.splice(n-1,1)); },
    setName(n) { this.name=n; },
    appendRow(row) { assert.ok(locked); this.rows.push(Array.from(row)); },
    getRange(r,c,n=1,w=1) {
      const data = this.rows;
      const result = new Proxy({
        getValues: () => data.slice(r-1,r-1+n).map(row=>row.slice(c-1,c-1+w)),
        getValue: () => data[r-1]?.[c-1],
        setValue: value => {data[r-1][c-1]=value;return result;},
        setValues: rows => {rows.forEach((row,i)=>{data[r-1+i]=Array.from(row)});return result;},
        createTextFinder(id) {
          assert.ok(locked);
          const index = data.findIndex(row=>row[c-1]===id);
          return { matchEntireCell(){return this;}, matchCase(){return this;},
            findNext:()=>index<0?null:{getRow:()=>index+1} };
        }
      },{get:(target,k)=>target[k] ?? (()=>result)});
      return result;
    },
    setFrozenRows(){},setTabColor(){},setRowHeight(){},setRowHeights(){},setColumnWidth(){},hideColumns(){},getFilter(){return null;}
  });
  const props = new Map();
  const api = vm.createContext({
    PropertiesService:{getScriptProperties:()=>({
      getProperty:key=>props.get(key),setProperty:(key,value)=>props.set(key,value)
    })},
    SpreadsheetApp:{
      create() {
        const sheets = [sheetFactory('Sheet1')];
        const book = {getSheets:()=>sheets, getId:()=> 'private-id', getUrl:()=> 'private-url',
          getSheetByName:name=>sheets.find(s=>s.name===name),
          insertSheet:name=>{const s=sheetFactory(name);sheets.push(s);return s;},
          setSpreadsheetLocale(){},setSpreadsheetTimeZone(){}};
        books.push(book); return book;
      },
      openById:()=>books[0],flush(){}
    },
    LockService:{getScriptLock:()=>lock},
    Utilities:{DigestAlgorithm:{},Charset:{},computeDigest:(_,text)=>createHash('sha256').update(text).digest(),base64EncodeWebSafe:b=>b.toString('base64url')},
    CacheService:{getScriptCache:()=>({get:k=>cache.get(k),put:(k,v)=>cache.set(k,v)})},
    ContentService:{MimeType:{},createTextOutput:text=>({setMimeType:()=>JSON.parse(text)})}
  });
  vm.runInContext(script,api);
  return {api, books, lock, post: data=>api.doPost({postData:{contents:JSON.stringify(data)}})};
}

test('setupWedding створює одну таблицю, повторний запуск зберігає відповіді',()=>{
  const {api,books,post}=mock();
  assert.equal(post(sample).ok,false);
  api.setupWedding();
  assert.deepEqual(post(sample),{ok:true,id:sample.id});
  api.setupWedding();
  assert.equal(books.length,1);
  assert.equal(books[0].getSheets().length,2);
  const rows=books[0].getSheetByName('Відповіді').rows;
  assert.equal(rows.length,2);
  assert.deepEqual(rows[1].slice(1,5),['Юлія Тестова','Так','Біле вино, Ігристе',sample.id]);
  assert.deepEqual(api.doGet(),{service:'wedding-rsvp',version:2,configured:true});
});

test('повтор після втрати підтвердження, конфлікт ID та окремий гість із тим самим ім’ям',()=>{
  const {api,books,post,lock}=mock();api.setupWedding();
  lock.waitLock();assert.equal(post(sample).error,'busy');lock.releaseLock();
  api.SpreadsheetApp.flush=()=>{throw new Error('timeout')};
  assert.equal(post(sample).ok,false);
  api.SpreadsheetApp.flush=()=>{};
  assert.equal(post(sample).ok,true);
  assert.equal(post({...sample,drinks:['Ром']}).error,'conflict');
  assert.equal(post({...sample,id:'b'.repeat(32),attendance:'no',drinks:[],guestName:'=Формула Тестова'}).ok,true);
  const rows=books[0].getSheets()[0].rows;
  assert.equal(rows.length,3);
  assert.deepEqual(rows[2].slice(1,4),["'=Формула Тестова",'Ні','']);
});

test('відхилення некоректних відповідей до запису',()=>{
  const {api,books,post}=mock();api.setupWedding();
  for (const patch of [{id:'1'}, {guestName:'   '}, {guestName:'123'}, {guestName:'---'}, {guestName:'А Б'.repeat(60)}, {website:'spam'},
    {drinks:['???']},{drinks:'Біле вино'},{attendance:'no'},{attendance:'maybe'},{drinks:['Міцні напої']},{version:1}])
    assert.equal(post({...sample,...patch}).error,'invalid');
  assert.equal(api.doPost({postData:{contents:'{'}}).ok,false);
  assert.equal(books[0].getSheets()[0].rows.length,1);
});

test('усі вісім напоїв проходять однаковий шлях від анкети до підсумку',()=>{
  const {api,books,post}=mock();
  api.setupWedding();
  const sheet=books[0].getSheets()[0];
  const summary=books[0].getSheetByName('Підсумок').rows;
  assert.deepEqual(drinks,['Біле вино','Червоне вино','Ігристе','Віскі','Ром','Джин','Горілка','Без алкоголю']);
  assert.deepEqual(summary.slice(5).map(row=>row[0]),drinks);
  assert.match(summary[1][1],/!E2:E/);
  for (const drink of drinks) {
    const payload=JSON.parse(prepareRequest({...sample,drinks:[drink]}).body);
    assert.deepEqual(Object.keys(payload).sort(),['attendance','drinks','guestName','id','version','website']);
    assert.deepEqual(payload.drinks,[drink]);
    assert.equal(post(payload).ok,true);
    assert.equal(sheet.rows.at(-1)[3],drink);
    assert.ok(summary.some(([label,formula])=>label===drink && formula.includes(drink) && formula.includes('!D2:D')));
  }
  const chosen=['Ігристе','Віскі','Джин','Горілка'];
  const response=JSON.parse(prepareRequest({...sample,drinks:chosen}).body);
  assert.equal(post(response).ok,true);
  assert.equal(post(response).ok,true);
  assert.equal(sheet.rows.length,10);
  assert.equal(sheet.rows.at(-1)[3],chosen.join(', '));
  assert.ok(sheet.rows.every(row=>row.length===6));
});

test('перенесення старих назв зберігає відповіді, не вгадує невідомих напоїв та повторно не видаляє стовпці',()=>{
  const {api,books,post}=mock();
  api.setupWedding();
  const sheet=books[0].getSheets()[0];
  const input=[
    ['Час за Києвом','Ім’я та прізвище','Присутність','Напої','Коментар','ID','Контрольна сума'],
    [1,'Гість Перший','Так','Біле вино, Міцні напої','Міцні напої — Ром, Джин\nДовільний текст','a','h1'],
    [2,'Гість Другий','Так','Міцні напої','Без уточнення','b','h2'],
    [3,'Гість Третій','Ні','','Інший текст','c','h3'],
    [4,'Гість Четвертий','Так','Віскі, Горілка','','d','h4']
  ];
  sheet.rows=input;
  api.setupWedding();
  api.setupWedding();
  assert.deepEqual(sheet.rows,[
    ['Час за Києвом','Ім’я та прізвище','Присутність','Напої','ID','Контрольна сума'],
    [1,'Гість Перший','Так','Біле вино, Ром, Джин','a','h1'],
    [2,'Гість Другий','Так','Міцні напої','b','h2'],
    [3,'Гість Третій','Ні','','c','h3'],
    [4,'Гість Четвертий','Так','Віскі, Горілка','d','h4']
  ]);
  assert.equal(post(sample).ok,true);
  assert.equal(sheet.rows.at(-1)[4],sample.id);
});

test('якщо заголовки змінені, оновлення зупиняється без видалення даних',()=>{
  const {api,books}=mock();
  api.setupWedding();
  const sheet=books[0].getSheets()[0];
  sheet.rows[0].splice(4,0,'Власна колонка');
  assert.throws(()=>api.setupWedding(),/заголовки/);
  assert.equal(sheet.rows[0][4],'Власна колонка');
});

test('ім’я без прізвища зберігається без змін для обох відповідей', () => {
  const { api, books, post } = mock();
  api.setupWedding();
  for (const [guestName, attendance] of [['Мар’яна', 'yes'], ['Анна-Марія', 'no']]) {
    const request = prepareRequest({ ...sample, guestName, attendance, drinks: [] });
    const data = JSON.parse(request.body);
    assert.deepEqual(post(data), { ok: true, id: request.id });
    assert.equal(books[0].getSheetByName('Відповіді').rows.at(-1)[1], guestName);
  }
});
