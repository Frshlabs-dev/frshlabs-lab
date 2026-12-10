/* v5.0.2 header height = white top bar + nav (56px); sticky sections and scroll math use it. Kept current on resize. */
var FLHDR = 92;
(function () {
	var set = function () {
		var tb = document.querySelector('.fltop'),
			h = tb ? tb.offsetHeight : 0;
		FLHDR = 56 + h;
		document.documentElement.style.setProperty('--tbh', h + 'px');
	};
	set();
	addEventListener('resize', set, { passive: true });
})();
(async function () {
	const $ = (s) => document.querySelector(s),
		$$ = (s) => [...document.querySelectorAll(s)],
		R = Math.random,
		PI = Math.PI,
		DPR = Math.min(devicePixelRatio, 2),
		vp = FLVP,
		cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
		W = 'rgba(255,255,255,',
		RD = 'rgba(255,0,0,',
		ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2),
		okE = (v) => /^\S+@\S+\.\S+$/.test(v);
	$('#fno').textContent = 'FL-' + Math.floor(1000 + R() * 8999);
	if ($('#fref')) $('#fref').value = $('#fno').textContent;
	const SVMAP = {
		Marketing: 'Digital Marketing',
		Branding: 'Consultancy',
		'Web Design': 'Web/App Dev.',
		'Lead Generation': 'Digital Marketing',
		SEO: 'SEO',
	};
	document.addEventListener('click', (e) => {
		const b = e.target.closest('.go');
		if (b) {
			e.preventDefault();
			vp.scrollTo({ top: $('#hello').offsetTop - 40, behavior: 'smooth' });
			if (b.dataset.s)
				$$('#svn input').forEach((c) => {
					if (c.value === SVMAP[b.dataset.s]) c.checked = true;
				});
		}
	});
	$('#intake') &&
		$('#intake').addEventListener('submit', async (ev) => {
			ev.preventDefault();
			const f = ev.target,
				o = $('#fo');
			['#fnm', '#fe'].forEach((s) => $(s).classList.remove('err'));
			if (!$('#fnm').value.trim()) {
				$('#fnm').classList.add('err');
				o.textContent = 'Add your name.';
				$('#fnm').focus();
				return;
			}
			if (!okE($('#fe').value)) {
				$('#fe').classList.add('err');
				o.textContent = 'Add a valid email.';
				$('#fe').focus();
				return;
			}
			const fd = new FormData(f);
			fd.append('action', 'flab_request');
			fd.append('kind', 'intake');
			fd.append('ref', $('#fno').textContent);
			fd.append('nonce', FLAB.nonce);
			fd.append('page', location.href);
			$('#fgo').disabled = true;
			o.textContent = 'Sending…';
			try {
				const r = await fetch(FLAB.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }),
					d = await r.json();
				if (d && d.success) {
					o.textContent =
						'Lab request ' + $('#fno').textContent + ' logged. A strategist replies within one business day.';
					f.reset();
					if (window.dataLayer) dataLayer.push({ event: 'lab_request', form: 'intake' });
				} else {
					o.textContent = (d && d.data && d.data.msg) || 'Something went wrong. Call us instead.';
					$('#fgo').disabled = false;
				}
			} catch (_) {
				o.textContent = 'Network error. Please try again.';
				$('#fgo').disabled = false;
			}
		});
	const SIX = $$('#chs .ch').map((c) => ['', c.dataset.f, c.dataset.n]);
	const ov = $('#ov'),
		fds = $$('.fd[data-i]');
	let typer = null,
		last = null;
	function type(el, s) {
		clearInterval(typer);
		let n = 0;
		typer = setInterval(() => {
			n += 3;
			el.innerHTML = s.slice(0, n) + '<span class="caret"></span>';
			if (n >= s.length) {
				clearInterval(typer);
				el.textContent = s;
			}
		}, 14);
	}
	function open(i) {
		last = fds[i];
		fds.forEach((b) => b.classList.toggle('out', b === last));
		$('#fn').textContent = 'File Q-00' + (i + 1);
		$('#bn').textContent = 'Record Q-00' + (i + 1);
		$('#bq').textContent = last.querySelector('.q').textContent;
		$('#ba').textContent = '';
		const f = $('#faq'),
			fr = f.getBoundingClientRect(),
			vr = vp.getBoundingClientRect();
		const cy = Math.max(0, vr.top - fr.top) + vp.clientHeight / 2;
		$('#book').style.top = cy - 175 + 'px';
		ov.classList.add('on');
		setTimeout(() => ov.classList.add('open'), 60);
		setTimeout(() => type($('#ba'), last.querySelector('.ans').textContent), 900);
	}
	function close() {
		clearInterval(typer);
		ov.classList.remove('open');
		setTimeout(() => {
			ov.classList.remove('on');
			fds.forEach((b) => b.classList.remove('out'));
		}, 450);
	}
	if (ov) {
		fds.forEach((b) => (b.onclick = () => open(+b.dataset.i)));
		$('#close').onclick = close;
		ov.addEventListener('click', (e) => {
			if (e.target === ov) close();
		});
		document.addEventListener('keydown', (e) => {
			if (e.key === 'Escape' && ov.classList.contains('on')) close();
		});
	}
	const SC = [];
	const rr = (x, a, b, w, h, r) => {
		x.beginPath();
		x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h);
	};
	const F = {
		voice(x, w, h, t, m) {
			const cx = m.in ? m.x : w * 0.7,
				cy = m.in ? m.y : h * 0.5;
			for (let i = 0; i < 7; i++) {
				const a = (t * 0.35 + i / 7) % 1;
				x.strokeStyle = (i % 3 ? W : RD) + (1 - a) * 0.8 + ')';
				x.lineWidth = 1.2;
				x.beginPath();
				x.arc(cx, cy, a * w * 0.5, 0, 7);
				x.stroke();
			}
			x.fillStyle = '#FF0000';
			x.beginPath();
			x.arc(cx, cy, 5, 0, 7);
			x.fill();
		},
		funnel(x, w, h, t, m, s) {
			const top = 4,
				bot = h - 4,
				hw = (y) => w * (0.36 - 0.28 * Math.max(0, Math.min(1, (y - top) / (bot - top))));
			x.strokeStyle = W + '.25)';
			x.beginPath();
			x.moveTo(w / 2 - hw(top), top);
			x.lineTo(w / 2 - hw(bot), bot);
			x.moveTo(w / 2 + hw(top), top);
			x.lineTo(w / 2 + hw(bot), bot);
			x.stroke();
			s.p = s.p || [];
			if (s.p.length < 60) s.p.push({ x: w / 2 + (R() - 0.5) * w * 0.6, y: top - R() * 20, v: 0.5 + R() * 1.2 });
			for (const p of s.p) {
				p.y += p.v;
				const a = hw(p.y);
				p.x = Math.max(w / 2 - a + 2, Math.min(w / 2 + a - 2, p.x + (w / 2 - p.x) * 0.01));
				x.fillStyle = p.y > bot - 12 ? '#FF0000' : W + '.85)';
				x.fillRect(p.x, p.y, 2, 2);
				if (p.y > bot) {
					p.y = top - R() * 20;
					p.x = w / 2 + (R() - 0.5) * w * 0.6;
				}
			}
		},
		seo(x, w, h, t) {
			const n = 9,
				bw = (w / n) * 0.5;
			for (let i = 0; i < n; i++) {
				const g = (i + 1) / n,
					v = h * 0.1 + h * 0.65 * g * (0.8 + 0.2 * Math.sin(t * 1.4 + i * 0.7)),
					X = w * 0.1 + i * ((w * 0.8) / (n - 1));
				x.fillStyle = i === n - 1 ? '#FF0000' : W + (0.12 + g * 0.4) + ')';
				x.fillRect(X - bw / 2, h - 6 - v, bw, v);
			}
		},
		web(x, w, h, t) {
			const B = [
					[0.1, 0.06, 0.8, 0.1],
					[0.1, 0.22, 0.8, 0.28],
					[0.1, 0.56, 0.24, 0.2],
					[0.38, 0.56, 0.24, 0.2],
					[0.66, 0.56, 0.24, 0.2],
					[0.1, 0.82, 0.8, 0.1],
				],
				p = (t * 0.3) % 1.6;
			B.forEach((b, i) => {
				const k = Math.max(0, Math.min(1, (p - i * 0.1) * 4));
				x.globalAlpha = k;
				x.fillStyle = i === 1 ? RD + '.25)' : W + '.06)';
				x.strokeStyle = W + '.35)';
				rr(x, b[0] * w, b[1] * h + (1 - k) * 14, b[2] * w, b[3] * h, 3);
				x.fill();
				x.stroke();
				x.globalAlpha = 1;
			});
		},
		blob(x, w, h, t, m) {
			const cx = w / 2,
				cy = h / 2,
				R0 = Math.min(w, h) * 0.32;
			x.fillStyle = '#FF0000';
			x.beginPath();
			for (let i = 0; i <= 80; i++) {
				const a = (i / 80) * 2 * PI;
				let r = R0 * (1 + 0.13 * Math.sin(3 * a + t * 1.3) + 0.08 * Math.sin(5 * a - t * 1.7));
				if (m.in) {
					const d = Math.cos(a - Math.atan2(m.y - cy, m.x - cx));
					if (d > 0) r += d ** 6 * Math.min(30, Math.hypot(m.x - cx, m.y - cy) * 0.25);
				}
				i ? x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
			}
			x.fill();
		},
		app(x, w, h, t) {
			const pw = 46,
				ph = Math.min(86, h - 10),
				X = w / 2 - pw / 2,
				Y = h / 2 - ph / 2;
			x.save();
			rr(x, X, Y, pw, ph, 9);
			x.clip();
			for (let i = 0; i < 7; i++) {
				const y = Y + ((((i * 28 - t * 26) % (7 * 28)) + 7 * 28) % (7 * 28)) - 14;
				x.fillStyle = i % 3 ? W + '.15)' : RD + '.6)';
				rr(x, X + 5, y, pw - 10, 20, 4);
				x.fill();
			}
			x.restore();
			x.strokeStyle = '#fff';
			x.lineWidth = 1.3;
			rr(x, X, Y, pw, ph, 9);
			x.stroke();
		},
		cart(x, w, h, t, m, s) {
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

	const pinP = (el) => cl((vp.scrollTop - el.offsetTop) / (el.offsetHeight - vp.clientHeight)),
		flowP = (el) => cl((vp.scrollTop + vp.clientHeight - el.offsetTop) / (vp.clientHeight + el.offsetHeight));
	try {
		await Promise.race([document.fonts.load('700 160px IBM Plex Mono'), new Promise((r) => setTimeout(r, 1500))]);
	} catch (e) {}
	const tc = document.createElement('canvas');
	tc.width = tc.height = 64;
	const tg = tc.getContext('2d'),
		gr = tg.createRadialGradient(32, 32, 0, 32, 32, 30);
	gr.addColorStop(0, '#fff');
	gr.addColorStop(0.5, 'rgba(255,255,255,.5)');
	gr.addColorStop(1, 'rgba(255,255,255,0)');
	tg.fillStyle = gr;
	tg.fillRect(0, 0, 64, 64);
	function particles(el, N, targets, o) {
		const rn = new THREE.WebGLRenderer({ antialias: true, alpha: true });
		rn.setPixelRatio(DPR);
		el.appendChild(rn.domElement);
		rn.domElement.style.cssText = 'width:100%;height:100%;display:block';
		const sc = new THREE.Scene(),
			cam = new THREE.PerspectiveCamera(o.fov || 45, 1, 0.1, 500);
		cam.position.z = o.z;
		const pos = new Float32Array(N * 3),
			col = new Float32Array(N * 3);
		for (let i = 0; i < N; i++) {
			pos.set([(R() - 0.5) * o.spread, (R() - 0.5) * o.spread * 0.8, (R() - 0.5) * 40], i * 3);
			col.set(R() < o.red ? [1, 0.05, 0.05] : [1, 0.96, 0.94], i * 3);
		}
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
		geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
		const P = new THREE.Points(
			geo,
			new THREE.PointsMaterial({
				size: o.size,
				map: new THREE.CanvasTexture(tc),
				transparent: true,
				opacity: o.op,
				depthWrite: false,
				vertexColors: true,
				blending: THREE.AdditiveBlending,
			}),
		);
		sc.add(P);
		const sz = () => {
			const w = el.clientWidth,
				h = el.clientHeight;
			rn.setSize(w, h, false);
			cam.aspect = w / h;
			cam.updateProjectionMatrix();
		};
		new ResizeObserver(sz).observe(el);
		sz();
		return { rn, sc, cam, geo, pos, P, N, targets, mw: new THREE.Vector3(999, 999, 0), mx: 0, my: 0 };
	}
	const FBb = new Float32Array(2200 * 3);
	for (let i = 0; i < 2200; i++) FBb.set([(R() - 0.5) * 140, (R() - 0.5) * 170, (R() - 0.5) * 50], i * 3);
	const FP =
		window.THREE && $('#fbg')
			? particles($('#fbg'), 2200, FBb, { z: 60, fov: 50, spread: 140, red: 0.2, size: 0.55, op: 0.5 })
			: null;
	const ray = window.THREE ? new THREE.Raycaster() : null,
		pl = window.THREE ? new THREE.Plane(new THREE.Vector3(0, 0, 1), 0) : null;
	if ($('#s1')) {
		$('#s1').addEventListener('pointermove', (ev) => {
			const r = $('#s1').getBoundingClientRect(),
				X = ev.clientX - r.left,
				Y = ev.clientY - r.top;
			$('#chx').style.display = $('#chy').style.display = 'block';
			$('#chx').style.top = Y + 'px';
			$('#chy').style.left = X + 'px';
		});
		$('#s1').addEventListener('pointerleave', () => {
			$('#chx').style.display = $('#chy').style.display = 'none';
		});
	}
	if (FP)
		$('#faq').addEventListener('pointermove', (e) => {
			const r = $('#fbg').getBoundingClientRect();
			FP.mx = ((e.clientX - r.left) / r.width) * 2 - 1;
			FP.my = -(((e.clientY - r.top) / r.height) * 2 - 1);
			ray.setFromCamera({ x: FP.mx, y: FP.my }, FP.cam);
			ray.ray.intersectPlane(pl, FP.mw);
		});
	$('#faq').addEventListener('pointerleave', () => FP.mw.set(999, 999, 0));
	const secs = $$('#vp [data-l]');
	const vis = (el) => {
		const sc = el.closest && el.closest('.scn');
		if (sc && !sc.classList.contains('cur')) return false;
		const r = el.getBoundingClientRect(),
			v = vp.getBoundingClientRect();
		return r.bottom > v.top && r.top < v.bottom;
	};
	const t0 = performance.now();
	(function L(now) {
		const t = (now - t0) / 1000,
			vh = vp.clientHeight,
			vw = vp.clientWidth,
			st = vp.scrollTop;
		$('#bar').style.width = (st / (vp.scrollHeight - vh)) * 100 + '%';
		let cs = secs[0];
		if (window.FLSTAGE_CUR && window.FLSTAGE_CUR.dataset.l) cs = window.FLSTAGE_CUR;
		else for (const s of secs) if (s.getBoundingClientRect().top <= vh * 0.3 && !s.closest('#flstage')) cs = s;
		$('#secl').textContent = cs.dataset.l;
		for (const o of SC) {
			if (!vis(o.c)) continue;
			const w = o.c.clientWidth,
				h = o.c.clientHeight;
			if (o.c.width !== Math.round(w * DPR)) {
				o.c.width = Math.round(w * DPR);
				o.c.height = Math.round(h * DPR);
			}
			o.x.setTransform(DPR, 0, 0, DPR, 0, 0);
			o.x.clearRect(0, 0, w, h);
			F[o.k](o.x, w, h, t, o.m, o.s);
		}
		const s3 = $('#s3'),
			pc = s3 ? cl(flowP(s3) * 2) : 1; /* pages without the field report */
		$$('.cn').forEach((n) => (n.textContent = Math.round(+n.dataset.v * pc) + '+'));

		$('#wm').style.transform = 'translateY(' + (1 - cl(flowP($('#ft')) * 1.6)) * 60 + '%)';
		if (FP && vis($('#faq'))) {
			const p = FP.pos,
				B = FP.targets;
			for (let i = 0; i < 2200; i++) {
				const j = i * 3;
				let bx = B[j] + Math.sin(t * 0.3 + B[j + 1] * 0.05) * 3,
					by = B[j + 1] + Math.cos(t * 0.25 + B[j] * 0.04) * 3;
				const dx = bx - FP.mw.x,
					dy = by - FP.mw.y,
					dd = dx * dx + dy * dy;
				if (dd < 120) {
					const k = ((120 - dd) / 120) * 6,
						l = Math.sqrt(dd) || 1;
					bx += (dx / l) * k;
					by += (dy / l) * k;
				}
				p[j] += (bx - p[j]) * 0.08;
				p[j + 1] += (by - p[j + 1]) * 0.08;
			}
			FP.geo.attributes.position.needsUpdate = true;
			FP.P.rotation.y = t * 0.03 + FP.mx * 0.08;
			FP.rn.render(FP.sc, FP.cam);
		}
		requestAnimationFrame(L);
	})(t0);
})();
/* v4.77 left-edge ruler is the progress tracker: ticks turn red as you move down the page (decision 298); hidden on the hero, counts from the end of the film (decision 300) */
(function () {
	var f = document.getElementById('flrf');
	if (!f) return;
	var q = 0;
	function u() {
		q = 0;
		var d = document.documentElement,
			m = d.scrollHeight - innerHeight;
		var dv = document.getElementById('dev'),
			h0 = dv ? dv.getBoundingClientRect().bottom + scrollY - innerHeight * 0.6 : 0,
			on = scrollY > h0;
		f.parentNode.classList.toggle('on', on);
		f.style.height = (m > h0 ? Math.max(0, Math.min(100, ((scrollY - h0) / (m - h0)) * 100)) : 0) + '%';
		var nb = document.querySelector('.flnav');
		if (nb) f.parentNode.style.top = Math.round(nb.getBoundingClientRect().bottom) + 'px';
	}
	addEventListener(
		'scroll',
		function () {
			if (!q) q = requestAnimationFrame(u);
		},
		{ passive: true },
	);
	addEventListener('resize', u);
	u();
})();

