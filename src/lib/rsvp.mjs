// Keep the retry key in memory only. No guest data is stored on the device.
export function prepareRequest({ guestName, attendance, drinks, website }, previous) {
  const fields = { guestName, attendance, drinks, website };
  const payload = JSON.stringify(fields);
  if (previous?.payload === payload) return previous;
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  const id = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return { id, payload, body: JSON.stringify({ ...fields, version: 2, id }) };
}

export async function submitRsvp(endpoint, request, timeout = 25000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    // A simple cross-origin request avoids a preflight. Read Google's redirected JSON.
    const send = async body => {
      const response = await fetch(endpoint, {
        method: 'POST', body,
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        credentials: 'omit', redirect: 'follow', referrerPolicy: 'no-referrer',
        signal: controller.signal
      });
      if (!response.ok) throw new Error('unavailable');
      return response.json();
    };
    let receipt = await send(request.body);
    // Older Apps Script deployments require two words. Only retry an explicit
    // validation rejection, with the same ID and a note instead of a surname.
    if (receipt?.ok === false && receipt.error === 'invalid') {
      const data = JSON.parse(request.body);
      const annotated = data.guestName + ' (без прізвища)';
      if (/^\S+$/u.test(data.guestName) && /\p{L}/u.test(data.guestName) && annotated.length <= 120) {
        receipt = await send(JSON.stringify({ ...data, guestName: annotated }));
      }
    }
    if (receipt?.ok === true && receipt.id === request.id) return;
    throw new Error(receipt?.error === 'invalid' ? 'invalid' : 'unconfirmed');
  } finally {
    clearTimeout(timer);
  }
}
