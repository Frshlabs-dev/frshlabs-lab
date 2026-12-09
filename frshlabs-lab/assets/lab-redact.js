/* FrshLabs · redacted client manifest + interrogation transcript FAQ */
(function () {
	var reduce = (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm'));
	/* client manifest declassifies when it scrolls into view */
	var mf = document.getElementById('files');
	if (mf) {
		if (reduce || !('IntersectionObserver' in window)) mf.classList.add('open');
		else
			new IntersectionObserver(
				function (es, o) {
					es.forEach(function (e) {
						if (e.isIntersecting) {
							mf.classList.add('open');
							o.disconnect();
						}
					});
				},
				{ threshold: 0.35 },
			).observe(mf);
	}
	/* each row is covered by one bar: hover (or tap) unveils it; stamp lands once every client was seen */
	if (mf) {
		var rows = [].slice.call(mf.querySelectorAll('.mrow:not(.mcols)')),
			seen = {};
		var mark = function (i) {
			seen[i] = 1;
			if (Object.keys(seen).length === rows.length) mf.classList.add('all');
		};
		rows.forEach(function (r, i) {
			r.addEventListener('mouseenter', function () {
				mark(i);
			});
			r.addEventListener('click', function () {
				r.classList.toggle('on');
				mark(i);
			});
		});
	}
	/* scroll-linked: each bar retracts as its row passes the middle of the screen, and covers again when scrolled back */
	if (mf && !reduce) {
		var rws = [].slice.call(mf.querySelectorAll('.mrow:not(.mcols)'));
		var tick = function () {
			if (mf.dataset.ext) {
				requestAnimationFrame(tick);
				return;
			} /* the Field report pin drives the bars on desktop */
			var vh = innerHeight;
			rws.forEach(function (r) {
				var b = r.getBoundingClientRect(),
					mid = b.top + b.height / 2;
				var p = Math.max(0, Math.min(1, (vh * 0.78 - mid) / (vh * 0.22)));
				r.style.setProperty('--p', p.toFixed(3));
				if (p > 0.98) r.dispatchEvent(new Event('mouseenter'));
			});
			requestAnimationFrame(tick);
		};
		requestAnimationFrame(tick);
	}
	/* transcript: each answer is redacted until its question is opened */
	var items = [].slice.call(document.querySelectorAll('.tq[data-i]'));
	items.forEach(function (li) {
		var b = li.querySelector('.tqb'),
			act = li.querySelector('.tact'),
			words = [].slice.call(li.querySelectorAll('.rx')),
			timers = [];
		b.addEventListener('click', function () {
			var open = !li.classList.contains('open');
			li.classList.toggle('open', open);
			b.setAttribute('aria-expanded', open ? 'true' : 'false');
			act.textContent = open ? 'Declassified −' : 'Declassify +';
			timers.forEach(clearTimeout);
			timers = [];
			var n = words.length,
				step = Math.min(34, 1400 / Math.max(1, n));
			words.forEach(function (w, j) {
				if (!open || reduce) {
					w.classList.toggle('off', open);
					return;
				}
				w.classList.remove('off');
				timers.push(
					setTimeout(
						function () {
							w.classList.add('off');
						},
						260 + j * step,
					),
				);
			});
			if (open)
				timers.push(
					setTimeout(
						function () {
							li.classList.add('done');
						},
						reduce ? 0 : 300 + n * step,
					),
				);
			else li.classList.remove('done');
		});
	});
	/* recording clock while the room is on screen */
	var rec = document.getElementById('rect'),
		room = document.getElementById('faq'),
		t = 0,
		on = false;
	if (rec && room) {
		if ('IntersectionObserver' in window)
			new IntersectionObserver(
				function (es) {
					on = es[0].isIntersecting;
				},
				{ threshold: 0.1 },
			).observe(room);
		setInterval(function () {
			if (!on) return;
			t++;
			var h = Math.floor(t / 3600),
				m = Math.floor(t / 60) % 60,
				s = t % 60;
			rec.textContent = [h, m, s]
				.map(function (v) {
					return String(v).padStart(2, '0');
				})
				.join(':');
		}, 1000);
	}
})();
