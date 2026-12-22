/**
 * A [data-share] link opens WhatsApp with the words already in its address. Where the phone has its own share sheet
 * the same words go there instead, so a family can use whichever app it likes.
 */
export function openShareSheet(root: ParentNode): void {
  if (typeof navigator.share !== 'function') return;
  for (const link of root.querySelectorAll<HTMLAnchorElement>('a[data-share]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      navigator.share({ text: new URL(link.href).searchParams.get('text') ?? '' }).catch((error: DOMException) => {
        if (error.name !== 'AbortError') window.open(link.href, '_blank', 'noopener');
      });
    });
  }
}
