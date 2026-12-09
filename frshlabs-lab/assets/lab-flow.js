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
	var dclW = [];
	if (dcl) {
		dclH = $('.dclh', dcl); dclH.classList.remove('fx-h');
		var ht = dclH.textContent; dclH.textContent = '';
		ht.split(/\s+/).forEach(function (w, i) { /* each headline word rises out of its own mask */
			if (i) dclH.appendChild(document.createTextNode(' '));
			var o = document.createElement('span'), n = document.createElement('span'); o.className = 'dw'; n.className = 'dwi'; n.textContent = w; o.appendChild(n); dclH.appendChild(o); dclW.push(n);
		});
		dclSt = $$('.dclst .st', dcl);
		dclSt.forEach(function (st) { var n = $('.cn', st); if (n) { n.classList.remove('cn'); n.classList.add('dcn'); } });
	}
	function dclSetup() {
		if (!dcl) return;
		var want = innerWidth >= 900;
		dclOn = want; dcl.classList.toggle('on', want);
		dcl.style.height = want ? (innerHeight * 3.6) + 'px' : '';
		if (!want) { dclW.forEach(function (w) { w.style.transform = ''; }); dcl.style.setProperty('--pe', 1); dcl.style.setProperty('--sk', 0); }
	}
	function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
	function bk(x) { var c1 = 1.7, c3 = c1 + 1; return x <= 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
	function dclSet(w, sk, cnt) {
		var n = Math.round(w * words.length);
		for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < n);
		dcl.style.setProperty('--wp', w.toFixed(3));
		var pct = $('.dclpct', dcl); if (pct) pct.textContent = Math.round(w * 100) + '%';
		dcl.style.setProperty('--sk', sk.toFixed(3)); dcl.classList.toggle('done', sk > .5);
		dclSt.forEach(function (st, i2) { var num = $('.dcn', st), e = cnt[i2]; if (num) num.textContent = Math.round(+num.dataset.v * cl(e, 0, 1)) + '+'; });
	}
	function dclFrame(H) {
		if (!dcl) return;
		if (!dclOn) { /* no pin: the bars wipe as the case file travels up the screen */
			var r0 = stmt.getBoundingClientRect(), k0 = cl((H * .9 - r0.top) / (H * .6), 0, 1);
			dclSt.forEach(function (st) { st.style.setProperty('--se', 1); });
			dclSet(k0, k0 >= 1 ? 1 : 0, [k0, k0]);
			return;
		}
		var r = dcl.getBoundingClientRect(), pinH = H - 56, k = cl((56 - r.top) / Math.max(1, r.height - pinH), 0, 1);
		/* 1 · the headline rises word by word */
		dclW.forEach(function (w, i) { var e = ease(cl((k - i * .014) / .1, 0, 1)); w.style.transform = 'translate3d(0,' + ((1 - e) * 110).toFixed(1) + '%,0)'; });
		/* 2 · the case file slides onto the table */
		dcl.style.setProperty('--pe', bk(cl((k - .1) / .2, 0, 1)).toFixed(3));
		/* 3 · bars wipe away, 4 · exhibits are dropped next to the file, 5 · stamp */
		var cnt = dclSt.map(function (st, i2) { var e = bk(cl((k - .6 - i2 * .07) / .13, 0, 1)); st.style.setProperty('--se', e.toFixed(3)); return e; });
		dclSet(cl((k - .32) / .3, 0, 1), ease(cl((k - .82) / .06, 0, 1)), cnt);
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

	/* ---------- services: the folders travel sideways while the page scrolls down (desktop) ----------
	   no loop: scrolling back up always brings the track back to the first folder. Each folder is
	   lowered onto the table as it comes in from the right, like a case file being put down. */
	var svc = $('#vp #services'), grid = $('#vp #cgrid'), pin = null, hzOn = false, hzMax = 0;
	var REST = [-1.4, .9, -.6, 1.3, -1.1, .7, -.9, 1.2];
	function hzSetup() {
		if (!svc || !grid) return;
		var want = innerWidth >= 900 && !grid.hidden;
		if (want && !pin) {
			pin = document.createElement('div'); pin.className = 'hzpin';
			while (svc.firstChild) pin.appendChild(svc.firstChild);
			svc.appendChild(pin); svc.classList.add('hz');
		}
		if (!want && pin) { while (pin.firstChild) svc.insertBefore(pin.firstChild, pin); pin.remove(); pin = null; svc.classList.remove('hz'); svc.style.height = ''; grid.style.transform = ''; }
		hzOn = !!pin; hzCards = grid ? $$('.sfd', grid) : [];
		hzCards.forEach(function (c, i) { c.style.setProperty('--rr', hzOn ? REST[i % REST.length] + 'deg' : '0deg'); });
		if (hzOn) {
			var last = hzCards[hzCards.length - 1];
			hzMax = Math.max(0, last.offsetLeft + last.offsetWidth - grid.clientWidth + 40);
			svc.style.height = (pin.offsetHeight + hzMax * 1.1 + innerHeight * .25) + 'px'; /* a short hold at the end before the page moves on */
		}
	}
	var hzCards = [];
	if (grid && 'MutationObserver' in window) new MutationObserver(function () { hzSetup(); onScroll(); }).observe(grid, { attributes: true, attributeFilter: ['hidden'] });
	hzSetup(); addEventListener('resize', function () { dclSetup(); hzSetup(); });
	function backOut(x) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
	function hzFrame() {
		if (!hzOn) return;
		var r = svc.getBoundingClientRect(), span = svc.offsetHeight - pin.offsetHeight, k = span > 0 ? cl((56 - r.top) / span, 0, 1) : 0,
			x = cl(k / .86, 0, 1) * hzMax; /* straight track; the last bit of scroll holds on the final folder */
		grid.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
		var W = innerWidth, gl = grid.parentNode.getBoundingClientRect().left;
		hzCards.forEach(function (c) {
			var left = gl + c.offsetLeft - x, e = cl((W * 1.02 - left) / (W * .42), 0, 1); /* 0 = still in the air, 1 = on the table */
			c.style.setProperty('--hze', backOut(e).toFixed(3));
		});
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
