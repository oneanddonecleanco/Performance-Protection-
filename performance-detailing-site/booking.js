(() => {
  'use strict';

  const callNumber = '+19543945278';
  const textNumber = '+19543945278';
  const bookingUrl = 'https://api.leadconnectorhq.com/widget/booking/nFqqrpA2rvP53rI95ljj';

  // ===== PRICES — edit here. Prices are sedan prices; the size surcharge is added on top. =====
  const vehicles = [
    { id: 'sedan', name: 'Sedan / coupe' },
    { id: 'suv', name: 'Mid-size SUV' },
    { id: 'large', name: 'Large SUV, truck or van' },
  ];
  const menus = [
    {
      id: 'combo', name: 'Inside + out', note: 'Interior + exterior, bundled',
      surcharge: { sedan: 0, suv: 30, large: 60 },
      packages: [
        { id: 'combo-1', name: 'Combo 1 · Fresh Start', summary: 'Interior L1 + Exterior L1', price: 159, save: 19 },
        { id: 'combo-2', name: 'Combo 2 · Executive Detail', summary: 'Interior L2 + Exterior L2', price: 299, save: 49, popular: true },
        { id: 'combo-3', name: 'Combo 3 · Signature Detail', summary: 'Interior L3 + Exterior L3', price: 449, save: 99 },
      ],
    },
    {
      id: 'exterior', name: 'Exterior only', note: 'Wash, protect & shine',
      surcharge: { sedan: 0, suv: 20, large: 40 },
      packages: [
        { id: 'ext-1', name: 'Level 1 · Wash & Shine', summary: 'Foam hand wash, wheels, tire shine, glass', price: 79 },
        { id: 'ext-2', name: 'Level 2 · Wash & Protect', summary: '+ bug & tar, door jambs, wheel wells, wax or sealant', price: 149 },
        { id: 'ext-3', name: 'Level 3 · Decon + Ceramic', summary: '+ clay bar, ceramic spray, trim dressing', price: 249 },
      ],
    },
    {
      id: 'interior', name: 'Interior only', note: 'Clean & protect the cabin',
      // The interior menu doesn't list size surcharges. Change these if you charge more for bigger vehicles.
      surcharge: { sedan: 0, suv: 0, large: 0 },
      packages: [
        { id: 'int-1', name: 'Level 1 · Interior Refresh', summary: 'Vacuum, plastic & vinyl, mirrors & glass', price: 99 },
        { id: 'int-2', name: 'Level 2 · Deep Clean', summary: '+ cracks & crevices, door jambs, seats, console', price: 199 },
        { id: 'int-3', name: 'Level 3 · Clean + Protect', summary: '+ dressing & protection, seat & carpet shampoo', price: 299 },
      ],
    },
  ];
  // from: true shows the price as a starting price ("$50+"). quote: true has no set price.
  // includedWith: packages that already include this add-on.
  const addons = [
    { id: 'pet-hair', group: 'Interior', name: 'Pet hair removal', note: 'Priced by amount of hair', price: 50, from: true },
    { id: 'leather', group: 'Interior', name: 'Leather clean & condition', price: 59 },
    { id: 'seat-shampoo', group: 'Interior', name: 'Seat shampoo', price: 75, includedWith: ['int-3', 'combo-3'] },
    { id: 'carpet-shampoo', group: 'Interior', name: 'Carpet & mat shampoo', price: 75, includedWith: ['int-3', 'combo-3'] },
    { id: 'ozone', group: 'Interior', name: 'Ozone odor elimination', note: 'Smoke, pets & mildew', price: 99 },
    { id: 'fabric-protect', group: 'Interior', name: 'Interior fabric & leather protection', price: 150, from: true },
    { id: 'trim', group: 'Exterior', name: 'Exterior trim restoration', price: 49 },
    { id: 'engine', group: 'Exterior', name: 'Engine bay detail', price: 75 },
    { id: 'glass-coat', group: 'Exterior', name: 'Glass water-repellent coating', price: 79 },
    { id: 'headlights', group: 'Exterior', name: 'Headlight restoration', note: 'Both headlights', price: 99 },
    { id: 'wheel-ceramic', group: 'Exterior', name: 'Wheel ceramic coating', note: 'Set of 4', price: 199 },
    { id: 'paint-correction', group: 'Exterior', name: 'Paint correction', note: 'Quoted after paint inspection', quote: true },
  ];

  const REFERRAL_CREDIT = 25;
  // A friend's referral link looks like ...com/?ref=Jane%20Doe — remember it for this visit.
  let referrer = '';
  try {
    referrer = (new URLSearchParams(location.search).get('ref') || sessionStorage.getItem('pd-ref') || '').trim().slice(0, 40);
    if (referrer) sessionStorage.setItem('pd-ref', referrer);
  } catch (e) { /* storage blocked */ }

  const allPackages = menus.flatMap(menu => menu.packages.map(pkg => ({ ...pkg, menu })));
  const money = n => `$${n.toLocaleString('en-US')}`;
  const packagePrice = (pkg, vehicleId) => pkg.price + pkg.menu.surcharge[vehicleId];
  const addonLabel = a => a.quote ? 'Quote' : `+${money(a.price)}${a.from ? '+' : ''}`;
  const isIncluded = (addon, pkgId) => (addon.includedWith || []).includes(pkgId);

  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-6-6 6 6-6 6"/></svg>';
  const dialog = document.createElement('dialog');
  dialog.className = 'pd-booking';
  dialog.setAttribute('aria-labelledby', 'pd-booking-title');
  dialog.innerHTML = `
    <div class="pd-booking-inner">
      <header class="pd-booking-head">
        <span class="pd-booking-wordmark">Performance Detailing & Fleet Services</span>
        <button type="button" class="pd-booking-close" aria-label="Close estimate"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </header>
      <h2 id="pd-booking-title">Your detail estimate<span>.</span></h2>
      <p class="pd-booking-intro">Choose your vehicle, a package and any add-ons. We come to you anywhere in Broward County.</p>
      <form class="pd-booking-form">
        <fieldset>
          <legend>Vehicle type</legend>
          <div class="pd-booking-vehicles">
            ${vehicles.map(v => `<label class="pd-booking-choice"><input type="radio" name="pd-vehicle" value="${v.id}"><span>${v.name}</span></label>`).join('')}
          </div>
        </fieldset>
        <fieldset>
          <legend>Service</legend>
          <div class="pd-booking-menus">
            ${menus.map(m => `<label class="pd-booking-choice pd-menu-choice"><input type="radio" name="pd-menu" value="${m.id}"><span>${m.name}<small>${m.note}</small></span></label>`).join('')}
          </div>
        </fieldset>
        <fieldset>
          <legend>Package</legend>
          <div class="pd-booking-services"></div>
        </fieldset>
        <fieldset>
          <legend>Add-ons <span class="pd-legend-note">Optional</span></legend>
          <div class="pd-booking-addons">
            ${addons.map(a => `<label class="pd-booking-choice pd-addon-choice" data-addon="${a.id}"><input type="checkbox" name="pd-addon" value="${a.id}"><span>${a.name}${a.note ? `<small>${a.note}</small>` : ''}</span><strong data-addon-price>${addonLabel(a)}</strong></label>`).join('')}
          </div>
        </fieldset>
        <fieldset>
          <legend>Referred by a friend? <span class="pd-legend-note">Optional</span></legend>
          <input class="pd-booking-input" type="text" name="pd-ref" maxlength="40" autocomplete="off" placeholder="Their name. You get $${REFERRAL_CREDIT} off your first detail">
        </fieldset>
      </form>
      <div class="pd-booking-lines" data-lines></div>
      <div class="pd-booking-total" aria-live="polite" aria-atomic="true"><span data-total-label>Estimated total</span><strong data-total></strong></div>
      <p class="pd-booking-fine" data-fine></p>
      <a class="pd-booking-online" href="${bookingUrl}" target="_blank" rel="noopener">Book online ${arrow}</a>
      <p class="pd-booking-hint">Pick your time. A $50 deposit holds your spot and comes off your final price. Free to reschedule or cancel up to 24 hours before.</p>
      <a class="pd-booking-text" data-sms>Text to book ${arrow}</a>
      <p class="pd-booking-hint">Prefer to talk first? This opens a text with your vehicle, package and add-ons filled in.</p>
      <div class="pd-booking-alternatives">
        <a href="sms:${textNumber}">Text (954) 394-5278</a>
        <a href="tel:${callNumber}">Call (954) 394-5278</a>
      </div>
    </div>`;
  document.body.append(dialog);

  const closeButton = dialog.querySelector('.pd-booking-close');
  const servicesBox = dialog.querySelector('.pd-booking-services');
  const total = dialog.querySelector('[data-total]');
  const totalLabel = dialog.querySelector('[data-total-label]');
  const lines = dialog.querySelector('[data-lines]');
  const fine = dialog.querySelector('[data-fine]');
  const sms = dialog.querySelector('[data-sms]');
  let returnFocus = null;

  const checkedValue = name => dialog.querySelector(`[name="${name}"]:checked`)?.value;

  function renderPackages(menuId, selectedId) {
    const menu = menus.find(m => m.id === menuId);
    const vehicleId = checkedValue('pd-vehicle') || 'sedan';
    const pick = menu.packages.some(p => p.id === selectedId) ? selectedId : (menu.packages.find(p => p.popular) || menu.packages[0]).id;
    servicesBox.innerHTML = menu.packages.map(p => {
      const pkg = { ...p, menu };
      const tag = p.popular ? '<em class="pd-tag">Most popular</em>' : p.save ? `<em class="pd-tag pd-tag-save">Save ${money(p.save)}</em>` : '';
      return `<label class="pd-booking-choice pd-service-choice"><input type="radio" name="pd-service" value="${p.id}"${p.id === pick ? ' checked' : ''}><span>${p.name}${tag}<small>${p.summary}</small></span><strong data-price="${p.id}">${money(packagePrice(pkg, vehicleId))}</strong></label>`;
    }).join('');
  }

  function updateEstimate() {
    const vehicle = vehicles.find(v => v.id === checkedValue('pd-vehicle'));
    const pkg = allPackages.find(p => p.id === checkedValue('pd-service'));
    pkg.menu.packages.forEach(p => {
      dialog.querySelector(`[data-price="${p.id}"]`).textContent = money(packagePrice({ ...p, menu: pkg.menu }, vehicle.id));
    });

    const chosen = [];
    addons.forEach(a => {
      const row = dialog.querySelector(`[data-addon="${a.id}"]`);
      const box = row.querySelector('input');
      const included = isIncluded(a, pkg.id);
      box.disabled = included;
      if (included) box.checked = false;
      row.classList.toggle('is-included', included);
      row.querySelector('[data-addon-price]').textContent = included ? 'Included' : addonLabel(a);
      if (box.checked) chosen.push(a);
    });

    const ref = dialog.querySelector('[name="pd-ref"]').value.trim();
    const base = packagePrice(pkg, vehicle.id);
    const priced = chosen.filter(a => !a.quote);
    const sum = base + priced.reduce((n, a) => n + a.price, 0) - (ref ? REFERRAL_CREDIT : 0);
    const hasFrom = chosen.some(a => a.from);
    const hasQuote = chosen.some(a => a.quote);

    lines.innerHTML = chosen.length || ref
      ? [`<div><span>${pkg.name}</span><span>${money(base)}</span></div>`]
        .concat(chosen.map(a => `<div><span>${a.name}</span><span>${a.quote ? 'Quote' : money(a.price) + (a.from ? '+' : '')}</span></div>`))
        .concat(ref ? [`<div class="pd-line-credit"><span>Referral credit</span><span>−${money(REFERRAL_CREDIT)}</span></div>`] : []).join('')
      : '';
    total.textContent = money(sum) + (hasFrom || hasQuote ? '+' : '');
    totalLabel.textContent = hasFrom || hasQuote ? 'Starting total' : 'Estimated total';
    fine.textContent = hasQuote
      ? 'Paint correction is quoted after we inspect the paint. We always confirm the price before we start.'
      : 'Heavily soiled vehicles may need extra time. We always confirm the price before we start.';

    const addonText = chosen.length ? ` with ${chosen.map(a => a.name.toLowerCase()).join(', ')}` : '';
    const message = `Hi Performance Detailing & Fleet Services! I'd like to request ${pkg.name.replace(' · ', ' (') + ')'} for my ${vehicle.name}${addonText}. Estimate: ${total.textContent}.${ref ? ` Referred by ${ref} ($${REFERRAL_CREDIT} off first detail).` : ''} What appointments are available?`;
    sms.href = `sms:${textNumber}?body=${encodeURIComponent(message)}`;
  }

  function openBooking(packageKey, trigger = document.activeElement) {
    if (dialog.open) return;
    returnFocus = trigger;
    const selected = allPackages.find(p => p.id === packageKey) || allPackages.find(p => p.popular) || allPackages[0];
    dialog.querySelector('[name="pd-vehicle"][value="sedan"]').checked = true;
    dialog.querySelector(`[name="pd-menu"][value="${selected.menu.id}"]`).checked = true;
    dialog.querySelectorAll('[name="pd-addon"]').forEach(box => { box.checked = false; });
    dialog.querySelector('[name="pd-ref"]').value = referrer;
    renderPackages(selected.menu.id, selected.id);
    updateEstimate();
    dialog.showModal();
    document.documentElement.classList.add('pd-booking-open');
    dialog.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-book]');
    if (trigger) {
      event.preventDefault();
      openBooking(trigger.dataset.book, trigger);
    }
  });
  dialog.querySelector('[name="pd-ref"]').addEventListener('input', updateEstimate);
  dialog.addEventListener('change', event => {
    if (event.target.name === 'pd-menu') renderPackages(event.target.value);
    updateEstimate();
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { top, right, bottom, left } = dialog.getBoundingClientRect();
    if (event.clientY < top || event.clientY > bottom || event.clientX < left || event.clientX > right) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    // Only the selected radio in each group participates in normal Tab order.
    const stops = Array.from(dialog.querySelectorAll('button, input:checked, input[type="checkbox"]:not(:disabled), input[type="text"], a[href]'));
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('pd-booking-open');
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  });
  window.openPerformanceBooking = openBooking;

  // Welcome bar for visitors who came from a referral link.
  if (referrer && document.querySelector('.hero')) {
    const bar = document.createElement('div');
    bar.className = 'pd-ref-bar';
    bar.innerHTML = `<div class="wrap"><span></span><a href="#services" data-book>Get my price</a></div>`;
    bar.querySelector('span').textContent = `${referrer} sent you $${REFERRAL_CREDIT} off your first detail.`;
    document.querySelector('.hero').before(bar);
  }
})();
