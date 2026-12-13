// The deployed Apps Script accepts the group name. Keep the exact choices
// readable there and let the updated script split them into the drinks column.
export const spirits = ['Віскі', 'Ром', 'Джин', 'Горілка'];

export function encodeDrinks(fields) {
  const selected = spirits.filter(drink => fields.drinks.includes(drink));
  if (!selected.length) return fields;

  const prefix = 'Міцні напої — ' + selected.join(', ');
  const comment = [prefix, fields.comment].filter(Boolean).join('\n');
  if (comment.length > 1000) {
    throw new RangeError(String(999 - prefix.length));
  }
  const drinks = fields.drinks.filter(drink => !spirits.includes(drink));
  return { ...fields, drinks: [...drinks, 'Міцні напої'], spirits: selected, comment };
}
