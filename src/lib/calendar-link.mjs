// Telegram's iOS browser can send the same user agent as Safari. It also
// injects TelegramWebviewProxy, even on ordinary pages outside Mini Apps.
export function calendarLink(ics, google, browser) {
  const { userAgent, maxTouchPoints } = browser.navigator;
  if (/\bAndroid\b/i.test(userAgent)) return { href: google, via: 'google' };

  const ios = /iPhone|iPad|iPod/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && maxTouchPoints > 1);
  const telegram = /Telegram/i.test(userAgent) || typeof browser.TelegramWebviewProxy?.postEvent === 'function';
  if (ios && telegram && ics.startsWith('https://')) {
    // Same external handoff as Telegram's “Open in Safari”. Keep the
    // normal HTTPS event for Safari itself, so there is no redirect loop.
    return { href: ics.replace(/^https:/, 'x-safari-https:'), via: 'safari' };
  }
  return { href: ics, via: 'direct' };
}
