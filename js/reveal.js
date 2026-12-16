(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !window.IntersectionObserver || !Element.prototype.animate) return;

  // Keep captions, calendar rows and controls with the information they describe.
  const groups = 'article, .cal-row, .ct-card, .photos, details, dl, main:not(.garden) section:nth-of-type(6) .row';
  const parts = 'h1,h2,h3,p,small,.welcome > div > span,img,a,.cal-note,.copy-line';
  document.querySelectorAll('main .row > div').forEach(box => {
    for (const node of [...box.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
      const line = document.createElement('div');
      line.className = 'copy-line';
      node.replaceWith(line);
      line.append(node);
    }
  });
  const active = new Set();
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(e => e.isIntersecting);
    visible.sort((a,b) => {
      const dy = a.boundingClientRect.top - b.boundingClientRect.top;
      return Math.abs(dy) > 10 ? dy : a.boundingClientRect.left - b.boundingClientRect.left;
    });
    const counts = new Map();
    for (const entry of visible) {
      const el = entry.target;
      observer.unobserve(el);
      if (entry.boundingClientRect.top < 0 || el.matches(':focus-within') || motion.matches) continue;
      const section = el.closest('section');
      const index = counts.get(section) || 0;
      counts.set(section,index+1);
      const animation = el.animate([
        {opacity:0, translate:'0 20px'},
        {opacity:1, translate:'0 0'}
      ], {duration:740,delay:Math.min(index * 95,380),easing:'cubic-bezier(.22,.65,.3,1)',fill:'backwards'});
      active.add(animation);
      animation.onfinish = animation.oncancel = () => active.delete(animation);
    }
  }, {threshold:0});
  document.querySelectorAll('main section').forEach(section => {
    if (section.matches('.hero')) return;
    section.querySelectorAll(groups + ',' + parts).forEach(el => {
      if (el.parentElement.closest(groups + ',p,h1,h2,h3,a')) return;
      if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";
      observer.observe(el);
    });
  });
  document.addEventListener('focusin',e => {
    for (const a of active) if (a.effect.target.contains(e.target)) a.finish();
  });
  motion.addEventListener('change',() => {
    if (motion.matches) {
      observer.disconnect();
      for (const a of active) a.finish();
    }
  });
})();