/* field stations: each card shows its city's live local time and whether the office is open (Mon–Fri 9:00–18:00 local) */
(function () {
	var cards = [].slice.call(document.querySelectorAll('#vp .sta[data-tz]'));
	if (!cards.length || !window.Intl) return;
	var fmt = {};
	function tick() {
		var now = new Date();
		cards.forEach(function (c) {
			var tz = c.getAttribute('data-tz'),
				f = fmt[tz] || (fmt[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true, weekday: 'short', timeZoneName: 'short' })),
				p = {};
			f.formatToParts(now).forEach(function (x) {
				p[x.type] = x.value;
			});
			var h24 = +new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(now),
				open = h24 >= 9 && h24 < 18 && p.weekday !== 'Sat' && p.weekday !== 'Sun';
			c.querySelector('.hm').textContent = p.hour + ':' + p.minute;
			c.querySelector('.ap').textContent = (p.dayPeriod || '').toUpperCase();
			c.querySelector('.stz').textContent = (document.documentElement.lang === 'es' ? { Mon: 'lun', Tue: 'mar', Wed: 'mié', Thu: 'jue', Fri: 'vie', Sat: 'sáb', Sun: 'dom' }[p.weekday] || p.weekday : p.weekday) + ' · ' + p.timeZoneName;
			c.querySelector('.ssl').textContent = open ? 'Open now' : 'After hours';
			c.classList.toggle('open', open);
		});
	}
	tick();
	setInterval(tick, 15000);
})();

