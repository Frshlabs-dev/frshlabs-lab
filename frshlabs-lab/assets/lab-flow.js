/* FrshLabs · page flow: makes the home page one continuous experience.
   - the page colour fades between light and dark sections, and the top bar follows
   - section headlines resolve out of a blur as they arrive
   - FL-03 Declassified cases is a pinned declassification sequence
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

	/* ---------- page colour is tied to scroll position (no timed fades) ----------
	   between two sections of different tone the colour blends while the next one travels up the screen */
	var C = { lt: [244, 243, 238], dk: [10, 12, 0] }, navEl = document.querySelector('.flnav');
	function tone(s) { return s.classList.contains('lt') ? 'lt' : 'dk'; }
	function theme() {
		var H = innerHeight, col = null, mixT = 0, from = null, to = null;
		for (var i = 0; i < secs.length; i++) {
			var r = secs[i].getBoundingClientRect();
			if (r.top <= H * .5 && r.bottom > H * .5) { from = tone(secs[i]); var nx = secs[i + 1];
				if (nx) { var q = nx.getBoundingClientRect(); to = tone(nx); mixT = cl((H * .95 - q.top) / (H * .55), 0, 1); }
				break; }
		}
		if (!from) return;
		if (!to || to === from) mixT = 0;
		var a = C[from], b = C[to || from], c = [0, 1, 2].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * mixT); });
		vp.style.backgroundColor = 'rgb(' + c + ')';
		var lt = (mixT > .5 ? (to || from) : from) === 'lt';
		if (vp.classList.contains('th-lt') !== lt || !vp.classList.contains('th-' + (lt ? 'lt' : 'dk'))) { [vp, document.documentElement].forEach(function (el) { el.classList.toggle('th-lt', lt); el.classList.toggle('th-dk', !lt); }); }
		if (navEl) navEl.style.setProperty('background-color', 'rgba(' + c + ',.94)', 'important');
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

	/* ---------- FL-03 Declassified cases: a pinned declassification sequence (desktop) ----------
	   the headline lands big then settles, the statement is redacted and the bars wipe away word by word,
	   the stats count up as they slide in, and a Declassified stamp lands. All driven by scroll position.
	   Small screens get the same redaction wipe without the pin. The text is always in the page. */
	var dcl = $('#vp #dcl'), stmt = dcl ? $('.dclp', dcl) : $('#vp #s3 h2 + p.m'), words = [], dclOn = false, dclH = null, dclSt = [], dclEnd = .55;
	if (stmt) {
		var t = stmt.textContent;
		stmt.textContent = '';
		t.split(/(\s+)/).forEach(function (w) {
			if (/^\s+$/.test(w) || !w) { stmt.appendChild(document.createTextNode(w)); return; }
			var s = document.createElement('span'); s.className = 'fx-w'; s.textContent = w; stmt.appendChild(s); words.push(s);
		});
		stmt.classList.add(dcl ? 'fx-red' : 'fx-paint');
	}
	if (dcl) {
		dclH = $('.dclh', dcl); dclH.classList.remove('fx-h');
		dclSt = $$('.dclst .st', dcl);
		dclSt.forEach(function (st) { var n = $('.cn', st); if (n) { n.classList.remove('cn'); n.classList.add('dcn'); } });
	}
	function dclSetup() {
		if (!dcl) return;
		var want = innerWidth >= 900;
		dclOn = want; dcl.classList.toggle('on', want);
		dcl.style.height = want ? (innerHeight * 3.4) + 'px' : '';
		if (!want) { dclH.style.transform = ''; dclH.style.opacity = ''; dcl.style.removeProperty('--bt'); }
	}
	function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
	function dclFrame(H) {
		if (!dcl) return;
		if (!dclOn) { /* no pin: bars wipe as the paragraph travels up the screen */
			var r0 = stmt.getBoundingClientRect(), k0 = cl((H * .9 - r0.top) / (H * .6), 0, 1), n0 = Math.round(k0 * words.length);
			for (var j = 0; j < words.length; j++) words[j].classList.toggle('on', j < n0);
			dclSt.forEach(function (st) { var n = $('.dcn', st); if (n) n.textContent = Math.round(+n.dataset.v * k0) + '+'; });
			dcl.style.setProperty('--sk', k0 >= 1 ? 1 : 0);
			return;
		}
		var r = dcl.getBoundingClientRect(), pinH = H - 56, k = cl((56 - r.top) / Math.max(1, r.height - pinH), 0, 1);
		/* 1 · headline arrives big in the middle of the screen, then shrinks to its place */
		var a = ease(cl(k / .2, 0, 1)), sh = ease(cl((k - .14) / .16, 0, 1));
		var hh = dclH.offsetHeight, top0 = dclH.offsetTop, mid = (pinH - hh * 1.0) / 2 - top0, S = 1 - sh * .56;
		dclH.style.transform = 'translate3d(0,' + ((1 - sh) * mid + (1 - a) * 60) + 'px,0) scale(' + S.toFixed(4) + ')';
		dclH.style.opacity = (.15 + a * .85).toFixed(3);
		dcl.style.setProperty('--bt', (top0 + hh * S + 30).toFixed(1) + 'px');
		dcl.style.setProperty('--ba', sh.toFixed(3)); /* body fades in once the headline has settled */
		/* 2 · redaction bars wipe away word by word */
		var w = cl((k - .3) / (dclEnd - .3), 0, 1), n = Math.round(w * words.length);
		for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n);
		/* 3 · stats slide in and count up */
		dclSt.forEach(function (st, i2) {
			var e = ease(cl((k - .5 - i2 * .06) / .16, 0, 1)), num = $('.dcn', st);
			st.style.setProperty('--se', e.toFixed(3));
			if (num) num.textContent = Math.round(+num.dataset.v * e) + '+';
		});
		/* 4 · the stamp lands */
		dcl.style.setProperty('--sk', ease(cl((k - .8) / .07, 0, 1)).toFixed(3));
		var pct = $('.dclpct', dcl); if (pct) pct.textContent = ' · ' + Math.round(cl((k - .3) / .5, 0, 1) * 100) + '% declassified';
	}
	dclSetup();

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

	/* ---------- services: the folders travel sideways while the page scrolls down (desktop) ---------- */
	var svc = $('#vp #services'), grid = $('#vp #cgrid'), pin = null, hzOn = false;
	var hzLoop = 0; /* width of one full set of folders: the track loops after this */
	function hzClones(on) {
		$$('.hzclone', grid).forEach(function (c) { c.remove(); });
		if (!on) return;
		$$('.sfd', grid).forEach(function (o) { /* a second set follows the first so the track wraps around seamlessly */
			var c = o.cloneNode(true); c.classList.add('hzclone'); c.setAttribute('aria-hidden', 'true'); c.setAttribute('inert', '');
			$$('[id]', c).forEach(function (n) { n.removeAttribute('id'); }); c.removeAttribute('id');
			$$('.fx-h', c).forEach(function (n) { n.classList.remove('fx-h'); }); /* clones show their titles straight away */
			$$('h2', c).forEach(function (h) { var d = document.createElement('div'); d.className = h.className; d.innerHTML = h.innerHTML; h.replaceWith(d); }); /* no duplicate H2s for search engines */
			c.addEventListener('click', function (e) { if (e.target.closest('a')) return; e.preventDefault(); o.click(); });
			grid.appendChild(c);
		});
	}
	function hzSetup() {
		if (!svc || !grid) return;
		var want = innerWidth >= 900 && !grid.hidden;
		if (want && !pin) {
			pin = document.createElement('div'); pin.className = 'hzpin';
			while (svc.firstChild) pin.appendChild(svc.firstChild);
			svc.appendChild(pin); svc.classList.add('hz'); hzClones(true);
		}
		if (!want && pin) { hzClones(false); while (pin.firstChild) svc.insertBefore(pin.firstChild, pin); pin.remove(); pin = null; svc.classList.remove('hz'); svc.style.height = ''; grid.style.transform = ''; }
		hzOn = !!pin; hzCards = grid ? $$('.sfd', grid) : [];
		if (hzOn) {
			var first = $('.sfd:not(.hzclone)', grid), twin = $('.hzclone', grid);
			hzLoop = twin && first ? twin.offsetLeft - first.offsetLeft : 0;
			svc.style.height = (pin.offsetHeight + hzLoop * 1.15) + 'px'; /* one full loop of scrolling, then the page moves on */
		}
	}
	var hzCards = [];
	if (grid && 'MutationObserver' in window) new MutationObserver(function () { hzSetup(); onScroll(); }).observe(grid, { attributes: true, attributeFilter: ['hidden'] });
	hzSetup(); addEventListener('resize', function () { dclSetup(); if (pin) { hzClones(false); pin && hzClones(true); } hzSetup(); });
	function hzFrame() {
		if (!hzOn) return;
		var r = svc.getBoundingClientRect(), span = svc.offsetHeight - pin.offsetHeight, k = span > 0 ? cl(-r.top / span, 0, 1) : 0,
			x = hzLoop ? (k * hzLoop * 1.15) % hzLoop : 0; /* wraps: after the last folder the first one comes round again */
		grid.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
		var W = innerWidth;
		hzCards.forEach(function (c) { var q = c.getBoundingClientRect(), e = cl((W - q.left) / (W * .35), 0, 1); c.style.setProperty('--hze', e.toFixed(3)); });
	}

	var ticking = false;
	function frame() {
		ticking = false; theme(); hzFrame();
		var H = innerHeight;
		dclFrame(H);
		if (mon) {
			var hb = hero.getBoundingClientRect().bottom, near = false;
			[hello, ft].forEach(function (s) { if (s) { var q = s.getBoundingClientRect(); if (q.top < H * .9 && q.bottom > 0) near = true; } });
			if (hzOn) { var sq = svc.getBoundingClientRect(); if (sq.top < H * .5 && sq.bottom > H * .5) near = true; } /* keep the folder track clear */
			if (dclOn) { var dq = dcl.getBoundingClientRect(); if (dq.top < H * .5 && dq.bottom > H * .5) near = true; }
			var au = $('#vp #audits'); if (au) { var aq = au.getBoundingClientRect(); if (aq.top < H * .9 && aq.bottom > 0) near = true; } /* keep the tests clear */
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
