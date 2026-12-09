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
		'<svg class="fc-p" viewBox="-2 -2 26 26"><path class="p1" d="M0 0 L22 9 L10 11 Z"/><path class="p2" d="M0 0 L10 11 L9 22 Z"/><path class="p3" d="M10 11 L13 16 L9 22 Z"/></svg>';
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
