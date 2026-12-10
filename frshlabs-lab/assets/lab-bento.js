/* research findings bento: only on pages that have it */
if (document.getElementById('stage')) {
const $ = (s) => document.querySelector(s),
	R = Math.random,
	PI = Math.PI,
	DPR = Math.min(devicePixelRatio, 2),
	W = 'rgba(255,255,255,',
	LT = function (c) {
		return document.documentElement.classList.contains('fl-light') && !(c && c.canvas && c.canvas.closest && c.canvas.closest('.fl-ink'));
	},
	FG = function (c) {
		return LT(c) ? '#0A0C00' : '#fff';
	},
	WW = function (c) {
		return LT(c) ? 'rgba(10,12,0,' : W;
	},
	RD = 'rgba(255,0,0,';

const root = $('#root'),
	stage = $('#stage'),
	cards = [...stage.querySelectorAll('.bc')],
	G = 10,
	NAMES = cards.map((c) => (c.querySelector('h3') || {}).textContent || ''),
	AUD = [],
	INT = (i) => false,
	CALC = -1;
const OUT = 120,
	MOVE = 550,
	INTENT = 140,
	LEAVE = 400;
let mode = 'grid',
	feat = -1,
	busy = false,
	queued = null,
	intentT = null,
	leaveT = null,
	lastXY = [-9, -9],
	hoverIdx = -1;
function rects(m, f) {
	const Wd = stage.clientWidth,
		mob = Wd < 560;
	let r = [],
		H;
	if (m === 'grid') {
		if (mob) {
			const hs = [360, 340, 350, 340, 340, 330];
			let y = 0;
			r = hs.map((h) => {
				const q = [0, y, Wd, h];
				y += h + G;
				return q;
			});
			H = y - G;
		} else if (window.FLSTG && window.FLSTG_H) {
			const hd = (root.querySelector('.hd') || { offsetHeight: 0 }).offsetHeight,
				av = Math.max(440, window.FLSTG_H - hd - 120),
				cw = (Wd - 2 * G) / 3,
				h = (av - G) / 2;
			H = av;
			r = [0, 1, 2, 3, 4, 5].map((i) => [(i % 3) * (cw + G), Math.floor(i / 3) * (h + G), cw, h]);
		} /* full-screen stage: 3 x 2 so the studies fit one screen */ else {
			const cw = (Wd - 5 * G) / 6,
				col = (i) => i * (cw + G),
				sp = (n) => n * cw + (n - 1) * G,
				a = 410,
				b = a + G + 340 + G;
			H = b + 340;
			r = [
				[col(0), 0, sp(4), a],
				[col(4), 0, sp(2), a],
				[col(0), a + G, sp(3), 340],
				[col(3), a + G, sp(3), 340],
				[col(0), b, sp(3), 340],
				[col(3), b, sp(3), 340],
			];
		} /* v4.11.1: 4+2 / 3+3 / 3+3 so every study's text fits when open */
	} else {
		const NT = 6,
			TG = 4,
			TH = mob ? 46 : 54,
			tw = (Wd - (NT - 1) * TG) / NT,
			top = TH,
			FH = mob ? 800 : 760;
		H = top + FH;
		cards.forEach((c, i) => {
			if (i === f || AUD.includes(i)) {
				r[i] = [0, top, Wd, FH];
				return;
			}
			r[i] = [i * (tw + TG), 0, tw, TH];
		});
		r.tabs = [...Array(NT)].map((_, i) => [i * (tw + TG), 0, tw, TH + 1]);
	}
	return { r, H, mob };
}
const PAIR = {},
	tabbar = document.createElement('div');
tabbar.className = 'tabbar';
tabbar.setAttribute('aria-hidden', 'true');
stage.prepend(tabbar);
function place(m, f) {
	const { r, H, mob } = rects(m, f);
	stage.style.height = H + 'px';
	stage.classList.toggle('narrow', mob);
	cards.forEach((c, i) => {
		const q = r[i];
		c.style.left = q[0] + 'px';
		c.style.top = q[1] + 'px';
		c.style.width = q[2] + 'px';
		c.style.height = q[3] + 'px';
		c.classList.toggle('feat', m === 'slider' && i === f);
		c.classList.toggle('thumb', m === 'slider' && i !== f && !AUD.includes(i));
		c.classList.toggle('gone', m === 'slider' && i !== f && AUD.includes(i));
		c.classList.toggle('pair', m === 'slider' && PAIR[f] === i);
		c.classList.toggle('cell', m === 'grid');
	});
	root.classList.toggle('slider', m === 'slider');
	tabbar.classList.toggle('a', AUD.includes(f));
	tabbar.innerHTML =
		m === 'slider' && r.tabs
			? r.tabs
					.map(
						(q, k) =>
							'<span class="' +
							(k === f || PAIR[f] === k ? 'on' : '') +
							'" style="left:' +
							q[0] +
							'px;top:' +
							q[1] +
							'px;width:' +
							q[2] +
							'px;height:' +
							q[3] +
							'px"><i>' +
							String(k + 1).padStart(2, '0') +
							'</i>' +
							NAMES[k] +
							'</span>',
					)
					.join('')
			: '';
	0;
}
/* one transition at a time: fade content out, move boxes, fade content in. Requests during a move are queued (latest wins). */
function go(m, f) {
	if (m === mode && f === feat) return;
	if (m === 'slider' && mode === 'grid') {
		const V = window.FLVP,
			y = root.getBoundingClientRect().top - (V && V.getBoundingClientRect ? V.getBoundingClientRect().top : 0);
		if (V && (y < 0 || y > 140)) V.scrollTo({ top: V.scrollTop + y - 70, behavior: 'smooth' });
	}
	if (busy) {
		queued = [m, f];
		return;
	}
	busy = true;
	mode = m;
	feat = f;
	stage.classList.add('moving');
	setTimeout(() => {
		place(m, f);
		setTimeout(() => {
			stage.classList.remove('moving');
			busy = false;
			if (queued) {
				const q = queued;
				queued = null;
				go(q[0], q[1]);
			}
		}, MOVE);
	}, OUT);
}
const hover = matchMedia('(hover:hover)').matches;
function idxAt(e) {
	const c = e.target.closest('.bc');
	return c ? cards.indexOf(c) : -1;
}
/* click to open (no hover morph) */
/* v4.11: no click-to-open view. Files morph in place on hover (CSS); touch screens open a file on the first tap, the second tap follows its link. */
cards.forEach((c, i) =>
	c.addEventListener('click', (e) => {
		if (hover || (e.target.closest('.bgo') && c.classList.contains('open'))) return;
		if (!c.classList.contains('open')) {
			e.preventDefault();
			cards.forEach((o) => o.classList.toggle('open', o === c));
		}
	}),
);
/* a test that starts in the grid opens its tile to show the result */
stage.addEventListener('flab:test', (e) => {
	const i = cards.indexOf(e.target.closest('.bc'));
	if (i < 0) return;
	root.dataset.lock = 1;
	if (!(mode === 'slider' && feat === i)) go('slider', i);
});
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape') cards.forEach((o) => o.classList.remove('open'));
});
if ($('#s') && $('#calcf')) {
	/* old store calculator: only when its markup is on the page */
	const fmt = (n) => Math.round(n).toLocaleString('en-US');
	function calc() {
		const v = +$('#s').value,
			c = +$('#cr').value,
			a = +$('#a').value;
		$('#so').textContent = Math.round(v / 1000) + 'k';
		$('#co').textContent = c.toFixed(1) + '%';
		$('#ao').textContent = '$' + a;
		const o = v * (c / 100),
			rv = o * a;
		$('#out').textContent = '+$' + fmt(rv * 0.3);
		const ct = document.querySelector('.bc.calc .T');
		if (ct) ct.dataset.v = '+$' + fmt(rv * 0.3) + '/mo';
		$('#b1').textContent = fmt(o);
		$('#b2').textContent = '$' + fmt(rv);
		$('#b3').textContent = '$' + fmt(rv * 1.3);
	}
	['#s', '#cr', '#a'].forEach((i) => ($(i).oninput = calc));
	calc();
	$('#calcf').addEventListener('submit', async (ev) => {
		ev.preventDefault();
		const o = $('#cbo'),
			em = $('#ce').value;
		if (!/^\S+@\S+\.\S+$/.test(em)) {
			o.textContent = 'Enter a valid email.';
			return;
		}
		const fd = new FormData(ev.target);
		fd.append('action', 'flab_request');
		fd.append('kind', 'calculator');
		fd.append('nonce', FLAB.nonce);
		fd.append('page', location.href);
		fd.append('visits', $('#s').value);
		fd.append('conv', $('#cr').value);
		fd.append('aov', $('#a').value);
		fd.append('lift', $('#out').textContent);
		o.textContent = 'Sending…';
		try {
			const r = await fetch(FLAB.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }),
				d = await r.json();
			o.textContent =
				d && d.success
					? 'Plan for ' + $('#out').textContent + '/mo is on its way.'
					: (d && d.data && d.data.msg) || 'Something went wrong.';
			if (d && d.success && window.dataLayer) dataLayer.push({ event: 'lab_request', form: 'calculator' });
		} catch (_) {
			o.textContent = 'Network error. Please try again.';
		}
	});
}
place('grid', -1);
window.FLBENTO_PLACE = () => place(mode, feat);
/* dossier layout: lead sentence, figure label, link to the matching free test */
const TESTFOR = {},
	TNAME = {
		7: 'Calculate what your store could add',
		8: 'Run the free SEO report',
		9: 'Run the free UI/UX audit',
		10: 'Run the free marketing audit',
	};
