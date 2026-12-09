/* FrshLabs · glove cursor switch (decisions 292-295).
   The cursor itself is pure CSS (a native cursor image, so it moves exactly like the OS pointer).
   This only turns it on for mouse and trackpad users; touch screens keep their normal behaviour.
   On click the native glove hides for a moment and a copy in the same spot plays the press:
   the hand dips toward the screen, the fingertip pings red, then it springs back. */
(function () {
	if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
	var root = document.documentElement;
	root.classList.add('flcur-on');
	var still = function () {
		return matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('fl-rm');
	};
	var g = null,
		im = null,
		t = 0;
	function make() {
		g = document.createElement('div');
		g.id = 'flglove';
		g.setAttribute('aria-hidden', 'true');
		g.innerHTML = '<img alt=""><i></i>';
		im = g.firstChild;
		document.body.appendChild(g);
		im.addEventListener('animationend', function () {
			root.classList.remove('flcur-press');
			g.classList.remove('go');
		});
	}
	function place(e) {
		g.style.transform = 'translate(' + (e.clientX - 6) + 'px,' + (e.clientY - 4) + 'px)';
	}
	addEventListener(
		'pointerdown',
		function (e) {
			if (e.pointerType !== 'mouse' || e.button !== 0 || still()) return;
			var c = getComputedStyle(e.target).cursor || '',
				m = c.match(/url\(["']?([^"')]+)["']?\)/);
			if (!m) return; /* text fields keep their I-beam */
			if (!g) make();
			im.src = m[1];
			place(e);
			g.classList.remove('go');
			void g.offsetWidth;
			g.classList.add('go');
			root.classList.add('flcur-press');
			clearTimeout(t);
			t = setTimeout(function () {
				root.classList.remove('flcur-press');
				g.classList.remove('go');
			}, 600);
		},
		true,
	);
	addEventListener(
		'pointermove',
		function (e) {
			if (g && root.classList.contains('flcur-press')) place(e);
		},
		{ passive: true },
	);
})();
