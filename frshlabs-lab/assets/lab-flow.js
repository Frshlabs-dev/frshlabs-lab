/* FrshLabs · page flow: makes the home page one continuous experience.
   - the page colour fades between light and dark sections, and the top bar follows
   - section headlines resolve out of a blur as they arrive
   - FL-03 Field report: giant statement that fills in word by word with scroll
   - after the hero, the film docks into a small lab monitor (click to replay)
   - lab notes drop onto the board, the call deck powers on, the intake card rises, the footer wordmark lifts
   - on touch screens the studies open one by one as they pass the middle of the screen
   Everything is skipped for prefers-reduced-motion; text stays in the page for search engines. */
(function () {
	var vp = document.getElementById('vp');
	if (!vp) return;
	var reduce = (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm')),
		hover = matchMedia('(hover: hover)').matches,
		cl = function (x, a, b) {
			return Math.max(a, Math.min(b, x));
		},
		$ = function (s, r) {
			return (r || document).querySelector(s);
		},
		$$ = function (s, r) {
			return [].slice.call((r || document).querySelectorAll(s));
		};
	vp.classList.add('flow');
	var secs = $$('#vp > section, #vp section.sp, #vp #dev, #vp footer#ft').filter(function (s, i, a) {
		return a.indexOf(s) === i;
	});

	/* ---------- page colour is tied to scroll position (no timed fades) ----------
	   between two sections of different tone the colour blends while the next one travels up the screen */
	var C = { lt: [244, 243, 238], dk: [10, 12, 0] },
		navEl = document.querySelector('.flnav');
	function tone(s) {
		return s.classList.contains('lt') ? 'lt' : 'dk';
	}
	function theme() {
		/* each section paints its own colour; only the top bar follows the section under it */
		var y = 57,
			cur = null;
		for (var i = 0; i < secs.length; i++) {
			var r = secs[i].getBoundingClientRect();
			if (r.top <= y && r.bottom > y && secs[i].style.visibility !== 'hidden') cur = secs[i];
		}
		if (!cur) return;
		var lt = tone(cur) === 'lt',
			c = C[lt ? 'lt' : 'dk'];
		if (!vp.classList.contains(lt ? 'th-lt' : 'th-dk')) {
			[vp, document.documentElement].forEach(function (el) {
				el.classList.toggle('th-lt', lt);
				el.classList.toggle('th-dk', !lt);
			});
		}
		if (navEl) navEl.style.setProperty('background-color', document.documentElement.classList.contains('fl-light') ? 'rgba(255,255,255,.96)' : 'rgba(' + c + ',.96)', 'important');
	}

	if (reduce) {
		theme();
		addEventListener('scroll', theme, { passive: true });
		return;
	}

	/* ---------- headlines resolve out of a blur ---------- */
	var heads = $$('#vp section.sp h2, #vp .whead h2');
	heads.forEach(function (h) {
		h.classList.add('fx-h');
	});
	var drops = $$('#vp .nbd .nt');
	drops.forEach(function (n, i) {
		n.classList.add('fx-drop');
		n.style.setProperty('--fxd', i * 0.12 + 's');
	});
	var deck = $('#vp .wdeck');
	if (deck) deck.classList.add('fx-pwr');
	var card = $('#vp #hello .flform');
	if (card) card.classList.add('fx-rise');
	if ('IntersectionObserver' in window) {
		var io = new IntersectionObserver(
			function (es) {
				es.forEach(function (e) {
					if (e.isIntersecting) {
						var el = e.target;
						el.classList.add('fx-in');
						io.unobserve(el);
						if (el.classList.contains('fx-drop') || el.classList.contains('fx-rise'))
							setTimeout(function () {
								el.classList.remove('fx-drop', 'fx-rise', 'fx-in');
							}, 1800);
					}
				});
			},
			{ threshold: 0.25, rootMargin: '0px 0px -8% 0px' },
		);
		heads.concat(drops, deck ? [deck] : [], card ? [card] : []).forEach(function (el) {
			io.observe(el);
		});
	} else
		heads.concat(drops).forEach(function (el) {
			el.classList.add('fx-in');
		});

	/* ---------- FL-03 Field report: the viewport holds while the big type glides into place ----------
	   desktop: the section pins; the headline rises word by word and fills the screen, then shrinks up to
	   the top; the statement glides in word by word underneath it; the stack moves up and the two numbers
	   glide in and count. Everything is tied to scroll position, so scrolling back plays it in reverse.
	   Small screens: no pin, words fill as they pass a reading line. Text always stays in the page. */
	var dcl = $('#vp #dcl'),
		stmt = dcl ? $('.dclp', dcl) : null,
		words = [],
		dclW = [],
		dclN = [],
		dclSt = [],
		dclOn = false,
		dclH = null,
		dclPin = null,
		dclTrack = null,
		dclBody = null,
		dclNext = null,
		dclMf = null,
		dclRows = [],
		dclKw = [],
		dclMw = [];
	var stOn = false,
		hzKo = null,
		dclKo = null;
	function ease(x) {
		return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
	}
	function eOut(x) {
		return 1 - Math.pow(1 - x, 3);
	}
	if (dcl) {
		var t = stmt.textContent;
		stmt.textContent = '';
		t.split(/(\s+)/).forEach(function (w) {
			if (/^\s+$/.test(w) || !w) {
				stmt.appendChild(document.createTextNode(w));
				return;
			}
			var s = document.createElement('span');
			s.className = 'fx-w';
			s.textContent = w;
			stmt.appendChild(s);
			words.push(s);
		});
		stmt.classList.add('fx-fill');
		dclH = $('.dclh', dcl);
		var ht = dclH.textContent;
		dclH.textContent = '';
		ht.split(/\s+/).forEach(function (w, i) {
			if (i) dclH.appendChild(document.createTextNode(' '));
			var o = document.createElement('span'),
				n = document.createElement('span');
			o.className = 'dw';
			n.className = 'dwi';
			n.textContent = w;
			o.appendChild(n);
			dclH.appendChild(o);
			dclW.push(n);
		});
		dclSt = $$('.dclst .st', dcl);
		$$('.dclst .cn', dcl).forEach(function (n) {
			n.classList.remove('cn');
			n.classList.add('dcn');
			dclN.push(n);
		});
		/* pin > track > [kicker, headline, body(statement + numbers)] */
		dclBody = document.createElement('div');
		dclBody.className = 'dclbody';
		dclBody.appendChild(stmt);
		dclBody.appendChild($('.dclst', dcl));
		dclTrack = document.createElement('div');
		dclTrack.className = 'dcltrack';
		while (dcl.firstChild) dclTrack.appendChild(dcl.firstChild);
		dclTrack.appendChild(dclBody);
		dclPin = document.createElement('div');
		dclPin.className = 'dclpin';
		dclPin.appendChild(dclTrack);
		dcl.appendChild(dclPin);
		/* the brands (Declassified cases) live in the same pin and rise as the field report fades out */
		var mk = $('#vp #s3 .mkick'),
			mf = $('#vp #files');
		if (mk && mf) {
			dclNext = document.createElement('div');
			dclNext.className = 'dclnext';
			dclNext.appendChild(mk);
			dclNext.appendChild(mf);
			dclPin.appendChild(dclNext);
			dclMf = mf;
			dclRows = $$('.mrow:not(.mcols)', mf);
			dclKw = [];
			dclMw = [];
			/* the line under the headline fills word by word, same as the field report statement */
			var mp = $('p', mk);
			if (mp) {
				var mt = mp.textContent;
				mp.textContent = '';
				mt.split(/(\s+)/).forEach(function (w) {
					if (!w || /^\s+$/.test(w)) {
						mp.appendChild(document.createTextNode(w));
						return;
					}
					var s2 = document.createElement('span');
					s2.className = 'fx-w';
					s2.textContent = w;
					mp.appendChild(s2);
					dclMw.push(s2);
				});
				mp.classList.add('fx-fill');
			}
			var kh = $('h2', mk);
			if (kh) {
				kh.classList.remove('fx-h');
				var kt = kh.textContent;
				kh.textContent = '';
				kt.split(/\s+/).forEach(function (w, i) {
					if (i) kh.appendChild(document.createTextNode(' '));
					var o = document.createElement('span'),
						n = document.createElement('span');
					o.className = 'dw';
					n.className = 'dwi';
					n.textContent = w;
					o.appendChild(n);
					kh.appendChild(o);
					dclKw.push(n);
				});
			}
		}
	}
	function dclClear() {
		[dclH, dclBody, dclTrack, dclNext, dclMf].concat(dclW, words, dclSt, dclRows, dclKw, dclMw).forEach(function (el) {
			if (el) {
				el.style.transform = '';
				el.style.opacity = '';
			}
		});
	}
	function dclSetup() {
		if (!dcl) return;
		var want = innerWidth >= 900;
		if (want !== dclOn) dclClear();
		dclOn = want;
		dcl.classList.toggle('on', want);
		dcl.style.height = want && !stOn ? innerHeight * 6 + 'px' : '';
		if (dclMf) {
			if (want) dclMf.dataset.ext = '1';
			else {
				delete dclMf.dataset.ext;
				dclRows.forEach(function (r) {
					r.style.removeProperty('--p');
				});
			}
		}
	}
	function dclFrame(H) {
		if (!dcl) return;
		if (!dclOn) {
			var line = H * 0.66;
			dclW.forEach(function (w) {
				var q = w.parentNode.getBoundingClientRect(),
					e = eOut(cl((H * 0.98 - q.top) / (H * 0.22), 0, 1));
				w.style.transform = 'translate3d(0,' + ((1 - e) * 150).toFixed(1) + '%,0)';
			});
			for (var i = 0; i < words.length; i++) {
				var q = words[i].getBoundingClientRect();
				words[i].classList.toggle('on', q.top + q.height * 0.5 < line);
			}
			dclN.forEach(function (n) {
				var q = n.getBoundingClientRect(),
					e = cl((H * 0.95 - q.top) / (H * 0.35), 0, 1);
				n.textContent = Math.round(+n.dataset.v * eOut(e)) + '+';
			});
			return;
		}
		var r = dcl.getBoundingClientRect(),
			pinH = H - FLHDR,
			K = dclKo != null ? dclKo : cl((FLHDR - r.top) / Math.max(1, r.height - pinH), 0, 1),
			k = cl(K / 0.66, 0, 1);
		/* 1 · headline rises word by word, centred in the screen */
		dclW.forEach(function (w, i) {
			var e = eOut(cl((k - i * 0.016) / 0.09, 0, 1));
			w.style.transform = 'translate3d(0,' + ((1 - e) * 150).toFixed(1) + '%,0)';
		});
		/* 2 · it glides up to the top and shrinks */
		var hh = dclH.offsetHeight,
			top0 = dclH.offsetTop,
			sh = ease(cl((k - 0.17) / 0.15, 0, 1)),
			S = 1 - sh * 0.5,
			mid = Math.max(0, (pinH - hh) / 2 - top0);
		dclH.style.transform = 'translate3d(0,' + ((1 - sh) * mid).toFixed(1) + 'px,0) scale(' + S.toFixed(4) + ')';
		/* 3 · statement glides in word by word under it */
		var w = cl((k - 0.28) / 0.34, 0, 1),
			N = words.length,
			win = 7,
			o = ease(cl((K - 0.64) / 0.12, 0, 1)); /* hand-over: words dissolve upward from the last one back */
		words.forEach(function (el, j) {
			var e = eOut(cl((w * (N + win) - j) / win, 0, 1)),
				x = cl((o * (N + win) - (N - 1 - j)) / win, 0, 1);
			el.style.transform = 'translate3d(0,' + ((1 - e) * 0.55 - x * 0.9).toFixed(3) + 'em,0)';
			el.style.opacity = o > 0 ? (1 - x).toFixed(3) : '';
			el.classList.toggle('on', e > 0.5);
		});
		var ba = ease(cl((k - 0.24) / 0.08, 0, 1));
		/* 4 · the stack moves up and the numbers glide in */
		var gap = hh * (1 - S),
			bodyTop = dclBody.offsetTop - gap,
			need = bodyTop + dclBody.offsetHeight + 40 - pinH,
			lift = Math.max(0, need) * ease(cl((k - 0.64) / 0.16, 0, 1));
		dclBody.style.transform = 'translate3d(0,' + (-gap + (1 - ba) * 80).toFixed(1) + 'px,0)';
		dclBody.style.opacity = ba.toFixed(3);
		dclTrack.style.transform = 'translate3d(0,' + (-lift).toFixed(1) + 'px,0)';
		dclSt.forEach(function (st, i2) {
			var e = eOut(cl((k - 0.68 - i2 * 0.06) / 0.14, 0, 1));
			st.style.transform = 'translate3d(' + ((1 - e) * 140).toFixed(1) + 'px,' + ((1 - e) * 60).toFixed(1) + 'px,0)';
			st.style.opacity = e.toFixed(3);
			var n = $('.dcn', st);
			if (n) n.textContent = Math.round(+n.dataset.v * e) + '+';
		});
		/* 5 · the field report lifts away and Declassified cases rises into the same screen */
		var out = ease(cl((K - 0.7) / 0.1, 0, 1));
		dclTrack.style.transform = 'translate3d(0,' + (-lift - out * 120).toFixed(1) + 'px,0)';
		dclTrack.style.opacity = (1 - out).toFixed(3);
		if (!dclNext) return;
		var nx = ease(cl((K - 0.72) / 0.1, 0, 1)),
			nh = dclNext.scrollHeight,
			fit = Math.min(1, (pinH - 24) / Math.max(1, nh));
		dclNext.style.opacity = nx.toFixed(3);
		dclNext.style.transform = 'translate3d(0,' + ((1 - nx) * 90).toFixed(1) + 'px,0) scale(' + fit.toFixed(4) + ')';
		dclNext.style.pointerEvents = nx > 0.5 ? 'auto' : 'none';
		dclKw.forEach(function (wd, i) {
			var e = eOut(cl((K - 0.73 - i * 0.008) / 0.06, 0, 1));
			wd.style.transform = 'translate3d(0,' + ((1 - e) * 150).toFixed(1) + '%,0)';
		});
		var mwp = cl((K - 0.745) / 0.07, 0, 1),
			mwn = dclMw.length;
		dclMw.forEach(function (el, j) {
			var e = eOut(cl((mwp * (mwn + 5) - j) / 5, 0, 1));
			el.style.transform = 'translate3d(0,' + ((1 - e) * 0.55).toFixed(3) + 'em,0)';
			el.classList.toggle('on', e > 0.5);
		});
		var pe = eOut(cl((K - 0.76) / 0.08, 0, 1));
		dclMf.style.transform =
			'translate3d(0,' + ((1 - pe) * 70).toFixed(1) + '%,0) rotate(' + ((1 - pe) * 4).toFixed(2) + 'deg)';
		dclRows.forEach(function (row, i) {
			var e = eOut(cl((K - 0.8 - i * 0.012) / 0.06, 0, 1)),
				d = cl((K - 0.86 - i * 0.012) / 0.05, 0, 1);
			row.style.transform = 'translate3d(' + ((1 - e) * -60).toFixed(1) + 'px,0,0)';
			row.style.opacity = e.toFixed(3);
			row.style.setProperty('--p', d.toFixed(3)); /* bars pull back one row after another */
			if (d > 0.98 && !row._seen) {
				row._seen = 1;
				row.dispatchEvent(new Event('mouseenter'));
			}
		});
	}
	dclSetup();

	/* ---------- hand-over between every section (same feel as Field report -> Declassified cases) ----------
	   as a section ends, its headline dissolves upward word by word (last word first) and its blocks lift and fade;
	   the next section's headline rises word by word and its blocks glide up into place. Scroll-tied both ways. */
	/* the stage takes the page's own sections in page order (home: case files to intake); a page's opening
	   sections (service hero, method, article) and the hero film stay outside it */
	var tSecs = $$('#vp > section').filter(function (s) {
			return !s.classList.contains('vxsec') && !s.hasAttribute('data-nostage');
		}),
		tHeads = [];
	tSecs.forEach(function (sec) {
		if (sec.id === 's3') return;
		$$('h1, h2', sec).forEach(function (h) {
			if (h.closest('.sfd,.fp,.bc,.nt,.dclnext') || h.querySelector('*:not(.svpre)')) return;
			h.classList.remove('fx-h', 'fx-in');
			var ws = [],
				parts = [].slice.call(h.childNodes).map(function (nd) {
					return nd.nodeType === 1 ? { cls: nd.className, tx: nd.textContent } : { tx: nd.textContent };
				});
			h.textContent = '';
			/* v4.86: a lead-in span (e.g. "We are recognized as a") keeps its own wrapper and its words reveal with the rest */
			parts.forEach(function (pt) {
				var box = h;
				if (pt.cls) {
					box = document.createElement('span');
					box.className = pt.cls;
					h.appendChild(box);
				} else if (pt.tx.trim()) h.appendChild(document.createTextNode(' '));
				pt.tx
					.trim()
					.split(/\s+/)
					.filter(Boolean)
					.forEach(function (w, i) {
						if (i) box.appendChild(document.createTextNode(' '));
						var o = document.createElement('span'),
							n = document.createElement('span');
						o.className = 'dw';
						n.className = 'dwi';
						n.textContent = w;
						o.appendChild(n);
						box.appendChild(o);
						ws.push(n);
					});
			});
			/* v4.86.1: a lead-in span placed just before the heading (outside the H1) reveals with it */
			var pre = h.previousElementSibling;
			if (pre && pre.classList.contains('svpre') && !pre.querySelector('.dw')) {
				var pw = [];
				pre.textContent
					.trim()
					.split(/\s+/)
					.forEach(function (w, i) {
						if (i) pre.appendChild(document.createTextNode(' '));
					});
				var tx = pre.textContent.trim().split(/\s+/);
				pre.textContent = '';
				tx.forEach(function (w, i) {
					if (i) pre.appendChild(document.createTextNode(' '));
					var o = document.createElement('span'),
						n = document.createElement('span');
					o.className = 'dw';
					n.className = 'dwi';
					n.textContent = w;
					o.appendChild(n);
					pre.appendChild(o);
					pw.push(n);
				});
				ws = pw.concat(ws);
				pre.classList.add('fx-tw');
			}
			h.classList.add('fx-tw');
			tHeads.push({ h: h, sec: sec, ws: ws });
		});
	});
	/* hand-over, built like Field report -> Declassified cases, for every pair of sections:
	   the old section holds its last screen; its blocks dissolve upward one by one (last first) and its
	   headline breaks up word by word; the screen colour turns if the tone changes; then the new section
	   assembles in the same screen: headline rises word by word, blocks glide up one after another and
	   cards/tabs/notes slide in from the left. Scroll-tied both ways; nothing is locked while you use it. */
	var tBlk = new Map(),
		tItm = new Map(),
		tGap = 0,
		tMix = false;
	function tCache() {
		tSecs.forEach(function (sec) {
			var bl;
			if (sec.id === 's3') {
				var pn = $('.dclpin', sec);
				bl = pn ? [pn] : [];
			} else {
				var root = sec.classList.contains('hz') ? $('.hzpin', sec) : sec;
				bl = [].slice.call(root.children).filter(function (el) {
					return !/^(SCRIPT|STYLE)$/.test(el.tagName) && getComputedStyle(el).position !== 'absolute';
				});
			}
			tBlk.set(sec, bl);
			tItm.set(
				sec,
				sec.id === 's3' || sec.id === 'services' ? [] : $$('.bc, .ftab, .nbd .nt, .tq, .wq, .fst, .flform', sec),
			);
		});
	}
	function tStick() {
		if (stOn) return;
		var H = innerHeight;
		tGap = Math.round(H * (innerWidth < 900 ? 0.32 : 0.55));
		tSecs.forEach(function (sec, i) {
			sec.classList.add('fx-mo');
			sec.style.zIndex = 2 + i;
			if (i < tSecs.length - 1) {
				sec.style.position = 'sticky';
				sec.style.top = Math.min(FLHDR, H - sec.offsetHeight) + 'px';
			}
			sec.style.marginTop = i && sec.id !== 's3' ? tGap + 'px' : '';
		});
		tCache();
	}
	if ('ResizeObserver' in window) {
		var tro = new ResizeObserver(function () {
			tStick();
			onScroll();
		});
		tSecs.forEach(function (sec) {
			tro.observe(sec);
		});
	}
	function tPair(i, H) {
		/* 0 = old section still on its own, 1 = new section has landed */
		var B = tSecs[i + 1];
		if (!B) return 0;
		var g = B.id === 's3' ? 0 : tGap,
			bt = B.getBoundingClientRect().top;
		return { x: cl((H + g - bt) / Math.max(1, H + g - FLHDR), 0, 1), bt: bt, B: B };
	}
	function tFrame(H) {
		if (stOn) return;
		var had = tMix;
		tMix = false;
		var P = tSecs.map(function (sec, i) {
			return tPair(i, H);
		});
		tSecs.forEach(function (sec, i) {
			var out = P[i] || 0,
				inn = i ? P[i - 1] : null,
				ox = out ? out.x : 0,
				ix = inn ? inn.x : 1,
				own = sec.id === 's3' || !inn /* s3 runs its own pinned sequence */,
				o = ease(cl(ox / 0.45, 0, 1)),
				ip = own ? 1 : cl((ix - 0.42) / 0.58, 0, 1),
				comp = !own && inn && inn.bt > FLHDR ? inn.bt - FLHDR : 0;
			sec.style.visibility = ox >= 1 ? 'hidden' : '';
			sec.style.backgroundColor = !own && ix < 1 ? 'transparent' : '';
			/* one colour across the screen while the tone turns */
			if (out && ox > 0 && ox < 1) {
				var c = ease(cl((ox - 0.3) / 0.3, 0, 1)),
					a = C[tone(sec)],
					c2 = C[tone(out.B)],
					m = [0, 1, 2].map(function (k2) {
						return Math.round(a[k2] + (c2[k2] - a[k2]) * c);
					});
				sec.style.backgroundColor = 'rgb(' + m + ')';
				vp.style.backgroundColor = 'rgb(' + m + ')';
				if (navEl) navEl.style.setProperty('background-color', document.documentElement.classList.contains('fl-light') ? 'rgba(255,255,255,.96)' : 'rgba(' + m + ',.96)', 'important');
				var lt2 = (c > 0.5 ? tone(out.B) : tone(sec)) === 'lt';
				[vp, document.documentElement].forEach(function (el) {
					el.classList.toggle('th-lt', lt2);
					el.classList.toggle('th-dk', !lt2);
				});
				tMix = true;
			}
			var bl = tBlk.get(sec) || [],
				n = bl.length;
			if (sec.getBoundingClientRect().bottom < -50 && ox >= 1) return;
			bl.forEach(function (b, j) {
				var r = n - 1 - j,
					d = cl((o * (n + 1.5) - r) / 1.5, 0, 1) /* leaving: last block first */,
					e = eOut(cl((ip * (n + 1.5) - j) / 1.5, 0, 1)) /* arriving: first block first */,
					ty = -comp + (1 - e) * 70 - d * 60,
					op = e * (1 - d);
				b.style.transform = ty ? 'translate3d(0,' + ty.toFixed(1) + 'px,0)' : '';
				b.style.opacity = op < 1 ? op.toFixed(3) : '';
			});
			(tItm.get(sec) || []).forEach(function (it, k) {
				var e = own ? 1 : eOut(cl((ip * 1.4 - 0.35 - k * 0.045) / 0.3, 0, 1));
				it.style.translate = e < 1 ? ((1 - e) * -70).toFixed(1) + 'px 0' : '';
				it.style.opacity = e < 1 ? e.toFixed(3) : '';
			});
			sec._tx = { o: o, ip: ip, own: own };
		});
		if (had && !tMix) vp.style.backgroundColor = '';
		tHeads.forEach(function (t) {
			var st = t.sec._tx || { o: 0, ip: 1 },
				n = t.ws.length,
				win = 3;
			t.ws.forEach(function (w, i) {
				var e = eOut(cl((st.ip * 1.6 - 0.25 - i * 0.05) / 0.3, 0, 1)),
					d = cl((st.o * 1.4 * (n + win) - (n - 1 - i)) / win, 0, 1);
				w.style.transform = 'translate3d(0,' + ((1 - e) * 150 - d * 150).toFixed(1) + '%,0)';
			});
		});
	}
	/* phones and tablets: the same all-dark frame as desktop, so tones never flip between sections (decision 278) */
	if (innerWidth < 900)
		$$('#vp section.lt').forEach(function (sec) {
			sec.classList.remove('lt');
			sec.classList.add('dk', 'was-lt');
		});
	tStick();

	/* ---------- the film docks into a lab monitor ---------- */
	var hero = $('#vp #dev'),
		mon = null;
	if (hero) {
		var poster = ($('#vx') && $('#vx').getAttribute('poster')) || '';
		mon = document.createElement('button');
		mon.type = 'button';
		mon.className = 'fxmon';
		mon.setAttribute('aria-label', 'Replay the lab film');
		mon.innerHTML =
			'<span class="fxmv"' +
			(poster ? ' style="background-image:url(' + poster + ')"' : '') +
			'></span><span class="fxmscan" aria-hidden="true"></span>' +
			'<span class="mono fxmt"><i></i>Bench 03 · Live</span><span class="mono fxmb">▶ Replay film</span>';
		document.body.appendChild(mon);
		mon.addEventListener('click', function () {
			var V = window.FLVP;
			if (V) V.scrollTo({ top: hero.offsetTop, behavior: 'smooth' });
			else scrollTo({ top: hero.offsetTop, behavior: 'smooth' });
		});
	}
	var hello = $('#vp #hello'),
		ft = $('#ft'),
		story = $('#vp #story'),
		wm = $('#wm'),
		cards = story ? $$('.bc', story) : [];

	/* ---------- services: the folders travel sideways while the page scrolls down (desktop) ----------
	   no loop: scrolling back up always brings the track back to the first folder. Each folder is
	   lowered onto the table as it comes in from the right, like a case file being put down. */
	var svc = $('#vp #services'),
		grid = $('#vp #cgrid'),
		pin = null,
		hzOn = false,
		hzMax = 0;
	var REST = [-1.4, 0.9, -0.6, 1.3, -1.1, 0.7, -0.9, 1.2];
	function hzSetup() {
		if (!svc || !grid) return;
		var want = innerWidth >= 900 && !grid.hidden;
		if (want && !pin) {
			pin = document.createElement('div');
			pin.className = 'hzpin';
			while (svc.firstChild) pin.appendChild(svc.firstChild);
			svc.appendChild(pin);
			svc.classList.add('hz');
		}
		if (!want && pin) {
			while (pin.firstChild) svc.insertBefore(pin.firstChild, pin);
			pin.remove();
			pin = null;
			svc.classList.remove('hz');
			svc.style.height = '';
			grid.style.transform = '';
		}
		hzOn = !!pin;
		hzCards = grid ? $$('.sfd', grid) : [];
		hzCards.forEach(function (c, i) {
			c.style.setProperty('--rr', hzOn ? REST[i % REST.length] + 'deg' : '0deg');
		});
		if (hzOn && svc.classList.contains('gv')) {
			hzMax = 0; /* grid view: every file on the table at once, no sideways track */
			grid.style.transform = '';
			svc.style.height = '';
			return;
		}
		if (hzOn) {
			var last = hzCards[hzCards.length - 1];
			if (stOn) {
				hzMax = Math.max(0, last.offsetLeft + last.offsetWidth - grid.clientWidth + 40);
				svc.style.height = '';
				return;
			}
			hzMax = Math.max(0, last.offsetLeft + last.offsetWidth - grid.clientWidth + 40);
			svc.style.height =
				pin.offsetHeight +
				hzMax * 1.1 +
				innerHeight * 0.25 +
				'px'; /* a short hold at the end before the page moves on */
		}
	}
	var hzCards = [];
	if (grid && 'MutationObserver' in window)
		new MutationObserver(function () {
			hzSetup();
			onScroll();
		}).observe(grid, { attributes: true, attributeFilter: ['hidden'] });
	hzSetup();
	addEventListener('resize', function () {
		dclSetup();
		hzSetup();
		tStick();
		if (typeof stMeasure === 'function') stMeasure();
	});
	function backOut(x) {
		var c1 = 1.9,
			c3 = c1 + 1;
		return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
	}
	function hzFrame() {
		if (!hzOn || svc.classList.contains('gv')) return;
		var r = svc.getBoundingClientRect(),
			span = svc.offsetHeight - pin.offsetHeight,
			k = hzKo != null ? hzKo : span > 0 ? cl((FLHDR - r.top) / span, 0, 1) : 0,
			x = cl(k / 0.86, 0, 1) * hzMax; /* straight track; the last bit of scroll holds on the final folder */
		grid.style.transform = 'translate3d(' + -x + 'px,0,0)';
		var W = innerWidth,
			gl = grid.parentNode.getBoundingClientRect().left;
		hzCards.forEach(function (c) {
			var left = gl + c.offsetLeft - x,
				e = cl((W * 1.02 - left) / (W * 0.42), 0, 1); /* 0 = still in the air, 1 = on the table */
			c.style.setProperty('--hze', backOut(e).toFixed(3));
		});
	}

	/* ---------- everything after the film is one full-screen stage (desktop) ----------
	   Standard for every hand-off = Field report -> Declassified cases:
	   · one dark frame, so nothing flips colour
	   · every scene fits the screen (no scrolling inside a scene)
	   · one timeline with overlap, so the frame is never empty
	   · element by element: the old headline and intro dissolve upward word by word (last first) while its
	     main piece lifts away; the new headline rises word by word, the intro glides in, the main piece slides
	     up into place and its cards/tabs/notes/calls come in from the left one after another.
	   Scroll-tied both ways. All text stays in the page for search engines. */
	var flst = null,
		stPin = null,
		scn = [],
		stTotal = 0,
		stT = 0,
		stLead = 0,
		stHero = null;
	function splitWords(el) {
		var out = [],
			tx = el.textContent;
		el.textContent = '';
		tx.split(/(\s+)/).forEach(function (w) {
			if (!w) return;
			if (/^\s+$/.test(w)) {
				el.appendChild(document.createTextNode(w));
				return;
			}
			var sp = document.createElement('span');
			sp.className = 'sw';
			sp.textContent = w;
			el.appendChild(sp);
			out.push(sp);
		});
		return out;
	}
	function stBuild() {
		if (innerWidth < 900 || !tSecs.length) return;
		stOn = true;
		flst = document.createElement('div');
		flst.id = 'flstage';
		stPin = document.createElement('div');
		stPin.className = 'stpin';
		tSecs[0].parentNode.insertBefore(flst, tSecs[0]);
		flst.appendChild(stPin);
		tSecs.forEach(function (sec) {
			['position', 'top', 'marginTop', 'zIndex', 'backgroundColor', 'visibility'].forEach(function (k) {
				sec.style[k] = '';
			});
			sec.classList.add('scn');
			if (sec.classList.contains('lt')) {
				sec.classList.remove('lt');
				sec.classList.add('dk', 'was-lt');
			}
			stPin.appendChild(sec);
			var o = {
				el: sec,
				id: sec.id,
				inner: null,
				head: [],
				words: [],
				hw: [],
				widget: null,
				items: [],
				fit: 1,
				len: 0,
			};
			tHeads.forEach(function (t) {
				if (t.sec === sec) o.hw = o.hw.concat(t.ws);
			});
			if (sec.id === 'services') {
				var hp = $('.hzpin', sec) || sec;
				o.widget = $('#fold', sec);
				o.head = [].slice.call(hp.children).filter(function (c) {
					return c !== o.widget;
				});
			} else if (sec.id !== 's3') {
				var w = document.createElement('div');
				w.className = 'scin';
				while (sec.firstChild) w.appendChild(sec.firstChild);
				sec.appendChild(w);
				o.inner = w;
				var kids = [].slice.call(w.children).filter(function (el) {
					return !/^(SCRIPT|STYLE)$/.test(el.tagName) && getComputedStyle(el).position !== 'absolute';
				});
				o.widget = kids[kids.length - 1];
				o.head = kids.slice(0, -1);
				if (sec.id === 'hello') {
					o.widget = w;
					o.head = [];
				} /* intake: the whole layout is the piece */
				o.items = $$('.bc, .ftab, .nbd .nt, .wq, .wcall, .tq, .fst, .flform, .stn, .station, .pt-el', o.widget);
			}
			if (sec.id === 'svcintro' && o.widget) {
				o.svp = o.widget;
				o.fill = splitWords(o.widget);
				o.widget = null;
				o.hh = $('.svhx', sec) || $('.svh', sec);
			} /* big-type statement: words fill in with scroll */
			o.head.forEach(function (h) {
				$$('p', h)
					.concat(h.tagName === 'P' ? [h] : [])
					.forEach(function (pp) {
						if (!pp.querySelector('*')) o.words = o.words.concat(splitWords(pp));
					});
			});
			scn.push(o);
		});
		var st = $('#vp #story');
		if (st) window.FLSTG = true;
		dclSetup();
		hzSetup();
		stMeasure();
		dispatchEvent(new Event('resize'));
		if ('ResizeObserver' in window) {
			var ro = new ResizeObserver(function () {
				stMeasure();
				onScroll();
			});
			scn.forEach(function (o) {
				ro.observe(o.inner || o.el);
			});
		}
		window.FLSTAGE = { go: stGo };
	}
	function stMeasure() {
		if (!stOn) return;
		var H = innerHeight,
			pinH = H - FLHDR;
		stT = Math.round(H * 1.25);
		if (window.FLSTG_H !== pinH) {
			window.FLSTG_H = pinH;
			if (window.FLBENTO_PLACE) window.FLBENTO_PLACE();
		}
		scn.forEach(function (o) {
			if (o.id === 'services') {
				var hpn = $('.hzpin', o.el);
				if (svc && svc.classList.contains('gv') && hpn) {
					hpn.style.transform = '';
					o.over = Math.max(0, hpn.offsetTop + hpn.scrollHeight + 24 - (pinH - 8));
					o.len = H * 0.55 + o.over * 1.3;
				} else {
					o.over = 0;
					o.len = Math.max(H * 0.3, hzMax * 1.15 + H * 0.3);
				}
			}
			else if (o.id === 's3') o.len = H * 5;
			else {
				o.inner.style.transform = '';
				if (o.id === 'svcintro') {
					o.fit = 1;
					o.over = 0;
					o.len = H * 3.2;
					return;
				}
				/* measure from the top of the scene (section padding + heading included) so nothing at the bottom is cut */
				var h = o.inner.offsetTop + o.inner.scrollHeight + 24,
					room = pinH - 8;
				o.fit = 1; /* scenes keep full size; any overflow moves up during the hold */
				o.over = Math.max(0, h * o.fit - room); /* whatever still doesn't fit moves up inside the frame */
				o.len = o.id === 'svcintro' ? H * 1.5 : H * 0.55 + o.over * 1.3;
			}
		});
		/* lead-in: the stage pins while the hero is still on screen; the hero dissolves over it as the first headline rises */
		stHero = $('#vp #dev');
		stLead = stHero ? Math.round(pinH * 0.5) : 0;
		flst.style.marginTop = stLead ? -stLead + 'px' : '';
		var pos = stLead;
		scn.forEach(function (o, i) {
			o.start = pos;
			pos += o.len + (i < scn.length - 1 ? stT : 0);
		});
		stTotal = pos;
		flst.style.height = stTotal + pinH + 'px';
	}
	function stGo(id, now) {
		var o = scn.filter(function (q) {
			return q.id === id;
		})[0];
		if (!o) return;
		scrollTo({
			top: scrollY + flst.getBoundingClientRect().top - FLHDR + o.start + 2,
			behavior: reduce || now ? 'auto' : 'smooth',
		});
	}
	function sty(el, tr, op, rot) {
		if (!el) return;
		el.style.translate = tr || '';
		el.style.opacity = op == null || op >= 1 ? '' : Math.max(0, op).toFixed(3);
		el.style.rotate = rot || '';
	}
	function svcScene(o, mode, x, pinH) {
		/* v4.87 (decision 308): the headline gets its own screen (held big and centred), leaves word by word, then the statement fills in on its own screen */
		var h = o.hh,
			hh = h.offsetHeight,
			mid = Math.max(0, (pinH - hh) / 2 - h.offsetTop);
		h.style.transform = 'translate3d(0,' + mid.toFixed(1) + 'px,0)';
		var n = o.hw.length,
			hx = mode === 'hold' ? cl((x - 0.26) / 0.12, 0, 1) : mode === 'out' ? 1 : 0;
		if (mode === 'in') {
			var ix = cl((x - 0.3) / 0.7, 0, 1);
			o.hw.forEach(function (w, i) {
				var e = eOut(cl((ix * 1.6 - i * 0.05) / 0.3, 0, 1));
				w.style.transform = 'translate3d(0,' + ((1 - e) * 150).toFixed(1) + '%,0)';
			});
		} else
			o.hw.forEach(function (w, i) {
				var q = cl((hx * 1.3 * (n + 3) - i) / 3, 0, 1);
				w.style.transform = q ? 'translate3d(0,' + (-q * 150).toFixed(1) + '%,0)' : '';
			});
		h.style.visibility = hx >= 1 ? 'hidden' : '';
		var gap = Math.max(0, o.svp.offsetTop - h.offsetTop),
			N = o.fill.length,
			wv = mode === 'hold' ? cl((x - 0.4) / 0.44, 0, 1) : mode === 'out' ? 1 : 0,
			oq = mode === 'out' ? cl(x / 0.55, 0, 1) : 0;
		o.fill.forEach(function (el, j) {
			var e = eOut(cl((wv * (N + 7) - j) / 7, 0, 1)),
				q = cl((oq * (N + 7) - (N - 1 - j)) / 7, 0, 1);
			el.style.translate = e < 1 || q ? '0 ' + ((1 - e) * 0.55 - q * 0.9).toFixed(3) + 'em' : '';
			el.style.opacity = e < 1 || q ? (e * (1 - q)).toFixed(3) : '';
			el.classList.toggle('on', e > 0.5 && q < 0.5);
		});
		var need = o.svp.offsetTop - gap + o.svp.offsetHeight + 40 - pinH,
			lift = Math.max(0, need) * (mode === 'hold' ? ease(cl((x - 0.84) / 0.12, 0, 1)) : mode === 'out' ? 1 : 0);
		o.svp.style.transform = gap ? 'translate3d(0,' + (-gap).toFixed(1) + 'px,0)' : '';
		o.inner.style.transform = lift ? 'translate3d(0,' + (-lift).toFixed(1) + 'px,0)' : '';
		var kq =
			mode === 'out' ? ease(cl((x - 0.3) / 0.25, 0, 1)) : mode === 'in' ? 1 - eOut(cl((x - 0.3) / 0.15, 0, 1)) : 0;
		o.head.forEach(function (el) {
			if (el !== h) sty(el, '', 1 - kq);
		});
	}

	function stScene(o, mode, x, H) {
		/* mode: 'hold' | 'out' | 'in' | 'off' */
		var pinH = H - FLHDR;
		if (o.id === 'svcintro' && o.hh && mode !== 'off') {
			svcScene(o, mode, x, pinH);
			return;
		}
		if (o.id === 'services') {
			var hpz = $('.hzpin', o.el);
			if (hpz) {
				var tz = o.over ? (mode === 'hold' ? -x * o.over : mode === 'out' ? -o.over : 0) : 0;
				hpz.style.transform = tz ? 'translate3d(0,' + tz.toFixed(1) + 'px,0)' : '';
			}
		}
		if (o.inner) {
			var ty = mode === 'hold' ? -x * (o.over || 0) : mode === 'out' ? -(o.over || 0) : 0;
			o.inner.style.transform =
				(ty ? 'translate3d(0,' + ty.toFixed(1) + 'px,0) ' : '') + (o.fit < 1 ? 'scale(' + o.fit.toFixed(4) + ')' : '');
		}
		if (o.fill) {
			var NF = o.fill.length,
				fo = mode === 'out' ? cl(x / 0.55, 0, 1) : 0,
				fk = mode === 'hold' ? Math.round(cl(x / 0.85, 0, 1) * NF) : mode === 'out' ? NF : 0;
			var fv = mode === 'in' ? cl((cl((x - 0.3) / 0.7, 0, 1) - 0.2) / 0.6, 0, 1) : 1;
			o.fill.forEach(function (w, j) {
				w.classList.toggle('on', j < fk);
				if (mode === 'in') {
					var e = eOut(cl((fv * (NF + 9) - j) / 9, 0, 1));
					sty(w, e < 1 ? '0 ' + ((1 - e) * 0.55).toFixed(3) + 'em' : '', e);
					return;
				}
				var q = cl((fo * (NF + 7) - (NF - 1 - j)) / 7, 0, 1);
				sty(w, q ? '0 ' + (-q * 0.9).toFixed(3) + 'em' : '', 1 - q);
			});
		}
		if (o.id === 's3') {
			var d = mode === 'out' ? x : 0;
			dclKw.forEach(function (wd, i) {
				var n = dclKw.length,
					q = cl((cl(d / 0.5, 0, 1) * (n + 3) - (n - 1 - i)) / 3, 0, 1);
				wd.style.translate = q ? '0 ' + (-q * 150).toFixed(1) + '%' : '';
			});
			dclRows.forEach(function (r, i) {
				var n = dclRows.length,
					q = eOut(cl((cl((d - 0.05) / 0.5, 0, 1) * (n + 3) - (n - 1 - i)) / 3, 0, 1));
				r.style.translate = q ? (-q * 90).toFixed(1) + 'px 0' : '';
			});
			var mfq = ease(cl((d - 0.25) / 0.35, 0, 1)),
				mk = $('.mkick', o.el);
			sty(dclMf, mfq ? '0 ' + (-mfq * 90).toFixed(1) + 'px' : '', 1 - mfq, mfq ? (-mfq * 3).toFixed(2) + 'deg' : '');
			sty(mk, '', 1 - ease(cl((d - 0.1) / 0.3, 0, 1)));
			return;
		}
		var N = o.words.length,
			hn = o.hw.length;
		if (mode === 'out') {
			var ox = cl(x / 0.55, 0, 1);
			o.hw.forEach(function (w, i) {
				var q = cl((ox * 1.3 * (hn + 3) - (hn - 1 - i)) / 3, 0, 1);
				w.style.transform = 'translate3d(0,' + (-q * 150).toFixed(1) + '%,0)';
			});
			o.words.forEach(function (w, j) {
				var q = cl((ox * (N + 7) - (N - 1 - j)) / 7, 0, 1);
				sty(w, q ? '0 ' + (-q * 0.9).toFixed(3) + 'em' : '', 1 - q);
			});
			var hd = ease(cl((x - 0.3) / 0.25, 0, 1));
			o.head.forEach(function (h) {
				sty(h, hd ? '0 ' + (-hd * 40).toFixed(1) + 'px' : '', 1 - hd);
			});
			var d = ease(cl((x - 0.04) / 0.46, 0, 1));
			sty(o.widget, d ? '0 ' + (-d * 90).toFixed(1) + 'px' : '', 1 - d, d ? (-d * 2.5).toFixed(2) + 'deg' : '');
			o.items.forEach(function (it) {
				sty(it);
			});
		} else if (mode === 'in') {
			var ix = cl((x - 0.3) / 0.7, 0, 1);
			o.hw.forEach(function (w, i) {
				var e = eOut(cl((ix * 1.6 - i * 0.05) / 0.3, 0, 1));
				w.style.transform = 'translate3d(0,' + ((1 - e) * 150).toFixed(1) + '%,0)';
			});
			var wv = cl((ix - 0.12) / 0.5, 0, 1);
			o.words.forEach(function (w, j) {
				var e = eOut(cl((wv * (N + 7) - j) / 7, 0, 1));
				sty(w, e < 1 ? '0 ' + ((1 - e) * 0.55).toFixed(3) + 'em' : '', e);
			});
			var he = eOut(cl(ix / 0.22, 0, 1));
			o.head.forEach(function (h) {
				sty(h, he < 1 ? '0 ' + ((1 - he) * 30).toFixed(1) + 'px' : '', he);
			});
			var pe = eOut(cl((ix - 0.22) / 0.45, 0, 1));
			sty(
				o.widget,
				pe < 1 ? '0 ' + ((1 - pe) * pinH * 0.7).toFixed(1) + 'px' : '',
				Math.min(1, pe * 2.5),
				pe < 1 ? ((1 - pe) * 4).toFixed(2) + 'deg' : '',
			);
			o.items.forEach(function (it, k) {
				var e = eOut(cl((ix - 0.45 - k * 0.035) / 0.25, 0, 1));
				sty(it, e < 1 ? ((1 - e) * -70).toFixed(1) + 'px 0' : '', e);
			});
		} else {
			o.hw.forEach(function (w) {
				w.style.transform = '';
			});
			o.words.forEach(function (w) {
				sty(w);
			});
			o.head.forEach(function (h) {
				sty(h);
			});
			sty(o.widget);
			o.items.forEach(function (it) {
				sty(it);
			});
		}
	}
	var stLastY = 0,
		stWasBelow = false;
	function stFrame(H) {
		if (!stOn) return;
		var sr = flst.getBoundingClientRect(),
			y = cl(FLHDR - sr.top, 0, stTotal),
			cur = 0,
			x = 0,
			p = 0,
			trans = false,
			lead = false;
		if (stHero) {
			var hb = stHero.getBoundingClientRect().bottom,
				hf = cl((H - hb) / Math.max(1, (H - FLHDR - stLead) * 1.2), 0, 1),
				hu = $('.gxhud', stHero);
			stHero.style.opacity = hf ? (1 - ease(hf)).toFixed(3) : '';
			if (hu) hu.style.translate = hf ? '0 ' + (-ease(hf) * 70).toFixed(1) + 'px' : '';
			stHero.style.visibility = hf >= 1 ? 'hidden' : '';
		}
		if (y < stLead) {
			lead = true;
			x = 0.3 + 0.7 * (y / stLead);
		} else
			for (var i = 0; i < scn.length; i++) {
				var o = scn[i],
					he = o.start + o.len;
				if (y <= he || i === scn.length - 1) {
					cur = i;
					p = cl((y - o.start) / Math.max(1, o.len), 0, 1);
					break;
				}
				if (y < he + stT) {
					cur = i;
					trans = true;
					x = (y - he) / stT;
					p = 1;
					break;
				}
			}
		var A = lead ? null : scn[cur],
			B = lead ? scn[0] : trans ? scn[cur + 1] : null,
			ids = scn.map(function (q) {
				return q.id;
			}),
			s3i = ids.indexOf('s3');
		/* scrolling back up into the case files: skip the rewind and open them at the first file */
		var svI = ids.indexOf('services'),
			stUp = y < stLastY;
		if (svI > -1 && !lead) {
			var below = cur > svI || (cur === svI && trans);
			if (y < stLastY && stWasBelow && cur === svI && !trans && p > 0.02) {
				stWasBelow = false;
				stLastY = y;
				stGo('services', true);
				return;
			}
			if (below) stWasBelow = true;
			else if (cur < svI || (cur === svI && p <= 0.02)) stWasBelow = false;
		}
		stLastY = y;
		hzKo = A && A.id === 'services' ? p : ids.indexOf('services') < cur ? 1 : 0;
		if (stUp && stWasBelow && cur === svI && trans) hzKo = 0; /* coming back up: the frame that slides in already shows the first file */
		dclKo =
			A && A.id === 's3'
				? 0.1 + p * 0.9
				: B && B.id === 's3'
					? cl((x - 0.3) / 0.7, 0, 1) * 0.1
					: s3i > -1 && cur > s3i
						? 1
						: 0;
		scn.forEach(function (o) {
			var on = o === A || o === B;
			o.el.classList.toggle('cur', on);
			var mode = o === A ? (trans ? 'out' : 'hold') : o === B ? 'in' : 'off';
			if (mode !== 'off' || o._m !== 'off') stScene(o, mode, mode === 'hold' ? p : x, H);
			o._m = mode;
		});
		window.FLSTAGE_CUR =
			sr.top <= 60 && sr.bottom > 60
				? B && (x > 0.5 || !A)
					? B.el
					: A.el
				: null; /* tells the top-bar label which scene is on screen */
		if (sr.top <= 57 && sr.bottom > 57) {
			if (navEl) navEl.style.setProperty('background-color', document.documentElement.classList.contains('fl-light') ? 'rgba(255,255,255,.96)' : 'rgba(10,12,0,.96)', 'important');
			[vp, document.documentElement].forEach(function (el) {
				el.classList.remove('th-lt');
				el.classList.add('th-dk');
			});
		}
	}
	stBuild();
	/* a tablet turned between portrait and landscape crosses the full-screen breakpoint: rebuild the page for the new layout */
	(function () {
		var wide = innerWidth >= 900,
			rt = 0;
		addEventListener('resize', function () {
			clearTimeout(rt);
			rt = setTimeout(function () {
				if (innerWidth >= 900 !== wide) {
					var y = scrollY / Math.max(1, document.documentElement.scrollHeight);
					try {
						sessionStorage.setItem('flab_y', y);
					} catch (e) {}
					location.reload();
				}
			}, 350);
		});
		try {
			var sy = sessionStorage.getItem('flab_y');
			if (sy != null) {
				sessionStorage.removeItem('flab_y');
				setTimeout(function () {
					scrollTo(0, +sy * document.documentElement.scrollHeight);
				}, 120);
			}
		} catch (e) {}
	})();

	var ticking = false;
	function frame() {
		ticking = false;
		theme();
		if (stOn) stFrame(innerHeight);
		hzFrame();
		var H = innerHeight;
		dclFrame(H);
		tFrame(H);
		if (mon) {
			var hb = hero.getBoundingClientRect().bottom,
				near = false;
			[hello, ft].forEach(function (s) {
				if (s) {
					var q = s.getBoundingClientRect();
					if (q.top < H * 0.9 && q.bottom > 0) near = true;
				}
			});
			if (hzOn) {
				var sq = svc.getBoundingClientRect();
				if (sq.top < H * 0.5 && sq.bottom > H * 0.5) near = true;
			} /* keep the folder track clear */
			if (stOn) {
				var gq = flst.getBoundingClientRect();
				if (gq.top < H && gq.bottom > 0) near = true;
			}
			if (dcl) {
				var dq = dcl.getBoundingClientRect();
				if (dq.top < H && dq.bottom > 0) near = true;
			} /* keep the big type clear */
			var au = $('#vp #audits');
			if (au) {
				var aq = au.getBoundingClientRect();
				if (aq.top < H * 0.9 && aq.bottom > 0) near = true;
			} /* keep the tests clear */
			mon.classList.toggle('on', hb < H * 0.2 && !near && innerWidth >= 900);
		}
		if (wm && ft) {
			var f = ft.getBoundingClientRect(),
				p = cl((H - f.top) / Math.max(1, f.height), 0, 1);
			wm.style.transform = 'translateY(' + (60 - p * 45) + '%)';
		}
		if (!hover && cards.length) {
			var best = null,
				bd = 1e9;
			cards.forEach(function (c) {
				var q = c.getBoundingClientRect(),
					d = Math.abs(q.top + q.height / 2 - H / 2);
				if (q.bottom > 0 && q.top < H && d < bd) {
					bd = d;
					best = c;
				}
			});
			cards.forEach(function (c) {
				if (!c.matches(':focus-within')) c.classList.toggle('open', c === best && bd < H * 0.3);
			});
		}
	}
	function onScroll() {
		if (!ticking) {
			ticking = true;
			requestAnimationFrame(frame);
		}
	}
	addEventListener('scroll', onScroll, { passive: true });
	addEventListener('resize', onScroll);
	/* case files: Scroll (sideways track) or Grid (every file at once); the choice is remembered per visitor */
	(function () {
		var tg = $('#vp #services .svtg');
		if (!tg || !svc) return;
		var bs = $$('button', tg);
		function set(g, jump) {
			svc.classList.toggle('gv', g);
			bs.forEach(function (b) {
				b.setAttribute('aria-pressed', String((b.getAttribute('data-v') === 'grid') === g));
			});
			try {
				localStorage.setItem('flabCfView', g ? 'grid' : 'scroll');
			} catch (e) {}
			hzSetup();
			if (typeof stMeasure === 'function') stMeasure();
			if (jump && stOn) stGo('services', true);
			onScroll();
		}
		bs.forEach(function (b) {
			b.addEventListener('click', function () {
				set(b.getAttribute('data-v') === 'grid', true);
			});
		});
		var saved = null;
		try {
			saved = localStorage.getItem('flabCfView');
		} catch (e) {}
		if (saved === 'grid') set(true, false);
	})();
	frame();
})();
