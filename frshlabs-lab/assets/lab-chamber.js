/* FrshLabs · FL-00 chamber: the H1 gets its own pinned scene before the film (decision 263).
   Same language as the services intro and Field report: the headline owns the screen, shrinks to the top,
   the paragraph fills in big type, the buttons slide in, then everything lifts away and the film fades up.
   Scroll-tied both ways; all text stays in the page. Desktop only; mobile shows it as a plain section. */
(function () {
	var sec = document.getElementById('chamber'); if (!sec) return;
	var pin = sec.querySelector('.chpin'), h = sec.querySelector('.chh'), p = sec.querySelector('.chp'), go = sec.querySelector('.chgo'),
		kick = sec.querySelector('.chkk'), T = document.getElementById('chT'), dev = document.getElementById('dev'),
		gx = dev && dev.querySelector('.gxpin'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
		on = false, hw = [], pw = [], S = 1, tick = false;
	function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
	function eOut(x) { return 1 - Math.pow(1 - x, 3); }
	function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
	function split(el, cls) {
		var out = [], tx = el.textContent; el.textContent = '';
		tx.split(/(\s+)/).forEach(function (w) { if (!w) return; if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(w)); return; }
			var m = document.createElement('span'); m.className = cls; var i = document.createElement('span'); i.textContent = w; m.appendChild(i); el.appendChild(m); out.push(i); });
		return out;
	}
	function build() {
		on = innerWidth >= 900 && !reduce; sec.classList.toggle('chon', on);
		if (!on) { if (gx) gx.style.opacity = ''; return; }
		if (!hw.length) { hw = split(h, 'chw'); pw = split(p, 'chf'); hw.forEach(function (w) { w.addEventListener('animationend', function () { w.style.animation = 'none'; frame(); }); }); }
		/* headline scale: from display size down to the size it keeps above the paragraph */
		h.style.transform = ''; var big = parseFloat(getComputedStyle(h).fontSize), small = Math.max(26, Math.min(56, innerWidth * .034));
		S = small / big;
		var top = h.offsetTop + h.offsetHeight * S + Math.max(18, innerHeight * .035);
		p.style.top = top + 'px';
		go.style.top = (top + p.offsetHeight + Math.max(22, innerHeight * .04)) + 'px';
		frame();
	}
	function frame() {
		tick = false; if (!on) return;
		var r = sec.getBoundingClientRect(), H = innerHeight, span = Math.max(1, r.height - (H - 56)), k = cl((56 - r.top) / span, 0, 1);
		/* 1 · headline holds, then shrinks to the top */
		var sh = ease(cl((k - .04) / .2, 0, 1)), sc = 1 + (S - 1) * sh;
		/* 4 · exit: words lift away last-first, buttons and kicker fade */
		var x = cl((k - .82) / .16, 0, 1), n = hw.length;
		h.style.transform = 'scale(' + sc.toFixed(4) + ')';
		hw.forEach(function (w, i) { var q = cl((x * 1.3 * (n + 3) - (n - 1 - i)) / 3, 0, 1); w.style.transform = q ? 'translate3d(0,' + (-q * 110).toFixed(1) + '%,0)' : ''; });
		/* 2 · paragraph glides in, then fills word by word */
		var gi = eOut(cl((k - .16) / .1, 0, 1)), fk = Math.round(cl((k - .24) / .4, 0, 1) * pw.length), N = pw.length;
		pw.forEach(function (w, j) {
			w.classList.toggle('on', j < fk);
			var e = eOut(cl((gi * (N + 9) - j) / 9, 0, 1)), q = cl((x * (N + 7) - (N - 1 - j)) / 7, 0, 1);
			w.style.translate = (e < 1 || q) ? '0 ' + ((1 - e) * .55 - q * .9).toFixed(3) + 'em' : '';
			w.style.opacity = (e < 1 || q) ? (e * (1 - q)).toFixed(3) : '';
		});
		/* 3 · buttons slide in from the left */
		var b = eOut(cl((k - .62) / .1, 0, 1)), bo = 1 - ease(cl(x / .5, 0, 1));
		go.style.translate = b < 1 ? ((1 - b) * -60).toFixed(1) + 'px 0' : ''; go.style.opacity = (b * bo).toFixed(3);
		kick.style.opacity = (1 - ease(cl((x - .3) / .5, 0, 1))).toFixed(3);
		if (T) T.textContent = 'T-00:0' + Math.max(0, 3 - Math.floor(k * 3.6));
		/* the film fades up as it rises into place, so its edge never shows */
		if (gx) { var dr = dev.getBoundingClientRect(); gx.style.opacity = dr.top > 0 ? (1 - ease(cl(dr.top / (H * .9), 0, 1))).toFixed(3) : ''; }
	}
	function onScroll() { if (!tick) { tick = true; requestAnimationFrame(frame); } }
	addEventListener('scroll', onScroll, { passive: true });
	addEventListener('resize', build);
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
	build();
})();
