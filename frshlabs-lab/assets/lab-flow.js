/* FrshLabs · page flow: makes the home page one continuous experience.
   - the page colour fades between light and dark sections, and the top bar follows
   - section headlines resolve out of a blur as they arrive
   - FL-03 Field report: giant statement that fills in word by word with scroll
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
	function theme() { /* each section paints its own colour; only the top bar follows the section under it */
		var y = 57, cur = null;
		for (var i = 0; i < secs.length; i++) { var r = secs[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y && secs[i].style.visibility !== 'hidden') cur = secs[i]; }
		if (!cur) return;
		var lt = tone(cur) === 'lt', c = C[lt ? 'lt' : 'dk'];
		if (!vp.classList.contains(lt ? 'th-lt' : 'th-dk')) { [vp, document.documentElement].forEach(function (el) { el.classList.toggle('th-lt', lt); el.classList.toggle('th-dk', !lt); }); }
		if (navEl) navEl.style.setProperty('background-color', 'rgba(' + c + ',.96)', 'important');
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

	/* ---------- FL-03 Field report: the viewport holds while the big type glides into place ----------
	   desktop: the section pins; the headline rises word by word and fills the screen, then shrinks up to
	   the top; the statement glides in word by word underneath it; the stack moves up and the two numbers
	   glide in and count. Everything is tied to scroll position, so scrolling back plays it in reverse.
	   Small screens: no pin, words fill as they pass a reading line. Text always stays in the page. */
	var dcl = $('#vp #dcl'), stmt = dcl ? $('.dclp', dcl) : null, words = [], dclW = [], dclN = [], dclSt = [],
		dclOn = false, dclH = null, dclPin = null, dclTrack = null, dclBody = null, dclNext = null, dclMf = null, dclRows = [], dclKw = [];
	function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
	function eOut(x) { return 1 - Math.pow(1 - x, 3); }
	if (dcl) {
		var t = stmt.textContent; stmt.textContent = '';
		t.split(/(\s+)/).forEach(function (w) {
			if (/^\s+$/.test(w) || !w) { stmt.appendChild(document.createTextNode(w)); return; }
			var s = document.createElement('span'); s.className = 'fx-w'; s.textContent = w; stmt.appendChild(s); words.push(s);
		});
		stmt.classList.add('fx-fill');
		dclH = $('.dclh', dcl); var ht = dclH.textContent; dclH.textContent = '';
		ht.split(/\s+/).forEach(function (w, i) {
			if (i) dclH.appendChild(document.createTextNode(' '));
			var o = document.createElement('span'), n = document.createElement('span'); o.className = 'dw'; n.className = 'dwi'; n.textContent = w; o.appendChild(n); dclH.appendChild(o); dclW.push(n);
		});
		dclSt = $$('.dclst .st', dcl);
		$$('.dclst .cn', dcl).forEach(function (n) { n.classList.remove('cn'); n.classList.add('dcn'); dclN.push(n); });
		/* pin > track > [kicker, headline, body(statement + numbers)] */
		dclBody = document.createElement('div'); dclBody.className = 'dclbody';
		dclBody.appendChild(stmt); dclBody.appendChild($('.dclst', dcl));
		dclTrack = document.createElement('div'); dclTrack.className = 'dcltrack';
		while (dcl.firstChild) dclTrack.appendChild(dcl.firstChild);
		dclTrack.appendChild(dclBody);
		dclPin = document.createElement('div'); dclPin.className = 'dclpin'; dclPin.appendChild(dclTrack); dcl.appendChild(dclPin);
		/* the brands (Declassified cases) live in the same pin and rise as the field report fades out */
		var mk = $('#vp #s3 .mkick'), mf = $('#vp #files');
		if (mk && mf) {
			dclNext = document.createElement('div'); dclNext.className = 'dclnext';
			dclNext.appendChild(mk); dclNext.appendChild(mf); dclPin.appendChild(dclNext);
			dclMf = mf; dclRows = $$('.mrow:not(.mcols)', mf);
			dclKw = []; var kh = $('h2', mk); if (kh) { kh.classList.remove('fx-h'); var kt = kh.textContent; kh.textContent = '';
				kt.split(/\s+/).forEach(function (w, i) { if (i) kh.appendChild(document.createTextNode(' ')); var o = document.createElement('span'), n = document.createElement('span'); o.className = 'dw'; n.className = 'dwi'; n.textContent = w; o.appendChild(n); kh.appendChild(o); dclKw.push(n); }); }
		}
	}
	function dclClear() {
		[dclH, dclBody, dclTrack, dclNext, dclMf].concat(dclW, words, dclSt, dclRows, dclKw).forEach(function (el) { if (el) { el.style.transform = ''; el.style.opacity = ''; } });
	}
	function dclSetup() {
		if (!dcl) return;
		var want = innerWidth >= 900;
		if (want !== dclOn) dclClear();
		dclOn = want; dcl.classList.toggle('on', want);
		dcl.style.height = want ? (innerHeight * 6) + 'px' : '';
		if (dclMf) { if (want) dclMf.dataset.ext = '1'; else { delete dclMf.dataset.ext; dclRows.forEach(function (r) { r.style.removeProperty('--p'); }); } }
	}
	function dclFrame(H) {
		if (!dcl) return;
		if (!dclOn) {
			var line = H * .66;
			dclW.forEach(function (w) { var q = w.parentNode.getBoundingClientRect(), e = eOut(cl((H * .98 - q.top) / (H * .22), 0, 1)); w.style.transform = 'translate3d(0,' + ((1 - e) * 105).toFixed(1) + '%,0)'; });
			for (var i = 0; i < words.length; i++) { var q = words[i].getBoundingClientRect(); words[i].classList.toggle('on', q.top + q.height * .5 < line); }
			dclN.forEach(function (n) { var q = n.getBoundingClientRect(), e = cl((H * .95 - q.top) / (H * .35), 0, 1); n.textContent = Math.round(+n.dataset.v * eOut(e)) + '+'; });
			return;
		}
		var r = dcl.getBoundingClientRect(), pinH = H - 56, K = cl((56 - r.top) / Math.max(1, r.height - pinH), 0, 1), k = cl(K / .66, 0, 1);
		/* 1 · headline rises word by word, centred in the screen */
		dclW.forEach(function (w, i) { var e = eOut(cl((k - i * .016) / .09, 0, 1)); w.style.transform = 'translate3d(0,' + ((1 - e) * 110).toFixed(1) + '%,0)'; });
		/* 2 · it glides up to the top and shrinks */
		var hh = dclH.offsetHeight, top0 = dclH.offsetTop, sh = ease(cl((k - .17) / .15, 0, 1)), S = 1 - sh * .5,
			mid = Math.max(0, (pinH - hh) / 2 - top0);
		dclH.style.transform = 'translate3d(0,' + ((1 - sh) * mid).toFixed(1) + 'px,0) scale(' + S.toFixed(4) + ')';
		/* 3 · statement glides in word by word under it */
		var w = cl((k - .28) / .34, 0, 1), N = words.length, win = 7,
			o = ease(cl((K - .64) / .12, 0, 1)); /* hand-over: words dissolve upward from the last one back */
		words.forEach(function (el, j) {
			var e = eOut(cl((w * (N + win) - j) / win, 0, 1)), x = cl((o * (N + win) - (N - 1 - j)) / win, 0, 1);
			el.style.transform = 'translate3d(0,' + ((1 - e) * .55 - x * .9).toFixed(3) + 'em,0)';
			el.style.opacity = o > 0 ? (1 - x).toFixed(3) : '';
			el.classList.toggle('on', e > .5);
		});
		var ba = ease(cl((k - .24) / .08, 0, 1));
		/* 4 · the stack moves up and the numbers glide in */
		var gap = hh * (1 - S), bodyTop = dclBody.offsetTop - gap, need = bodyTop + dclBody.offsetHeight + 40 - pinH,
			lift = Math.max(0, need) * ease(cl((k - .64) / .16, 0, 1));
		dclBody.style.transform = 'translate3d(0,' + (-gap + (1 - ba) * 80).toFixed(1) + 'px,0)';
		dclBody.style.opacity = ba.toFixed(3);
		dclTrack.style.transform = 'translate3d(0,' + (-lift).toFixed(1) + 'px,0)';
		dclSt.forEach(function (st, i2) {
			var e = eOut(cl((k - .68 - i2 * .06) / .14, 0, 1));
			st.style.transform = 'translate3d(' + ((1 - e) * 140).toFixed(1) + 'px,' + ((1 - e) * 60).toFixed(1) + 'px,0)';
			st.style.opacity = e.toFixed(3);
			var n = $('.dcn', st); if (n) n.textContent = Math.round(+n.dataset.v * e) + '+';
		});
		/* 5 · the field report lifts away and Declassified cases rises into the same screen */
		var out = ease(cl((K - .7) / .1, 0, 1));
		dclTrack.style.transform = 'translate3d(0,' + (-lift - out * 120).toFixed(1) + 'px,0)';
		dclTrack.style.opacity = (1 - out).toFixed(3);
		if (!dclNext) return;
		var nx = ease(cl((K - .72) / .1, 0, 1)), nh = dclNext.scrollHeight, fit = Math.min(1, (pinH - 24) / Math.max(1, nh));
		dclNext.style.opacity = nx.toFixed(3);
		dclNext.style.transform = 'translate3d(0,' + ((1 - nx) * 90).toFixed(1) + 'px,0) scale(' + fit.toFixed(4) + ')';
		dclNext.style.pointerEvents = nx > .5 ? 'auto' : 'none';
		dclKw.forEach(function (wd, i) { var e = eOut(cl((K - .73 - i * .008) / .06, 0, 1)); wd.style.transform = 'translate3d(0,' + ((1 - e) * 110).toFixed(1) + '%,0)'; });
		var pe = eOut(cl((K - .76) / .08, 0, 1));
		dclMf.style.transform = 'translate3d(0,' + ((1 - pe) * 70).toFixed(1) + '%,0) rotate(' + ((1 - pe) * 4).toFixed(2) + 'deg)';
		dclRows.forEach(function (row, i) {
			var e = eOut(cl((K - .8 - i * .012) / .06, 0, 1)), d = cl((K - .86 - i * .012) / .05, 0, 1);
			row.style.transform = 'translate3d(' + ((1 - e) * -60).toFixed(1) + 'px,0,0)'; row.style.opacity = e.toFixed(3);
			row.style.setProperty('--p', d.toFixed(3)); /* bars pull back one row after another */
			if (d > .98) row.dispatchEvent(new Event('mouseenter'));
		});
	}
	dclSetup();

	/* ---------- hand-over between every section (same feel as Field report -> Declassified cases) ----------
	   as a section ends, its headline dissolves upward word by word (last word first) and its blocks lift and fade;
	   the next section's headline rises word by word and its blocks glide up into place. Scroll-tied both ways. */
	var tSecs = ['#services', '#s3', '#story', '#audits', '#board', '#faq', '#hello'].map(function (q) { return $('#vp ' + q); }).filter(Boolean), tHeads = [];
	tSecs.forEach(function (sec) {
		if (sec.id === 's3') return;
		$$('h2', sec).forEach(function (h) {
			if (h.closest('.sfd,.fp,.bc,.nt,.dclnext') || h.querySelector('*')) return;
			h.classList.remove('fx-h', 'fx-in');
			var tx = h.textContent, ws = []; h.textContent = '';
			tx.split(/\s+/).forEach(function (w, i) { if (i) h.appendChild(document.createTextNode(' ')); var o = document.createElement('span'), n = document.createElement('span'); o.className = 'dw'; n.className = 'dwi'; n.textContent = w; o.appendChild(n); h.appendChild(o); ws.push(n); });
			h.classList.add('fx-tw'); tHeads.push({ h: h, sec: sec, ws: ws });
		});
	});
	/* morph: each section sticks on its last screen while the next one travels up over it. During that
	   travel the old section dissolves in place, the new one's colour fades in over it and its headline
	   and blocks rise into the same screen. */
	var TONE = { lt: '244,243,238', dk: '10,12,0' }, tBlk = new Map(), tX = new Map();
	function tCache() {
		tSecs.forEach(function (sec) {
			var bl;
			if (sec.id === 's3') { var pn = $('.dclpin', sec); bl = pn ? [pn] : []; }
			else { var root = sec.classList.contains('hz') ? $('.hzpin', sec) : sec;
				bl = [].slice.call(root.children).filter(function (el) { return !/^(SCRIPT|STYLE)$/.test(el.tagName) && getComputedStyle(el).position !== 'absolute'; }); }
			tBlk.set(sec, bl);
		});
	}
	function tStick() {
		var H = innerHeight;
		tSecs.forEach(function (sec, i) {
			sec.classList.add('fx-mo'); sec.style.zIndex = 2 + i;
			if (i < tSecs.length - 1) { sec.style.position = 'sticky'; sec.style.top = Math.min(56, H - sec.offsetHeight) + 'px'; }
		});
		tCache();
	}
	if ('ResizeObserver' in window) { var tro = new ResizeObserver(function () { tStick(); onScroll(); }); tSecs.forEach(function (sec) { tro.observe(sec); }); }
	var tMix = false;
	function tFrame(H) {
		var had = tMix; tMix = false;
		tSecs.forEach(function (sec, i) {
			var nx = tSecs[i + 1], x = 0;
			if (nx) { var bt = nx.getBoundingClientRect().top; x = ease(cl((H - bt) / Math.max(1, H - 56), 0, 1)); }
			tX.set(sec, x);
			var sr = sec.getBoundingClientRect(), prevX = i ? tX.get(tSecs[i - 1]) || 0 : 1;
			/* one colour for the whole screen: the stuck section, the page behind and the top bar all morph
			   from the old tone to the new one together, and the incoming section stays clear until it lands */
			sec.style.backgroundColor = i && prevX < 1 ? 'transparent' : '';
			if (nx && x > 0 && x < 1) {
				var a = C[tone(sec)], c2 = C[tone(nx)], m = [0, 1, 2].map(function (k2) { return Math.round(a[k2] + (c2[k2] - a[k2]) * x); });
				sec.style.backgroundColor = 'rgb(' + m + ')'; vp.style.backgroundColor = 'rgb(' + m + ')';
				if (navEl) navEl.style.setProperty('background-color', 'rgba(' + m + ',.96)', 'important');
				tMix = true;
			}
			sec.style.visibility = x >= 1 ? 'hidden' : '';
			if (sr.bottom < -10 && x >= 1) return;
			var enter = sec.id !== 's3' && i > 0;
			(tBlk.get(sec) || []).forEach(function (b) {
				var ty0 = +b.dataset.ty || 0, q = b.getBoundingClientRect(), top = q.top - ty0,
					e = enter ? eOut(cl((H * 1.02 - top) / (H * .45), 0, 1)) : 1, ty = (1 - e) * 90 - x * 70, sc = 1 - x * .04;
				b.dataset.ty = ty.toFixed(1);
				b.style.transform = (ty || x) ? 'translate3d(0,' + ty.toFixed(1) + 'px,0) scale(' + sc.toFixed(4) + ')' : '';
				b.style.opacity = (e * (1 - x)) < 1 ? (e * (1 - x)).toFixed(3) : '';
				b.style.filter = x > .01 ? 'blur(' + (x * 8).toFixed(1) + 'px)' : '';
			});
		});
		if (had && !tMix) vp.style.backgroundColor = '';
		tHeads.forEach(function (t) {
			var x = tX.get(t.sec) || 0, q = t.h.getBoundingClientRect(), n = t.ws.length, win = 3;
			t.ws.forEach(function (w, i) {
				var e = eOut(cl((H * 1.0 - q.top) / (H * .3) - i * .06, 0, 1)), d = cl((x * 1.6 * (n + win) - (n - 1 - i)) / win, 0, 1);
				w.style.transform = 'translate3d(0,' + ((1 - e) * 110 - d * 110).toFixed(1) + '%,0)';
			});
		});
	}
	tStick();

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
	hzSetup(); addEventListener('resize', function () { dclSetup(); hzSetup(); tStick(); });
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
		dclFrame(H); tFrame(H);
		if (mon) {
			var hb = hero.getBoundingClientRect().bottom, near = false;
			[hello, ft].forEach(function (s) { if (s) { var q = s.getBoundingClientRect(); if (q.top < H * .9 && q.bottom > 0) near = true; } });
			if (hzOn) { var sq = svc.getBoundingClientRect(); if (sq.top < H * .5 && sq.bottom > H * .5) near = true; } /* keep the folder track clear */
			if (dcl) { var dq = dcl.getBoundingClientRect(); if (dq.top < H && dq.bottom > 0) near = true; } /* keep the big type clear */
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
