(function () {
	const vp = FLVP,
		fly = document.getElementById('fly'),
		hero = document.getElementById('dev') || document.getElementById('s1'),
		hc = document.getElementById('hc'),
		ch = document.getElementById('chamber'),
		stage = document.getElementById('cgrid') || document.getElementById('stage'),
		cards = [...document.querySelectorAll('#cgrid .sfd')],
		R = Math.random,
		PI = Math.PI,
		DPR = Math.min(devicePixelRatio, 2),
		W = 'rgba(255,255,255,',
		RD = 'rgba(255,0,0,',
		cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
		ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
	const rr = (x, a, b, w, h, r) => {
		x.beginPath();
		x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h);
	};
	const F = {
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
			x.font = '600 11px IBM Plex Mono';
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
					fill = it.red ? '#FF0000' : '#ECE8DD',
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
	const panelsIdx = (fp) => [...fp.parentNode.children].indexOf(fp);
	const KEYS = ['voice', 'funnel', 'seo', 'web', 'blob', 'app', 'cart'],
		NM = ['Marketing', 'Lead Gen', 'SEO', 'Web Design', 'Branding', 'App Dev', 'Ecommerce'];
	const svc = cards.slice(0, 7),
		xtra = cards.slice(7);
	const MORPH = !!ch;
	if (MORPH) cards.forEach((c) => c.classList.add('wait'));
	const FOLD = document.getElementById('fold');
	const SP = !MORPH
		? []
		: svc.map((c, i) => {
				const d = document.createElement('div');
				d.className = 'spx';
				d.innerHTML = '<span class="stg">EXP-0' + (i + 1) + '</span><span class="snm">' + NM[i] + '</span>';
				fly.appendChild(d);
				const cv = document.createElement('canvas');
				d.appendChild(cv);
				return {
					el: d,
					c: cv,
					x: cv.getContext('2d'),
					k: KEYS[i],
					s: {},
					card: c,
					i,
					tg: d.querySelector('.stg'),
					nm: d.querySelector('.snm'),
				};
			});
	const SLOT = [
		[0.04, 0.1, 140, 140],
		[0.42, 0.06, 100, 100],
		[0.72, 0.1, 100, 100],
		[0.06, 0.52, 120, 90],
		[0.4, 0.4, 120, 120],
		[0.74, 0.46, 86, 110],
		[0.36, 0.76, 110, 84],
	];
	let mx = 0,
		my = 0;
	hero.addEventListener('pointermove', (e) => {
		const r = hero.getBoundingClientRect();
		mx = (e.clientX - r.left) / r.width - 0.5;
		my = (e.clientY - r.top) / r.height - 0.5;
	});
	hero.addEventListener('pointerleave', () => {
		mx = my = 0;
	});
	/* lab board */
	const wb = document.getElementById('wb') || document.createElement('div'),
		notes = [...wb.querySelectorAll('.note')],
		inkc = document.getElementById('ink') || document.createElement('canvas'),
		ix = inkc.getContext('2d');
	const MOB = [
		[0.03, 0.02],
		[0.24, 0.355],
		[0.05, 0.68],
	];
	let lastMob = null;
	function place() {
		const W2 = wb.clientWidth,
			H2 = wb.clientHeight,
			mob = W2 < 560;
		if (mob !== lastMob) {
			lastMob = mob;
			notes.forEach((n) => {
				delete n.dataset.px;
			});
		}
		notes.forEach((n, i) => {
			if (n.dataset.px == null) {
				const fx = mob && MOB[i] ? MOB[i][0] : +n.dataset.x,
					fy = mob && MOB[i] ? MOB[i][1] : +n.dataset.y;
				n.dataset.px = Math.max(0, Math.min(fx * W2, W2 - n.offsetWidth - 6));
				n.dataset.py = fy * H2;
			}
			n.style.left = n.dataset.px + 'px';
			n.style.top = n.dataset.py + 'px';
			if (!n.classList.contains('drag')) n.style.transform = 'rotate(' + n.dataset.r + 'deg)';
		});
	}
	notes.forEach((n) => {
		const m = document.createElement('span');
		m.className = 'mag';
		m.style.cssText = 'left:calc(50% - 8px);top:-6px';
		n.appendChild(m);
		n.addEventListener('pointerenter', () => {
			if (!n.classList.contains('drag')) n.style.transform = 'rotate(0deg) translateY(-4px)';
		});
		n.addEventListener('pointerleave', () => {
			if (!n.classList.contains('drag')) n.style.transform = 'rotate(' + n.dataset.r + 'deg)';
		});
		n.addEventListener('pointerdown', (e) => {
			if (e.target.closest('a')) return;
			n.setPointerCapture(e.pointerId);
			n.classList.add('drag');
			const sx = e.clientX,
				sy = e.clientY,
				ox = +n.dataset.px,
				oy = +n.dataset.py;
			n.style.transform = 'rotate(0deg) scale(1.04)';
			const mv = (ev) => {
				n.dataset.px = cl(ox + ev.clientX - sx, -20, wb.clientWidth - n.offsetWidth + 20);
				n.dataset.py = cl(oy + ev.clientY - sy, -10, wb.clientHeight - n.offsetHeight + 10);
				n.style.left = n.dataset.px + 'px';
				n.style.top = n.dataset.py + 'px';
			};
			const up = () => {
				n.classList.remove('drag');
				n.dataset.r = ((Math.random() - 0.5) * 6).toFixed(1);
				n.style.transform = 'rotate(' + n.dataset.r + 'deg)';
				n.removeEventListener('pointermove', mv);
				n.removeEventListener('pointerup', up);
			};
			n.addEventListener('pointermove', mv);
			n.addEventListener('pointerup', up);
		});
	});
	if (notes.length) {
		place();
		new ResizeObserver(place).observe(wb);
	}
	function edge(n, q) {
		const w = n.offsetWidth,
			h = n.offsetHeight,
			cx = +n.dataset.px + w / 2,
			cy = +n.dataset.py + h / 2,
			dx = q.x - cx,
			dy = q.y - cy,
			s = Math.min((w / 2 + 10) / Math.abs(dx || 1e-6), (h / 2 + 10) / Math.abs(dy || 1e-6));
		return { x: cx + dx * s, y: cy + dy * s };
	}
	function ink() {
		const w = wb.clientWidth,
			h = wb.clientHeight;
		if (!w) return;
		if (inkc.width !== Math.round(w * DPR) || inkc.height !== Math.round(h * DPR)) {
			inkc.width = Math.round(w * DPR);
			inkc.height = Math.round(h * DPR);
		}
		ix.setTransform(DPR, 0, 0, DPR, 0, 0);
		ix.clearRect(0, 0, w, h);
		const c = (n) => ({ x: +n.dataset.px + n.offsetWidth / 2, y: +n.dataset.py + n.offsetHeight / 2 });
		const arrow = (A, B, col, lab) => {
			const p = edge(A, c(B)),
				q = edge(B, c(A)),
				cx = (p.x + q.x) / 2 + (q.y - p.y) * 0.2,
				cy = (p.y + q.y) / 2 - (q.x - p.x) * 0.2;
			ix.strokeStyle = col;
			ix.lineWidth = 2.4;
			ix.lineCap = 'round';
			ix.setLineDash([7, 6]);
			ix.beginPath();
			ix.moveTo(p.x, p.y);
			ix.quadraticCurveTo(cx, cy, q.x, q.y);
			ix.stroke();
			ix.setLineDash([]);
			const ang = Math.atan2(q.y - cy, q.x - cx);
			ix.beginPath();
			ix.moveTo(q.x - Math.cos(ang - 0.5) * 12, q.y - Math.sin(ang - 0.5) * 12);
			ix.lineTo(q.x, q.y);
			ix.lineTo(q.x - Math.cos(ang + 0.5) * 12, q.y - Math.sin(ang + 0.5) * 12);
			ix.stroke();
			lab.style.left = 0.25 * p.x + 0.5 * cx + 0.25 * q.x + 'px';
			lab.style.top = 0.25 * p.y + 0.5 * cy + 0.25 * q.y + 'px';
		};
		wb.querySelectorAll('.scrawl').forEach((l) => {
			if (l.offsetParent === null) return;
			const A = notes[+l.dataset.a],
				B = notes[+l.dataset.b];
			if (A && B) arrow(A, B, l.dataset.red ? 'rgba(255,80,80,.85)' : 'rgba(255,255,255,.6)', l);
		});
	}
	const vis = (el) => {
		const r = el.getBoundingClientRect(),
			v = vp.getBoundingClientRect();
		return r.bottom > v.top - 40 && r.top < v.bottom + 40;
	};
	const t0 = performance.now();
	(function L(n) {
		const t = Math.max(0, (n - t0) / 1000),
			vr = vp.getBoundingClientRect(),
			st = vp.scrollTop;
		const off = (el) => {
			const r = el.getBoundingClientRect();
			return { x: r.left - vr.left, y: r.top - vr.top + st, w: r.width, h: r.height };
		};
		if (MORPH) {
			const C = off(ch),
				bt = off(stage.offsetParent ? stage : FOLD || stage).y,
				hy = off(hero).y + hero.offsetHeight - vr.height,
				end = Math.max(1, bt - 140 - hy),
				P = cl((st - hy) / end),
				HP = cl((st - off(hero).y) / Math.max(1, hero.offsetHeight - vr.height)),
				MOBV = innerWidth < 860,
				e1 = 0,
				lo = ease(cl((HP - 0.49) / 0.06)),
				e2 = ease(cl((HP - 0.87) / 0.06)),
				EM = Math.max(e1 * (1 - lo), e2),
				LIFT = lo * (1 - e2) * vr.height * 0.7;
			ch.style.opacity = Math.max(e1, e2) * (1 - lo * (1 - e2));
			SP.forEach((s) => {
				const i = s.i,
					sl = SLOT[i],
					k = ease(cl(P * 2.2 - i * 0.03)),
					bob = (1 - k) * Math.sin(t * 1.1 + i * 1.7) * 7,
					par = 1 - k;
				const em = ease(cl(Math.max(e1, e2) * 1.5 - i * 0.07)),
					ts = Math.min(1, C.w / 420),
					cx0 = C.x + C.w * 0.5 - sl[2] * ts * 0.5,
					cy0 = C.y + C.h * 0.5 - sl[3] * ts * 0.5,
					sx = cx0 + (C.x + sl[0] * C.w - cx0) * em + mx * -26 * (1 + (i % 3)) * par,
					sy = cy0 + (C.y + sl[1] * C.h - cy0) * em + bob - LIFT * (1 + i * 0.12) + my * -18 * (1 + (i % 2)) * par,
					sw = sl[2] * ts * (0.15 + 0.85 * em),
					sh = sl[3] * ts * (0.15 + 0.85 * em);
				const E = off(s.card),
					x = sx + (E.x - sx) * k,
					y = sy + (E.y - sy) * k,
					w = sw + (E.w - sw) * k,
					h = sh + (E.h - sh) * k,
					rot = (1 - k) * Math.sin(i * 2.3 + t * 0.6) * 4;
				const near = cl((k - 0.82) / 0.18);
				s.card.classList.toggle('wait', k < 0.82);
				s.card.style.opacity = k < 0.999 ? String(near) : '';
				if (k >= 0.999 || s.card.offsetParent === null) {
					s.el.style.opacity = 0;
					return;
				}
				s.el.style.opacity = String((1 - near) * (k > 0.02 ? 1 : em * (1 - cl(lo * 1.3) * (1 - e2))));
				s.el.style.width = w + 'px';
				s.el.style.height = h + 'px';
				s.el.style.transform = 'translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg)';
				s.el.classList.toggle('flying', k > 0.02);
				s.tg.style.opacity = s.nm.style.opacity = 1 - k * 1.6;
				if (y > st + vr.height + 40 || y + h < st - 40) return;
				const cw = s.c.clientWidth,
					chh = s.c.clientHeight;
				if (!cw || !chh) return;
				if (s.c.width !== Math.round(cw * DPR) || s.c.height !== Math.round(chh * DPR)) {
					s.c.width = Math.round(cw * DPR);
					s.c.height = Math.round(chh * DPR);
				}
				s.x.setTransform(DPR, 0, 0, DPR, 0, 0);
				s.x.clearRect(0, 0, cw, chh);
				F[s.k](s.x, cw, chh, t, s.s);
			});
			xtra.forEach((c) => c.classList.toggle('wait', P < 0.52));
		}
		if (notes.length && vis(wb)) ink();
		requestAnimationFrame(L);
	})(t0);
})();
