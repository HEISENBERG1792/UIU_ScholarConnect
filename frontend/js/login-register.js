/* ===================================================================
   UIU ScholarConnect - Sign In & Create Account Scripts
   =================================================================== */

/* Switch between Sign in and Create account */
function showView() {
  const name = location.hash === '#register' ? 'register' : 'login';

  ['login', 'register'].forEach(function (view) {
    document.getElementById('view-' + view).hidden = view !== name;
    const tab = document.getElementById('tab-' + view);
    tab.classList.toggle('active', view === name);
    tab.setAttribute('aria-selected', view === name);
  });

  document.title = (name === 'login' ? 'Sign In' : 'Create Account') + ' - UIU ScholarConnect';
  window.scrollTo(0, 0);
}

document.getElementById('tab-login').addEventListener('click', function () {
  location.hash = '#login';
});

document.getElementById('tab-register').addEventListener('click', function () {
  location.hash = '#register';
});

window.addEventListener('hashchange', showView);
showView();

/* Show / hide password (both forms) */
document.querySelectorAll('.pw-toggle').forEach(function (btn) {
  btn.addEventListener('click', function () {
    const input = document.getElementById(btn.dataset.target);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.textContent = show ? 'Hide' : 'Show';
  });
});

/* Registration form controls & validation */
const form = document.getElementById('register-form');
const roleSelect = document.getElementById('reg-role');
const emailInput = document.getElementById('reg-email');
const passwordInput = document.getElementById('reg-password');
const confirmInput = document.getElementById('reg-confirm');
const strengthBar = document.getElementById('strength-bar');
const strengthText = document.getElementById('strength-text');

// Alumni use a personal or professional email and provide a graduation year
roleSelect.addEventListener('change', function () {
  const isAlumni = roleSelect.value === 'alumni';
  document.getElementById('alumni-extra').hidden = !isAlumni;
  document.getElementById('reg-email-label').textContent = (isAlumni ? 'Current email' : 'UIU email') + ' *';
  document.getElementById('reg-email-helper').textContent = isAlumni
    ? 'We will send a verification link to this address.'
    : 'Must end with @uiu.ac.bd';
  emailInput.placeholder = isAlumni ? 'Enter your email address' : 'yourname@uiu.ac.bd';
});

// Password strength meter
passwordInput.addEventListener('input', function () {
  const value = passwordInput.value;
  let score = 0;

  if (value.length >= 8) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const levels = [
    { width: '10%', color: '#c62828', text: 'Too weak' },
    { width: '30%', color: '#ef6c00', text: 'Weak' },
    { width: '55%', color: '#f9a825', text: 'Fair' },
    { width: '80%', color: '#7cb342', text: 'Good' },
    { width: '100%', color: '#2e7d32', text: 'Strong' }
  ];

  const level = value
    ? levels[score]
    : { width: '0', color: '#c62828', text: 'Use 8+ characters with letters and numbers.' };

  strengthBar.style.width = level.width;
  strengthBar.style.background = level.color;
  strengthText.textContent = level.text;
});

// Live check that confirm password matches password
function checkMatch() {
  const message = document.querySelector('.error[data-for="reg-confirm"]');
  if (confirmInput.value === '') {
    message.textContent = '';
    message.classList.remove('ok');
    confirmInput.classList.remove('valid', 'invalid');
    return;
  }

  const isSame = confirmInput.value === passwordInput.value;
  message.textContent = isSame ? 'Passwords match.' : 'Passwords do not match.';
  message.classList.toggle('ok', isSame);
  confirmInput.classList.toggle('valid', isSame);
  confirmInput.classList.toggle('invalid', !isSame);
}

confirmInput.addEventListener('input', checkMatch);
passwordInput.addEventListener('input', checkMatch);

function setError(id, message) {
  const input = document.getElementById(id);
  const errorEl = document.querySelector('.error[data-for="' + id + '"]');

  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.remove('ok');
  }

  if (input && input.type !== 'checkbox') {
    input.classList.toggle('invalid', !!message);
    input.classList.toggle('valid', !message && input.value !== '');
  }

  return !message;
}

function validate() {
  let ok = true;
  const getValue = function (id) {
    return document.getElementById(id).value.trim();
  };
  const isAlumni = roleSelect.value === 'alumni';

  ok = setError('reg-first-name', getValue('reg-first-name') ? '' : 'Enter your first name.') && ok;
  ok = setError('reg-last-name', getValue('reg-last-name') ? '' : 'Enter your last name.') && ok;
  ok = setError('reg-role', roleSelect.value ? '' : 'Select student or alumnus.') && ok;
  ok = setError(
    'reg-student-id',
    /^\d{6,12}$/.test(getValue('reg-student-id')) ? '' : 'Enter a valid student ID (digits only).'
  ) && ok;

  const email = getValue('reg-email').toLowerCase();
  if (isAlumni) {
    ok = setError('reg-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Enter a valid email address.') && ok;
    const gradYear = Number(getValue('reg-grad-year'));
    ok = setError(
      'reg-grad-year',
      gradYear >= 2003 && gradYear <= new Date().getFullYear() ? '' : 'Enter a valid graduation year.'
    ) && ok;
  } else {
    ok = setError(
      'reg-email',
      /^[^\s@]+@([a-z0-9-]+\.)*uiu\.ac\.bd$/.test(email) ? '' : 'Use your UIU email ending in @uiu.ac.bd.'
    ) && ok;
  }

  ok = setError('reg-department', getValue('reg-department') ? '' : 'Select your department.') && ok;

  const password = passwordInput.value;
  ok = setError(
    'reg-password',
    password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
      ? ''
      : 'Use at least 8 characters with letters and numbers.'
  ) && ok;

  ok = setError(
    'reg-confirm',
    confirmInput.value && confirmInput.value === password ? '' : 'Passwords do not match.'
  ) && ok;

  ok = setError('reg-terms', document.getElementById('reg-terms').checked ? '' : 'You must accept to continue.') && ok;

  return ok;
}

form.addEventListener('submit', function (e) {
  if (!validate()) {
    e.preventDefault();
    const firstBad = form.querySelector('.invalid');
    if (firstBad) firstBad.focus();
  }
});
