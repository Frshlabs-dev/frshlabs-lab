/* FrshLabs · hero as a short film of the bench. It plays by itself at real speed and loops; the stage copy and the
   micrometer scale follow the footage. A real <video> is used where it plays; if it cannot (some hosts and viewers
   refuse video files) the same footage runs from JPEG contact sheets on a canvas, buffered like a player. */
(function () {
	var sec = document.getElementById('dev'), v = document.getElementById('vx'), cv = document.getElementById('vxs');
	if (!sec || !v) return;
	var vp = window.FLVP, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
		cl = function (x, a, b) { a = a || 0; b = b === undefined ? 1 : b; return Math.max(a, Math.min(b, x)); },
		panels = [].slice.call(sec.querySelectorAll('.gxp')), marks = [].slice.call(sec.querySelectorAll('.gxs')),
		T = document.getElementById('mcT'), FILL = document.getElementById('mcFill'), PTR = document.getElementById('msPtr'),
		BP = document.getElementById('vxPause'), BS = document.getElementById('vxSkip'),
		CUTS = (sec.dataset.cuts || '0,9,20.2,32.2,44.2,54.7').split(',').map(parseFloat), TOT = CUTS[CUTS.length - 1],
		mob = innerWidth < 760, cur = -1, mode = 'video', paused = reduce, t = 0, SEQ = null, lt = performance.now();
	sec.style.height = '';
	function stageOf(x) { var k = 0; for (var q = 1; q < CUTS.length - 1; q++) if (x >= CUTS[q]) k = q; return k; }
	function tc(s) { var f = Math.floor((s % 1) * 24), x = Math.floor(s); return '00:' + ('0' + Math.floor(x / 60)).slice(-2) + ':' + ('0' + x % 60).slice(-2) + ':' + ('0' + f).slice(-2); }

	/* ---- the image-sequence player (fallback) ---- */
	function makeSeq() {
		var base = mob ? cv.dataset.seqM : cv.dataset.seq, FR = +cv.dataset.frames, FPS = +cv.dataset.fps, NS = +cv.dataset.sheets,
			cx = cv.getContext('2d'), sheets = new Array(NS), want = 0, busy = 0, last = -1, dpr = Math.min(devicePixelRatio || 1, 1.5);
		function name(i) { return base + 's' + ('00' + (i + 1)).slice(-3) + '.jpg'; }
		function pump() { /* fetch in playback order from the current sheet onward, six at a time */
			while (busy < 6) {
				var k = -1;
				for (var d = 0; d < NS && k < 0; d++) { var c = (want + d) % NS; if (!sheets[c]) k = c; }
				if (k < 0) return;
				var im = new Image(); sheets[k] = im; busy++;
				im.onload = function () { this.ok = true; busy--; pump(); };
				im.onerror = function () { busy--; };
				im.src = name(k);
			}
		}
		function size() { var w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (w && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; last = -1; } }
		function ok(f) { var im = sheets[Math.floor(f / 16)]; return im && im.ok ? im : null; }
		function blit(im, f) { var c = f % 16, fw = im.naturalWidth / 4, fh = im.naturalHeight / 4, W = cv.width, H = cv.height, s = Math.max(W / fw, H / fh); cx.drawImage(im, (c % 4) * fw, Math.floor(c / 4) * fh, fw, fh, (W - fw * s) / 2, (H - fh * s) / 2, fw * s, fh * s); }
		pump();
		return {
			ready: function (x) { /* is everything up to x seconds ahead loaded? */
				var a = Math.floor(x * FPS), b = Math.min(FR - 1, Math.floor((x + 1.5) * FPS));
				for (var f = a; f <= b; f += 16) if (!ok(f)) return false;
				return !!ok(b);
			},
			show: function (x) {
				size(); var f = Math.max(0, Math.min(FR - 1, Math.floor(x * FPS))), sh = Math.floor(f / 16);
				if (sh !== want) { want = sh; pump(); }
				var im = ok(f); if (f !== last && im) { blit(im, f); last = f; }
			}
		};
	}
	function toSeq() {
		if (mode === 'seq' || !cv) return;
		mode = 'seq'; try { v.pause(); } catch (e) {} v.removeAttribute('src'); v.load(); v.hidden = true; cv.hidden = false;
		cv.style.background = '#0A0C00 url(' + (v.getAttribute('poster') || '') + ') center/cover no-repeat';
		SEQ = makeSeq();
	}

	/* ---- the video player (preferred) ---- */
	var SRC = (v.dataset.mobile && mob) ? v.dataset.mobile : (v.dataset.src || v.getAttribute('src'));
	v.muted = true; v.defaultMuted = true; v.loop = true; v.src = SRC;
	function start() { if (mode !== 'video' || paused) return; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
	v.addEventListener('loadeddata', start); v.addEventListener('error', toSeq); start();
	setTimeout(function () { if (mode === 'video' && (v.readyState < 3 || v.error)) toSeq(); }, 2500);
	addEventListener('pointerdown', function g() { removeEventListener('pointerdown', g); start(); });
	/* play only while the hero is on screen */
	var onScreen = true;
	if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; if (mode === 'video') { if (onScreen) start(); else v.pause(); } }, { threshold: .15 }).observe(sec);

	/* ---- controls ---- */
	function setPaused(p) { paused = p; BP.textContent = p ? 'Play' : 'Pause'; BP.setAttribute('aria-pressed', p ? 'true' : 'false'); if (mode === 'video') { if (p) v.pause(); else start(); } }
	if (BP) { BP.addEventListener('click', function () { setPaused(!paused); }); if (reduce) setPaused(true); }
	if (BS) BS.addEventListener('click', function (e) { var to = document.getElementById('services'); if (!to) return; e.preventDefault(); setPaused(true); vp.scrollTo({ top: to.offsetTop - 10, behavior: 'smooth' }); });
	function seek(x) { t = x; if (mode === 'video') { try { v.currentTime = x; } catch (e) {} } }
	marks.forEach(function (m, i) { m.addEventListener('click', function () { seek(CUTS[i + 1] + .05); }); });

	(function L(now) {
		var dt = Math.min(.1, (now - lt) / 1000); lt = now;
		if (onScreen) {
			if (mode === 'video') { t = v.currentTime || 0; T.textContent = v.readyState >= 2 ? tc(t) : 'Loading…'; }
			else if (SEQ) {
				var buffering = !SEQ.ready(t);
				if (!paused && !buffering) { t += dt; if (t >= TOT - .02) t = 0; }
				SEQ.show(t); T.textContent = buffering ? 'Buffering…' : tc(t);
			}
			var i = stageOf(t), P = i === 0 ? 0 : cl(((i - 1) + (t - CUTS[i]) / (CUTS[i + 1] - CUTS[i])) / 4);
			if (i !== cur) { cur = i; panels.forEach(function (p, k) { p.classList.toggle('on', k === i); }); sec.classList.toggle('gx0', i === 0); }
			marks.forEach(function (m, k) { m.classList.toggle('done', k < i - 1); m.classList.toggle('on', k === i - 1); });
			FILL.style.width = (P * 100) + '%'; if (PTR) PTR.style.left = (P * 100) + '%';
		}
		requestAnimationFrame(L);
	})(performance.now());
})();
