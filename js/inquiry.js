/* ============================================
   INQUIRY FORM — sends real email to Geeta
   Uses FormSubmit (free, no backend). If the request
   fails for any reason, falls back to a pre-filled email.
   ============================================ */
(function () {
  const INBOX = 'kakranig@gmail.com';
  const ENDPOINT = 'https://formsubmit.co/ajax/' + INBOX;

  function initInquiryForm(form) {
    const btn = form.querySelector('button[type="submit"]');
    const success = document.getElementById(form.dataset.success || 'inq-success');

    // Pre-select service from URL (?service=keynote) or from links with data-service
    const params = new URLSearchParams(window.location.search);
    const select = form.querySelector('select[name="service"]');
    if (select && params.get('service')) {
      const opt = select.querySelector('option[value="' + params.get('service') + '"]');
      if (opt) select.value = opt.value;
    }
    document.querySelectorAll('[data-service]').forEach(function (link) {
      link.addEventListener('click', function () {
        if (select) select.value = link.dataset.service;
      });
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (form.querySelector('.hp-field input') && form.querySelector('.hp-field input').value) return;

      const data = Object.fromEntries(new FormData(form).entries());
      delete data._honey;
      const serviceLabel = select ? select.options[select.selectedIndex].text : (data.service || 'Inquiry');
      const payload = Object.assign({}, data, {
        service: serviceLabel,
        _subject: 'New inquiry: ' + serviceLabel + ' — ' + (data.name || 'Website visitor'),
        _template: 'table',
        _captcha: 'false'
      });

      const original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = 'Sending…';

      try {
        const res = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
        const json = await res.json().catch(function () { return {}; });
        if (!res.ok || String(json.success) === 'false') throw new Error(json.message || 'Send failed');
        form.style.display = 'none';
        if (success) success.classList.add('show');
      } catch (err) {
        // Fallback: open the visitor's email app with everything pre-filled
        const body = Object.keys(data).map(function (k) { return k + ': ' + data[k]; }).join('\n');
        window.location.href = 'mailto:' + INBOX +
          '?subject=' + encodeURIComponent(payload._subject) +
          '&body=' + encodeURIComponent(body);
        btn.disabled = false;
        btn.innerHTML = original;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('form[data-inquiry]').forEach(initInquiryForm);
  });
})();
