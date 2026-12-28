import { site, whatsappUrl } from '../data/site.ts';

// Shared labels, never visitor IDs. Direct ad codes are intentionally absent.
const labels = ['VP27-WE1','VP27-O1','VP27-R1','VP27-I1','VP27-G1','VP27-V1','VP27-W1'] as const;
type Label = typeof labels[number];
const allowedPath = /^\/(?:en|hi)\/(?:admissions\/(?:class-11\/|pre-primary\/)?|contact\/)?$/;
const keys = ['utm_source','utm_medium','utm_campaign','utm_content'] as const;

export function admissionLabel(url: URL): Label | null {
  if (!allowedPath.test(url.pathname)) return null;
  const q = url.searchParams;
  const supplied = keys.some(key => q.has(key));
  if (q.has('via')) {
    if (supplied || q.getAll('via').length !== 1) return null;
    return labels.find(label => label === q.get('via')) ?? null;
  }
  if (!supplied) return q.size === 0 ? 'VP27-W1' : null;
  if (keys.some(key => q.getAll(key).length !== 1)) return null;
  const [source, medium, campaign, content] = keys.map(k => q.get(k));
  return source === 'facebook' && medium === 'paid_social' && campaign === 'vp27_peak' && content === 'e1'
    ? 'VP27-WE1' : null;
}

/** Start from the school's static link, never the visitor's query. */
export function labelledDraft(draft: URL, label: Label): string | null {
  if (!labels.includes(label) || draft.origin !== 'https://wa.me' || draft.pathname !== '/'+site.whatsapp.replace(/\D/g,'')
      || draft.username || draft.password || draft.hash || draft.searchParams.size !== 1) return null;
  const text = draft.searchParams.get('text');
  if (!text || /\[VP[^\]]*\]/.test(text)) return null;
  return whatsappUrl(text+' ['+label+']');
}

export function applyAdmissionLinks(root: Document, page: URL): void {
  const label = admissionLabel(page);
  if (!label) return;
  for (const link of root.querySelectorAll<HTMLAnchorElement>('a[href]')) {
    const url = new URL(link.href,page);
    if (link.matches('[data-whatsapp-enquiry],[data-quick-enquiry],[data-stream-enquiry]')) {
      const draft=labelledDraft(url,label);
      if (draft) link.href=draft;
    } else if (label !== 'VP27-W1' && url.origin === page.origin && allowedPath.test(url.pathname) &&
               (url.pathname !== page.pathname || link.hasAttribute('data-language-switch')) &&
               !url.search && !url.username && !url.password) {
      url.searchParams.set('via',label);
      link.href = url.pathname + url.search + url.hash;
    }
  }
}
