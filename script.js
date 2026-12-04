const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/Z7CHU4SMUQ';
const TG_LINK = 'https://t.me/I9216888';
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ');
  const plural = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? f[2] : b > 1 && b < 5 ? f[1] : b === 1 ? f[0] : f[2]; };
  const goTo = el => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: reduce ? 'auto' : 'smooth' });

  const MODELS = [
    { a: 43, t: 66, p: 3750000, hint: 'Две спальни. Семье из четырёх будет тесно: три спальни дают дома от 86 м².' },
    { a: 67, t: 89, p: 5740000, hint: 'Терраса добавляет 22 м² общей площади, но жить зимой вы будете в 67 м².' },
    { a: 86, t: 110, p: 7656000, hint: 'С этой площади начинаются дома NORDCITY с тремя спальнями: под семью из четырёх.' },
    { a: 87, t: 119, p: 7482000, hint: 'Две террасы, 22 и 10 м². Поэтому общая площадь 119 м², а внутри стен 87 м².' },
    { a: 125, t: 129, p: 11400000, hint: 'Почти вся площадь внутри стен: терраса всего 4 м².' }
  ];

  // bar + dock
  safe(() => {
    const bar = $('#bar'), dock = $('#dock'), form = $('#form');
    const f = () => {
      bar.classList.toggle('show', scrollY > 20);
      const fr = form.getBoundingClientRect();
      dock.classList.toggle('show', scrollY > innerHeight * 0.8 && !(fr.top < innerHeight && fr.bottom > 0));
    };
    addEventListener('scroll', f, { passive: true }); f();
  });

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const t = $(h); if (!t) return; e.preventDefault(); goTo(t);
  }));

  // ===== hero: технология дома =====
  safe(() => {
    const lab = $('#lab'); if (!lab) return;
    const info = {
      modul: ['Модульный дом NORDCITY', 'Приезжает с отделкой и кухней. Металлический каркас с порошковой покраской, стены и крыша из PIR-панелей 75 мм, тёплый пол, проточный водонагреватель.'],
      karkas: ['Каркасный дом Mary\'s House', 'Строится на вашем участке по выбранному проекту, планировку и площадь подбирают под семью. Ставится на сваи.'],
      gazo: ['Дом из газобетона Mary\'s House', 'Каменный дом по проекту, кладка на участке. Нужен фундамент: его считают по грунту и уклону участка.'],
      zhb: ['Дом из трёхслойных ж/б панелей', 'Панели с завода: бетон, утеплитель, бетон. Собирают краном, поэтому нужен подъезд для техники и фундамент под нагрузку.']
    };
    const parts = $$('[data-show]', lab), tabs = $$('[data-t]', lab);
    const set = t => {
      parts.forEach(p => p.classList.toggle('off', !p.dataset.show.split(' ').includes(t)));
      $('#labName').textContent = info[t][0];
      $('#labText').textContent = info[t][1];
    };
    let i = 0, auto = false, timer = null;
    const stop = () => { clearInterval(timer); timer = null; };
    tabs.forEach((b, j) => b.addEventListener('click', () => { set(b.dataset.t); i = j; if (!auto) stop(); }));
    set('modul');
    if (!reduce) {
      timer = setInterval(() => {
        const r = lab.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
        auto = true; tabs[(i + 1) % tabs.length].click(); auto = false;
      }, 3600);
      lab.addEventListener('focusin', stop);
    }
  });

  // ===== scroll scene: порядок шагов =====
  safe(() => {
    const steps = $$('#steps li'); if (!steps.length) return;
    const layers = $$('.pl'), lamp = $('#lamp'), lampT = $('#lampText');
    let last = -1;
    const apply = n => {
      if (n === last) return; last = n;
      steps.forEach((s, i) => { s.classList.toggle('cur', i === n); s.classList.toggle('done', i < n); });
      layers.forEach((l, i) => l.classList.toggle('on', i <= n));
      const ok = n >= steps.length - 1;
      lamp.classList.toggle('ok', ok);
      lampT.textContent = ok ? 'Задаток: теперь можно' : 'Задаток: пока рано';
    };
    if (reduce || !('IntersectionObserver' in window)) { apply(steps.length - 1); return; }
    const onScroll = () => {
      const mid = innerHeight * 0.55; let n = 0;
      steps.forEach((s, i) => { if (s.getBoundingClientRect().top < mid) n = i; });
      apply(n);
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  });

  // ===== площадь NORDCITY =====
  safe(() => {
    const box = $('#models'); if (!box) return;
    const k = 3.1, x0 = 10;
    const H = $('#mHouse'), D = $('#mDeck'), HL = $('#mHouseL'), DL = $('#mDeckL');
    const btns = MODELS.map((m, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mbtn'; b.setAttribute('role', 'radio');
      b.innerHTML = '<span>' + m.a + ' м²</span><small></small>';
      b.querySelector('small').textContent = 'от ' + (m.p / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' млн ₽';
      b.addEventListener('click', () => set(i));
      box.append(b); return b;
    });
    const set = i => {
      const m = MODELS[i], wh = m.a * k, wd = (m.t - m.a) * k;
      btns.forEach((b, j) => { b.setAttribute('aria-checked', j === i); b.tabIndex = j === i ? 0 : -1; });
      H.setAttribute('width', wh); D.setAttribute('x', x0 + wh); D.setAttribute('width', Math.max(wd, 1));
      HL.textContent = 'дом ' + m.a + ' м²';
      DL.setAttribute('x', Math.min(x0 + wh + 6, 300)); DL.textContent = 'терраса ' + (m.t - m.a) + ' м²';
      $('#mA').textContent = m.a + ' м²'; $('#mT').textContent = m.t + ' м²'; $('#mP').textContent = 'от ' + rub(m.p) + ' ₽';
      $('#mHint').textContent = m.hint;
    };
    box.addEventListener('keydown', e => {
      const cur = btns.findIndex(b => b.getAttribute('aria-checked') === 'true');
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault(); const n = (cur + d + btns.length) % btns.length; set(n); btns[n].focus();
    });
    set(0);
  });

  // ===== калькулятор окупаемости =====
  safe(() => {
    const sel = $('#cModel'); if (!sel) return;
    MODELS.forEach((m, i) => { const o = document.createElement('option'); o.value = i; o.textContent = m.a + ' м², от ' + rub(m.p) + ' ₽'; sel.append(o); });
    const cal = $('#cal');
    for (let i = 0; i < 30; i++) cal.append(document.createElement('i'));
    const cells = $$('i', cal);
    const N = $('#cN'), P = $('#cP'), E = $('#cE');
    const calc = () => {
      const m = MODELS[+sel.value], n = +N.value, p = +P.value, ex = +E.value;
      const rev = n * p, net = rev - ex;
      $('#cNv').textContent = n; $('#cPv').textContent = rub(p); $('#cEv').textContent = rub(ex);
      cells.forEach((c, i) => c.classList.toggle('on', i < n));
      $('#oR').textContent = rub(rev) + ' ₽'; $('#oN').textContent = rub(net) + ' ₽';
      if (net <= 0) { $('#oM').textContent = 'не окупится при таких цифрах'; return; }
      const mo = Math.round(m.p / net), y = mo / 12;
      $('#oM').textContent = mo + ' ' + plural(mo, ['месяц', 'месяца', 'месяцев']) + (mo >= 24 ? ' (≈ ' + y.toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' ' + plural(Math.floor(y), ['год', 'года', 'лет']) + ')' : '');
    };
    [sel, N, P, E].forEach(el => el.addEventListener('input', calc));
    calc();
    $('#calcToForm').addEventListener('click', () => {
      $('#svc').value = 'Модульный дом под сдачу';
      $('#comment').value = 'Расчёт под сдачу: дом ' + MODELS[+sel.value].a + ' м², ' + N.value + ' ночей в месяц по ' + rub(+P.value) + ' ₽, расходы ' + rub(+E.value) + ' ₽ в месяц.';
    });
  });

  // ===== чек-лист =====
  safe(() => {
    const boxes = $$('#checklist input'); if (!boxes.length) return;
    const out = $('#checkLeft');
    const upd = () => {
      const left = boxes.filter(b => !b.checked).length;
      out.textContent = left ? 'Обсудить на консультации: ' + left + ' ' + plural(left, ['пункт', 'пункта', 'пунктов']) : 'Всё отмечено. Можно переходить к расчёту';
    };
    boxes.forEach(b => b.addEventListener('change', upd)); upd();
    $('#checkToForm').addEventListener('click', () => {
      const left = boxes.filter(b => !b.checked).map(b => b.parentElement.textContent.trim());
      if (left.length) $('#comment').value = 'Хочу обсудить: ' + left.join('; ') + '.';
    });
  });

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Интересует: ' + payload.service + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent;
    const tgText = 'Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + payload.comment;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Иван скоро свяжется.'; form.reset();
    } catch (err) {
      console.error(err);
      msg.textContent = 'Заявка не ушла автоматически. Позвоните +7 911 921-68-88 или отправьте её в Telegram: ';
      const a = document.createElement('a'); a.href = TG_LINK + '?text=' + encodeURIComponent(tgText); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'отправить в Telegram';
      msg.append(a, '.');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
