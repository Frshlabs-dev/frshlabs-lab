/* FrshLabs · the scope reticle is the site's cursor (decision 282).
   Small everywhere; full size with the ×400 readout over the hero film; it locks on (rotates, turns red) over anything clickable.
   Mouse and trackpad only: touch devices keep their normal behaviour. */
(function () {
	if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
	var src = document.querySelector('#vp .vxret svg'); if (!src) return;
	var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
	var c = document.createElement('div'); c.id = 'flcur'; c.setAttribute('aria-hidden', 'true');
	c.innerHTML = '<div class="fc-r">' + src.outerHTML + '</div><span class="fc-m">×400</span>';
	document.body.appendChild(c); document.documentElement.classList.add('flcur-on');
	var dev = document.getElementById('dev'), x = -200, y = -200, cx = x, cy = y, raf = 0, shown = false;
	var HOT = 'a,button,label,select,summary,[role="button"],[role="switch"],.pt-el,.mg-t,.wcallb,.nt,.mrow,.sfd,canvas.wwave';
	var TXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]),textarea';
	function tick() {
		cx += (x - cx) * (reduce ? 1 : .35); cy += (y - cy) * (reduce ? 1 : .35);
		c.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
		raf = Math.abs(x - cx) + Math.abs(y - cy) > .2 ? requestAnimationFrame(tick) : 0;
	}
	addEventListener('pointermove', function (e) {
		if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
		x = e.clientX; y = e.clientY;
		if (!shown) { shown = true; cx = x; cy = y; c.classList.add('on'); }
		var t = e.target, big = false;
		if (dev && t && t.closest) { var r = dev.getBoundingClientRect(); big = !t.closest('a,button,.flnav,.mega,.mscale') && y > r.top && y < r.bottom && y > 56 && !document.documentElement.classList.contains('mg-lock'); }
		c.classList.toggle('big', big);
		c.classList.toggle('hot', !big && !!(t && t.closest && t.closest(HOT)));
		c.classList.toggle('txt', !!(t && t.closest && t.closest(TXT)));
		if (!raf) raf = requestAnimationFrame(tick);
	}, { passive: true });
	document.addEventListener('pointerleave', function () { shown = false; c.classList.remove('on'); });
	addEventListener('blur', function () { shown = false; c.classList.remove('on'); });
	addEventListener('pointerdown', function () { c.classList.add('down'); });
	addEventListener('pointerup', function () { c.classList.remove('down'); });
})();