/* intake budget slider: stepped ranges, value carried in the hidden "budget" field */
(function () {
	[].slice.call(document.querySelectorAll('#vp .bud')).forEach(function (b) {
		var r = [];
		try {
			r = JSON.parse(b.getAttribute('data-r') || '[]');
		} catch (e) {}
		var s = b.querySelector('input[type=range]'),
			t = b.querySelector('.budt'),
			out = b.querySelector('.budv'),
			hid = b.querySelector('#fbudv') || b.querySelector('input[name=budget]');
		if (!s || !r.length) return;
		var max = r.length - 1;
		for (var i = 0; i <= max; i++) {
			var k = document.createElement('i');
			k.style.left = (i / max) * 100 + '%';
			t.insertBefore(k, s);
		}
		function up() {
			var v = +s.value,
				p = (v / max) * 100 + '%';
			b.querySelector('.budf').style.width = p;
			b.querySelector('.budk').style.left = p;
			out.firstChild.textContent = r[v];
			s.setAttribute('aria-valuetext', r[v]);
			if (hid) hid.value = r[v];
		}
		s.addEventListener('input', up);
		up();
	});
})();

/* case file text: drop the bottom fade once the reader reaches the end (or when it all fits) */
(function () {
	var ps = [].slice.call(document.querySelectorAll('#vp .sfd .sfp'));
	function chk(p) {
		p.classList.toggle('end', p.scrollHeight - p.clientHeight - p.scrollTop < 4);
	}
	ps.forEach(function (p) {
		p.addEventListener('scroll', function () {
			chk(p);
		}, { passive: true });
		chk(p);
	});
	addEventListener('resize', function () {
		ps.forEach(chk);
	});
	setTimeout(function () {
		ps.forEach(chk);
	}, 1200);
})();