cards.forEach((c, i) => {
	const fp = c.querySelector('.full p');
	if (fp && !fp.dataset.split) {
		fp.dataset.split = 1;
		const m = fp.textContent.match(/^(.+?[.!?])\s+(.*)$/s);
		if (m) {
			const ld = document.createElement('p');
			ld.className = 'lead';
			ld.textContent = m[1];
			fp.textContent = m[2];
			fp.parentNode.insertBefore(ld, fp);
		}
		const lb = document.createElement('div');
		lb.className = 'mono abs';
		lb.textContent = 'Abstract';
		fp.parentNode.insertBefore(lb, fp.parentNode.firstChild);
	}
	const vz = c.querySelector('.bvz');
	if (vz) vz.dataset.fig = 'FIG. ' + String(i + 1).padStart(2, '0') + ' · ' + (vz.dataset.s || '').toUpperCase();
	if (TESTFOR[i] !== undefined) {
		const a = document.createElement('button');
		a.type = 'button';
		a.className = 'tlink';
		a.innerHTML = '<span class="mono">Free lab test</span><b></b><i>→</i>';
		a.querySelector('b').textContent = TNAME[TESTFOR[i]];
		a.addEventListener('click', (e) => {
			e.preventDefault();
			e.stopPropagation();
			delete root.dataset.lock;
			go('slider', TESTFOR[i]);
			setTimeout(
				() => {
					const u = cards[TESTFOR[i]].querySelector('.tu,#ce');
					if (u) u.focus({ preventScroll: true });
				},
				MOVE + OUT + 60,
			);
		});
		const bd = c.querySelector('.bbd');
		if (bd) bd.appendChild(a);
	}
});
cards.forEach((c) => {
	c.addEventListener('focusin', () => cards.forEach((o) => o.classList.toggle('open', o === c)));
});
document.addEventListener('click', (e) => {
	if (mode !== 'slider' || root.contains(e.target)) return;
	delete root.dataset.lock;
	go('grid', -1);
});
stage.addEventListener('focusin', (e) => {
	if (e.target.closest('.btest') && mode === 'slider') root.dataset.lock = 1;
});
let rw = stage.clientWidth;
new ResizeObserver(() => {
	if (stage.clientWidth !== rw) {
		rw = stage.clientWidth;
		cards.forEach((c) => (c.style.transition = 'none'));
		place(mode, feat);
		requestAnimationFrame(() => cards.forEach((c) => (c.style.transition = '')));
	}
}).observe(root);
const C = [...document.querySelectorAll('.bvz')].map((el) => {
	const c = document.createElement('canvas');
	el.appendChild(c);
	const o = {
		c,
		x: c.getContext('2d'),
		k: el.dataset.s,
		s: {},
		m: { x: -1, y: -1, in: 0 },
		card: el.closest('.bc,.fp,.ftab'),
	};
	o.card.addEventListener('pointermove', (e) => {
		const r = c.getBoundingClientRect();
		o.m.x = e.clientX - r.left;
		o.m.y = e.clientY - r.top;
		o.m.in = 1;
	});
	o.card.addEventListener('pointerleave', () => (o.m.in = 0));
	return o;
});
const rr = (x, a, b, w, h, r) => {
	x.beginPath();
	x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h);
};
const F = {
	voice(x, w, h, t, m) {
		const cx = m.in ? m.x : w * 0.6,
			cy = m.in ? m.y : h * 0.5;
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
	funnel(x, w, h, t, m, s) {
		const top = 4,
			bot = h - 4,
			hw = (y) => Math.min(w, h * 1.6) * (0.36 - 0.28 * Math.max(0, Math.min(1, (y - top) / (bot - top))));
		x.strokeStyle = WW(x) + '.25)';
		x.beginPath();
		x.moveTo(w / 2 - hw(top), top);
		x.lineTo(w / 2 - hw(bot), bot);
		x.moveTo(w / 2 + hw(top), top);
		x.lineTo(w / 2 + hw(bot), bot);
		x.stroke();
		s.p = s.p || [];
		if (s.p.length < 70) s.p.push({ y: top - R() * 20, v: 0.5 + R() * 1.2, o: R() - 0.5 });
		for (const p of s.p) {
			p.y += p.v * (h / 150);
			const a = hw(p.y),
				px = w / 2 + p.o * 2 * (a - 2);
			x.fillStyle = p.y > bot - 12 ? '#FF0000' : WW(x) + '.85)';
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
				v = h * 0.1 + h * 0.6 * g * (0.8 + 0.2 * Math.sin(t * 1.4 + i * 0.7)),
				X = w * 0.12 + i * ((w * 0.76) / (n - 1));
			x.fillStyle = i === n - 1 ? '#FF0000' : WW(x) + (0.12 + g * 0.4) + ')';
			x.fillRect(X - bw / 2, h - 6 - v, bw, v);
			L = [X, h - 6 - v];
		}
		x.fillStyle = FG(x);
		x.font = '600 12px IBM Plex Mono';
		x.textAlign = 'center';
		x.fillText('#1', L[0], L[1] - 6);
		x.textAlign = 'left';
	},
	web(x, w, h, t, m) {
		const s = Math.min(w, h * 1.5),
			ox = (w - s) / 2,
			B = [
				[0.1, 0.06, 0.8, 0.1],
				[0.1, 0.22, 0.8, 0.28],
				[0.1, 0.56, 0.24, 0.2],
				[0.38, 0.56, 0.24, 0.2],
				[0.66, 0.56, 0.24, 0.2],
				[0.1, 0.82, 0.8, 0.1],
			],
			p = (t * 0.3) % 1.6;
		B.forEach((b, i) => {
			const k = Math.max(0, Math.min(1, (p - i * 0.1) * 4)),
				X = ox + b[0] * s,
				Y = b[1] * h + (1 - k) * 14,
				Wd = b[2] * s,
				H = b[3] * h,
				hv = m.in && m.x > X && m.x < X + Wd && m.y > Y && m.y < Y + H;
			x.globalAlpha = k;
			x.fillStyle = hv ? '#FF0000' : i === 1 ? RD + '.25)' : WW(x) + '.06)';
			x.strokeStyle = WW(x) + '.35)';
			x.setLineDash(i === 1 ? [] : [3, 3]);
			rr(x, X, Y, Wd, H, 3);
			x.fill();
			x.stroke();
			x.setLineDash([]);
			x.globalAlpha = 1;
		});
	},
	blob(x, w, h, t, m) {
		const cx = w / 2,
			cy = h / 2,
			R0 = Math.min(w, h) * 0.3;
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
		const ph = Math.max(30, h - 14),
			pw = ph * 0.52,
			X = w / 2 - pw / 2,
			Y = h / 2 - ph / 2,
			rh = ph / 4.5,
			P = 7 * rh * 1.25;
		x.save();
		rr(x, X, Y, pw, ph, 10);
		x.clip();
		for (let i = 0; i < 7; i++) {
			const y = Y + ((((i * rh * 1.25 - t * 28) % P) + P) % P) - rh / 2;
			x.fillStyle = i % 3 ? WW(x) + '.15)' : RD + '.6)';
			rr(x, X + 5, y, pw - 10, rh, 4);
			x.fill();
		}
		x.restore();
		x.strokeStyle = FG(x);
		x.lineWidth = 1.3;
		rr(x, X, Y, pw, ph, 10);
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
		x.strokeStyle = WW(x) + '.18)';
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
		x.strokeStyle = WW(x) + '.22)';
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
		x.strokeStyle = FG(x);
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
		x.strokeStyle = FG(x);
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
			x.strokeStyle = FG(x);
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
			x.fillStyle = FG(x);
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
			x.fillStyle = FG(x);
			x.font = '500 ' + Math.round(10 * Math.min(1.3, k)) + 'px "IBM Plex Mono"';
			x.textAlign = 'center';
			x.fillText('+$' + p.v, p.x, p.y);
			x.globalAlpha = 1;
			x.textAlign = 'left';
		});
		x.restore();
	},
};
/* research findings: the six chamber scenes as bento renderers */
(() => {
	const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
		ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
	const FXS = [
		(x, w, h, k, t, em) => {
			((n = 6), (g = Math.min(w, h) * 0.13), (ox = w / 2 - (n * g) / 2), (oy = h / 2 - (n * g) / 2));
			for (let i = 0; i < n * n; i++) {
				const c = i % n,
					r = Math.floor(i / n),
					sh = ease(cl(k * 1.4 - (c + r) / (2 * n)));
				const tc = (c + (r % 2 ? 1 : -1) * Math.round(sh * 2) + n * 2) % n,
					X = ox + (c + (tc - c) * sh) * g,
					Y = oy + r * g,
					lift = Math.sin(sh * PI) * 8,
					hot = (i === 14 || i === 21) && k > 0.5,
					hov = em.in && em.x > X && em.x < X + g - 6 && em.y > Y - lift && em.y < Y - lift + g - 6;
				x.fillStyle = hot || hov ? '#FF0000' : WW(x) + (0.05 + sh * 0.08) + ')';
				x.strokeStyle = WW(x) + '.35)';
				x.setLineDash(sh > 0.95 ? [] : [3, 3]);
				rr(x, X, Y - lift, g - 6, g - 6, 3);
				x.fill();
				x.stroke();
			}
			x.setLineDash([]);
			return k < 0.3 ? 'Legacy model' : k < 0.9 ? 'Restructuring' : 'New model';
		},
		(x, w, h, k, t, em) => {
			((cy = h / 2), (bpm = 60 + k * 60), (sp = bpm / 60));
			x.strokeStyle = WW(x) + '.08)';
			for (let i = 1; i < 8; i++) {
				x.beginPath();
				x.moveTo(0, (h * i) / 8);
				x.lineTo(w, (h * i) / 8);
				x.stroke();
			}
			x.lineWidth = 1.6;
			x.beginPath();
			for (let X = 0; X <= w; X += 2) {
				const ph = ((((X / w) * 3 - t * sp) % 1) + 1) % 1;
				let y = 0;
				if (ph > 0.42 && ph < 0.46) y = -14;
				else if (ph > 0.46 && ph < 0.5) y = 40 + k * 60;
				else if (ph > 0.5 && ph < 0.54) y = -(30 + k * 50);
				else if (ph > 0.6 && ph < 0.7) y = -Math.sin(((ph - 0.6) / 0.1) * PI) * 10;
				X ? x.lineTo(X, cy - y) : x.moveTo(X, cy - y);
			}
			x.strokeStyle = '#FF0000';
			x.stroke();
			x.lineWidth = 1;
			x.fillStyle = FG(x);
			x.font = '600 22px IBM Plex Mono';
			x.fillText(Math.round(bpm), 20, 44);
			x.font = '10px "IBM Plex Mono"';
			x.fillStyle = WW(x) + '.5)';
			x.fillText('BPM · EMOTIONAL RESPONSE', 20, 60);
			return k < 0.4 ? 'Neutral' : k < 0.8 ? 'Engaged' : 'Attached';
		},
		(x, w, h, k, t, em) => {
			((U = { x: w * 0.18, y: h * 0.72 }),
				(P = { x: w * 0.82, y: h * 0.28 }),
				(pts = [
					U,
					{ x: w * 0.38, y: h * 0.72 },
					{ x: w * 0.38, y: h * 0.5 },
					{ x: w * 0.62, y: h * 0.5 },
					{ x: w * 0.62, y: h * 0.28 },
					P,
				]));
			x.setLineDash([4, 5]);
			x.strokeStyle = WW(x) + '.25)';
			x.beginPath();
			pts.forEach((p, i) => (i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)));
			x.stroke();
			x.setLineDash([]);
			const L = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p.x - pts[i].x, p.y - pts[i].y), 0);
			let rem = ease(k) * L,
				hd = U;
			x.strokeStyle = '#FF0000';
			x.lineWidth = 2;
			x.beginPath();
			x.moveTo(U.x, U.y);
			for (let i = 1; i < pts.length && rem > 0; i++) {
				const a = pts[i - 1],
					b = pts[i],
					sl = Math.hypot(b.x - a.x, b.y - a.y),
					f = Math.min(1, rem / sl);
				hd = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
				x.lineTo(hd.x, hd.y);
				rem -= sl;
			}
			x.stroke();
			x.lineWidth = 1;
			x.fillStyle = FG(x);
			x.beginPath();
			x.arc(U.x, U.y, 8, 0, 7);
			x.fill();
			x.fillStyle = k > 0.97 ? '#FF0000' : WW(x) + '.2)';
			x.strokeStyle = '#FF0000';
			rr(x, P.x - 12, P.y - 12, 24, 24, 5);
			x.fill();
			x.stroke();
			x.fillStyle = '#FF0000';
			x.beginPath();
			x.arc(hd.x, hd.y, 4 + Math.sin(t * 6) * 1.5, 0, 7);
			x.fill();
			x.fillStyle = WW(x) + '.6)';
			x.font = '9px "IBM Plex Mono"';
			x.fillText('USER', U.x - 12, U.y + 22);
			x.fillText('PRODUCT', P.x - 22, P.y - 20);
			return k > 0.97 ? 'Converted' : 'Friction ' + Math.round((1 - k) * 100) + '%';
		},
		(x, w, h, k, t, em) => {
			((r = Math.min(w, h) * 0.26),
				(d = (1 - ease(k)) * r * 1.6 + r * 0.55),
				(A = { x: w / 2 - d / 2, y: h / 2 }),
				(B = { x: w / 2 + d / 2, y: h / 2 }));
			x.lineWidth = 1.4;
			x.strokeStyle = FG(x);
			x.beginPath();
			x.arc(A.x, A.y, r, 0, 7);
			x.stroke();
			x.strokeStyle = '#FF0000';
			x.beginPath();
			x.arc(B.x, B.y, r, 0, 7);
			x.stroke();
			x.save();
			x.beginPath();
			x.arc(A.x, A.y, r, 0, 7);
			x.clip();
			x.fillStyle = RD + (0.25 + 0.25 * Math.sin(t * 2) ** 2) + ')';
			x.beginPath();
			x.arc(B.x, B.y, r, 0, 7);
			x.fill();
			x.restore();
			x.font = '600 12px IBM Plex Mono';
			x.fillStyle = FG(x);
			x.textAlign = 'center';
			x.fillText('HELLO', A.x - r * 0.45, A.y + 4);
			x.fillStyle = '#FF0000';
			x.fillText('HOLA', B.x + r * 0.45, B.y + 4);
			if (k > 0.6) {
				x.fillStyle = FG(x);
				x.font = '10px "IBM Plex Mono"';
				x.fillText('ONE AUDIENCE', w / 2, h / 2 + r + 22);
			}
			x.textAlign = 'left';
			x.lineWidth = 1;
			return 'Overlap ' + Math.round(ease(k) * 100) + '%';
		},
		(x, w, h, k, t, em) => {
			((bw = w * 0.56),
				(bh = h * 0.42),
				(bx = w / 2 - bw / 2),
				(by = h / 2 - bh / 2),
				(push = cl(k / 0.6)),
				(out = ease(cl((k - 0.6) / 0.4))));
			x.setLineDash([5, 4]);
			x.strokeStyle = WW(x) + (0.5 - out * 0.3) + ')';
			x.strokeRect(bx, by, bw, bh);
			x.setLineDash([]);
			x.fillStyle = WW(x) + '.4)';
			x.font = '9px "IBM Plex Mono"';
			x.fillText('AD · 300×250', bx + 8, by + 14);
			const ox = w / 2 + out * w * 0.26,
				oy = h / 2 - out * h * 0.28,
				r = 12 + push * 16;
			for (let i = 0; i < 4; i++) {
				const a = (t * 0.6 + i / 4) % 1;
				x.strokeStyle = RD + (1 - a) * 0.6 + ')';
				x.beginPath();
				x.arc(ox, oy, r + a * 40, 0, 7);
				x.stroke();
			}
			x.fillStyle = '#FF0000';
			x.beginPath();
			x.arc(ox, oy, r, 0, 7);
			x.fill();
			return out > 0 ? 'Breach' : 'Contained';
		},
		(x, w, h, k, t, em) => {
			((L = [3, 5, 5, 2]),
				(N = L.map((n, l) =>
					Array.from({ length: n }, (_, j) => [w * (0.14 + l * 0.24), h * (0.5 + (j - (n - 1) / 2) * 0.16)]),
				)),
				(act = Math.floor(k * 4)));
			for (let l = 0; l < 3; l++)
				N[l].forEach((a, i) =>
					N[l + 1].forEach((b, j) => {
						const on = l < act;
						x.strokeStyle = on ? WW(x) + '.25)' : WW(x) + '.07)';
						x.beginPath();
						x.moveTo(...a);
						x.lineTo(...b);
						x.stroke();
						if (on) {
							const u = (t * 0.7 + i * 0.13 + j * 0.29 + l * 0.4) % 1;
							x.fillStyle = '#FF0000';
							x.fillRect(a[0] + (b[0] - a[0]) * u - 1.5, a[1] + (b[1] - a[1]) * u - 1.5, 3, 3);
						}
					}),
				);
			N.forEach((ly, l) =>
				ly.forEach((p) => {
					x.fillStyle = l <= act ? (l === 3 ? '#FF0000' : FG(x)) : WW(x) + '.2)';
					x.beginPath();
					x.arc(p[0], p[1], l === 3 ? 6 : 4.5, 0, 7);
					x.fill();
				}),
			);
			return 'Layer ' + Math.min(4, act + 1) + '/4 · 24/7';
		},
	];
	FXS.forEach((fn, i) => {
		F['fx' + i] = (x, w, h, t, m, s) => {
			const card = s.card || null;
			const k = Math.min(1, ((t + i * 1.3) * 0.16) % 1.3);
			x.save();
			const lab = fn(x, w, h, k, t, m || { in: 0 });
			x.restore();
			if (lab && h > 120) {
				x.fillStyle = WW(x) + '.55)';
				x.font = '10px "IBM Plex Mono"';
				x.textAlign = 'left';
				x.fillText(String(lab).toUpperCase(), 12, h - 12);
				x.fillStyle = '#FF0000';
				x.textAlign = 'right';
				x.fillText(Math.round(k * 100) + '%', w - 12, h - 12);
				x.textAlign = 'left';
			}
		};
	});
})();

/* canvases redraw only when their card is visible and not mid-move */
const t0 = performance.now();
(function L(n) {
	const t = Math.max(0, (n - t0) / 1000);
	C.forEach((o) => {
		if (
			!o.card ||
			(busy && o.card.classList.contains('bc')) ||
			(o.card.classList.contains('fp') && !o.card.classList.contains('on'))
		)
			return;
		{
			const rb = o.c.getBoundingClientRect();
			if (rb.bottom < 0 || rb.top > innerHeight) return;
		}
		const w = o.c.clientWidth,
			h = o.c.clientHeight;
		if (!w || !h) return;
		if (o.c.width !== Math.round(w * DPR) || o.c.height !== Math.round(h * DPR)) {
			o.c.width = Math.round(w * DPR);
			o.c.height = Math.round(h * DPR);
		}
		o.x.setTransform(DPR, 0, 0, DPR, 0, 0);
		o.x.clearRect(0, 0, w, h);
		F[o.k](o.x, w, h, t, o.m, o.s);
	});
	requestAnimationFrame(L);
})(t0);
}
