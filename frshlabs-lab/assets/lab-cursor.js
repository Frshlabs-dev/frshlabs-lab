/* FrshLabs · the scope reticle is the site's cursor (decision 282).
   Small everywhere; full size with the ×400 readout over the hero film; it locks on (rotates, turns red) over anything clickable.
   Mouse and trackpad only: touch devices keep their normal behaviour. */
(function () {
	if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
	var src = document.querySelector('#vp .vxret svg'); if (!src) return;
	var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var c = document.createElement('div'); c.id = 'flcur'; c.setAttribute('aria-hidden', 'true');
	c.innerHTML = '<div class="fc-r">' + src.outerHTML + '</div>' +
		'<svg class="fc-t" viewBox="-50 -50 100 100"><circle r="46" class="t1"/><circle r="31" class="t2"/><circle r="16" class="t3"/><circle r="5" class="t4"/><path d="M0 -50V-38M0 38V50M-50 0H-38M38 0H50"/></svg>' +
		'<span class="fc-ax fc-x"></span><span class="fc-ax fc-y"></span>' +
		'<svg class="fc-p" viewBox="0 0 22 35"><path class="g3" d="M7.2 23.4H17.2L19.2 32.2H5.4Z"/><rect class="g5" x="4.6" y="31.4" width="15.4" height="3" rx="1.5"/><path class="g1" d="M6.5 0.5C7.9 0.5 9 1.6 9 3V10C9 9 10 8.3 11 8.3C12 8.3 13 9 13 10V10.5C13 9.6 14 9 15 9C16 9 17 9.7 17 10.6V11.3C17 10.6 17.8 10.2 18.6 10.2C19.5 10.2 20.3 10.9 20.3 11.8V17C20.3 20.5 18.8 23 16.8 24.2H7.6C6.4 22.8 5 21 3.6 19L0.9 15.2C0.3 14.3 0.6 13.2 1.5 12.7C2.3 12.3 3.3 12.6 3.8 13.4L4 13.8V3C4 1.6 5.1 0.5 6.5 0.5Z"/><path class="g6" d="M20.3 12V17C20.3 20.5 18.8 23 16.8 24.2H13.6C16.4 22.6 17.8 19.8 17.8 16.4V12.4C18.6 11.8 19.6 11.6 20.3 12Z"/><path class="g2" d="M13 10.6V14.6M17 11.3V14.6M9 10.2V14.4M4.6 8.4C5.6 8.9 7.4 8.9 8.4 8.4M4.6 11C5.6 11.5 7.4 11.5 8.4 11M8.6 23.6C10.6 22.6 13.4 22.6 15.6 23.6M9 27.2C11 26.6 13.6 26.6 15.8 27.2"/><path class="g7" d="M5.6 2.6V6.2"/></svg>';
	document.body.appendChild(c); document.documentElement.classList.add('flcur-on');
	var pg = c.querySelector('.fc-pg'), ang = -135, tgt = -135, px = 0, py = 0, ax = c.querySelector('.fc-x'), ay = c.querySelector('.fc-y'), lastT = null, pad = function (n) { return ('000' + Math.max(0, Math.round(n))).slice(-4); }, dev = document.getElementById('dev'), x = -200, y = -200, cx = x, cy = y, raf = 0, shown = false;
	var HOT = 'a,button,label,select,summary,[role="button"],[role="switch"],.pt-el,.mg-t,.wcallb,.nt,.mrow,.sfd,canvas.wwave';
	var TXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]),textarea';
	/* colour-aware: read the background under the pointer so the reticle stays visible on red and light surfaces */
	function tone(el) {
		for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
			var m = (getComputedStyle(n).backgroundColor.match(/[\d.]+/g) || []).map(Number);
			if (m.length >= 3 && (m[3] === undefined || m[3] > .5)) {
				if (m[0] > 170 && m[1] < 90 && m[2] < 90) return 'red';
				return (.2126 * m[0] + .7152 * m[1] + .0722 * m[2]) / 255 > .62 ? 'light' : 'dark';
			}
		}
		return 'dark';
	}
	function tick() {
		var k = c.classList.contains('big') && !reduce ? .5 : 1; cx += (x - cx) * k; cy += (y - cy) * k;
		c.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
		/* the paper plane banks toward where it is flying, then settles back to a pointer angle */
		raf = Math.abs(x - cx) + Math.abs(y - cy) > .2 ? requestAnimationFrame(tick) : 0;
	}
	var settle = 0;
	addEventListener('pointermove', function (e) {
		if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
		x = e.clientX; y = e.clientY; ax.textContent = 'X ' + pad(x); ay.textContent = 'Y ' + pad(y + (scrollY || 0));
		if (!shown) { shown = true; cx = x; cy = y; c.classList.add('on'); }
		var t = e.target, big = false;
		if (dev && t && t.closest) { var r = dev.getBoundingClientRect(); big = !t.closest('a,button,.flnav,.mega,.mscale') && y > r.top && y < r.bottom && y > 56 && !document.documentElement.classList.contains('mg-lock'); }
		c.classList.toggle('big', big);
		c.classList.toggle('hot', !big && !!(t && t.closest && t.closest(HOT)));
		c.classList.toggle('plane', !big);
		if (t !== lastT) { lastT = t; var k = tone(t); c.classList.toggle('onred', k === 'red'); c.classList.toggle('onlight', k === 'light'); }
		c.classList.toggle('txt', !!(t && t.closest && t.closest(TXT)));
		if (!raf) raf = requestAnimationFrame(tick);
	}, { passive: true });
	document.addEventListener('pointerleave', function () { shown = false; c.classList.remove('on'); });
	addEventListener('blur', function () { shown = false; c.classList.remove('on'); });
	addEventListener('pointerdown', function () { c.classList.add('down'); });
	addEventListener('pointerup', function () { c.classList.remove('down'); });
})();