/* services: one "Select all" on every form (intake, Contact Form 7, unlisted experiment) */
(function () {
	var groups = [].slice.call(document.querySelectorAll('#vp #svn, #vp .flcf7 .wpcf7-checkbox, #vp .sfd .bchks'));
	groups.forEach(function (g) {
		var boxes = [].slice.call(g.querySelectorAll('input[type=checkbox]'));
		if (boxes.length < 2) return;
		var b = document.createElement('button');
		b.type = 'button';
		b.className = 'selall';
		function sync() {
			var all = boxes.every(function (c) {
				return c.checked;
			});
			b.textContent = all ? 'Clear all' : 'Select all';
			b.setAttribute('aria-pressed', String(all));
		}
		b.addEventListener('click', function () {
			var all = boxes.every(function (c) {
				return c.checked;
			});
			boxes.forEach(function (c) {
				c.checked = !all;
				c.dispatchEvent(new Event('change', { bubbles: true }));
			});
			sync();
		});
		boxes.forEach(function (c) {
			c.addEventListener('change', sync);
		});
		g.appendChild(b);
		sync();
	});
})();

/* language + accessibility panel: saved per visitor, applied before paint by the <head> script */
(function () {
	var btn = document.getElementById('flacc'),
		pn = document.getElementById('flpanel'),
		h = document.documentElement;
	if (!btn || !pn) return;
	var st = {};
	try {
		st = JSON.parse(localStorage.getItem('flabA11y') || '{}') || {};
	} catch (e) {}
	function save() {
		try {
			localStorage.setItem('flabA11y', JSON.stringify(st));
		} catch (e) {}
	}
	function apply() {
		h.classList.toggle('fl-light', st.mode === 'light');
		h.classList.toggle('fl-s1', st.size === 1);
		h.classList.toggle('fl-s2', st.size === 2);
		h.classList.toggle('fl-rm', !!st.motion);
		h.classList.toggle('fl-ul', !!st.ul);
		[].forEach.call(pn.querySelectorAll('[data-size]'), function (b) {
			b.setAttribute('aria-pressed', String(+b.getAttribute('data-size') === (st.size || 0)));
		});
		[].forEach.call(pn.querySelectorAll('[data-mode]'), function (b) {
			b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === (st.mode || 'dark')));
		});
		[].forEach.call(pn.querySelectorAll('[data-t]'), function (c) {
			c.checked = !!st[c.getAttribute('data-t')];
		});
		var tc = document.querySelector('meta[name="theme-color"]');
		if (tc) tc.setAttribute('content', st.mode === 'light' ? '#FFFFFF' : '#0A0C00');
		dispatchEvent(new Event('resize')); /* scenes re-measure for the new text size */
	}
	function open(on) {
		pn.hidden = !on;
		btn.setAttribute('aria-expanded', String(on));
		if (on) {
			var f = pn.querySelector('[aria-pressed="true"],[aria-current="true"]');
			if (f) f.focus();
		}
	}
	btn.addEventListener('click', function (e) {
		e.stopPropagation();
		open(pn.hidden);
	});
	document.getElementById('flpx').addEventListener('click', function () {
		open(false);
		btn.focus();
	});
	document.addEventListener('click', function (e) {
		if (!pn.hidden && !pn.contains(e.target) && e.target !== btn) open(false);
	});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !pn.hidden) {
			open(false);
			btn.focus();
		}
	});
	pn.addEventListener('click', function (e) {
		var b = e.target.closest('button');
		if (!b) return;
		if (b.hasAttribute('data-size')) st.size = +b.getAttribute('data-size');
		else if (b.hasAttribute('data-mode')) st.mode = b.getAttribute('data-mode');
		else if (b.id === 'flprs') st = {};
		else return;
		save();
		apply();
	});
	pn.addEventListener('change', function (e) {
		var c = e.target;
		if (!c.hasAttribute('data-t')) return;
		var k = c.getAttribute('data-t');
		st[k] = c.checked;
		save();
		if (k === 'motion') location.reload(); /* the film and scroll scenes start without motion */
		else apply();
	});
	apply();
})();

