import assert from 'node:assert/strict';
import test from 'node:test';
import { venueLinks } from '../src/lib/venue.mjs';

const a = 'https://example.org/ceremony';
const b = 'https://example.org/banquet';

test('без даних локації немає порожніх рядків чи карт', () => {
  assert.deepEqual(venueLinks({ ceremony: null, banquet: null }), { places: [], sharedMap: null });
});

test('для однієї адреси достатньо однієї карти', () => {
  assert.deepEqual(venueLinks({ mapUrl: a }), { places: [], sharedMap: a });
  const { sharedMap, places } = venueLinks({
    ceremony: { details: 'Сад', mapUrl: a }, banquet: { details: 'Зала', mapUrl: a },
  });
  assert.equal(sharedMap, a);
  assert.deepEqual(places.map(p => [p.details, p.mapUrl]), [['Сад', null], ['Зала', null]]);
});

test('для двох адрес кожне посилання веде до своєї локації', () => {
  for (const venue of [
    { ceremony: { mapUrl: a }, banquet: { mapUrl: b } },
    { mapUrl: b, ceremony: { mapUrl: a } },
  ]) {
    const { places, sharedMap } = venueLinks(venue);
    assert.equal(sharedMap, null);
    assert.deepEqual(places.map(p => [p.title, p.mapUrl]), [['Церемонія', a], ['Банкет', b]]);
  }
});
