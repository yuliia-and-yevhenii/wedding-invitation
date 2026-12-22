import { weddingDate } from './wedding-date.mjs';

function escapeText(text) {
  return text.replace(/[\\,;]/g, '\\$&').replace(/\r\n?|\n/g, '\\n');
}

// RFC 5545 limits content lines to 75 octets, including the continuation space.
function fold(line) {
  let bytes = 0;
  let result = '';
  for (const char of line) {
    const size = Buffer.byteLength(char);
    if (bytes + size > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += char;
    bytes += size;
  }
  return result;
}

const utc = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

// Use the next local midnight, including when UTC offsets change.
function calendarEvent(wedding) {
  const { names, venue } = wedding;
  const start = weddingDate(wedding);
  const end = start.plus({ days: 1 }).startOf('day');
  return {
    title: 'Весілля · ' + names.join(' та '),
    start: utc(start.toJSDate()),
    end: utc(end.toJSDate()),
    location: [venue.name, venue.address].filter(Boolean).join(', '),
    details: venue.mapUrl ? 'Маршрут у Google Maps\n' + new URL(venue.mapUrl).href : '',
  };
}

export function googleCalendarUrl(wedding) {
  const { title, start, end, location, details } = calendarEvent(wedding);
  const url = new URL('https://calendar.google.com/calendar/render');
  url.search = new URLSearchParams({
    action: 'TEMPLATE', text: title, dates: start + '/' + end, ctz: wedding.timeZone,
  }).toString();
  if (location) url.searchParams.set('location', location);
  if (details) url.searchParams.set('details', details);
  return url.href;
}

export function calendarFile(wedding, stamp = new Date()) {
  const { title, start, end, location, details } = calendarEvent(wedding);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Julia and Yevhenii//Invitation//UK',
    'BEGIN:VEVENT',
    'UID:julia-yevhenii-wedding@zembajulia.github.io',
    'DTSTAMP:' + utc(stamp),
    'DTSTART:' + start,
    'DTEND:' + end,
    'SUMMARY:' + escapeText(title),
    location && 'LOCATION:' + escapeText(location),
    details && 'DESCRIPTION:' + escapeText(details),
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean).map(fold).join('\r\n') + '\r\n';
}
