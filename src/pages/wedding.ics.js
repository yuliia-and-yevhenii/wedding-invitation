import { wedding } from '../config/wedding.js';
import { calendarFile } from '../lib/calendar.mjs';

export function GET() {
  return new Response(calendarFile(wedding), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
}
