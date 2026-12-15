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

export function calendarFile(wedding, stamp = new Date()) {
  const { names, venue } = wedding;
  const utc = date => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const location = [venue.name, venue.address].filter(Boolean).join(', ');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Julia and Yevhenii//Invitation//UK',
    'BEGIN:VEVENT',
    'UID:julia-yevhenii-wedding@zembajulia.github.io',
    'DTSTAMP:' + utc(stamp),
    'DTSTART:' + utc(weddingDate(wedding).toJSDate()),
    'SUMMARY:' + escapeText('Весілля · ' + names.join(' та ')),
    location && 'LOCATION:' + escapeText(location),
    venue.mapUrl && 'DESCRIPTION:' + escapeText('Маршрут у Google Maps\n' + new URL(venue.mapUrl).href),
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean).map(fold).join('\r\n') + '\r\n';
}
