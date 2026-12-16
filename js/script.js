/* ひだまり農園 トップページ スクリプト
   1. FVキャッチコピーを一文字ずつ分割し、アーチ状に配置してアニメーション
   2. 野菜の装飾（.motif）をスクロール量に応じて動かす（視差＋回転）
   3. スクロール後にページトップボタンを表示する
   4. .rv 要素を画面に入ったときにフェードインさせる */
(() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. キャッチコピー：data-arch の行を一文字ずつ .ar > .ch に分割 */
  const ARCH_RADIUS = window.matchMedia && window.matchMedia('(max-width: 600px)').matches ? 26 : 22; // SPは文字のアーチを緩め、PCは現状を維持
  const CHAR_STEP = 0.1;  // 一文字ごとの登場間隔(秒)
  document.querySelectorAll('[data-arch]').forEach((line) => {
    const chars = Array.from(line.textContent.trim());
    const base = parseFloat(line.dataset.delay) || 0;
    const n = chars.length;
    line.textContent = '';
    line.setAttribute('aria-hidden', 'true'); // 読み上げ用の全文は .sr-only 側に持たせる
    chars.forEach((c, i) => {
      const th = (i - (n - 1) / 2) / ARCH_RADIUS;
      const ar = document.createElement('span');
      ar.className = 'ar';
      ar.style.transform = 'translateY(' + (ARCH_RADIUS * (1 - Math.cos(th))).toFixed(3) + 'em) rotate(' + (th * 180 / Math.PI).toFixed(2) + 'deg)';
      const ch = document.createElement('span');
      ch.className = 'ch';
      ch.style.animationDelay = (base + i * CHAR_STEP).toFixed(2) + 's';
      ch.textContent = c;
      ar.appendChild(ch);
      line.appendChild(ar);
    });
  });

  /* 2. 野菜の装飾：画面中央に来たときを基準に、速度(data-sp)・回転(data-rt)で動かす */
  if (!reduce) {
    const motifs = Array.from(document.querySelectorAll('.motif'));
    const update = () => {
      const y = window.scrollY || (document.scrollingElement && document.scrollingElement.scrollTop) || 0;
      motifs.forEach((el) => {
        const s0 = parseFloat(el.dataset.sp) || 0.3;
        const s = (s0 < 0 ? -1 : 1) * Math.max(0.28, Math.abs(s0) * 1.4);
        const r = parseFloat(el.dataset.rt) || 0;
        const d = y + window.innerHeight / 2 - (el.offsetTop + el.offsetHeight / 2);
        el.style.transform = 'translate3d(0,' + (-d * s).toFixed(1) + 'px,0) rotate(' + (d * r).toFixed(1) + 'deg)';
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* 3. スクロール後に表示するページトップボタン */
  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    const updateBackToTop = () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 320);
    };
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    updateBackToTop();
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  /* 4. スクロール時のフェードイン */
  const items = Array.from(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  /* 5. お問い合わせフォーム（デモ）：送信を止めて完了表示に切り替える */
  const form = document.querySelector('[data-demo-form]');
  if (form) {
    const done = document.getElementById('ct-thanks');
    const wrap = document.getElementById('ct-form');
    const reset = document.querySelector('[data-reset]');
    if (done && wrap && reset) {
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        wrap.hidden = true;
        done.hidden = false;
        done.scrollIntoView({ block: 'center' });
      });
      reset.addEventListener('click', () => {
        form.reset();
        done.hidden = true;
        wrap.hidden = false;
      });
    }
  }

})();
