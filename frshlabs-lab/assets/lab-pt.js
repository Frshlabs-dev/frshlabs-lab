/* Page to page with no visible reload.
   1. Speculation rules (printed in <head>) prerender the page behind a link as soon as it is hovered or touched,
      so by the time it is clicked the next page is already built.
   2. Cross-document View Transitions (CSS, @view-transition) keep the nav fixed in place and wipe the new page
      up over the old one, so the swap reads as one continuous site.
   Every link stays a real link and every page a real server-rendered URL, so crawlers and SEO see exactly the same site.
   This file covers the browsers that lack one of those pieces. */
(function () {
	var d = document.documentElement,
		reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
		vt = 'onpagereveal' in window,
		spec = window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules'),
		done = {};
	function internal(a, e) {
		if (!a || !a.href || a.target || a.hasAttribute('download') || a.classList.contains('no-pt')) return false;
		if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)) return false;
		var u = new URL(a.href, location.href);
		if (u.origin !== location.origin || /^(mailto|tel):/.test(a.protocol)) return false;
		if (/\/wp-(admin|login)/.test(u.pathname)) return false;
		/* a jump to a section of this same page is not a page change */
		if (u.pathname === location.pathname && u.search === location.search) return false;
		return u;
	}
	/* no speculation rules: warm the next page with a plain prefetch on hover / touch */
	if (!spec)
		['pointerover', 'touchstart'].forEach(function (ev) {
			addEventListener(ev, function (e) {
				var a = e.target.closest && e.target.closest('a'),
					u = internal(a);
				if (!u || done[u.href]) return;
				done[u.href] = 1;
				var l = document.createElement('link');
				l.rel = 'prefetch';
				l.href = u.href;
				document.head.appendChild(l);
			}, { passive: true });
		});
	/* no cross-document view transitions: play the same wipe by hand */
	if (vt || reduce) return;
	addEventListener('click', function (e) {
		if (e.defaultPrevented) return;
		var a = e.target.closest && e.target.closest('a'),
			u = internal(a, e);
		if (!u) return;
		e.preventDefault();
		try {
			sessionStorage.flpt = '1';
		} catch (x) {}
		d.classList.add('pt-out');
		setTimeout(function () {
			location.href = u.href;
		}, 220);
	});
	/* coming back through the back/forward cache: drop the exit state */
	addEventListener('pageshow', function (e) {
		if (e.persisted) d.classList.remove('pt-out', 'pt-in');
	});
	if (d.classList.contains('pt-in'))
		setTimeout(function () {
			d.classList.remove('pt-in');
		}, 700);
})();
