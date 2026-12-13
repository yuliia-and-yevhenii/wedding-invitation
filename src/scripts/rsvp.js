const form = document.querySelector('[data-rsvp]');
const name = form.elements.guestName;
const attendance = Array.from(form.querySelectorAll('[name="attendance"]'));
const drinks = form.querySelector('[data-drinks]');
const nameError = form.querySelector('#name-error');
const attendanceError = form.querySelector('#attendance-error');
const status = form.querySelector('[data-rsvp-status]');

function setError(error, message, fields) {
  error.textContent = message;
  error.hidden = !message;
  for (const field of fields) {
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
  }
}

function updateDrinks() {
  const isAttending = form.elements.attendance.value === 'yes';
  drinks.hidden = !isAttending;
  drinks.disabled = !isAttending;

  if (!isAttending) {
    for (const input of drinks.querySelectorAll('input')) input.checked = false;
  }
}

form.addEventListener('input', (event) => {
  status.textContent = '';
  if (event.target === name) setError(nameError, '', [name]);
  if (event.target.name === 'attendance') {
    setError(attendanceError, '', attendance);
    updateDrinks();
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const names = name.value.trim().split(/\s+/u);
  const hasFullName = names.length >= 2 && names.every(part => /\p{L}/u.test(part));
  const hasAttendance = ['yes', 'no'].includes(form.elements.attendance.value);
  setError(nameError, hasFullName ? '' : 'Введіть ім’я та прізвище.', [name]);
  setError(attendanceError, hasAttendance ? '' : 'Оберіть відповідь про присутність.', attendance);
  status.textContent = '';

  if (!hasFullName || !hasAttendance) {
    (hasFullName ? attendance[0] : name).focus();
    return;
  }

  status.textContent = 'Перевірка пройшла. Збір відповідей ще не підключено.';
});

updateDrinks();
form.querySelector('[data-rsvp-submit]').disabled = false;
