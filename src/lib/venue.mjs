// A shared address gets one button. An individual map can override the default.
export function venueLinks({ ceremony, banquet, mapUrl }) {
  const places = [
    { title: 'Церемонія', ...ceremony },
    { title: 'Банкет', ...banquet },
  ];
  const urls = places.map(place => place.mapUrl || mapUrl || null);
  const sharedMap = urls[0] === urls[1] ? urls[0] : null;
  const rows = places.map((place, index) => ({
    ...place,
    mapUrl: sharedMap ? null : urls[index],
  })).filter(place => place.details || place.mapUrl);
  return { places: rows, sharedMap };
}
