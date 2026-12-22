import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarFile, googleCalendarUrl } from '../src/lib/calendar.mjs';

const wedding = {
  date: '2027-07-10', startTime: '14:00', timeZone: 'Europe/Kyiv',
  names: ['Юлія', 'Євгеній'],
  venue: {
    name: 'SHEPIT Relax Park',
    address: 'вул. Курортна, 9, Пісківка, Київська область',
    mapUrl: 'https://www.google.com/maps/dir/?api=1&destination=Пісківка',
  },
};
const file = calendarFile(wedding);
const unfolded = file.replaceAll('\r\n ', '');

test('подія зберігає київський час початку, адресу й маршрут', () => {
  assert.ok(unfolded.includes('DTSTART:20270710T110000Z\r\n'));
  assert.ok(unfolded.includes('SUMMARY:Весілля · Юлія та Євгеній'));
  assert.ok(unfolded.includes('LOCATION:SHEPIT Relax Park\\, вул. Курортна\\, 9\\, Пісківка'));
  assert.ok(unfolded.includes(new URL(wedding.venue.mapUrl).href));
});

test('календар переносить довгі рядки, зберігаючи українські символи', () => {
  assert.ok(file.endsWith('END:VCALENDAR\r\n'));
  assert.ok(file.split('\r\n').every(line => Buffer.byteLength(line) <= 75));
  assert.ok(!file.includes('�'));
});

test('якщо карта й адреса відсутні, календар не додає порожніх полів', () => {
  const minimal = calendarFile({ ...wedding, venue: {} });
  assert.doesNotMatch(minimal, /LOCATION:|DESCRIPTION:/);
});

test('Apple і Google отримують однакову подію з 14:00 до наступної опівночі', () => {
  const url = new URL(googleCalendarUrl(wedding));
  const params = url.searchParams;
  assert.equal(url.origin + url.pathname, 'https://calendar.google.com/calendar/render');
  assert.equal(params.get('action'), 'TEMPLATE');
  assert.equal(params.get('text'), 'Весілля · Юлія та Євгеній');
  assert.equal(params.get('ctz'), 'Europe/Kyiv');
  assert.equal(params.get('dates'), '20270710T110000Z/20270710T210000Z');
  const [start, end] = params.get('dates').split('/');
  assert.ok(unfolded.includes('DTSTART:' + start + '\r\nDTEND:' + end + '\r\n'));
  assert.equal(params.get('location'), wedding.venue.name + ', ' + wedding.venue.address);
  assert.equal(params.get('details'), 'Маршрут у Google Maps\n' + new URL(wedding.venue.mapUrl).href);
});

test('опівніч обчислюється за місцевою датою навіть на межі року', () => {
  const winter = { ...wedding, date: '2027-12-31', venue: {} };
  const params = new URL(googleCalendarUrl(winter)).searchParams;
  assert.equal(params.get('dates'), '20271231T120000Z/20271231T220000Z');
  assert.ok(calendarFile(winter).includes('DTEND:20271231T220000Z\r\n'));
  assert.equal(params.has('location'), false);
  assert.equal(params.has('details'), false);
});
