import { DateTime } from 'luxon';

export function weddingDate({ date, startTime, timeZone }) {
  const event = DateTime.fromISO(`${date}T${startTime}`, { zone: timeZone });
  if (!event.isValid || event.toFormat("yyyy-MM-dd'T'HH:mm") !== `${date}T${startTime}`) {
    throw new Error('Перевірте дату, час та часовий пояс весілля.');
  }
  return event;
}
