import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarLink } from '../src/lib/calendar-link.mjs';

const ics = 'https://example.org/wedding-invitation/wedding.ics';
const google = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
const safari = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Version/18.5 Mobile/15E148 Safari/604.1';
const proxy = { postEvent() { throw new Error('Do not call the app bridge'); } };
const browser = (userAgent, bridge, maxTouchPoints = 5) => ({
  navigator: { userAgent, maxTouchPoints }, TelegramWebviewProxy: bridge,
});

test('Telegram iOS з ідентифікатором Safari передає саме подію в Safari', () => {
  for (const env of [browser(safari, proxy), browser(safari + ' Telegram/11'), browser('Macintosh Safari', proxy)]) {
    assert.deepEqual(calendarLink(ics, google, env), {
      via: 'safari', href: 'x-safari-https://example.org/wedding-invitation/wedding.ics',
    });
  }
});

test('у Safari подія відкривається без повторного переходу', () => {
  for (const env of [browser(safari), browser('Macintosh Safari', proxy, 0), browser('Windows')]) {
    assert.deepEqual(calendarLink(ics, google, env), { via: 'direct', href: ics });
  }
});

test('Android навіть у Telegram зберігає перехід у Google Календар', () => {
  assert.deepEqual(calendarLink(ics, google, browser('Android Telegram', proxy)), { via: 'google', href: google });
});
