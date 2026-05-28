/* ===== Booking Form Validation & Logic ===== */

(function () {
  const form = document.getElementById('bookingForm');
  if (!form) return;

  // ─── Field validation rules ───────────────────────────────────────
  const rules = {
    firstName:    { required: true, minLen: 2, label: 'First name' },
    lastName:     { required: true, minLen: 2, label: 'Last name' },
    email:        { required: true, email: true, label: 'Email' },
    phone:        { required: true, phone: true, label: 'Phone number' },
    destination:  { required: true, label: 'Destination' },
    packageType:  { required: true, label: 'Package type' },
    travelers:    { required: true, min: 1, max: 20, label: 'Travelers' },
    checkIn:      { required: true, futureDate: true, label: 'Check-in date' },
    checkOut:     { required: true, label: 'Check-out date' },
    cardName:     { required: true, minLen: 3, label: 'Cardholder name' },
    cardNumber:   { required: true, cardNumber: true, label: 'Card number' },
    expiry:       { required: true, expiry: true, label: 'Expiry date' },
    cvv:          { required: true, cvv: true, label: 'CVV' },
  };

  function getField(name) { return form.querySelector(`[name="${name}"]`); }
  function getError(name) { return form.querySelector(`[data-error="${name}"]`); }

  function showError(name, msg) {
    const field = getField(name);
    const err = getError(name);
    field?.classList.add('error');
    field?.classList.remove('success');
    if (err) { err.textContent = msg; err.classList.add('show'); }
  }

  function showSuccess(name) {
    const field = getField(name);
    const err = getError(name);
    field?.classList.remove('error');
    field?.classList.add('success');
    err?.classList.remove('show');
  }

  function clearField(name) {
    const field = getField(name);
    const err = getError(name);
    field?.classList.remove('error', 'success');
    err?.classList.remove('show');
  }

  function validateField(name) {
    const rule = rules[name];
    if (!rule) return true;
    const field = getField(name);
    if (!field) return true;
    const val = field.value.trim();

    if (rule.required && !val) { showError(name, `${rule.label} is required.`); return false; }
    if (!val) { clearField(name); return true; }
    if (rule.minLen && val.length < rule.minLen) { showError(name, `${rule.label} must be at least ${rule.minLen} characters.`); return false; }
    if (rule.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { showError(name, 'Please enter a valid email address.'); return false; }
    if (rule.phone && !/^[\+\d\s\-\(\)]{7,15}$/.test(val)) { showError(name, 'Please enter a valid phone number.'); return false; }
    if (rule.min !== undefined && parseInt(val) < rule.min) { showError(name, `${rule.label} must be at least ${rule.min}.`); return false; }
    if (rule.max !== undefined && parseInt(val) > rule.max) { showError(name, `${rule.label} cannot exceed ${rule.max}.`); return false; }
    if (rule.futureDate) {
      const selected = new Date(val);
      const today = new Date(); today.setHours(0,0,0,0);
      if (selected < today) { showError(name, 'Check-in date must be in the future.'); return false; }
    }
    if (name === 'checkOut') {
      const checkIn = getField('checkIn')?.value;
      if (checkIn && new Date(val) <= new Date(checkIn)) { showError(name, 'Check-out must be after check-in.'); return false; }
    }
    if (rule.cardNumber && !/^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/.test(val.replace(/\s/g,''))) {
      showError(name, 'Enter a valid 16-digit card number.'); return false;
    }
    if (rule.expiry && !/^(0[1-9]|1[0-2])\/\d{2}$/.test(val)) { showError(name, 'Use MM/YY format.'); return false; }
    if (rule.cvv && !/^\d{3,4}$/.test(val)) { showError(name, 'CVV must be 3–4 digits.'); return false; }

    showSuccess(name); return true;
  }

  // Live validation on blur
  Object.keys(rules).forEach(name => {
    const field = getField(name);
    field?.addEventListener('blur', () => validateField(name));
    field?.addEventListener('input', () => { if (field.classList.contains('error')) validateField(name); });
  });

  // ─── Card number formatting ───────────────────────────────────────
  const cardNumField = getField('cardNumber');
  cardNumField?.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
  });

  // Expiry formatting
  const expiryField = getField('expiry');
  expiryField?.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').slice(0, 4);
    if (v.length >= 3) v = v.slice(0,2) + '/' + v.slice(2);
    e.target.value = v;
  });

  // ─── Price summary update ─────────────────────────────────────────
  function updatePrice() {
    const packageType = getField('packageType')?.value;
    const travelers = parseInt(getField('travelers')?.value) || 1;
    const checkIn = getField('checkIn')?.value;
    const checkOut = getField('checkOut')?.value;

    const prices = { budget: 299, standard: 599, luxury: 1299, adventure: 799, family: 899 };
    const base = prices[packageType] || 0;
    let nights = 1;
    if (checkIn && checkOut) {
      const diff = (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24);
      nights = Math.max(1, diff);
    }

    const subtotal = base * travelers * nights;
    const tax = Math.round(subtotal * 0.12);
    const total = subtotal + tax;

    const rows = form.querySelectorAll('.price-row');
    rows.forEach(row => {
      const key = row.dataset.priceKey;
      if (key === 'base') row.querySelector('.price-val').textContent = base ? `$${base.toLocaleString()}` : '—';
      if (key === 'travelers') row.querySelector('.price-val').textContent = travelers;
      if (key === 'nights') row.querySelector('.price-val').textContent = nights;
      if (key === 'subtotal') row.querySelector('.price-val').textContent = base ? `$${subtotal.toLocaleString()}` : '—';
      if (key === 'tax') row.querySelector('.price-val').textContent = base ? `$${tax.toLocaleString()}` : '—';
      if (key === 'total') row.querySelector('.price-val').textContent = base ? `$${total.toLocaleString()}` : '—';
    });
  }

  ['packageType', 'travelers', 'checkIn', 'checkOut'].forEach(n => {
    getField(n)?.addEventListener('change', updatePrice);
  });

  // ─── Multi-step form ──────────────────────────────────────────────
  const steps = form.querySelectorAll('.form-step');
  const stepCircles = form.querySelectorAll('.step');
  let currentStep = 0;

  function showStep(index) {
    steps.forEach((s, i) => s.style.display = i === index ? '' : 'none');
    stepCircles.forEach((s, i) => {
      s.classList.remove('active', 'done');
      if (i < index) s.classList.add('done');
      if (i === index) s.classList.add('active');
    });
    currentStep = index;
  }

  form.querySelectorAll('.next-step').forEach(btn => {
    btn.addEventListener('click', () => {
      const fieldsInStep = steps[currentStep].querySelectorAll('[name]');
      let valid = true;
      fieldsInStep.forEach(f => { if (!validateField(f.name)) valid = false; });
      if (valid && currentStep < steps.length - 1) {
        showStep(currentStep + 1);
        updatePrice();
        form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  form.querySelectorAll('.prev-step').forEach(btn => {
    btn.addEventListener('click', () => {
      if (currentStep > 0) showStep(currentStep - 1);
    });
  });

  showStep(0);

  // ─── Form submit ──────────────────────────────────────────────────
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const lastFields = steps[currentStep].querySelectorAll('[name]');
    let valid = true;
    lastFields.forEach(f => { if (!validateField(f.name)) valid = false; });
    if (!valid) return;

    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.textContent = 'Processing...';
    submitBtn.disabled = true;

    setTimeout(() => {
      form.style.display = 'none';
      const success = document.querySelector('.booking-success');
      success?.classList.add('show');
      success?.scrollIntoView({ behavior: 'smooth' });
    }, 1800);
  });

})();