'use strict';

(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const selector =
    '.fade-in,.fade-up,.fade-left,.fade-right,.scale-in,.stagger-reveal,.image-reveal,.line-reveal';
  let observer;
  function scan(scope = document) {
    if (reduced.matches || !window.IntersectionObserver) return;
    observer ||= new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.remove('motion-pending');
          entry.target.classList.add('motion-visible');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px 22px' },
    );
    scope.querySelectorAll(selector).forEach((element) => {
      if (element.closest('dialog') || element.classList.contains('motion-visible')) return;
      const bounds = element.getBoundingClientRect();
      if (bounds.top < innerHeight * 0.94) {
        element.classList.add('motion-visible');
      } else {
        element.classList.add('motion-pending');
        observer.observe(element);
      }
    });
  }
  reduced.addEventListener?.('change', () => {
    if (!reduced.matches) return;
    observer?.disconnect();
    document
      .querySelectorAll('.motion-pending')
      .forEach((element) => element.classList.remove('motion-pending'));
  });
  window.K2Motion = Object.freeze({ scan });
})();
