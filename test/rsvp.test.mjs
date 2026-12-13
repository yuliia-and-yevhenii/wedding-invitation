import test from 'node:test';
import { prepareRequest } from '../src/lib/rsvp.mjs';
import { spirits } from '../src/lib/drinks.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const script = readFileSync(new URL('../integrations/google-apps-script/Code.gs', import.meta.url), 'utf8');
const sample = { version:1, id:'a'.repeat(32), website:'', guestName:'Юлія  Тестова',
  attendance:'yes', drinks:['Біле вино','Ігристе'], comment:'Привіт!' };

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
    setName(n) { this.name=n; },
    appendRow(row) { assert.ok(locked); this.rows.push(Array.from(row)); },
    getRange(r,c,n=1,w=1) {
      const data = this.rows;
      const result = new Proxy({
        getValues: () => data.slice(r-1,r-1+n).map(row=>row.slice(c-1,c-1+w)),
        getValue: () => data[r-1]?.[c-1],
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
  assert.deepEqual(rows[1].slice(1,5),['Юлія Тестова','Так','Біле вино, Ігристе','Привіт!']);
  assert.deepEqual(api.doGet(),{service:'wedding-rsvp',version:1,spirits,configured:true});
});

test('повтор після втрати підтвердження, конфлікт ID та окремий гість із тим самим ім’ям',()=>{
  const {api,books,post,lock}=mock();api.setupWedding();
  lock.waitLock();assert.equal(post(sample).error,'busy');lock.releaseLock();
  api.SpreadsheetApp.flush=()=>{throw new Error('timeout')};
  assert.equal(post(sample).ok,false);
  api.SpreadsheetApp.flush=()=>{};
  assert.equal(post(sample).ok,true);
  assert.equal(post({...sample,comment:'Інший'}).error,'conflict');
  assert.equal(post({...sample,id:'b'.repeat(32),attendance:'no',drinks:[],comment:'=1+1'}).ok,true);
  const rows=books[0].getSheets()[0].rows;
  assert.equal(rows.length,3);
  assert.deepEqual(rows[2].slice(2,5),['Ні','',"'=1+1"]);
});

test('відхилення некоректних відповідей до запису',()=>{
  const {api,books,post}=mock();api.setupWedding();
  for (const patch of [{id:'1'}, {guestName:'Ім’я'}, {guestName:'А Б'.repeat(60)}, {website:'spam'},
    {drinks:['???']},{drinks:'Біле вино'},{attendance:'no'},{attendance:'maybe'},{comment:'а'.repeat(1001)}])
    assert.equal(post({...sample,...patch}).error,'invalid');
  assert.equal(api.doPost({postData:{contents:'{'}}).ok,false);
  assert.equal(books[0].getSheets()[0].rows.length,1);
});

test('чотири міцні напої зберігаються окремо, а текст гостя не змінюється',()=>{
  const {api,books,post}=mock();
  api.setupWedding();
  const choice = ['Віскі','Ром','Джин','Горілка'];
  assert.deepEqual(spirits,choice);
  const {id,version,...fields}=sample;
  const payload=JSON.parse(prepareRequest({...fields,drinks:['Біле вино',...choice]}).body);
  assert.deepEqual(payload.drinks,['Біле вино','Міцні напої']);
  assert.equal(payload.comment,'Міцні напої — Віскі, Ром, Джин, Горілка\nПривіт!');
  assert.equal(post(payload).ok,true);
  assert.equal(post(payload).ok,true);
  const rows=books[0].getSheetByName('Відповіді').rows;
  assert.equal(rows.length,2);
  assert.deepEqual(rows[1].slice(3,5),['Біле вино, Віскі, Ром, Джин, Горілка','Привіт!']);
  const summary=books[0].getSheetByName('Підсумок').rows;
  for (const drink of choice) {
    assert.ok(summary.some(([label,formula])=>label===drink && formula.includes(drink)));
  }
  assert.equal(post({...sample,drinks:['Ром','Джин']}).ok,true);
  assert.equal(rows[2][3],'Ром, Джин');
  assert.equal(post({...payload,spirits:['інше']}).error,'invalid');
  assert.equal(post({...payload,attendance:'no',drinks:[]}).error,'invalid');
});

test('довгий коментар не обрізається під час підготовки анкети',()=>{
  const {id,version,...fields}=sample;
  assert.throws(()=>prepareRequest({...fields,drinks:['Ром'],comment:'а'.repeat(1000)}),RangeError);
  const payload=JSON.parse(prepareRequest({...fields,drinks:['Ром'],comment:''}).body);
  assert.equal(payload.comment,'Міцні напої — Ром');
  assert.equal(JSON.parse(prepareRequest(fields).body).comment,fields.comment);
});
