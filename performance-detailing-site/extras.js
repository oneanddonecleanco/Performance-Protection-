(() => {
  'use strict';

  // ===== SETTINGS =====
  // When your Google Business Profile is ready, paste its "Ask for reviews" link here
  // (looks like https://g.page/r/XXXX/review). Leave it '' to hide the Google button.
  const GOOGLE_REVIEW_URL = '';
  const SITE = 'https://www.performancedetailingsolutions.com/';
  const TEXT_NUMBER = '+19543945278';

  const $ = sel => document.querySelector(sel);
  const smsLink = body => `sms:${TEXT_NUMBER}?body=${encodeURIComponent(body)}`;

  /* ---------- Review page ---------- */
  const reviewForm = $('#review-form');
  if (reviewForm) {
    if (GOOGLE_REVIEW_URL) {
      $('[data-google-review]').hidden = false;
      $('[data-google-link]').href = GOOGLE_REVIEW_URL;
    }
    reviewForm.addEventListener('change', () => { $('#review-error').hidden = true; });
    reviewForm.addEventListener('submit', event => {
      event.preventDefault();
      const stars = reviewForm.querySelector('[name="stars"]:checked')?.value;
      if (!stars) {
        $('#review-error').hidden = false;
        reviewForm.querySelector('[name="stars"]').focus();
        return;
      }
      const text = $('#review-text').value.trim();
      const name = $('#review-name').value.trim();
      const ok = $('#review-ok').checked;
      const body = `Review for Performance Detailing: ${'★'.repeat(Number(stars))} (${stars}/5)` +
        (text ? `\n"${text}"` : '') +
        (name ? `\n- ${name}` : '') +
        `\n${ok ? 'OK to share on your website.' : 'Please keep this private.'}`;
      window.location.href = smsLink(body);
    });
  }

  /* ---------- Referral page ---------- */
  const refName = $('#ref-name');
  if (refName) {
    const out = $('[data-link-out]');
    const err = $('#ref-error');
    const linkFor = name => `${SITE}?ref=${encodeURIComponent(name)}`;
    const message = name => `I use Performance Detailing & Fleet Services for mobile detailing in Broward. Book with my link and get $25 off your first detail: ${linkFor(name)}`;
    const need = () => {
      const name = refName.value.trim();
      if (!name) { err.hidden = false; refName.focus(); return null; }
      err.hidden = true;
      out.hidden = false;
      out.textContent = linkFor(name);
      return name;
    };
    refName.addEventListener('input', () => { err.hidden = true; });

    $('[data-share]').addEventListener('click', async () => {
      const name = need(); if (!name) return;
      if (navigator.share) {
        try { await navigator.share({ title: 'Get $25 off your first detail', text: message(name) }); } catch (e) { /* closed */ }
      } else {
        window.location.href = `sms:?&body=${encodeURIComponent(message(name))}`;
      }
    });
    $('[data-sms-friend]').addEventListener('click', () => {
      const name = need(); if (!name) return;
      window.location.href = `sms:?&body=${encodeURIComponent(message(name))}`;
    });
    $('[data-copy]').addEventListener('click', async event => {
      const name = need(); if (!name) return;
      const btn = event.currentTarget;
      try { await navigator.clipboard.writeText(message(name)); btn.textContent = 'Copied!'; }
      catch (e) { btn.textContent = 'Select the link below to copy'; }
      setTimeout(() => { btn.textContent = 'Copy link'; }, 2200);
    });
  }
})();
