import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarFile } from '../src/lib/calendar.mjs';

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
