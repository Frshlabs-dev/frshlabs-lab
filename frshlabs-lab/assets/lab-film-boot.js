/* Service film boot: runs inline, right after the film's markup, so the code rain and the title decode
   start on the very first frame instead of waiting for the rest of the page and the main script bundle.
   lab-film.js picks these up through window.FLFILM. */
(function () {
	var sec = document.getElementById('svfilm');
	if (!sec || !sec.getAttribute('data-film')) return;
	var stage = sec.querySelector('.flm-stage'),
		big = sec.querySelector('.flm-big'),
		reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm');
	/* text that deciphers itself: every letter starts as a dim random glyph that keeps changing,
	   then, left to right, it cracks: it steps through its own alphabet (A, B, C ...) in red until it
	   lands on the real letter and turns white. No glow, no jitter, no lines. */
	var UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
		LO = 'abcdefghijklmnopqrstuvwxyz',
		DG = '0123456789',
		SY = '#%&*<>/[]{}=+$@?',
		ANY = UP + DG + SY;
	function pool(c) {
		return UP.indexOf(c) > -1 ? UP : LO.indexOf(c) > -1 ? LO : DG.indexOf(c) > -1 ? DG : null;
	}
	function decipher(node, ms, done, delay) {
		if (!node) return;
		var fin = node.getAttribute('data-txt') || node.textContent;
		node.setAttribute('data-txt', fin);
		if (reduce) {
			node.textContent = fin;
			return done && done();
		}
		var n = fin.length,
			st = [],
			seq = [],
			sp = [],
			word = null;
		node.textContent = '';
		for (var i = 0; i < n; i++) {
			var c = fin.charAt(i),
				e = document.createElement('span');
			/* each letter cracks in its own window, sweeping left to right with a little overlap */
			st.push((i / n) * 0.62 + Math.random() * 0.08);
			/* the run of candidates it steps through before landing on the real letter */
			var P = pool(c),
				q = [];
			if (P) {
				var len = 5 + ((Math.random() * 7) | 0),
					ix = P.indexOf(c);
				for (var j = len; j > 0; j--) q.push(P.charAt((ix - j + P.length * 3) % P.length));
			} else for (var j2 = 0; j2 < 5; j2++) q.push(SY.charAt((Math.random() * SY.length) | 0));
			seq.push(q);
			if (c === ' ') {
				e.textContent = ' ';
				node.appendChild(e);
				word = null;
			} else {
				/* words stay whole while scrambled, so lines break exactly where the final text does */
				if (!word) {
					word = document.createElement('span');
					word.className = 'dc-w';
					node.appendChild(word);
				}
				e.className = 'dc-n';
				e.textContent = ANY.charAt((Math.random() * ANY.length) | 0);
				word.appendChild(e);
			}
			sp.push(e);
		}
		/* time only counts frames actually shown (at most 34ms each), so a busy main thread pauses the decode instead of skipping it */
		var el = -(delay || 0),
			prev = 0,
			win = 0.3,
			tick = 0;
		(function step(now) {
			el += prev ? Math.min(34, now - prev) : 0;
			prev = now;
			var k = Math.max(0, Math.min(1, el / ms)),
				flick = now - tick > 45;
			if (flick) tick = now;
			for (var i = 0; i < n; i++) {
				var c = fin.charAt(i),
					e = sp[i];
				if (c === ' ') continue;
				var t = (k - st[i]) / win;
				if (t >= 1) {
					if (e.className !== 'dc-k') {
						e.className = 'dc-k';
						e.textContent = c;
					}
				} else if (t >= 0) {
					var q = seq[i];
					e.className = 'dc-u';
					e.textContent = q[Math.min(q.length - 1, (t * q.length) | 0)];
				} else if (flick) e.textContent = ANY.charAt((Math.random() * ANY.length) | 0);
			}
			if (k < 1) requestAnimationFrame(step);
			else {
				node.textContent = fin;
				if (done) done();
			}
		})(performance.now());
	}

	/* each service opens on its own full-screen background, drawn on one canvas at ~30fps:
	   web design: code rain · seo: keyword hyperspace · marketing: rising reactions · lead gen: a radar finding prospects
	   advertising: an LED billboard · branding: construction geometry · apps: an icon grid with notifications
	   ecommerce: a barcode wall with a scanner beam · videography: running film strips */
	function codeScreen() {
		if (reduce) return null;
		var cv = document.createElement('canvas'),
			cx = cv.getContext('2d');
		if (!cx) return null;
		cv.className = 'flm-rain';
		cv.setAttribute('aria-hidden', 'true');
		sec.querySelector('.flm-pin').insertBefore(cv, stage);
		var R = '#FF0000',
			BG = '#0A0C00',
			F = "'IBM Plex Mono', ui-monospace, monospace",
			rnd = Math.random,
			pick = function (a) {
				return a[(rnd() * a.length) | 0];
			},
			dpr = Math.min(devicePixelRatio || 1, 2),
			W = 0,
			H = 0,
			mob = false,
			S = {};
		function wipe(a) {
			cx.fillStyle = a == null ? BG : 'rgba(10,12,0,' + a + ')';
			cx.fillRect(0, 0, W, H);
		}
		function rr(x, y, w, h, r) {
			cx.beginPath();
			cx.moveTo(x + r, y);
			cx.arcTo(x + w, y, x + w, y + h, r);
			cx.arcTo(x + w, y + h, x, y + h, r);
			cx.arcTo(x, y + h, x, y, r);
			cx.arcTo(x, y, x + w, y, r);
			cx.closePath();
		}
		var E = {
			/* ---- web design: code rain ---- */
			'web-design': {
				init: function () {
					var G = '<>/{}[]=;:.#ABCDEFabcdef0123456789';
					S.G = G;
					S.fs = mob ? 13 : 16;
					S.cols = Math.ceil(W / S.fs);
					S.d = [];
					S.v = [];
					for (var i = 0; i < S.cols; i++) {
						S.d.push(rnd() * (H / S.fs) * 1.2 - (H / S.fs) * 0.2);
						S.v.push(0.7 + rnd() * 0.8);
					}
					wipe();
				},
				frame: function () {
					wipe(0.075);
					cx.font = S.fs + 'px ' + F;
					for (var i = 0; i < S.cols; i++) {
						var y = S.d[i] * S.fs;
						if (y > 0) {
							cx.fillStyle = 'rgba(255,0,0,.9)';
							cx.fillText(pick(S.G), i * S.fs, y - S.fs);
							if (rnd() < 0.25) cx.fillText(pick(S.G), i * S.fs, y - S.fs * ((2 + rnd() * 8) | 0));
							cx.fillStyle = rnd() < 0.08 ? R : '#fff';
							cx.fillText(pick(S.G), i * S.fs, y);
						}
						S.d[i] += S.v[i];
						if (y > H && rnd() > 0.9) {
							S.d[i] = rnd() * -20;
							S.v[i] = 0.6 + rnd() * 0.9;
						}
					}
				},
			},
			/* ---- seo: keyword hyperspace; searches fly toward you, the ones you rank for flash red with their volume ---- */
			'search-engine-optimization': {
				init: function () {
					var Q = ['best coffee near me', 'plumber open now', 'dentist in brooklyn', 'how to rank on google', 'roof repair cost', 'seo agency near me', 'yoga classes tonight', 'web designer miami', 'car accident lawyer', 'best tacos austin', 'hvac repair today', 'wedding photographer', 'pizza delivery', 'kitchen remodel ideas', 'emergency vet', 'cheap flights lisbon', 'personal trainer near me', 'how much is a website'];
					S.nw = function (z) {
						return { x: (rnd() - 0.5) * 2.4, y: (rnd() - 0.5) * 2.4, z: z || 1 + rnd() * 0.2, q: pick(Q), hot: rnd() < 0.14, v: ((rnd() * 40 + 2) | 0) + 'K/mo' };
					};
					S.s = [];
					for (var i = 0; i < (mob ? 40 : 80); i++) S.s.push(S.nw(0.05 + rnd()));
				},
				frame: function (dt) {
					wipe();
					var big = mob ? 30 : 52;
					S.s.forEach(function (s, i) {
						s.z -= dt * 0.00018;
						if (s.z < 0.05) S.s[i] = s = S.nw(1.2);
						var k = 0.5 / s.z,
							x = W / 2 + s.x * W * k * 0.5,
							y = H / 2 + s.y * H * k * 0.5,
							fs = Math.min(big, (mob ? 7 : 9) * k),
							al = Math.min(1, (1.2 - s.z) * 1.6);
						if (x < -500 || x > W + 200 || y < -60 || y > H + 60) return;
						cx.font = (s.hot ? '700 ' : '') + fs + 'px ' + F;
						cx.fillStyle = s.hot ? 'rgba(255,0,0,' + al + ')' : 'rgba(255,255,255,' + al * 0.7 + ')';
						cx.fillText(s.q, x, y);
						if (s.hot && fs > 16) {
							cx.font = fs * 0.45 + 'px ' + F;
							cx.fillStyle = 'rgba(255,255,255,' + al + ')';
							cx.fillText('#1 · ' + s.v, x, y + fs * 0.7);
						}
					});
				},
			},
			/* ---- marketing: likes, comments and follows rising up the screen ---- */
			marketing: {
				init: function () {
					/* start with the screen already full, so it never builds up from the bottom */
					S.p = [];
					for (var i = 0; i < (mob ? 40 : 100); i++) S.p.push({ x: rnd() * W, y: rnd() * H, v: 0.6 + rnd() * 1.6, s: rnd() * 6, k: (rnd() * 5) | 0, t: pick(['♥ 2.4k', '+ Follow', 'Love this', '♥ 812', '@you', 'Shared', '♥ 14k', 'Saved', 'Wow']) });
					wipe();
				},
				frame: function (dt) {
					wipe();
					if (S.p.length < (mob ? 50 : 120) && rnd() < 0.9)
						S.p.push({ x: rnd() * W, y: H + 30, v: 0.6 + rnd() * 1.6, s: rnd() * 6, k: (rnd() * 5) | 0, t: pick(['♥ 2.4k', '+ Follow', 'Love this', '♥ 812', '@you', 'Shared', '♥ 14k', 'Saved', 'Wow']) });
					cx.font = (mob ? 11 : 13) + 'px ' + F;
					S.p = S.p.filter(function (q) {
						q.y -= (q.v * dt) / 16;
						q.s += dt / 400;
						var x = q.x + Math.sin(q.s) * 14,
							a = Math.min(1, (H - q.y) / 200) * Math.max(0, Math.min(1, q.y / (H * 0.12)));
						if (q.k < 2) {
							cx.fillStyle = 'rgba(255,0,0,' + a + ')';
							cx.font = (q.k ? 26 : 16) + 'px ' + F;
							cx.fillText('♥', x, q.y);
							cx.font = (mob ? 11 : 13) + 'px ' + F;
						} else {
							var w = cx.measureText(q.t).width + 20;
							rr(x, q.y - 16, w, 26, 13);
							cx.fillStyle = q.k === 4 ? 'rgba(255,0,0,' + a * 0.9 + ')' : 'rgba(255,255,255,' + a * 0.12 + ')';
							cx.fill();
							cx.strokeStyle = 'rgba(255,255,255,' + a * 0.35 + ')';
							cx.stroke();
							cx.fillStyle = 'rgba(255,255,255,' + a + ')';
							cx.fillText(q.t, x + 10, q.y + 2);
						}
						return q.y > -40;
					});
				},
			},
			/* ---- lead gen: a radar sweep finds prospects; the qualified ones lock on in red ---- */
			'lead-generation': {
				init: function () {
					S.c = { x: W * (mob ? 0.5 : 0.66), y: H * (mob ? 0.6 : 0.52) };
					S.R = Math.hypot(Math.max(S.c.x, W - S.c.x), Math.max(S.c.y, H - S.c.y));
					S.a = 0;
					S.b = [];
					for (var i = 0; i < (mob ? 34 : 70); i++) S.b.push(blip());
					function blip() {
						return { a: rnd() * Math.PI * 2, d: 0.12 + rnd() * 0.85, lit: 0, hot: rnd() < 0.22, s: 70 + ((rnd() * 29) | 0) };
					}
					S.blip = blip;
				},
				frame: function (dt) {
					wipe();
					var c = S.c,
						Rr = S.R,
						TAU = Math.PI * 2,
						pa = S.a;
					S.a = (S.a + dt * 0.0011) % TAU;
					cx.lineWidth = 1;
					for (var k = 1; k <= 9; k++) {
						cx.strokeStyle = 'rgba(255,255,255,' + (k % 3 ? 0.16 : 0.32) + ')';
						cx.beginPath();
						cx.arc(c.x, c.y, (Rr * k) / 9, 0, TAU);
						cx.stroke();
					}
					cx.strokeStyle = 'rgba(255,255,255,.16)';
					for (var q = 0; q < 12; q++) {
						var qa = (q / 12) * TAU;
						cx.beginPath();
						cx.moveTo(c.x, c.y);
						cx.lineTo(c.x + Math.cos(qa) * Rr, c.y + Math.sin(qa) * Rr);
						cx.stroke();
					}
					/* the sweep: a fading wedge behind a bright leading edge */
					for (var w = 0; w < 40; w++) {
						var a0 = S.a - (w + 1) * 0.02;
						cx.fillStyle = 'rgba(255,0,0,' + 0.42 * (1 - w / 40) + ')';
						cx.beginPath();
						cx.moveTo(c.x, c.y);
						cx.arc(c.x, c.y, Rr, a0, a0 + 0.021);
						cx.closePath();
						cx.fill();
					}
					cx.strokeStyle = R;
					cx.lineWidth = 2;
					cx.beginPath();
					cx.moveTo(c.x, c.y);
					cx.lineTo(c.x + Math.cos(S.a) * Rr, c.y + Math.sin(S.a) * Rr);
					cx.stroke();
					cx.lineWidth = 1;
					cx.font = '11px ' + F;
					S.b.forEach(function (b, i) {
						var crossed = pa <= S.a ? b.a > pa && b.a <= S.a : b.a > pa || b.a <= S.a;
						if (crossed) b.lit = 1;
						b.lit = Math.max(0, b.lit - dt / 5200);
						var x = c.x + Math.cos(b.a) * b.d * Rr,
							y = c.y + Math.sin(b.a) * b.d * Rr,
							A = b.lit;
						if (A <= 0) return;
						if (b.hot) {
							cx.strokeStyle = 'rgba(255,0,0,' + A + ')';
							cx.strokeRect(x - 11, y - 11, 22, 22);
							cx.fillStyle = 'rgba(255,0,0,' + A + ')';
							cx.beginPath();
							cx.arc(x, y, 5, 0, 7);
							cx.fill();
							cx.fillStyle = 'rgba(255,255,255,' + A + ')';
							cx.fillText('Qualified lead · ' + b.s, x + 16, y + 4);
						} else {
							cx.fillStyle = 'rgba(255,255,255,' + A + ')';
							cx.beginPath();
							cx.arc(x, y, 4, 0, 7);
							cx.fill();
						}
						if (A < 0.05 && rnd() < 0.3) S.b[i] = S.blip();
					});
				},
			},
			/* ---- advertising: the whole screen is an LED billboard running an ad ---- */
			advertising: {
				init: function () {
					S.g = mob ? 9 : 12;
					S.cols = Math.ceil(W / S.g);
					S.rows = Math.ceil(H / S.g);
					var msg = '  WAKE UP BETTER  ·  1.2M VIEWS  ·  SHOP NOW  ·  ',
						oc = document.createElement('canvas'),
						o = oc.getContext('2d'),
						fh = Math.round(S.rows * 0.42);
					o.font = '700 ' + fh + 'px ' + F;
					S.tw = Math.ceil(o.measureText(msg).width);
					oc.width = S.tw;
					oc.height = S.rows;
					o.font = '700 ' + fh + 'px ' + F;
					o.fillStyle = '#fff';
					o.textBaseline = 'middle';
					o.fillText(msg, 0, S.rows / 2);
					S.px = o.getImageData(0, 0, S.tw, S.rows).data;
					S.off = 0;
				},
				frame: function (dt) {
					wipe();
					S.off = (S.off + dt / 45) % S.tw;
					var g = S.g,
						r = g * 0.32,
						o = S.off | 0,
						flick = rnd();
					for (var y = 0; y < S.rows; y++)
						for (var x = 0; x < S.cols; x++) {
							var sx = (x + o) % S.tw,
								on = S.px[(y * S.tw + sx) * 4 + 3] > 120;
							cx.fillStyle = on ? (flick < 0.04 ? '#fff' : R) : 'rgba(255,255,255,.07)';
							cx.fillRect(x * g + g / 2 - r, y * g + g / 2 - r, r * 2, r * 2);
						}
				},
			},
			/* ---- branding: compass construction: circles, arcs and guides drawing and undrawing ---- */
			'brand-creation': {
				init: function () {
					S.t = 0;
				},
				frame: function (dt) {
					wipe();
					S.t += dt / 1000;
					var t = S.t,
						cxp = W * (mob ? 0.5 : 0.68),
						cyp = H * 0.52,
						M = Math.min(W, H);
					cx.lineWidth = 1;
					cx.strokeStyle = 'rgba(255,255,255,.14)';
					for (var x = 0; x < W; x += M / 12) {
						cx.beginPath();
						cx.moveTo(x, 0);
						cx.lineTo(x, H);
						cx.stroke();
					}
					for (var y = 0; y < H; y += M / 12) {
						cx.beginPath();
						cx.moveTo(0, y);
						cx.lineTo(W, y);
						cx.stroke();
					}
					[0.42, 0.33, 0.2, 0.12].forEach(function (k, i) {
						var p = (Math.sin(t * 0.6 + i * 1.3) + 1) / 2,
							st = t * (i % 2 ? -0.3 : 0.2) + i;
						cx.strokeStyle = i === 1 ? R : 'rgba(255,255,255,.7)';
						cx.lineWidth = i === 1 ? 3 : 1.5;
						cx.setLineDash(i === 0 ? [4, 6] : []);
						cx.beginPath();
						cx.arc(cxp, cyp, M * k, st, st + Math.PI * 2 * (0.15 + p * 0.85));
						cx.stroke();
					});
					cx.setLineDash([]);
					/* protractor ticks around the outer ring */
					for (var a = 0; a < 72; a++) {
						var an = (a / 72) * Math.PI * 2 + t * 0.05,
							l = a % 6 ? 6 : 14;
						cx.strokeStyle = 'rgba(255,255,255,' + (a % 6 ? 0.2 : 0.5) + ')';
						cx.beginPath();
						cx.moveTo(cxp + Math.cos(an) * M * 0.46, cyp + Math.sin(an) * M * 0.46);
						cx.lineTo(cxp + Math.cos(an) * (M * 0.46 + l), cyp + Math.sin(an) * (M * 0.46 + l));
						cx.stroke();
					}
					/* diagonals and a rotating radius with its measurement */
					var ra = t * 0.4;
					cx.strokeStyle = 'rgba(255,255,255,.4)';
					cx.beginPath();
					cx.moveTo(cxp - M * 0.5, cyp - M * 0.5);
					cx.lineTo(cxp + M * 0.5, cyp + M * 0.5);
					cx.moveTo(cxp + M * 0.5, cyp - M * 0.5);
					cx.lineTo(cxp - M * 0.5, cyp + M * 0.5);
					cx.stroke();
					cx.strokeStyle = R;
					cx.beginPath();
					cx.moveTo(cxp, cyp);
					cx.lineTo(cxp + Math.cos(ra) * M * 0.33, cyp + Math.sin(ra) * M * 0.33);
					cx.stroke();
					cx.fillStyle = R;
					cx.font = '12px ' + F;
					cx.fillText('r = ' + Math.round(M * 0.33) + ' · ' + ((((ra * 180) / Math.PI) % 360) | 0) + '°', cxp + Math.cos(ra) * M * 0.35, cyp + Math.sin(ra) * M * 0.35);
				},
			},
			/* ---- app development: a home screen of app icons; notifications and taps light them up ---- */
			'app-development': {
				init: function () {
					S.c = mob ? 58 : 76;
					S.cells = [];
					for (var y = 0; y < H + S.c; y += S.c) for (var x = 0; x < W + S.c; x += S.c) S.cells.push({ x: x, y: y, on: 0, b: 0, n: 0, r: 0 });
					S.off = 0;
				},
				frame: function (dt) {
					wipe();
					S.off = (S.off + dt / 60) % S.c;
					var s = S.c * 0.62,
						pad = (S.c - s) / 2;
					for (var i = 0; i < 3; i++)
						if (rnd() < 0.35) {
							var c = pick(S.cells),
								k = rnd();
							if (k < 0.4) c.on = 1;
							else if (k < 0.75) {
								c.b = 1;
								c.n = 1 + ((rnd() * 9) | 0);
							} else c.r = 0.01;
						}
					S.cells.forEach(function (c) {
						var x = c.x + pad,
							y = c.y + pad - S.off;
						c.on = Math.max(0, c.on - dt / 1800);
						rr(x, y, s, s, s * 0.24);
						cx.fillStyle = c.on > 0.02 ? 'rgba(255,255,255,' + c.on * 0.22 + ')' : 'rgba(255,255,255,.025)';
						cx.fill();
						cx.strokeStyle = 'rgba(255,255,255,.12)';
						cx.stroke();
						if (c.b > 0) {
							c.b = Math.max(0, c.b - dt / 4000);
							cx.fillStyle = 'rgba(255,0,0,' + Math.min(1, c.b * 2) + ')';
							cx.beginPath();
							cx.arc(x + s, y, 9, 0, 7);
							cx.fill();
							cx.fillStyle = 'rgba(255,255,255,' + Math.min(1, c.b * 2) + ')';
							cx.font = '700 10px ' + F;
							cx.fillText(c.n, x + s - 3, y + 4);
						}
						if (c.r > 0) {
							c.r += dt / 600;
							cx.strokeStyle = 'rgba(255,0,0,' + (1 - c.r) + ')';
							cx.beginPath();
							cx.arc(x + s / 2, y + s / 2, s * 0.2 + c.r * s * 0.6, 0, 7);
							cx.stroke();
							if (c.r >= 1) c.r = 0;
						}
					});
				},
			},
			/* ---- ecommerce: a wall of product barcodes; a red scanner beam sweeps across and rings up each one it passes ---- */
			ecommerce: {
				init: function () {
					S.rh = mob ? 64 : 84;
					S.bh = mob ? 30 : 42;
					S.cw = mob ? 120 : 160;
					S.rows = [];
					for (var y = 70, i = 0; y < H; y += S.rh, i++) {
						var bars = [];
						for (var k = 0; k < 97; k++) bars.push(1 + ((rnd() * 3) | 0));
						S.rows.push({ y: y, o: rnd() * 400, v: (i % 2 ? 1 : -1) * (0.5 + rnd() * 0.9), bars: bars });
					}
					S.bx = 0;
					S.sold = 0;
				},
				frame: function (dt) {
					wipe();
					var cw = S.cw,
						bh = S.bh,
						fs = mob ? 10 : 12;
					S.bx = (S.bx + dt * (mob ? 0.22 : 0.32)) % (W + 160);
					var bx = S.bx - 80;
					cx.font = fs + 'px ' + F;
					S.rows.forEach(function (R, ri) {
						R.o += (R.v * dt) / 16;
						var x = -(((R.o % cw) + cw) % cw),
							n = Math.floor(R.o / cw);
						for (; x < W; x += cw, n--) {
							var id = Math.abs(n * 31 + ri * 7),
								sc = Math.abs(x + cw * 0.36 - bx) < cw * 0.55,
								bw = cw * 0.72,
								bars = 24,
								step = bw / bars;
							cx.fillStyle = sc ? '#fff' : 'rgba(255,255,255,.32)';
							for (var k = 0; k < bars; k++) cx.fillRect(x + k * step, R.y, R.bars[(id + k * 5) % 97] * (step / 3.2), bh);
							cx.fillStyle = sc ? R : 'rgba(255,255,255,.3)';
							cx.fillText(sc ? '$' + (18 + ((id * 37) % 280)) + '.00  ✓' : '0 ' + (40000 + ((id * 7919) % 59999)) + ' ' + (10000 + ((id * 104729) % 89999)), x, R.y + bh + fs + 4);
						}
					});
					/* the scanner beam */
					cx.fillStyle = 'rgba(255,0,0,.16)';
					cx.fillRect(bx - 18, 0, 36, H);
					cx.fillStyle = 'rgba(255,0,0,.35)';
					cx.fillRect(bx - 5, 0, 10, H);
					cx.fillStyle = R;
					cx.fillRect(bx - 1, 0, 2, H);
				},
			},
			/* ---- videography: film strips running through the frame with flash frames ---- */
			videography: {
				init: function () {
					var sw = mob ? 96 : 132;
					S.st = [];
					for (var x = -20; x < W; x += sw + (mob ? 14 : 26)) S.st.push({ x: x, w: sw, off: rnd() * 400, v: (0.6 + rnd() * 1.2) * (S.st.length % 2 ? 1 : -1), f: [] });
					S.fh = sw * 0.72;
				},
				frame: function (dt) {
					wipe();
					var fh = S.fh;
					S.st.forEach(function (s, si) {
						s.off += (s.v * dt) / 16;
						cx.fillStyle = 'rgba(255,255,255,.06)';
						cx.fillRect(s.x, 0, s.w, H);
						var o = ((s.off % (fh + 10)) + fh + 10) % (fh + 10);
						for (var y = o - fh - 10, k = 0; y < H; y += fh + 10, k++) {
							var id = Math.floor((s.off - y) / (fh + 10)) + si * 31,
								flash = (id * 7919) % 23 === 0;
							cx.fillStyle = flash ? 'rgba(255,0,0,.85)' : 'rgba(255,255,255,.05)';
							cx.fillRect(s.x + 16, y, s.w - 32, fh);
							cx.strokeStyle = 'rgba(255,255,255,.18)';
							cx.strokeRect(s.x + 16, y, s.w - 32, fh);
							cx.fillStyle = 'rgba(255,255,255,.35)';
							cx.font = '10px ' + F;
							cx.fillText(('000' + (((id % 999) + 999) % 999)).slice(-3), s.x + 22, y + 14);
						}
						/* sprocket holes */
						cx.fillStyle = BG;
						var ho = ((s.off % 18) + 18) % 18;
						for (var hy = ho - 18; hy < H; hy += 18) {
							cx.fillRect(s.x + 4, hy, 7, 9);
							cx.fillRect(s.x + s.w - 11, hy, 7, 9);
						}
					});
					/* grain */
					cx.fillStyle = 'rgba(255,255,255,.18)';
					for (var g = 0; g < 120; g++) cx.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
				},
			},
		};
		var D = E[sec.getAttribute('data-film')] || E['web-design'],
			last = 0,
			prev = 0;
		function fit() {
			W = cv.clientWidth;
			H = cv.clientHeight;
			mob = W < 600;
			cv.width = W * dpr;
			cv.height = H * dpr;
			cx.setTransform(dpr, 0, 0, dpr, 0, 0);
			S = {};
			wipe();
			D.init();
		}
		fit();
		addEventListener('resize', fit);
		(function loop(now) {
			requestAnimationFrame(loop);
			if (now - last < 33 || cv.style.opacity === '0') return;
			var dt = Math.min(50, prev ? now - prev : 33);
			prev = last = now;
			D.frame(dt, now);
		})(0);
		return cv;
	}

	/* the case-file label counts while its title deciphers */
	function decipherAll(root, ms) {
		var cnt = root.querySelector('[data-dc-count]');
		[].forEach.call(root.querySelectorAll('[data-dc]'), function (n, i) {
			/* every line scrambles at once (no flash of the real text); later lines just start cracking a beat later */
			decipher(n, ms + n.textContent.length * 4, null, i * 90);
		});
		if (cnt && !reduce) {
			var fin = cnt.textContent,
				ce = 0,
				cp = 0,
				dur = ms;
			(function c(now) {
				ce += cp ? Math.min(34, now - cp) : 0;
				cp = now;
				var k = Math.min(1, ce / dur);
				cnt.textContent = k < 1 ? 'Decrypting ' + fin.replace(/^Case file /i, 'file ') + ' · ' + Math.round(k * 100) + '%' : fin;
				if (k < 1) requestAnimationFrame(c);
			})(performance.now());
		}
	}

	window.FLFILM = { decipher: decipher, decipherAll: decipherAll, rain: codeScreen(), booted: !reduce && !!big };
	if (window.FLFILM.booted) decipherAll(big, 1100);
})();
