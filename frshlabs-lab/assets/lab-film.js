/* Service hero films: a pinned, full-screen scene built by scrolling.
   Each service page's hero (#svfilm[data-film]) holds a stage; scroll progress through the section drives the scene. */
(function () {
	var sec = document.getElementById('svfilm');
	if (!sec) return;
	var stage = sec.querySelector('.flm-stage'),
		copy = sec.querySelector('.flm-copy'),
		big = sec.querySelector('.flm-big'),
		hint = sec.querySelector('.flm-hint'),
		prog = sec.querySelector('.flm-prog i'),
		kind = sec.getAttribute('data-film'),
		reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm');
	var cl = function (v) {
			return v < 0 ? 0 : v > 1 ? 1 : v;
		},
		seg = function (p, a, b) {
			return cl((p - a) / (b - a));
		},
		ez = function (t) {
			return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
		},
		mix = function (a, b, t) {
			return a + (b - a) * t;
		},
		el = function (tag, cls, html, parent) {
			var e = document.createElement(tag);
			if (cls) e.className = cls;
			if (html) e.innerHTML = html;
			(parent || stage).appendChild(e);
			return e;
		};

	/* ---------- Web Design: a real site is specced, built and shipped on an artboard ---------- */
	var KODA_ART =
		'<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="#0A0C00"/><circle cx="292" cy="92" r="38" fill="#FF0000"/>' +
		'<g fill="none" stroke="#fff" stroke-width="1.4"><path d="M40 260 H360"/><path d="M70 260 V120 H190 V260"/><path d="M190 260 V80 H300 V260"/><path d="M300 260 V150 H350 V260"/>' +
		'<path d="M86 140 h28 v24 h-28 z M126 140 h28 v24 h-28 z M86 176 h28 v24 h-28 z M126 176 h28 v24 h-28 z M86 212 h68 v48"/>' +
		'<path d="M206 100 V250 M224 100 V250 M242 100 V250 M260 100 V250 M278 100 V250"/><path d="M190 120 H300 M190 160 H300 M190 200 H300"/><path d="M312 170 h26 v20 h-26 z M312 205 h26 v20 h-26 z"/></g></svg>';
	function tile(n) {
		var d = [
			'<path d="M10 70 H90 M20 70 V30 L50 12 L80 30 V70 M38 70 V46 H62 V70"/>',
			'<path d="M10 70 H90 M18 70 V22 H46 V70 M46 70 V38 H82 V70 M24 30 h16 M24 40 h16 M24 50 h16 M54 46 h20 M54 56 h20"/>',
			'<path d="M10 70 H90 M14 70 Q50 6 86 70 M30 70 V52 M50 70 V40 M70 70 V52"/>',
		][n];
		return '<svg viewBox="0 0 100 80"><g fill="none" stroke="#0A0C00" stroke-width="1.6">' + d + '</g><circle cx="' + [80, 76, 22][n] + '" cy="16" r="6" fill="#FF0000"/></svg>';
	}
	function webDesign() {
		/* the artboard: a 1200 x 760 page drawn at real size and scaled to fit */
		var ab = el('div', 'wd-ab'),
			rul = el('div', 'wd-rul', '<i class="x"></i><i class="y"></i>', ab),
			grid = el('div', 'wd-grid', new Array(13).join('<i></i>'), ab),
			site = el(
				'div',
				'wd-site',
				'<header><b>KŌDA</b><nav><span>Work</span><span>Studio</span><span>Journal</span><span>Contact</span></nav><em>Start a project</em></header>' +
					'<section class="wd-h"><div><small>Architecture · Lisbon</small><h2>Spaces that sell themselves.</h2><p>We design homes, shops and offices people remember, from the first sketch to the keys.</p><div class="wd-btn"><u>See our work</u><s>Book a visit</s></div></div><figure>' + KODA_ART + '</figure></section>' +
					'<section class="wd-st"><div><strong>120+</strong><span>Projects built</span></div><div><strong>14</strong><span>Design awards</span></div><div><strong>98%</strong><span>Delivered on time</span></div></section>' +
					'<section class="wd-t"><div>' + tile(0) + '<b>Casa Alfama</b><span>Residential · 2025</span></div><div>' + tile(1) + '<b>Rua 12 Offices</b><span>Workplace · 2024</span></div><div>' + tile(2) + '<b>Mercado Norte</b><span>Retail · 2024</span></div></section>',
				ab
			),
			spec = el(
				'div',
				'wd-spec',
				'<i style="left:60px;top:150px;width:520px" class="h"><b>H1 · 72 / 76 · Plex Mono 700</b></i>' +
					'<i style="left:640px;top:118px;height:372px" class="v"><b>Image · 4:3</b></i>' +
					'<i style="left:60px;top:520px;width:1080px" class="h"><b>3 columns · 24 gutter</b></i>' +
					'<i style="left:60px;top:395px;width:300px" class="h"><b>CTA · 48 tall · 4.8:1 contrast</b></i>',
				ab
			),
			ph = el(
				'div',
				'wd-ph',
				'<div class="wd-pn"><i></i></div><div class="wd-ps"><header><b>KŌDA</b><span>☰</span></header><small>Architecture · Lisbon</small><h2>Spaces that sell themselves.</h2><p>Homes, shops and offices people remember.</p><figure>' + KODA_ART + '</figure><u>See our work</u></div>'
			),
			sc = el('div', 'wd-sc', ['Performance 98', 'Accessibility 100', 'Best practices 100', 'SEO 100'].map(function (t) {
				var n = t.split(' ').pop();
				return '<div><span>' + n + '</span><b>' + t.replace(' ' + n, '') + '</b></div>';
			}).join('')),
			lbl = el('div', 'wd-lbl mono', ''),
			S = [].slice.call(site.children),
			C = [].slice.call(sc.children);
		var AW = 1200,
			AH = 760;
		return function (p, W, H) {
			var mob = W < 900;
			var tIn = ez(seg(p, 0.1, 0.22)),
				tWire = seg(p, 0.24, 0.44),
				tFill = ez(seg(p, 0.44, 0.58)),
				tPh = ez(seg(p, 0.6, 0.7)),
				tSc = seg(p, 0.7, 0.8),
				tEnd = 0; /* the scene stays centred; the whole stage fades out at the end */
			/* where the artboard sits: centre stage while building, then the right column of the final layout */
			var g = mob ? 20 : Math.max(32, W * 0.045),
				topPad = 74,
				sBuild = Math.min((W - g * 2) * (mob ? 1 : 0.8) / AW, (H - topPad - 120) / AH),
				colX = W * 0.47,
				sEnd = mob ? Math.min((W - g * 2) / AW, H * 0.3 / AH) : Math.min((W - colX - g) / AW, (H - topPad - 80) * 0.78 / AH),
				s = mix(sBuild * mix(0.9, 1, tIn), sEnd, tEnd),
				bw = AW * s,
				bh = AH * s,
				xB = W / 2 - (bw + tPh * 390 * s * 0.9 * 0.4) / 2,
				yB = topPad + (H - topPad - bh) / 2 - 10,
				xE = mob ? W / 2 - bw / 2 : colX,
				yE = mob ? topPad + 14 : topPad + (H - topPad - bh) / 2;
			ab.style.cssText = 'transform:translate(' + mix(xB, xE, tEnd) + 'px,' + mix(yB, yE, tEnd) + 'px) scale(' + s + ');opacity:' + tIn;
			rul.style.opacity = grid.style.opacity = (1 - tFill) * 0.9;
			/* wireframe: each block draws its outline in turn; design: real content fades in */
			S.forEach(function (e, i) {
				var t = seg(tWire, i * 0.18, i * 0.18 + 0.4);
				e.style.setProperty('--w', t);
				e.style.setProperty('--f', tFill);
			});
			site.classList.toggle('fill', tFill > 0.02);
			spec.style.opacity = seg(tWire, 0.5, 1) * (1 - tFill);
			/* responsive: the phone slides in front of the desktop */
			var phS = s * 0.9,
				ax = mix(xB, xE, tEnd),
				ay = mix(yB, yE, tEnd),
				phx = ax + bw - 390 * phS * 0.6,
				phy = ay + bh - 780 * phS + 40 * s;
			ph.style.cssText = 'transform:translate(' + phx + 'px,' + (phy + (1 - tPh) * 120) + 'px) scale(' + phS + ');opacity:' + tPh;
			/* launch: scores pop in under the desktop */
			sc.style.cssText = 'width:' + (mob ? W - 2 * g : W) + 'px;transform:translate(' + (mob ? g : 0) + 'px,' + Math.min(ay + bh + 18, H - 52) + 'px);opacity:' + tSc;
			C.forEach(function (c, i) {
				c.classList.toggle('on', tSc > 0.15 + i * 0.2);
			});
			lbl.textContent = p < 0.24 ? '01 · Grid' : p < 0.44 ? '02 · Wireframe' : p < 0.6 ? '03 · Design' : p < 0.7 ? '04 · Responsive' : '05 · Launch';
			lbl.style.opacity = p > 0.12 && p < 0.84 ? 1 : 0;
		};
	}

	/* ---------- shared scene kit: a fixed-size board (desktop layout) scaled to fit; on phones it zooms to the board's core column ---------- */
	function board(cls, BW, BH) {
		return el('div', 'fs-board ' + cls);
	}
	function at(parent, cls, x, y, w, h, html) {
		var e = el('div', cls, html || '', parent);
		e.style.left = x + 'px';
		e.style.top = y + 'px';
		if (w) e.style.width = w + 'px';
		if (h) e.style.height = h + 'px';
		return e;
	}
	function fit(b, BW, BH, cx, cw, p, W, H) {
		var mob = W < 900,
			g = mob ? 14 : Math.max(32, W * 0.045),
			top = 74,
			tIn = ez(seg(p, 0.08, 0.2)),
			s = mob ? Math.min((W - 2 * g) / cw, (H - top - 60) / BH) : Math.min((W - 2 * g) / BW, (H - top - 60) / BH);
		s *= mix(0.94, 1, tIn);
		var x = mob ? W / 2 - (cx + cw / 2) * s : W / 2 - (BW * s) / 2,
			y = top + (H - top - BH * s) / 2;
		b.style.cssText = 'width:' + BW + 'px;height:' + BH + 'px;transform:translate(' + x + 'px,' + y + 'px) scale(' + s + ');opacity:' + tIn;
		return mob;
	}
	/* fade + rise a piece in as t goes 0 -> 1 */
	function rise(e, t, dy) {
		e.style.opacity = t;
		e.style.transform = 'translateY(' + (1 - t) * (dy == null ? 18 : dy) + 'px)';
	}
	function fmt(n) {
		return Math.round(n).toLocaleString('en-US');
	}
	function kfmt(n) {
		return n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : fmt(n);
	}
	function outE(t) {
		return 1 - (1 - t) * (1 - t);
	}
	function stepLabel(p, cuts, names) {
		var lbl = el('div', 'wd-lbl mono', '');
		return function (p) {
			var i = 0;
			while (i < cuts.length && p >= cuts[i]) i++;
			lbl.textContent = names[Math.max(0, i - 1)];
			lbl.style.opacity = p > cuts[0] && p < 0.84 ? 1 : 0;
		};
	}
	/* a small brand mark reused by several scenes */
	function mark(fill, ink) {
		return '<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="40" fill="none" stroke="' + ink + '" stroke-width="6"/><path d="M10 52 A40 40 0 0 0 90 52 Z" fill="' + fill + '"/><path d="M38 42 C32 32 44 26 38 16 M50 42 C44 32 56 26 50 16 M62 42 C56 32 68 26 62 16" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/></svg>';
	}

	/* ---------- SEO: a real results page; your listing swaps its way up from #47 to #1 ---------- */
	function seo() {
		var BW = 1200,
			BH = 700,
			b = board('seo2'),
			q = 'digital marketing agency near me',
			RES = [
				['brightpath.agency', 'BrightPath · Digital Marketing Agency', 'Full-service agency for growing brands. SEO, paid media and content that converts.'],
				['northloop.co', 'Northloop Marketing | SEO and PPC Experts', 'Award-winning team helping local businesses rank higher and get more calls.'],
				['clicksmith.com', 'Clicksmith · Performance Marketing Near You', 'Data-driven campaigns with transparent monthly reporting.'],
				['harborandhue.com', 'Harbor & Hue Creative Studio', 'Branding, web design and social for brands that want to stand out.'],
				['upward.media', 'Upward Media | Local SEO Agency', 'Show up on Google Maps and turn searches into customers.'],
				['signalfire.io', 'Signalfire · Growth Marketing for Startups', 'Acquisition, lifecycle and analytics for venture-backed companies.'],
				['metro-digital.net', 'Metro Digital · Websites and Marketing', 'Affordable websites, SEO packages and social media management.'],
				['tallgrass.agency', 'Tallgrass Agency | Paid Social and Search', 'We plan, buy and optimize ads across Google, Meta and TikTok.'],
				['corelabs.co', 'Core Labs Marketing · Strategy First', 'Positioning, messaging and campaigns built on research.'],
				['wavecrest.com', 'Wavecrest Digital | Lead Generation', 'Pay-per-call, PPC and landing pages that bring in qualified leads.'],
			],
			ROWH = 96,
			N = 47,
			/* left: position, history and traffic */
			pos = at(b, 'seo2-pos fs-side', 40, 110, 230, 480, '<div class="mono fs-h">Your position</div><strong>#47</strong><small class="mono">Page 5</small><svg viewBox="0 0 230 90" preserveAspectRatio="none"><path d=""/></svg><div class="seo2-tr"><span class="mono">Organic visits / mo</span><b>0</b><em class="mono">+0%</em></div>'),
			posN = pos.querySelector('strong'),
			posP = pos.querySelector('small'),
			hist = pos.querySelector('path'),
			trB = pos.querySelector('.seo2-tr b'),
			trE = pos.querySelector('.seo2-tr em'),
			/* centre: the results page */
			win = at(b, 'seo2-win', 300, 30, 600, 640, '<div class="seo2-bar"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="none" stroke="#0A0C00" stroke-width="2"/><path d="M15 15 L21 21" stroke="#0A0C00" stroke-width="2"/></svg><span></span><i></i></div><div class="seo2-tabs mono"><span class="on">All</span><span>Maps</span><span>Images</span><span>News</span><em>About 2,140,000 results</em></div><div class="seo2-vp"><div class="seo2-list"></div></div>'),
			typed = win.querySelector('.seo2-bar span'),
			list = win.querySelector('.seo2-list'),
			others = [],
			me,
			seps = [];
		for (var k = 1; k <= N - 1; k++) {
			var d = RES[(k * 7) % RES.length];
			others.push({ k: k, e: el('div', 'seo2-r', '<i class="mono"></i><div><small class="mono">' + d[0] + '</small><b>' + d[1] + '</b><p>' + d[2] + '</p></div>', list) });
		}
		me = el('div', 'seo2-r me', '<i class="mono"></i><div><small class="mono">yourbrand.com</small><b>Your Brand · Digital Marketing Agency Near You</b><p>Rated 4.9 by 212 clients. SEO, ads and websites that bring in customers.</p><em class="mono">★★★★★ 4.9 · Open now · Call</em></div>', list);
		for (var pg = 1; pg < 5; pg++) {
			var sp = el('div', 'seo2-pg mono', 'Page ' + (pg + 1), list);
			sp.style.transform = 'translateY(' + pg * 10 * ROWH + 'px)';
			seps.push(sp);
		}
		var meI = me.querySelector('i'),
			/* right: the audit that moves it */
			FX = [['Page speed', '4.8s', '1.2s', 0.25], ['Pages indexed', '38%', '100%', 0.38], ['Backlinks', '12', '140', 0.1], ['Business profile', 'Missing', 'Verified', 0], ['Keyword map', 'None', '46 pages', 0]],
			aud = at(b, 'seo2-aud fs-side', 930, 110, 240, 520, '<div class="mono fs-h">SEO audit</div><div class="seo2-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><circle class="v" cx="50" cy="50" r="42" pathLength="100"/></svg><b>34</b><span class="mono">Score</span></div>' + FX.map(function (f) {
				return '<div class="seo2-f"><span>' + f[0] + '</span><div><s class="mono">' + f[1] + '</s><b class="mono">' + f[2] + '</b></div><i><u></u></i></div>';
			}).join('')),
			ring = aud.querySelector('circle.v'),
			ringN = aud.querySelector('.seo2-ring b'),
			FE = [].slice.call(aud.querySelectorAll('.seo2-f')),
			lab = stepLabel(0, [0.04, 0.16, 0.3, 0.5, 0.7], ['01 · Search', '02 · Audit', '03 · Fix', '04 · Climb', '05 · Rank #1']),
			vpH = 640 - 120;
		return function (p, W, H) {
			fit(b, BW, BH, 300, 600, p, W, H);
			lab(p);
			typed.textContent = q.slice(0, Math.round(q.length * seg(p, 0.04, 0.14)));
			win.style.opacity = seg(p, 0.02, 0.08);
			var tc = ez(seg(p, 0.24, 0.76)),
				rf = mix(N, 1, tc),
				r = Math.max(1, Math.round(rf));
			/* everyone at or below your rank is pushed down one slot; you sit in the gap */
			others.forEach(function (o) {
				var slot = o.k - 1 + cl(o.k - rf + 1),
					y = slot * ROWH;
				o.e.style.transform = 'translateY(' + y + 'px)';
				o.e.querySelector('i').textContent = '#' + Math.round(slot + 1);
			});
			me.style.transform = 'translateY(' + (rf - 1) * ROWH + 'px)';
			meI.textContent = '#' + r;
			me.classList.toggle('top', r === 1);
			var view = Math.max(0, (rf - 1) * ROWH - ROWH * 1.6);
			list.style.transform = 'translateY(' + -view + 'px)';
			rise(pos, ez(seg(p, 0.16, 0.24)), 16);
			posN.textContent = '#' + r;
			posP.textContent = r === 1 ? 'Top of page 1' : 'Page ' + Math.ceil(r / 10);
			pos.classList.toggle('top', r === 1);
			/* rank history: drawn as the climb happens */
			var pts = [];
			for (var s = 0; s <= 24; s++) {
				var tt = (s / 24) * tc,
					rr2 = mix(N, 1, tt) + Math.sin(s * 1.7) * 2 * (1 - tt);
				pts.push(((s / 24) * 230).toFixed(1) + ' ' + ((Math.max(1, rr2) / N) * 86 + 2).toFixed(1));
			}
			hist.setAttribute('d', 'M' + pts.join(' L'));
			trB.textContent = fmt(mix(1240, 18600, outE(tc)));
			trE.textContent = '+' + Math.round(1400 * outE(tc)) + '%';
			rise(aud, ez(seg(p, 0.14, 0.22)), 16);
			var ta = ez(seg(p, 0.28, 0.56));
			ring.style.strokeDasharray = mix(34, 96, ta) + ' 100';
			ringN.textContent = Math.round(mix(34, 96, ta));
			FE.forEach(function (f, i) {
				var t = ez(seg(p, 0.28 + i * 0.05, 0.36 + i * 0.05));
				f.classList.toggle('ok', t > 0.98);
				f.querySelector('u').style.width = mix(FX[i][3] * 100, 100, t) + '%';
			});
		};
	}

	/* ---------- Digital Marketing: a month of content is planned, made, published and measured ---------- */
	function marketing() {
		var BW = 1200,
			BH = 700,
			b = board('mkt'),
			aud = at(b, 'mkt-aud', 300, 18, 600, 40, ['Coffee lovers 25 to 40', 'Within 10 miles', 'Instagram · TikTok · Email'].map(function (t) {
				return '<span>' + t + '</span>';
			}).join('')),
			cal = at(b, 'mkt-cal fs-dk', 300, 74, 600, 430, '<div class="mkt-ch"><b>March content calendar</b><span class="mono">16 posts · 4 emails · 2 creators</span></div><div class="mkt-wd mono"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div><div class="mkt-g"></div>'),
			grid = cal.querySelector('.mkt-g'),
			cells = [],
			K = { 1: 'Reel', 2: 'Post', 4: 'Email', 5: 'Reel', 7: 'Story', 8: 'Post', 10: 'Creator', 11: 'Reel', 13: 'Email', 14: 'Post', 16: 'Reel', 17: 'Story', 19: 'Creator', 20: 'Post', 22: 'Email', 23: 'Reel', 25: 'Post', 26: 'Email', 27: 'Reel' },
			posts = [];
		for (var d = 0; d < 28; d++) {
			var c = el('div', 'mkt-d', '<i class="mono">' + (d + 1) + '</i>', grid);
			cells.push(c);
			if (K[d]) posts.push(el('span', 'mkt-p mkt-' + K[d].toLowerCase(), K[d], c));
		}
		var cr = at(b, 'mkt-cr fs-side', 40, 74, 230, 430, '<div class="mono fs-h">Creators</div>' + [['MR', '@mariabrews', '84K'], ['JT', '@jt.roasts', '212K'], ['AL', '@ana.local', '39K']].map(function (c) {
				return '<div class="mkt-c"><span>' + c[0] + '</span><div><b>' + c[1] + '</b><small class="mono">' + c[2] + ' followers</small></div><em class="mono">Posted</em></div>';
			}).join('')),
			CR = [].slice.call(cr.querySelectorAll('.mkt-c')),
			ph = at(b, 'mkt-ph fs-side', 940, 60, 220, 450, '<div class="mkt-feed"><div class="mkt-fp"><header><span>E</span><b>emberroasting</b></header><figure>' + mark('#FF0000', '#0A0C00') + '</figure><footer class="mono">♥ <b>0</b> · 312 comments</footer><p>New spring blend drops Friday. Who is in?</p></div><div class="mkt-fp"><header><span>E</span><b>emberroasting</b></header><figure class="alt"></figure><footer class="mono">♥ 4,812</footer></div></div>'),
			likes = ph.querySelector('footer b'),
			feed = ph.querySelector('.mkt-feed'),
			met = at(b, 'fs-met', 300, 530, 600, 120, [['Reach', 'r'], ['Engagement', 'e'], ['New followers', 'f'], ['Sales from social', 's']].map(function (m) {
				return '<div><span class="mono">' + m[0] + '</span><b data-m="' + m[1] + '">0</b></div>';
			}).join('')),
			M = met.querySelectorAll('b'),
			lab = stepLabel(0, [0.1, 0.24, 0.38, 0.54, 0.7], ['01 · Listen', '02 · Plan', '03 · Make', '04 · Publish', '05 · Measure']);
		return function (p, W, H) {
			fit(b, BW, BH, 300, 600, p, W, H);
			lab(p);
			[].forEach.call(aud.children, function (c, i) {
				rise(c, ez(seg(p, 0.12 + i * 0.03, 0.2 + i * 0.03)), 10);
			});
			rise(cal, ez(seg(p, 0.22, 0.3)), 24);
			cells.forEach(function (c, i) {
				c.style.opacity = seg(p, 0.24 + i * 0.004, 0.27 + i * 0.004);
			});
			posts.forEach(function (e, i) {
				var t = ez(seg(p, 0.36 + i * 0.008, 0.4 + i * 0.008));
				e.style.opacity = t;
				e.style.transform = 'scale(' + mix(0.6, 1, t) + ')';
				e.classList.toggle('live', p > 0.56 + i * 0.006);
			});
			rise(cr, ez(seg(p, 0.5, 0.58)), 20);
			CR.forEach(function (c, i) {
				c.classList.toggle('on', p > 0.58 + i * 0.03);
			});
			rise(ph, ez(seg(p, 0.52, 0.6)), 30);
			likes.textContent = fmt(6240 * outE(seg(p, 0.58, 0.8)));
			feed.style.transform = 'translateY(' + -150 * ez(seg(p, 0.66, 0.78)) + 'px)';
			rise(met, ez(seg(p, 0.6, 0.68)), 16);
			var tm = outE(seg(p, 0.64, 0.8));
			M[0].textContent = kfmt(482000 * tm);
			M[1].textContent = (6.8 * tm).toFixed(1) + '%';
			M[2].textContent = '+' + fmt(3140 * tm);
			M[3].textContent = '$' + fmt(18400 * tm);
		};
	}

	/* ---------- Lead Generation: strangers flow through the funnel and land as booked calls ---------- */
	function leadGen() {
		var BW = 1200,
			BH = 700,
			b = board('lg'),
			SRC = [['Google Ads', 4820], ['Meta Ads', 3960], ['Organic search', 2740], ['Referrals', 880]],
			ST = [['Visitors', 12400, 420], ['Leads', 1860, 310], ['Qualified', 640, 210], ['Booked calls', 212, 130]],
			srcs = SRC.map(function (s, i) {
				return at(b, 'lg-src fs-side', 40, 150 + i * 100, 200, 64, '<span>' + s[0] + '</span><b class="mono">0</b>');
			}),
			stages = ST.map(function (s, i) {
				var x = 330 + i * 130;
				var bar = at(b, 'lg-bar', x, 340 - s[2] / 2, 100, s[2], '<i></i>');
				var lab = at(b, 'lg-lab', x - 10, 580, 120, 70, '<span class="mono">' + s[0] + '</span><b>0</b>');
				return [bar, bar.querySelector('i'), lab, lab.querySelector('b')];
			}),
			dots = [];
		for (var i = 0; i < 46; i++) dots.push(at(b, 'lg-dot', 0, 0));
		var box = at(b, 'lg-in fs-side', 880, 70, 290, 590, '<div class="mono fs-h">New leads</div>' + [['MR', 'Maria R.', 'Kitchen remodel quote', 'Google Ads', 94], ['DK', 'Daniel K.', 'Roof inspection', 'Organic', 91], ['SP', 'Sofia P.', 'Monthly bookkeeping', 'Meta Ads', 88], ['JT', 'James T.', 'Implant consult', 'Referral', 86]].map(function (l) {
				return '<div class="lg-l"><span>' + l[0] + '</span><div><b>' + l[1] + '</b><small>' + l[2] + '</small><em class="mono">' + l[3] + '</em></div><strong class="mono">' + l[4] + '</strong><u class="mono">Follow-up sent</u></div>';
			}).join('') + '<div class="lg-cal"><div class="mono">Call booked</div><b>Thu · 10:30 AM</b><small>Maria R. · Kitchen remodel</small></div>'),
			L = [].slice.call(box.querySelectorAll('.lg-l')),
			cal = box.querySelector('.lg-cal'),
			lab = stepLabel(0, [0.1, 0.26, 0.42, 0.56, 0.7], ['01 · Attract', '02 · Capture', '03 · Qualify', '04 · Book', '05 · Follow up']);
		var SX = [380, 510, 640, 770];
		return function (p, W, H) {
			var mob = fit(b, BW, BH, 300, 540, p, W, H);
			lab(p);
			srcs.forEach(function (e, i) {
				rise(e, ez(seg(p, 0.12 + i * 0.03, 0.2 + i * 0.03)), 12);
				e.querySelector('b').textContent = fmt(SRC[i][1] * outE(seg(p, 0.2, 0.5)));
			});
			stages.forEach(function (s, i) {
				var t = ez(seg(p, 0.22 + i * 0.1, 0.36 + i * 0.1));
				s[0].style.opacity = seg(p, 0.16 + i * 0.02, 0.24 + i * 0.02);
				s[1].style.transform = 'scaleY(' + t + ')';
				rise(s[2], seg(p, 0.18 + i * 0.02, 0.26 + i * 0.02), 10);
				s[3].textContent = fmt(ST[i][1] * t);
			});
			/* prospects: each dot runs from its source through the stages; most drop out along the way */
			var tf = seg(p, 0.24, 0.78),
				vis = seg(p, 0.24, 0.3) * (1 - seg(p, 0.78, 0.82));
			dots.forEach(function (d, i) {
				var u = (tf * 1.7 + i / 46) % 1,
					x = mix(mob ? 300 : 240, 880, u),
					s = i % 20,
					last = s < 3 ? 4 : s < 7 ? 3 : s < 12 ? 2 : 1,
					xEnd = last === 4 ? 900 : SX[last - 1] + 36,
					lane = 182 + (i % 4) * 100,
					spread = (((i * 37) % 10) / 10 - 0.5) * (ST[Math.min(3, Math.max(0, Math.floor((x - 330) / 130)))][2] * 0.7),
					y = mix(lane, 340 + spread, ez(cl((x - 240) / 140)));
				d.style.transform = 'translate(' + x + 'px,' + y + 'px)';
				d.style.opacity = vis * (1 - seg(x, xEnd - 30, xEnd)) * seg(tf, 0, 0.05);
				d.className = 'lg-dot' + (last === 4 ? ' hot' : '');
			});
			rise(box, ez(seg(p, 0.5, 0.58)), 20);
			L.forEach(function (l, i) {
				rise(l, ez(seg(p, 0.56 + i * 0.035, 0.62 + i * 0.035)), 16);
				l.classList.toggle('fu', p > 0.72 + i * 0.02);
			});
			rise(cal, ez(seg(p, 0.68, 0.74)), 16);
		};
	}

	/* ---------- Advertising: one budget, every channel, online and off ---------- */
	function advertising() {
		var BW = 1200,
			BH = 700,
			b = board('adv'),
			CH = [
				['Google Ads', 'Search', '<div class="adv-s"><small class="mono">Sponsored · emberroasting.com</small><b>Fresh roasted coffee, delivered</b><p>Free shipping on your first bag.</p></div>', 70, 60, 30, 36, 3.4],
				['Meta Ads', 'Instagram · Facebook', '<div class="adv-post">' + mark('#FF0000', '#0A0C00') + '<span class="mono">Shop now</span></div>', 910, 60, 25, 34, 5.1],
				['Billboard', 'I-76 · 14 weeks', '<div class="adv-bb"><b>WAKE UP<br>BETTER.</b></div>', 490, 22, 15, 12, 1.8],
				['TikTok Ads', 'Spark Ads · creators', '<div class="adv-tt"><i></i><i></i><i></i><span class="mono">▶ 1.2M views</span></div>', 70, 480, 20, 12, 2.6],
				['Radio', 'Morning drive · 30s', '<div class="adv-rd"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>', 910, 480, 10, 6, 1.4],
			],
			lines = el('div', 'adv-ln', '<svg viewBox="0 0 1200 700">' + CH.map(function (c) {
				return '<path pathLength="1" d="M600 350 L' + (c[3] + 110) + ' ' + (c[4] + 75) + '"/>';
			}).join('') + '</svg>', b),
			P = [].slice.call(lines.querySelectorAll('path')),
			hub = at(b, 'adv-hub', 440, 220, 320, 260, '<div class="mono fs-h">Media plan · Spring launch</div><div class="adv-bud">Budget <b>$24,000</b><span class="mono">/mo</span></div>' + CH.map(function (c) {
				return '<div class="adv-al"><span>' + c[0] + '</span><i><u></u></i><em class="mono">0%</em></div>';
			}).join('')),
			bud = hub.querySelector('.adv-bud b'),
			AL = [].slice.call(hub.querySelectorAll('.adv-al')),
			cards = CH.map(function (c, i) {
				return at(b, 'adv-c' + (i === 2 ? '' : ' fs-side'), c[3], c[4], 220, 150, '<header><b>' + c[0] + '</b><span class="mono">' + c[1] + '</span></header>' + c[2] + '<footer class="mono">ROAS <b>0.0x</b><em>Top performer</em></footer>');
			}),
			met = at(b, 'fs-met', 330, 520, 540, 120, [['Impressions'], ['Clicks'], ['Customers'], ['Return on ad spend']].map(function (m) {
				return '<div><span class="mono">' + m[0] + '</span><b>0</b></div>';
			}).join('')),
			M = met.querySelectorAll('b'),
			lab = stepLabel(0, [0.1, 0.26, 0.42, 0.56, 0.7], ['01 · Plan', '02 · Create', '03 · Launch', '04 · Optimize', '05 · Scale']);
		return function (p, W, H) {
			var mob = fit(b, BW, BH, 330, 540, p, W, H);
			lab(p);
			var tOpt = ez(seg(p, 0.56, 0.68)),
				tScale = ez(seg(p, 0.7, 0.78)),
				tm = outE(seg(p, 0.44, 0.8));
			rise(hub, ez(seg(p, 0.12, 0.22)), 20);
			bud.textContent = '$' + fmt(mix(24000, 36000, tScale));
			AL.forEach(function (a, i) {
				var v = mix(CH[i][5], CH[i][6], tOpt) * ez(seg(p, 0.16 + i * 0.02, 0.26 + i * 0.02));
				a.querySelector('u').style.width = (v / 40) * 100 + '%';
				a.querySelector('em').textContent = Math.round(v) + '%';
				a.classList.toggle('up', tOpt > 0.5 && CH[i][6] > CH[i][5]);
			});
			cards.forEach(function (c, i) {
				var t = ez(seg(p, 0.26 + i * 0.03, 0.34 + i * 0.03));
				c.style.opacity = t;
				c.style.transform = 'scale(' + mix(0.92, 1, t) + ')';
				c.classList.toggle('live', p > 0.44 + i * 0.02);
				c.classList.toggle('best', i === 1 && tOpt > 0.6);
				c.querySelector('footer b').textContent = (CH[i][7] * tm).toFixed(1) + 'x';
			});
			P.forEach(function (l, i) {
				l.style.strokeDashoffset = 1 - ez(seg(p, 0.42 + i * 0.02, 0.5 + i * 0.02));
				/* phones only show the billboard beside the plan, so only its line is drawn */
				l.style.display = mob && i !== 2 ? 'none' : '';
			});
			rise(met, ez(seg(p, 0.44, 0.52)), 16);
			M[0].textContent = kfmt(2480000 * tm);
			M[1].textContent = kfmt(61200 * tm);
			M[2].textContent = fmt(1126 * tm);
			M[3].textContent = (4.2 * tm).toFixed(1) + 'x';
		};
	}

	/* ---------- Branding: a brand system assembles itself ---------- */
	function branding() {
		var BW = 1200,
			BH = 700,
			b = board('brd'),
			chips = at(b, 'brd-chips', 60, 40, 500, 40, '<span class="mono">Positioning</span><b>Warm</b><b>Crafted</b><b>Local</b>'),
			mk = at(
				b,
				'brd-mk',
				110,
				100,
				400,
				400,
				'<svg viewBox="0 0 400 400"><g class="brd-con"><circle cx="200" cy="210" r="160"/><circle cx="200" cy="210" r="130"/><circle cx="200" cy="210" r="70"/><path d="M20 210 H380 M200 30 V390 M73 83 L327 337 M327 83 L73 337"/></g>' +
					'<path class="brd-s" pathLength="1" d="M200 80 A130 130 0 1 1 199.9 80"/><path class="brd-s brd-f" pathLength="1" d="M70 210 A130 130 0 0 0 330 210 Z"/>' +
					'<path class="brd-s" pathLength="1" d="M160 170 C140 140 180 120 160 90"/><path class="brd-s" pathLength="1" d="M200 170 C180 140 220 120 200 90"/><path class="brd-s" pathLength="1" d="M240 170 C220 140 260 120 240 90"/></svg>'
			),
			S = [].slice.call(mk.querySelectorAll('.brd-s')),
			fillP = mk.querySelector('.brd-f'),
			con = mk.querySelector('.brd-con'),
			wm = at(b, 'brd-wm', 110, 520, 400, 110, '<div>' + 'HALDEN'.split('').map(function (c) {
				return '<span>' + c + '</span>';
			}).join('') + '</div><small class="mono">Coffee Co. · Est. 2026</small>'),
			WM = [].slice.call(wm.querySelectorAll('span')),
			ty = at(b, 'brd-ty fs-side', 640, 40, 520, 200, '<strong>Aa</strong><div><b>Halden Sans</b><span class="mono">Bold 700 · Regular 400</span><p>ABCDEFGHIJKLM<br>abcdefghijklm<br>0123456789</p></div>'),
			pal = at(b, 'brd-pal fs-side', 640, 262, 520, 130, [['Roast', '#0A0C00'], ['Ember', '#FF0000'], ['Steam', '#FFFFFF'], ['Ash', '#8A8C80']].map(function (c) {
				return '<div><i style="background:' + c[1] + '"></i><b>' + c[0] + '</b><span class="mono">' + c[1] + '</span></div>';
			}).join('')),
			PAL = [].slice.call(pal.children),
			apps = at(b, 'brd-apps fs-side', 640, 414, 520, 250, '<div class="brd-bc"><div>' + mark('#FF0000', '#fff') + '</div><b>HALDEN</b><small class="mono">Ana López · Head roaster</small></div><div class="brd-cup"><svg viewBox="0 0 120 150"><path d="M14 20 H106 L96 140 H24 Z" fill="#fff"/><rect x="8" y="10" width="104" height="14" rx="4" fill="#ddd"/></svg><div>' + mark('#FF0000', '#0A0C00') + '</div></div><div class="brd-ic"><div>' + mark('#fff', '#fff') + '</div><small class="mono">App icon</small></div>'),
			AP = [].slice.call(apps.children),
			lab = stepLabel(0, [0.1, 0.22, 0.44, 0.54, 0.64], ['01 · Strategy', '02 · Mark', '03 · Type', '04 · Color', '05 · Applications']);
		return function (p, W, H) {
			fit(b, BW, BH, 60, 500, p, W, H);
			lab(p);
			[].forEach.call(chips.children, function (c, i) {
				rise(c, ez(seg(p, 0.12 + i * 0.025, 0.18 + i * 0.025)), 10);
			});
			con.style.opacity = seg(p, 0.18, 0.26) * (1 - seg(p, 0.42, 0.5)) * 0.9;
			S.forEach(function (s, i) {
				s.style.strokeDashoffset = 1 - ez(seg(p, 0.24 + i * 0.03, 0.34 + i * 0.03));
			});
			fillP.style.fillOpacity = ez(seg(p, 0.38, 0.44));
			mk.classList.toggle('red', p > 0.56);
			WM.forEach(function (c, i) {
				var t = ez(seg(p, 0.4 + i * 0.012, 0.44 + i * 0.012));
				c.style.opacity = t;
				c.style.transform = 'translateY(' + (1 - t) * 20 + 'px)';
			});
			wm.querySelector('small').style.opacity = seg(p, 0.48, 0.52);
			rise(ty, ez(seg(p, 0.44, 0.52)), 20);
			PAL.forEach(function (c, i) {
				rise(c, ez(seg(p, 0.54 + i * 0.02, 0.6 + i * 0.02)), 16);
			});
			AP.forEach(function (c, i) {
				var t = ez(seg(p, 0.64 + i * 0.03, 0.72 + i * 0.03));
				c.style.opacity = t;
				c.style.transform = 'translateY(' + (1 - t) * 40 + 'px) rotate(' + (1 - t) * (i - 1) * 6 + 'deg)';
			});
		};
	}

	/* ---------- App Development: code on the left, a real app on the phone, tests and launch on the right ---------- */
	function appDev() {
		var BW = 1200,
			BH = 700,
			b = board('app'),
			CODE = [
				"import { Booking } from './api';",
				'',
				'export default function Checkout({ slot }) {',
				'  const [paying, setPaying] = useState(false);',
				'',
				'  async function pay() {',
				'    setPaying(true);',
				'    const res = await Booking.create(slot);',
				"    if (res.ok) router.push('/booked');",
				'  }',
				'',
				'  return (',
				'    <Screen title="Pick a time">',
				'      <SlotGrid value={slot} />',
				'      <PayButton onPress={pay} loading={paying} />',
				'    </Screen>',
				'  );',
				'}',
			],
			ed = at(b, 'app-ed fs-side', 40, 100, 380, 500, '<header class="mono"><span>Checkout.tsx</span><span>api.ts</span><span>App.tsx</span></header><pre class="mono"></pre>'),
			pre = ed.querySelector('pre'),
			LN = CODE.map(function (l, i) {
				var r = el('div', '', '<i>' + (i + 1) + '</i><span></span>', pre);
				return r.querySelector('span');
			}),
			total = CODE.join('').length,
			ph = at(b, 'app-ph', 450, 40, 300, 620, '<div class="app-sc">' +
				'<div class="app-s app-splash"><div>' + mark('#fff', '#fff') + '</div><b>orbit</b></div>' +
				'<div class="app-s app-on"><figure><i></i><i></i><i></i></figure><b>Book anything in two taps.</b><p>Haircuts, classes, repairs and more, near you.</p><div class="app-dots"><i></i><i></i><i></i></div><u>Get started</u></div>' +
				'<div class="app-s app-home"><small>Good morning, Ana</small><b>What do you need?</b><div class="app-q">Search services</div><div class="app-cat"><span>Hair</span><span>Fitness</span><span>Home</span></div>' + [['Fade + beard trim', 'Today · 2:30 PM', '$35'], ['Vinyasa yoga', 'Today · 6:00 PM', '$18'], ['AC tune-up', 'Tomorrow · 9:00 AM', '$89']].map(function (c) {
					return '<div class="app-card"><i></i><div><b>' + c[0] + '</b><small>' + c[1] + '</small></div><em>' + c[2] + '</em></div>';
				}).join('') + '</div>' +
				'<div class="app-s app-pay"><small>Fade + beard trim</small><b>Pick a time</b><div class="app-slots">' + ['1:00', '1:30', '2:00', '2:30', '3:00', '3:30'].map(function (t) {
					return '<span' + (t === '2:30' ? ' class="on"' : '') + '>' + t + '</span>';
				}).join('') + '</div><div class="app-sum"><span>Total</span><b>$35.00</b></div><u>Pay $35</u></div>' +
				'<div class="app-s app-ok"><div class="app-chk">✓</div><b>You are booked.</b><p>Thu · 2:30 PM<br>Studio 9, Main St</p><u>Add to calendar</u></div></div>'),
			SC = [].slice.call(ph.querySelectorAll('.app-s')),
			pipe = at(b, 'app-pipe fs-side', 790, 100, 370, 500, '<div class="mono fs-h">Build · 1.0.0 (12)</div>' + [['Design system', '42 components'], ['Auth and payments', 'Stripe · Apple Pay'], ['Unit tests', '248 passed'], ['iOS build', 'TestFlight'], ['Android build', 'Play Console']].map(function (r) {
				return '<div class="app-r"><i></i><b>' + r[0] + '</b><span class="mono">' + r[1] + '</span></div>';
			}).join('') + '<div class="app-store"><div class="mono">Live on</div><b>App Store · Google Play</b><span class="mono">★ 4.8 · 1,204 ratings</span></div>'),
			R = [].slice.call(pipe.querySelectorAll('.app-r')),
			store = pipe.querySelector('.app-store'),
			cuts = [0.1, 0.2, 0.32, 0.46, 0.68],
			lab = stepLabel(0, [0.1, 0.2, 0.42, 0.54, 0.68], ['01 · Prototype', '02 · Build', '03 · Integrate', '04 · Test', '05 · Launch']);
		return function (p, W, H) {
			fit(b, BW, BH, 450, 300, p, W, H);
			lab(p);
			var tIn = ez(seg(p, 0.1, 0.24));
			ph.style.opacity = seg(p, 0.08, 0.14);
			ph.style.transform = 'perspective(1600px) rotateY(' + mix(-34, 0, tIn) + 'deg) rotateZ(' + mix(-5, 0, tIn) + 'deg) translateY(' + (1 - tIn) * 40 + 'px)';
			SC.forEach(function (s, i) {
				var a = seg(p, cuts[i], cuts[i] + 0.03),
					z = i < SC.length - 1 ? seg(p, cuts[i + 1], cuts[i + 1] + 0.03) : 0;
				s.style.opacity = i === 0 ? 1 - z : a * (1 - z);
				s.style.transform = 'translateX(' + ((1 - a) * 40 - z * 40) + 'px)';
			});
			ph.querySelector('.app-pay u').classList.toggle('press', p > 0.62);
			rise(ed, ez(seg(p, 0.16, 0.24)), 20);
			var n = Math.round(total * seg(p, 0.2, 0.6)),
				done = 0;
			LN.forEach(function (s, i) {
				var l = CODE[i],
					show = Math.max(0, Math.min(l.length, n - done));
				s.textContent = l.slice(0, show);
				s.className = show > 0 && show < l.length ? 'cur' : '';
				done += l.length;
			});
			rise(pipe, ez(seg(p, 0.48, 0.54)), 20);
			R.forEach(function (r, i) {
				r.classList.toggle('run', p > 0.5 + i * 0.03);
				r.classList.toggle('ok', p > 0.53 + i * 0.03);
			});
			rise(store, ez(seg(p, 0.7, 0.76)), 16);
		};
	}

	/* ---------- Ecommerce: a product page sells, the channels light up, the orders roll in ---------- */
	function ecommerce() {
		var BW = 1200,
			BH = 700,
			b = board('ec'),
			JACKET = '<svg viewBox="0 0 200 200"><path d="M70 30 L100 44 L130 30 L168 52 L182 120 L160 126 L154 92 L152 176 H48 L46 92 L40 126 L18 120 L32 52 Z" fill="#0A0C00"/><path d="M100 44 V176" stroke="#FF0000" stroke-width="3"/><path d="M70 30 L100 60 L130 30" fill="none" stroke="#FF0000" stroke-width="3"/><rect x="60" y="110" width="24" height="18" fill="none" stroke="#fff" stroke-opacity=".5"/><rect x="116" y="110" width="24" height="18" fill="none" stroke="#fff" stroke-opacity=".5"/></svg>',
			chans = at(b, 'ec-ch fs-side', 40, 120, 250, 460, '<div class="mono fs-h">Selling on</div>' + ['Shopify store', 'TikTok Shop', 'Amazon', 'Instagram Shop', 'Google Shopping'].map(function (c) {
				return '<div class="ec-c"><i></i><b>' + c + '</b><span class="mono">0</span></div>';
			}).join('')),
			CH = [].slice.call(chans.querySelectorAll('.ec-c')),
			pd = at(b, 'ec-pd', 340, 40, 460, 620, '<header><b>FIELDWORK</b><span class="ec-cart">Cart <i class="mono">0</i></span></header><figure>' + JACKET + '</figure><div class="ec-info"><small class="mono">★★★★★ 4.9 · 860 reviews</small><b>Field Jacket</b><strong>$148</strong><div class="ec-sz"><span>S</span><span>M</span><span>L</span><span>XL</span></div><u>Add to cart</u></div><div class="ec-steps mono"><span>Cart</span><span>Shipping</span><span>Payment</span><span>Confirmed</span></div>'),
			SZ = pd.querySelectorAll('.ec-sz span'),
			btn = pd.querySelector('u'),
			badge = pd.querySelector('.ec-cart i'),
			STP = [].slice.call(pd.querySelectorAll('.ec-steps span')),
			rev = at(b, 'ec-rev fs-side', 840, 40, 320, 170, '<div class="mono fs-h">Revenue · this month</div><strong>$0</strong><div class="ec-k"><div><span class="mono">Conversion</span><b>0%</b></div><div><span class="mono">Avg order</span><b>$0</b></div></div>'),
			revN = rev.querySelector('strong'),
			KB = rev.querySelectorAll('.ec-k b'),
			ow = at(b, 'ec-ow fs-side', 840, 230, 320, 430, '<div class="mono fs-h">Orders</div><div class="ec-ol"></div>'),
			ol = ow.querySelector('.ec-ol'),
			ORD = [['#1042', 'Austin, TX', '$148'], ['#1043', 'Miami, FL', '$296'], ['#1044', 'Denver, CO', '$148'], ['#1045', 'Brooklyn, NY', '$212'], ['#1046', 'Portland, OR', '$148'], ['#1047', 'Chicago, IL', '$360'], ['#1048', 'Phoenix, AZ', '$148'], ['#1049', 'Seattle, WA', '$212'], ['#1050', 'Nashville, TN', '$148'], ['#1051', 'San Diego, CA', '$296'], ['#1052', 'Boston, MA', '$148'], ['#1053', 'Atlanta, GA', '$212']],
			OR = ORD.map(function (o, i) {
				return el('div', 'ec-o', '<b class="mono">' + o[0] + '</b><span>' + o[1] + '</span><small class="mono">' + ['TikTok Shop', 'Shopify', 'Amazon', 'Instagram', 'Shopify', 'Google'][i % 6] + '</small><em class="mono">' + o[2] + '</em>', ol);
			}),
			lab = stepLabel(0, [0.1, 0.26, 0.44, 0.54, 0.7], ['01 · Storefront', '02 · Checkout', '03 · Channels', '04 · Orders', '05 · Scale']);
		return function (p, W, H) {
			fit(b, BW, BH, 340, 460, p, W, H);
			lab(p);
			rise(pd, ez(seg(p, 0.12, 0.22)), 24);
			pd.querySelector('figure').style.opacity = seg(p, 0.16, 0.24);
			pd.querySelector('.ec-info').style.opacity = seg(p, 0.2, 0.26);
			[].forEach.call(SZ, function (s, i) {
				s.classList.toggle('on', i === 1 && p > 0.28);
			});
			btn.classList.toggle('press', p > 0.31 && p < 0.34);
			btn.textContent = p > 0.34 ? 'Added ✓' : 'Add to cart';
			badge.textContent = p > 0.33 ? '1' : '0';
			badge.parentNode.classList.toggle('bump', p > 0.33 && p < 0.36);
			STP.forEach(function (s, i) {
				s.classList.toggle('on', p > 0.34 + i * 0.03);
			});
			rise(chans, ez(seg(p, 0.42, 0.5)), 20);
			var to = outE(seg(p, 0.5, 0.8));
			CH.forEach(function (c, i) {
				c.classList.toggle('on', p > 0.45 + i * 0.022);
				c.querySelector('span').textContent = fmt([142, 98, 61, 37, 24][i] * to) + ' orders';
			});
			rise(rev, ez(seg(p, 0.5, 0.56)), 16);
			revN.textContent = '$' + fmt(48920 * to);
			KB[0].textContent = (3.8 * to).toFixed(1) + '%';
			KB[1].textContent = '$' + fmt(132 * to);
			rise(ow, ez(seg(p, 0.52, 0.58)), 16);
			var n = 12 * seg(p, 0.54, 0.8);
			OR.forEach(function (o, i) {
				var y = (n - 1 - i) * 52;
				o.style.opacity = cl(n - i) * (1 - seg(y, 300, 360));
				o.style.transform = 'translateY(' + y + 'px)';
			});
		};
	}

	/* ---------- Videography: storyboard, shoot, grade, edit, deliver to every screen ---------- */
	function videography() {
		var BW = 1200,
			BH = 700,
			b = board('vid'),
			SCENE = '<svg viewBox="0 0 600 338" preserveAspectRatio="xMidYMid slice"><rect width="600" height="338" fill="#2a2c24"/><circle cx="430" cy="120" r="54" fill="#FF0000"/><path d="M0 250 L120 190 L220 230 L340 160 L460 220 L600 180 V338 H0 Z" fill="#0A0C00"/><path d="M0 290 L160 250 L300 280 L460 240 L600 270 V338 H0 Z" fill="#14160c"/><g fill="#fff"><circle cx="210" cy="214" r="9"/><path d="M203 224 h14 l6 40 h-26 z"/></g></svg>',
			sb = at(b, 'vid-sb', 300, 20, 600, 150, ['Open on the roaster', 'Hands, beans, steam', 'Founder to camera', 'Cafe at sunrise', 'Logo and offer'].map(function (t, i) {
				return '<div><figure><svg viewBox="0 0 100 56">' + ['<path d="M10 46 H90 M30 46 V20 H70 V46"/><circle cx="76" cy="14" r="6"/>', '<path d="M20 40 Q50 10 80 40"/><circle cx="50" cy="34" r="6"/>', '<circle cx="50" cy="22" r="10"/><path d="M30 52 Q50 30 70 52"/>', '<path d="M0 44 L30 30 L60 40 L100 24"/><circle cx="74" cy="16" r="7"/>', '<circle cx="50" cy="28" r="14"/><path d="M38 28 H62"/>'][i] + '</svg></figure><span class="mono">0' + (i + 1) + '</span><small>' + t + '</small></div>';
			}).join('')),
			SB = [].slice.call(sb.children),
			vf = at(b, 'vid-vf', 300, 188, 600, 338, '<div class="vid-img">' + SCENE + '</div><div class="vid-thirds"></div><div class="vid-hud mono"><span class="rec"><i></i>REC</span><span class="tc">00:00:00:00</span><span class="iso">4K · 24 FPS · ISO 800</span><span class="lut">LOG</span></div><div class="vid-focus"></div>'),
			img = vf.querySelector('.vid-img'),
			tc = vf.querySelector('.tc'),
			lut = vf.querySelector('.lut'),
			hud = vf.querySelector('.vid-hud'),
			tl = at(b, 'vid-tl', 300, 546, 600, 132, '<div class="vid-tr"><span class="mono">V1</span></div><div class="vid-tr"><span class="mono">V2</span></div><div class="vid-tr au"><span class="mono">A1</span></div><i class="vid-ph"></i>'),
			TR = tl.querySelectorAll('.vid-tr'),
			clips = [[0, 40, 90], [0, 136, 120], [0, 262, 80], [0, 348, 150], [0, 504, 86], [1, 90, 70], [1, 300, 110], [2, 40, 550]].map(function (c, i) {
				var e = el('b', c[0] === 2 ? 'wave' : i % 3 === 1 ? 'alt' : '', '', TR[c[0]]);
				e.style.left = c[1] + 'px';
				e.style.width = c[2] + 'px';
				return e;
			}),
			phd = tl.querySelector('.vid-ph'),
			shot = at(b, 'vid-shot fs-side', 40, 188, 230, 338, '<div class="mono fs-h">Shoot day</div>' + ['Shot list 12 / 12', 'Crew of 4', 'Sound recorded', 'Drone permit', 'Talent releases'].map(function (t) {
				return '<div class="vid-k"><i></i><span>' + t + '</span></div>';
			}).join('')),
			SH = [].slice.call(shot.querySelectorAll('.vid-k')),
			ex = at(b, 'vid-ex fs-side', 930, 188, 230, 490, '<div class="mono fs-h">Exports</div><div class="vid-f w"><i></i><span class="mono">16:9 · YouTube · site</span></div><div class="vid-f v"><i></i><span class="mono">9:16 · TikTok · Reels</span></div><div class="vid-f s"><i></i><span class="mono">1:1 · Feed ads</span></div>'),
			EX = [].slice.call(ex.querySelectorAll('.vid-f')),
			lab = stepLabel(0, [0.1, 0.24, 0.42, 0.52, 0.66], ['01 · Story', '02 · Shoot', '03 · Grade', '04 · Edit', '05 · Deliver']);
		return function (p, W, H) {
			fit(b, BW, BH, 300, 600, p, W, H);
			lab(p);
			SB.forEach(function (f, i) {
				rise(f, ez(seg(p, 0.12 + i * 0.025, 0.18 + i * 0.025)), 14);
				f.classList.toggle('on', p > 0.26 + i * 0.03 && p < 0.42);
			});
			rise(vf, ez(seg(p, 0.22, 0.3)), 24);
			var ts = seg(p, 0.26, 0.42),
				fr = Math.round(ts * 3216);
			tc.textContent = '00:' + ('0' + Math.floor(fr / 1440)).slice(-2) + ':' + ('0' + (Math.floor(fr / 24) % 60)).slice(-2) + ':' + ('0' + (fr % 24)).slice(-2);
			hud.classList.toggle('rolling', p > 0.26 && p < 0.42);
			/* grade: flat log footage turns into the finished look */
			var tg = ez(seg(p, 0.42, 0.52));
			img.style.filter = 'saturate(' + mix(0.15, 1.1, tg) + ') contrast(' + mix(0.7, 1.08, tg) + ') brightness(' + mix(1.15, 1, tg) + ')';
			lut.textContent = tg > 0.5 ? 'GRADED' : 'LOG';
			lut.classList.toggle('on', tg > 0.5);
			img.style.transform = 'scale(' + mix(1.08, 1, ez(seg(p, 0.22, 0.42))) + ')';
			rise(shot, ez(seg(p, 0.26, 0.32)), 16);
			SH.forEach(function (k, i) {
				k.classList.toggle('ok', p > 0.3 + i * 0.025);
			});
			rise(tl, ez(seg(p, 0.48, 0.54)), 16);
			clips.forEach(function (c, i) {
				var t = ez(seg(p, 0.52 + i * 0.012, 0.56 + i * 0.012));
				c.style.opacity = t;
				c.style.transform = 'scaleX(' + t + ')';
			});
			phd.style.left = mix(40, 590, seg(p, 0.56, 0.8)) + 'px';
			rise(ex, ez(seg(p, 0.64, 0.7)), 16);
			EX.forEach(function (f, i) {
				rise(f, ez(seg(p, 0.66 + i * 0.03, 0.72 + i * 0.03)), 20);
				f.classList.toggle('ok', p > 0.72 + i * 0.03);
			});
		};
	}

	/* the rain and the decoder come from the inline boot (lab-film-boot.js), which already started them */
	var B = window.FLFILM;
	if (!B) return;
	var decipherAll = B.decipherAll;
	var scenes = {
		'web-design': webDesign,
		'search-engine-optimization': seo,
		marketing: marketing,
		'lead-generation': leadGen,
		advertising: advertising,
		'brand-creation': branding,
		'app-development': appDev,
		ecommerce: ecommerce,
		videography: videography,
	};
	if (!scenes[kind]) return;
	sec.classList.add('flm-on');
	var code = B.rain;
	var draw = scenes[kind](),
		W = 0,
		H = 0,
		last = -1,
		copyOn = false,
		bigOn = !!B.booted;
	function size() {
		W = stage.clientWidth;
		H = stage.clientHeight;
		last = -1;
	}
	function frame() {
		/* a page preloaded in the background holds its film until the visitor actually lands on it */
		if (document.prerendering) return requestAnimationFrame(frame);
		var r = sec.getBoundingClientRect(),
			run = sec.offsetHeight - innerHeight,
			p = reduce ? 1 : cl(-r.top / (run || 1));
		if (Math.abs(p - last) > 0.0005) {
			last = p;
			draw(p, W, H);
			/* the giant title opens the film, the copy closes it */
			var tb = seg(p, 0, 0.16);
			big.style.cssText = 'opacity:' + (1 - ez(tb)) + ';transform:translateY(calc(-50% - ' + tb * 60 + 'px))';
			if (code) code.style.opacity = String(Math.round((1 - ez(seg(p, 0, 0.12))) * 100) / 100);
			/* the build fades away, then the copy deciphers in on its own */
			var tg = ez(seg(p, 0.82, 0.9));
			stage.style.cssText = 'opacity:' + (1 - tg) + ';transform:scale(' + mix(1, 0.94, tg) + ')';
			var tc = ez(seg(p, 0.89, 0.97));
			if (tc > 0.05 && !copyOn) {
				copyOn = true;
				decipherAll(copy, 900);
			} else if (tc === 0) copyOn = false;
			if (tb === 0 && !bigOn) {
				bigOn = true;
				decipherAll(big, 1100);
			} else if (tb > 0.9) bigOn = false;
			copy.style.cssText = 'opacity:' + tc + ';transform:translateY(' + (1 - tc) * 30 + 'px);pointer-events:' + (tc > 0.5 ? 'auto' : 'none');
			hint.style.opacity = 1 - seg(p, 0.02, 0.08);
			if (prog) {
				prog.style.width = p * 100 + '%';
				prog.parentNode.style.opacity = 1 - tc;
			}
		}
		requestAnimationFrame(frame);
	}
	size();
	addEventListener('resize', size);
	requestAnimationFrame(frame);
})();
