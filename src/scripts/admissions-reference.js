// A parent can edit or remove this campaign label before sending a draft.
// Only constant text is forwarded. No cookies, network calls, or click IDs.
(() => {
  const tags = 'utm_source=chatgpt&utm_medium=paid&utm_campaign=vpps_amet_admissions_2027';
  const incoming = new URLSearchParams(location.search);
  for (const [key, value] of new URLSearchParams(tags)) {
    const values = incoming.getAll(key);
    if (values.length !== 1 || values[0] !== value) return;
  }

  const suffix = '\nVPPS–GPT27';
  const prefix = 'https://wa.me/918302207823?text=';
  const drafts = 'a[data-whatsapp-enquiry], a[data-stream-enquiry], a[data-quick-enquiry]';
  for (const link of document.querySelectorAll(drafts)) {
    const raw = link.getAttribute('href') || '';
    if (!raw.startsWith(prefix)) continue;
    const encoded = raw.slice(prefix.length);
    if (!encoded || /[&#]/.test(encoded)) continue;
    let original;
    try { original = decodeURIComponent(encoded); } catch { continue; }
    if (!original.trim() || original.endsWith(suffix)) continue;
    link.href = raw + encodeURIComponent(suffix);
    const preview = link.querySelector('.quick-draft');
    if (preview) preview.textContent = original + suffix;
  }

  // Only follow the school's admission journey. Other links, family shares,
  // off-site URLs, office phone numbers and bare fragment links stay as-is.
  const nextPage = /^\/(?:hi|en)\/(?:academics|faq|admissions(?:\/(?:pre-primary|class-11))?)\/(#[^?]*)?$/;
  function keepSource() {
    for (const link of document.querySelectorAll('a[href^="/"]')) {
      const raw = link.getAttribute('href');
      if (!raw || !nextPage.test(raw)) continue;
      const hashStart = raw.indexOf('#');
      const path = hashStart < 0 ? raw : raw.slice(0, hashStart);
      link.href = path + '?' + tags + raw.slice(path.length);
    }
  }
  keepSource();
  // The shared navigation module rebuilds language links on these events.
  document.addEventListener('DOMContentLoaded', () => {
    keepSource();
    window.addEventListener('hashchange', keepSource);
    window.addEventListener('pageshow', keepSource);
  }, { once: true });
})();