/* v5.0.1 scroll performance: looping animations (audit card ring and scan bars, film details) pause while their
   section is off screen, so the browser is not repainting things nobody can see while the page scrolls */
(function () {
	if (!('IntersectionObserver' in window)) return;
	var els = [].slice.call(document.querySelectorAll('#vp > section, #vp aside.acta'));
	if (!els.length) return;
	var io = new IntersectionObserver(
		function (es) {
			es.forEach(function (e) {
				if (e.isIntersecting) e.target.removeAttribute('data-off');
				else e.target.setAttribute('data-off', '');
			});
		},
		{ rootMargin: '200px 0px' }
	);
	els.forEach(function (el) {
		io.observe(el);
	});
})();

/* v5.0.3 smooth scrolling under the pointer: while the page scrolls, hover effects are switched off. Otherwise every
   card, row and note that slides under a still pointer starts its hover lift animation mid-scroll, which fights the
   scroll motion and stutters. Hover comes back 150ms after scrolling stops. */
(function () {
	var root = document.documentElement,
		t = 0,
		on = false;
	addEventListener(
		'scroll',
		function () {
			if (!on) {
				on = true;
				root.classList.add('flscr');
			}
			clearTimeout(t);
			t = setTimeout(function () {
				on = false;
				root.classList.remove('flscr');
			}, 150);
		},
		{ passive: true },
	);
})();
