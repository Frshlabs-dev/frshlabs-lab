/* FrshLabs · specimens come alive on hover (decision 273).
   Each FrshLabs Table tile carries its specimen as an indexable SVG image; hovering or focusing the tile runs the
   original specimen drawing live on a canvas over it, and stops when the pointer leaves. */
(function () {
	var tiles = [].slice.call(document.querySelectorAll('#audits .pt-el, .mega .mg-t[data-k]'));
	if (!tiles.length) return;
	if ((matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm'))) return;
	var R = Math.random,
		PI = Math.PI,
		W = 'rgba(255,255,255,',
		RD = 'rgba(255,0,0,',
		cl = function (v, a, b) {
			a = a == null ? 0 : a;
			b = b == null ? 1 : b;
			return Math.max(a, Math.min(b, v));
		},
		ease = function (k) {
			return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
		},
		rr = function (x, a, b, w, h, r) {
			x.beginPath();
			x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h);
		};
	var F = {
		voice(x, w, h, t) {
			const cx = w * 0.5,
				cy = h * 0.5;
			for (let i = 0; i < 7; i++) {
				const a = (t * 0.35 + i / 7) % 1;
				x.strokeStyle = (i % 3 ? W : RD) + (1 - a) * 0.8 + ')';
				x.lineWidth = 1.2;
				x.beginPath();
				x.arc(cx, cy, a * Math.max(w, h) * 0.55, 0, 7);
				x.stroke();
			}
			x.fillStyle = '#FF0000';
			x.beginPath();
			x.arc(cx, cy, 5, 0, 7);
			x.fill();
		},
		funnel(x, w, h, t, s) {
			const top = 4,
				bot = h - 4,
				hw = (y) => Math.min(w, h * 1.6) * (0.36 - 0.28 * cl((y - top) / (bot - top)));
			x.strokeStyle = W + '.25)';
			x.beginPath();
			x.moveTo(w / 2 - hw(top), top);
			x.lineTo(w / 2 - hw(bot), bot);
			x.moveTo(w / 2 + hw(top), top);
			x.lineTo(w / 2 + hw(bot), bot);
			x.stroke();
			s.p = s.p || [];
			if (s.p.length < 60) s.p.push({ y: top - R() * 20, v: 0.5 + R() * 1.2, o: R() - 0.5 });
			for (const p of s.p) {
				p.y += p.v * (h / 150);
				const a = hw(p.y),
					px = w / 2 + p.o * 2 * (a - 2);
				x.fillStyle = p.y > bot - 12 ? '#FF0000' : W + '.85)';
				x.fillRect(px, p.y, 2, 2);
				if (p.y > bot) {
					p.y = top - R() * 20;
					p.o = R() - 0.5;
				}
			}
		},
		seo(x, w, h, t) {
			const n = 7,
				bw = (w / n) * 0.5;
			let L;
			for (let i = 0; i < n; i++) {
				const g = (i + 1) / n,
					v = h * 0.1 + h * 0.55 * g * (0.8 + 0.2 * Math.sin(t * 1.4 + i * 0.7)),
					X = w * 0.12 + i * ((w * 0.76) / (n - 1));
				x.fillStyle = i === n - 1 ? '#FF0000' : W + (0.12 + g * 0.4) + ')';
				x.fillRect(X - bw / 2, h - 6 - v, bw, v);
				L = [X, h - 6 - v];
			}
			x.fillStyle = '#fff';
			x.font = '600 11px Unbounded';
			x.textAlign = 'center';
			x.fillText('#1', L[0], L[1] - 5);
			x.textAlign = 'left';
		},
		web(x, w, h, t) {
			const s = Math.min(w, h * 1.5),
				ox = (w - s) / 2,
				B = [
					[0.1, 0.08, 0.8, 0.12],
					[0.1, 0.26, 0.8, 0.28],
					[0.1, 0.6, 0.24, 0.18],
					[0.38, 0.6, 0.24, 0.18],
					[0.66, 0.6, 0.24, 0.18],
				],
				p = (t * 0.3) % 1.6;
			B.forEach((b, i) => {
				const k = cl((p - i * 0.1) * 4);
				x.globalAlpha = k;
				x.fillStyle = i === 1 ? RD + '.25)' : W + '.06)';
				x.strokeStyle = W + '.35)';
				x.setLineDash(i === 1 ? [] : [3, 3]);
				rr(x, ox + b[0] * s, b[1] * h + (1 - k) * 10, b[2] * s, b[3] * h, 3);
				x.fill();
				x.stroke();
				x.setLineDash([]);
				x.globalAlpha = 1;
			});
		},
		billboard(x, w, h, t, s) {
			/* advertising: a billboard; impressions rise toward it and the headline bar fills as they land */
			const bw = Math.min(w * 0.8, h * 1.4),
				bh = bw * 0.52,
				X = w / 2 - bw / 2,
				Y = h * 0.42 - bh / 2;
			x.strokeStyle = W + '.85)';
			x.lineWidth = 1.5;
			x.strokeRect(X, Y, bw, bh);
			x.beginPath();
			x.moveTo(w / 2, Y + bh);
			x.lineTo(w / 2, Math.min(h - 4, Y + bh + bh * 0.6));
			x.stroke();
			const fill = (t * 0.35) % 1;
			x.fillStyle = RD + '1)';
			x.fillRect(X + bw * 0.08, Y + bh * 0.16, bw * 0.5 * (0.2 + 0.8 * fill), bh * 0.16);
			x.fillStyle = W + '.5)';
			x.fillRect(X + bw * 0.08, Y + bh * 0.44, bw * 0.76, bh * 0.07);
			x.fillRect(X + bw * 0.08, Y + bh * 0.6, bw * 0.58, bh * 0.07);
			s.p = s.p || [];
			if (s.p.length < 26) s.p.push({ x: X + R() * bw, y: h + R() * 30, v: 0.4 + R() * 0.8 });
			for (const p of s.p) {
				p.y -= p.v;
				if (p.y < Y + bh) {
					p.y = h + R() * 20;
					p.x = X + R() * bw;
				}
				x.fillStyle = p.v > 1 ? RD + '.9)' : W + '.7)';
				x.beginPath();
				x.arc(p.x, p.y, 1.8, 0, 7);
				x.fill();
			}
		},
		reel(x, w, h, t) {
			/* videography: a reel turning beside a recording frame with a blinking rec light and a scrubbing playhead */
			const r = Math.min(w * 0.24, h * 0.36),
				cx = w * 0.34,
				cy = h / 2;
			x.strokeStyle = W + '.85)';
			x.lineWidth = 1.5;
			x.beginPath();
			x.arc(cx, cy, r, 0, 7);
			x.stroke();
			x.fillStyle = W + '.75)';
			for (let i = 0; i < 4; i++) {
				const a = t * 1.6 + (i * PI) / 2;
				x.beginPath();
				x.arc(cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, r * 0.2, 0, 7);
				x.fill();
			}
			x.fillStyle = '#FF0000';
			x.beginPath();
			x.arc(cx, cy, r * 0.1, 0, 7);
			x.fill();
			const fw = r * 1.3,
				fh = r * 1.15,
				fx = cx + r * 1.35,
				fy = cy - fh / 2;
			x.strokeRect(fx, fy, fw, fh);
			if (Math.sin(t * 5) > 0) {
				x.beginPath();
				x.arc(fx + fw - 4, fy - 7, 3, 0, 7);
				x.fill();
			}
			x.fillStyle = RD + '1)';
			x.fillRect(fx + 6, fy + fh - 10, (fw - 12) * ((t * 0.25) % 1), 3);
		},
		blob(x, w, h, t) {
			const cx = w / 2,
				cy = h / 2,
				R0 = Math.min(w, h) * 0.3;
			x.fillStyle = '#FF0000';
			x.beginPath();
			for (let i = 0; i <= 80; i++) {
				const a = (i / 80) * 2 * PI,
					r = R0 * (1 + 0.13 * Math.sin(3 * a + t * 1.3) + 0.08 * Math.sin(5 * a - t * 1.7));
				i ? x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
			}
			x.fill();
		},
		app(x, w, h, t) {
			const ph = Math.max(24, Math.min(h - 16, w * 1.6)),
				pw = ph * 0.52,
				X = w / 2 - pw / 2,
				Y = h / 2 - ph / 2,
				rh = ph / 4.5,
				P = 7 * rh * 1.25;
			x.save();
			rr(x, X, Y, pw, ph, 8);
			x.clip();
			for (let i = 0; i < 7; i++) {
				const y = Y + ((((i * rh * 1.25 - t * 28) % P) + P) % P) - rh / 2;
				x.fillStyle = i % 3 ? W + '.15)' : RD + '.6)';
				rr(x, X + 4, y, pw - 8, rh, 3);
				x.fill();
			}
			x.restore();
			x.strokeStyle = '#fff';
			x.lineWidth = 1.3;
			rr(x, X, Y, pw, ph, 8);
			x.stroke();
		},
		cart(x, w, h, t, s) {
			if (!s.c)
				s.c = {
					items: [],
					cx: 0,
					st: 'fill',
					tm: 0,
					n: 0,
					val: 0,
					pt: t,
					ord: 1040 + Math.floor(R() * 40),
					pops: [],
					wr: 0,
					flash: 0,
				};
			const S = s.c,
				dt = Math.min(0.05, Math.max(0, t - S.pt));
			S.pt = t;
			const small = h < 95,
				k = Math.max(0.42, Math.min(1.7, Math.min(w / 230, h / (small ? 120 : 150))));
			const cw = 118 * k,
				bh = 54 * k,
				base = w / 2 - cw / 2 + 10 * k,
				floor = small ? h - 10 * k : h > 300 ? h * 0.7 : h - 24 * k,
				wr = 7 * k,
				bot = floor - wr * 2 - 8 * k,
				top = bot - bh;
			const SL = [
				[0.06, 0],
				[0.38, 0],
				[0.68, 0],
				[0.2, 1],
				[0.52, 1],
			];
			const KIND = ['box', 'bottle', 'bag', 'box', 'can'];
			S.tm += dt;
			if (S.st === 'fill' && S.tm > 0.6) {
				S.tm = 0;
				if (S.n < 5) {
					const i = S.n++,
						v = 14 + Math.floor(R() * 36),
						sz = (i < 3 ? 30 : 26) * k;
					S.val += v;
					S.items.push({
						i,
						kind: KIND[(i + S.ord) % 5],
						x: base + SL[i][0] * cw,
						y: -40 * k,
						vy: 0,
						s: sz,
						red: (i + S.ord) % 3 === 0,
						rest: bot - 2 * k - SL[i][1] * 20 * k,
						v,
						landed: 0,
					});
				} else {
					S.st = 'go';
					S.tm = 0;
				}
			}
			if (S.st === 'go') {
				S.cx += dt * (0.25 + S.tm * 2.4);
				if (S.cx > 1.3) {
					S.st = 'in';
					S.cx = -1.3;
					S.items = [];
					S.n = 0;
					S.val = 0;
					S.ord++;
					S.pops = [];
				}
			}
			if (S.st === 'in') {
				S.cx += dt * 1.6;
				if (S.cx >= 0) {
					S.cx = 0;
					S.st = 'fill';
					S.tm = 0;
				}
			}
			const ox = S.cx * w,
				mv = S.st !== 'fill';
			S.wr += mv ? (dt * (0.25 + S.tm * 2.4) * w) / wr : 0;
			/* floor */
			x.strokeStyle = W + '.18)';
			x.setLineDash([2, 6]);
			x.beginPath();
			x.moveTo(0, floor + 0.5);
			x.lineTo(w, floor + 0.5);
			x.stroke();
			x.setLineDash([]);
			x.save();
			x.translate(ox, 0);
			/* speed lines */
			if (mv && S.st === 'go') {
				x.strokeStyle = RD + '.6)';
				x.lineWidth = 1.5 * k;
				for (let i = 0; i < 3; i++) {
					const y = top + bh * (0.25 + i * 0.28),
						L = (18 + i * 8) * k * Math.min(1, S.tm * 2);
					x.beginPath();
					x.moveTo(base - 30 * k - L, y);
					x.lineTo(base - 30 * k, y);
					x.stroke();
				}
				x.lineWidth = 1;
			}
			/* items (behind rim front) */
			S.items.forEach((it) => {
				if (!it.landed) {
					it.vy += 1400 * k * dt;
					it.y += it.vy * dt;
					if (it.y >= it.rest) {
						it.y = it.rest;
						if (it.vy > 260 * k) {
							it.vy *= -0.28;
						} else {
							it.vy = 0;
							it.landed = 1;
							if (!small) S.pops.push({ x: it.x + it.s / 2, y: top - 6 * k, a: 1, v: it.v });
						}
					}
				}
				const X = it.x,
					Y = it.y,
					z = it.s,
					fill = it.red ? '#FF0000' : '#F2F2F2',
					ink = it.red ? 'rgba(255,255,255,.85)' : 'rgba(20,20,16,.55)';
				x.lineWidth = 1;
				if (it.kind === 'box') {
					x.fillStyle = fill;
					rr(x, X, Y - z * 0.8, z, z * 0.8, 2 * k);
					x.fill();
					x.fillStyle = ink;
					x.fillRect(X + z * 0.42, Y - z * 0.8, z * 0.16, z * 0.8);
				} else if (it.kind === 'bottle') {
					x.fillStyle = fill;
					rr(x, X + z * 0.22, Y - z * 1.05, z * 0.56, z * 1.05, 5 * k);
					x.fill();
					x.fillStyle = it.red ? '#fff' : '#0A0C00';
					rr(x, X + z * 0.36, Y - z * 1.2, z * 0.28, z * 0.18, 2 * k);
					x.fill();
					x.fillStyle = ink;
					x.fillRect(X + z * 0.22, Y - z * 0.62, z * 0.56, z * 0.2);
				} else if (it.kind === 'bag') {
					x.fillStyle = fill;
					x.beginPath();
					x.moveTo(X + z * 0.08, Y - z * 0.78);
					x.lineTo(X + z * 0.92, Y - z * 0.78);
					x.lineTo(X + z, Y);
					x.lineTo(X, Y);
					x.closePath();
					x.fill();
					x.strokeStyle = fill;
					x.lineWidth = 2 * k;
					x.beginPath();
					x.arc(X + z / 2, Y - z * 0.78, z * 0.2, PI, 0);
					x.stroke();
					x.lineWidth = 1;
				} else {
					x.fillStyle = fill;
					rr(x, X + z * 0.15, Y - z * 0.9, z * 0.7, z * 0.9, 3 * k);
					x.fill();
					x.fillStyle = ink;
					x.fillRect(X + z * 0.15, Y - z * 0.72, z * 0.7, z * 0.08);
					x.fillRect(X + z * 0.15, Y - z * 0.25, z * 0.7, z * 0.08);
				}
			});
			/* basket: mesh */
			const bx0 = base,
				bx1 = base + cw,
				inset = 10 * k;
			x.save();
			x.beginPath();
			x.moveTo(bx0, top);
			x.lineTo(bx1, top);
			x.lineTo(bx1 - inset, bot);
			x.lineTo(bx0 + inset * 0.6, bot);
			x.closePath();
			x.fillStyle = 'rgba(18,19,9,.35)';
			x.fill();
			x.clip();
			x.strokeStyle = W + '.22)';
			x.lineWidth = 1;
			for (let i = 1; i < 9; i++) {
				const X = bx0 + (cw * i) / 9;
				x.beginPath();
				x.moveTo(X, top);
				x.lineTo(X - inset * 0.2 * (i / 9), bot);
				x.stroke();
			}
			for (let j = 1; j < 4; j++) {
				const Y = top + (bh * j) / 4;
				x.beginPath();
				x.moveTo(bx0, Y);
				x.lineTo(bx1, Y);
				x.stroke();
			}
			x.restore();
			x.strokeStyle = '#fff';
			x.lineWidth = 1.6 * k;
			x.lineJoin = 'round';
			x.beginPath();
			x.moveTo(bx0, top);
			x.lineTo(bx0 + inset * 0.6, bot);
			x.lineTo(bx1 - inset, bot);
			x.lineTo(bx1, top);
			x.stroke();
			x.lineWidth = 3 * k;
			x.beginPath();
			x.moveTo(bx0 - 2 * k, top);
			x.lineTo(bx1 + 2 * k, top);
			x.stroke();
			/* handle */
			x.lineWidth = 1.8 * k;
			x.beginPath();
			x.moveTo(bx0, top);
			x.lineTo(bx0 - 14 * k, top - 18 * k);
			x.stroke();
			x.strokeStyle = '#FF0000';
			x.lineWidth = 4 * k;
			x.lineCap = 'round';
			x.beginPath();
			x.moveTo(bx0 - 14 * k, top - 18 * k);
			x.lineTo(bx0 - 26 * k, top - 18 * k);
			x.stroke();
			x.lineCap = 'butt';
			/* chassis + wheels */
			x.strokeStyle = '#fff';
			x.lineWidth = 1.6 * k;
			const w1 = bx0 + 18 * k,
				w2 = bx1 - 20 * k,
				wy = floor - wr;
			x.beginPath();
			x.moveTo(bx0 + inset * 0.6, bot);
			x.lineTo(w1, wy);
			x.moveTo(bx1 - inset, bot);
			x.lineTo(w2, wy);
			x.moveTo(w1, wy - wr * 0.2);
			x.lineTo(w2, wy - wr * 0.2);
			x.stroke();
			[w1, w2].forEach((cx) => {
				x.fillStyle = '#0A0C00';
				x.beginPath();
				x.arc(cx, wy, wr, 0, 7);
				x.fill();
				x.strokeStyle = '#fff';
				x.lineWidth = 1.6 * k;
				x.stroke();
				x.strokeStyle = RD + '.9)';
				x.lineWidth = 1.2 * k;
				for (let a = 0; a < 3; a++) {
					const an = S.wr + (a * PI * 2) / 3;
					x.beginPath();
					x.moveTo(cx, wy);
					x.lineTo(cx + Math.cos(an) * wr * 0.75, wy + Math.sin(an) * wr * 0.75);
					x.stroke();
				}
				x.fillStyle = '#fff';
				x.beginPath();
				x.arc(cx, wy, 1.6 * k, 0, 7);
				x.fill();
			});
			x.lineWidth = 1;
			/* pops */
			S.pops = S.pops.filter((p) => p.a > 0);
			S.pops.forEach((p) => {
				p.y -= 20 * dt;
				p.a -= 0.7 * dt;
				x.globalAlpha = Math.max(0, p.a);
				x.fillStyle = '#fff';
				x.font = '500 ' + Math.round(10 * Math.min(1.3, k)) + 'px "IBM Plex Mono"';
				x.textAlign = 'center';
				x.fillText('+$' + p.v, p.x, p.y);
				x.globalAlpha = 1;
				x.textAlign = 'left';
			});
			x.restore();
		},
	};
	var MAP = { dm: 'voice', se: 'seo', lg: 'funnel', wd: 'web', br: 'blob', ec: 'cart', ad: 'app', av: 'billboard', vd: 'reel' },
		DPR = Math.min(devicePixelRatio || 1, 2);
	tiles.forEach(function (el) {
		var k = MAP[el.dataset.k],
			img = el.querySelector('.pt-img');
		if (!k || !F[k] || !img) return;
		var cv = null,
			x = null,
			raf = 0,
			st = {},
			t0 = 0;
		function frame(now) {
			var w = cv.clientWidth,
				h = cv.clientHeight;
			if (cv.width !== Math.round(w * DPR)) {
				cv.width = Math.round(w * DPR);
				cv.height = Math.round(h * DPR);
			}
			x.setTransform(DPR, 0, 0, DPR, 0, 0);
			x.clearRect(0, 0, w, h);
			F[k](x, w, h, (now - t0) / 1000 + 3, st);
			raf = requestAnimationFrame(frame);
		}
		function start() {
			if (raf) return;
			if (!cv) {
				cv = document.createElement('canvas');
				cv.className = 'pt-live';
				cv.setAttribute('aria-hidden', 'true');
				el.insertBefore(cv, img.nextSibling);
				x = cv.getContext('2d');
			}
			st = {};
			t0 = performance.now();
			el.classList.add('spl');
			raf = requestAnimationFrame(frame);
		}
		function stop() {
			cancelAnimationFrame(raf);
			raf = 0;
			el.classList.remove('spl');
		}
		el.addEventListener('mouseenter', start);
		el.addEventListener('mouseleave', stop);
		el.addEventListener('focus', start);
		el.addEventListener('blur', stop);
	});
})();
