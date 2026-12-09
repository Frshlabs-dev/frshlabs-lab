/* FrshLabs · page flow: makes the home page one continuous experience.
   - the page colour fades between light and dark sections, and the top bar follows
   - section headlines resolve out of a blur as they arrive
   - the Case files statement lights up word by word with scroll
   - after the hero, the film docks into a small lab monitor (click to replay)
   - lab notes drop onto the board, the call deck powers on, the intake card rises, the footer wordmark lifts
   - on touch screens the studies open one by one as they pass the middle of the screen
   Everything is skipped for prefers-reduced-motion; text stays in the page for search engines. */
(function () {
	var vp = document.getElementById('vp'); if (!vp) return;
	var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, hover = matchMedia('(hover: hover)').matches,
		cl = function (x, a, b) { return Math.max(a, Math.min(b, x)); },
		$ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
	vp.classList.add('flow');
	var secs = $$('#vp > section, #vp section.sp, #vp #dev, #vp footer#ft').filter(function (s, i, a) { return a.indexOf(s) === i; });

	/* ---------- theme follows the section in the middle of the screen ---------- */
	function theme() {
		var probe = innerHeight * .55, cur = null;
		for (var i = 0; i < secs.length; i++) { var r = secs[i].getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) { cur = secs[i]; break; } }
		if (!cur) return;
		var lt = cur.classList.contains('lt');
		if (vp.classList.contains('th-lt') !== lt) { [vp, document.documentElement].forEach(function (el) { el.classList.toggle('th-lt', lt); el.classList.toggle('th-dk', !lt); }); }
	}

	if (reduce) { theme(); addEventListener('scroll', theme, { passive: true }); return; }

	/* ---------- headlines resolve out of a blur ---------- */
	var heads = $$('#vp section.sp h2, #vp .whead h2');
	heads.forEach(function (h) { h.classList.add('fx-h'); });
	var drops = $$('#vp .nbd .nt'); drops.forEach(function (n, i) { n.classList.add('fx-drop'); n.style.setProperty('--fxd', (i * 0.12) + 's'); });
	var deck = $('#vp .wdeck'); if (deck) deck.classList.add('fx-pwr');
	var card = $('#vp #hello .flform'); if (card) card.classList.add('fx-rise');
	if ('IntersectionObserver' in window) {
		var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var el = e.target; el.classList.add('fx-in'); io.unobserve(el); if (el.classList.contains('fx-drop') || el.classList.contains('fx-rise')) setTimeout(function () { el.classList.remove('fx-drop', 'fx-rise', 'fx-in'); }, 1800); } }); }, { threshold: .25, rootMargin: '0px 0px -8% 0px' });
		heads.concat(drops, deck ? [deck] : [], card ? [card] : []).forEach(function (el) { io.observe(el); });
	} else heads.concat(drops).forEach(function (el) { el.classList.add('fx-in'); });

	/* ---------- Case files statement lights up word by word ---------- */
	var stmt = $('#vp #s3 h2 + p.m'), words = [];
	if (stmt) {
		var t = stmt.textContent, hot = /relationships|success\.?$/i;
		stmt.textContent = '';
		t.split(/(\s+)/).forEach(function (w) {
			if (/^\s+$/.test(w) || !w) { stmt.appendChild(document.createTextNode(w)); return; }
			var s = document.createElement('span'); s.className = 'fx-w' + (hot.test(w) ? ' hot' : ''); s.textContent = w; stmt.appendChild(s); words.push(s);
		});
		stmt.classList.add('fx-paint');
	}

	/* ---------- the film docks into a lab monitor ---------- */
	var hero = $('#vp #dev'), mon = null;
	if (hero) {
		var poster = ($('#vx') && $('#vx').getAttribute('poster')) || '';
		mon = document.createElement('button'); mon.type = 'button'; mon.className = 'fxmon'; mon.setAttribute('aria-label', 'Replay the lab film');
		mon.innerHTML = '<span class="fxmv"' + (poster ? ' style="background-image:url(' + poster + ')"' : '') + '></span><span class="fxmscan" aria-hidden="true"></span>'
			+ '<span class="mono fxmt"><i></i>Bench 03 · Live</span><span class="mono fxmb">▶ Replay film</span>';
		document.body.appendChild(mon);
		mon.addEventListener('click', function () { var V = window.FLVP; if (V) V.scrollTo({ top: hero.offsetTop, behavior: 'smooth' }); else scrollTo({ top: hero.offsetTop, behavior: 'smooth' }); });
	}
	var hello = $('#vp #hello'), ft = $('#ft'), story = $('#vp #story'), wm = $('#wm'), cards = story ? $$('.bc', story) : [];

	var ticking = false;
	function frame() {
		ticking = false; theme();
		var H = innerHeight;
		if (words.length) {
			var r = stmt.getBoundingClientRect(), k = cl((H * .88 - r.top) / (H * .55), 0, 1), n = Math.round(k * words.length);
			for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n);
		}
		if (mon) {
			var hb = hero.getBoundingClientRect().bottom, near = false;
			[hello, ft].forEach(function (s) { if (s) { var q = s.getBoundingClientRect(); if (q.top < H * .9 && q.bottom > 0) near = true; } });
			mon.classList.toggle('on', hb < H * .2 && !near && innerWidth >= 760);
		}
		if (wm && ft) { var f = ft.getBoundingClientRect(), p = cl((H - f.top) / Math.max(1, f.height), 0, 1); wm.style.transform = 'translateY(' + (60 - p * 45) + '%)'; }
		if (!hover && cards.length) {
			var best = null, bd = 1e9;
			cards.forEach(function (c) { var q = c.getBoundingClientRect(), d = Math.abs(q.top + q.height / 2 - H / 2); if (q.bottom > 0 && q.top < H && d < bd) { bd = d; best = c; } });
			cards.forEach(function (c) { if (!c.matches(':focus-within')) c.classList.toggle('open', c === best && bd < H * .3); });
		}
	}
	function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
	addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); frame();
})();
