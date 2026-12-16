/**
 * Where an element *would* sit on the page if nothing were sticky.
 *
 * The chapter deck pins every chapter with `position: sticky` so the next one
 * can slide over it. A pinned element reports its pinned position, not its
 * place in the document, so `getBoundingClientRect() + scrollY` stops meaning
 * "how far down the page is this". Anchor links and the nav scrollspy both
 * need the second thing.
 *
 * Every chapter is preceded by a zero-height `.chapter-mark` that is never
 * sticky, so its position is the chapter's true top. The element's offset
 * inside the chapter comes from the offsetTop chain, which ignores the scale
 * applied to a covered chapter.
 */
export default function naturalTop(el) {
  if (!el) return 0;
  const sy = window.scrollY;
  const box = el.closest('.chapter, .deck-footer');
  const mark = box?.previousElementSibling;

  if (box && mark?.classList.contains('chapter-mark')) {
    let y = 0;
    let node = el;
    while (node && node !== box) {
      y += node.offsetTop;
      node = node.offsetParent;
    }
    if (node === box) return mark.getBoundingClientRect().top + sy + y;
  }

  return el.getBoundingClientRect().top + sy;
}
