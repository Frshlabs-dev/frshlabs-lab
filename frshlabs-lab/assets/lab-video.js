/* FrshLabs · hero film driven by scroll. The section is tall and the film is pinned; scrolling scrubs the footage
   (lab → launch → orbit) frame by frame from JPEG contact sheets on a canvas, so it is smooth in both directions and
   works where video files are refused. Stage copy and the micrometer scale follow the footage time.
   If a custom hero video is set in the settings (no frame sheets), the old self-playing video is used instead. */
(function () {
	var sec = document.getElementById('dev'),
		v = document.getElementById('vx'),
		cv = document.getElementById('vxs');
	if (!sec) return;
	var vp = window.FLVP,
		reduce = (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm')),
		cl = function (x, a, b) {
			a = a || 0;
			b = b === undefined ? 1 : b;
			return Math.max(a, Math.min(b, x));
		},
		panels = [].slice.call(sec.querySelectorAll('.gxp')),
		marks = [].slice.call(sec.querySelectorAll('.gxs')),
		T = document.getElementById('mcT'),
		ST = document.getElementById('mcSt'),
		FILL = document.getElementById('mcFill'),
		PTR = document.getElementById('msPtr'),
		BS = document.getElementById('vxSkip'),
		CUTS = (sec.dataset.cuts || '0,8.2,20.2,32.2,42.7').split(',').map(parseFloat),
		TOT = CUTS[CUTS.length - 1],
		ORDER = (sec.dataset.order || '1,2,3,4,0').split(',').map(Number),
		NSEG = CUTS.length - 1,
		NST = marks.length,
		mob = innerWidth < 760,
		cur = -1,
		t = 0;
	function stageOf(x) {
		var k = 0;
		for (var q = 1; q < NSEG; q++) if (x >= CUTS[q]) k = q;
		return k;
	}
	function tc(s) {
		var f = Math.floor((s % 1) * 24),
			x = Math.floor(s);
		return '00:' + ('0' + Math.floor(x / 60)).slice(-2) + ':' + ('0' + (x % 60)).slice(-2) + ':' + ('0' + f).slice(-2);
	}
	/* film segments: 0..3 are the four stages (scale fills across them), the last one is the lab finale with the H1 */
	function paint(x) {
		var i = stageOf(x),
			pi = ORDER[i] !== undefined ? ORDER[i] : i,
			fin = i >= NST,
			P = fin ? 1 : cl((i + (x - CUTS[i]) / (CUTS[i + 1] - CUTS[i])) / NST);
		if (i !== cur) {
			cur = i;
			if (ST) ST.textContent = fin ? 'Lab' : (marks[i] ? marks[i].textContent.trim() : '');
			panels.forEach(function (p, k) {
				p.classList.toggle('on', k === pi);
			});
			sec.classList.toggle('gx0', pi === 0);
		}
		marks.forEach(function (m, k) {
			m.classList.toggle('done', k < i);
			m.classList.toggle('on', k === i);
		});
		FILL.style.width = P * 100 + '%';
		if (PTR) PTR.style.left = P * 100 + '%';
	}
	function skipTo(e) {
		var to = document.getElementById('services');
		if (!to) return;
		if (e) e.preventDefault();
		vp.scrollTo({ top: to.offsetTop - 10, behavior: 'smooth' });
	}

	/* ---------- scroll-scrubbed film from frame sheets ---------- */
	if (cv) {
		sec.classList.add('vxscroll');
		/* HD video scrubbed by currentTime where video plays; frame sheets on a canvas where it does not */
		var useV = false,
			fellBack = false;
		var base = mob ? cv.dataset.seqM : cv.dataset.seq,
			ver = cv.dataset.ver ? '?v=' + cv.dataset.ver : '',
			FR = +cv.dataset.frames,
			FPS = +cv.dataset.fps,
			NS = +cv.dataset.sheets,
			cx = cv.getContext('2d'),
			sheets = new Array(NS),
			want = 0,
			busy = 0,
			last = -1,
			dpr = Math.min(devicePixelRatio || 1, 1.5);
		var poster = v && v.getAttribute('poster');
		if (poster) cv.style.background = '#0A0C00 url(' + poster + ') center/cover no-repeat';
		function fallBack(force) {
			if ((useV && !force) || fellBack) return;
			useV = false;
			fellBack = true;
			if (v) {
				v.removeAttribute('src');
				try {
					v.load();
				} catch (e) {}
				v.hidden = true;
			}
			cv.hidden = false;
			pump();
		}
		if (v && (v.dataset.src || v.dataset.mobile)) {
			var VS = v.dataset.mobile && mob ? v.dataset.mobile : v.dataset.src;
			v.loop = false;
			v.muted = true;
			v.defaultMuted = true;
			v.preload = 'auto';
			var started = false,
				go = function () {
					/* v4.91.2 (decision 315): stream the film right away so frames show and scrub as soon as they arrive (never a
					   frozen poster while a download finishes). In parallel the whole file is pulled into memory; once it is there
					   the player swaps to that copy at the same frame, so scrubbing anywhere is instant from then on. */
					if (started) return;
					started = true;
					v.src = VS + ver;
					var cn = navigator.connection || {},
						lean = mob || cn.saveData || /2g|3g/.test(cn.effectiveType || '');
					/* SEO/perf: phones and slow or data-saver connections stream only, so the film is never downloaded twice */
					var pull = function () {
						fetch(VS + ver)
							.then(function (r) {
								if (!r.ok) throw 0;
								return r.blob();
							})
							.then(function (b) {
								if (fellBack) return;
								var v2 = document.createElement('video');
								v2.className = v.className;
								v2.muted = v2.defaultMuted = true;
								v2.playsInline = true;
								v2.setAttribute('playsinline', '');
								v2.setAttribute('aria-hidden', 'true');
								v2.preload = 'auto';
								v2.hidden = true;
								v2.addEventListener(
									'loadeddata',
									function () {
										var swap = function () {
											if (fellBack) return;
											var old = v;
											v2.hidden = false;
											v = v2;
											useV = true;
											cv.hidden = true;
											old.removeAttribute('id');
											old.removeAttribute('src');
											try {
												old.load();
											} catch (e) {}
											old.remove();
											v2.id = 'vx';
										};
										v2.addEventListener('seeked', swap, { once: true });
										try {
											v2.currentTime = t;
										} catch (e) {
											swap();
										}
									},
									{ once: true },
								);
								v.parentNode.insertBefore(v2, v.nextSibling);
								v2.src = URL.createObjectURL(b);
							})
							.catch(function () {});
					};
					/* the in-memory copy waits for the page to finish loading, so it never competes with first paint */
					if (!lean && window.fetch && window.URL && URL.createObjectURL) {
						if (document.readyState === 'complete') pull();
						else addEventListener('load', pull, { once: true });
					}
					setTimeout(function () {
						if (!useV) fallBack();
					}, 20000);
				};
			go();
			addEventListener('scroll', go, { once: true, passive: true });
			v.addEventListener('loadeddata', function () {
				if (fellBack) return;
				useV = true;
				v.hidden = false;
				cv.hidden = true;
			});
			v.addEventListener('error', function () {
				fallBack(true);
			});
		} else fallBack();
		function pump() {
			/* fetch from the sheet in view onward (then wrap), six at a time */
			while (busy < 6) {
				var k = -1;
				for (var d = 0; d < NS && k < 0; d++) {
					var c = (want + d) % NS;
					if (!sheets[c]) k = c;
				}
				if (k < 0) return;
				var im = new Image();
				sheets[k] = im;
				busy++;
				im.onload = function () {
					this.ok = true;
					busy--;
					last = -1;
					pump();
				};
				im.onerror = function () {
					busy--;
				};
				im.src = base + 's' + ('00' + (k + 1)).slice(-3) + '.jpg' + ver;
			}
		}
		function size() {
			var w = Math.round(cv.clientWidth * dpr),
				h = Math.round(cv.clientHeight * dpr);
			if (w && (cv.width !== w || cv.height !== h)) {
				cv.width = w;
				cv.height = h;
				last = -1;
			}
		}
		function draw(f) {
			/* the exact frame, or the nearest one already loaded */
			for (var d = 0; d < FR; d += 16) {
				var a = sheets[Math.floor((f - d) / 16)],
					b = sheets[Math.floor((f + d) / 16)],
					im = null,
					g = f;
				if (f - d >= 0 && a && a.ok) {
					im = a;
					g = d ? Math.floor((f - d) / 16) * 16 + 15 : f;
				} else if (f + d < FR && b && b.ok) {
					im = b;
					g = Math.floor((f + d) / 16) * 16;
				}
				if (im) {
					var c = g % 16,
						fw = im.naturalWidth / 4,
						fh = im.naturalHeight / 4,
						W = cv.width,
						H = cv.height,
						s = Math.max(W / fw, H / fh);
					cx.drawImage(
						im,
						(c % 4) * fw,
						Math.floor(c / 4) * fh,
						fw,
						fh,
						(W - fw * s) / 2,
						(H - fh * s) / 2,
						fw * s,
						fh * s,
					);
					return d === 0;
				}
			}
			return false;
		}
		function progress() {
			var r = sec.getBoundingClientRect(),
				span = r.height - innerHeight;
			return span > 0 ? cl(-r.top / span) : 0;
		}
		/* stage marks jump the scroll to that stage */
		marks.forEach(function (m, i) {
			m.addEventListener('click', function () {
				var r = sec.getBoundingClientRect(),
					span = r.height - innerHeight,
					top = vp.scrollTop + r.top + span * ((CUTS[i] + 0.1) / TOT);
				vp.scrollTo({ top: top, behavior: 'smooth' });
			});
		});
		if (BS)
			BS.addEventListener('click', function (e) {
				/* skip the film: land on the lab finale with the H1 */
				e.preventDefault();
				if (window.FLSTAGE) {
					window.FLSTAGE.go('svcintro');
					return;
				}
				skipTo(); /* skip the film: straight to the services intro */
			});
		var shown = -1,
			exact = false,
			seekAt = 0;
		(function L() {
			var r = sec.getBoundingClientRect();
			if (r.bottom > 0 && r.top < innerHeight) {
				var target = reduce ? 0 : progress() * (TOT - 0.05);
				t += (target - t) * 0.22;
				if (Math.abs(target - t) < 0.01) t = target; /* light easing so the scrub glides */
				if (useV) {
					if (!v.seeking && Math.abs(v.currentTime - t) > 0.03) {
						try {
							v.currentTime = t;
							seekAt = performance.now();
						} catch (e) {}
					}
					if (v.seeking && performance.now() - seekAt > 2500)
						fallBack(true); /* host can't seek fast enough: use the frame sheets */
					exact = v.readyState >= 2;
				} else if (fellBack) {
					size();
					var f = Math.max(0, Math.min(FR - 1, Math.floor(t * FPS))),
						sh = Math.floor(f / 16);
					if (sh !== want) {
						want = sh;
						pump();
					}
					if (f !== shown || last === -1 || !exact) {
						exact = draw(f);
						shown = f;
						last = 0;
					}
				} else exact = false;
				T.textContent = tc(t); /* never a loading message: the poster/frames are always on screen (decision 314) */
				paint(t);
			}
			requestAnimationFrame(L);
		})();
		return;
	}

	/* ---------- custom hero video (settings): self-playing film ---------- */
	if (!v) return;
	var SRC = v.dataset.mobile && mob ? v.dataset.mobile : v.dataset.src || v.getAttribute('src');
	v.muted = true;
	v.defaultMuted = true;
	v.loop = true;
	v.src = SRC;
	function start() {
		if (reduce) return;
		var p = v.play();
		if (p && p.catch) p.catch(function () {});
	}
	v.addEventListener('loadeddata', start);
	start();
	addEventListener('pointerdown', function g() {
		removeEventListener('pointerdown', g);
		start();
	});
	if (BS) BS.addEventListener('click', skipTo);
	marks.forEach(function (m, i) {
		m.addEventListener('click', function () {
			try {
				v.currentTime = CUTS[i] + 0.05;
			} catch (e) {}
		});
	});
	(function L() {
		t = v.currentTime || 0;
		T.textContent = tc(t);
		paint(t);
		requestAnimationFrame(L);
	})();
})();
