/* FrshLabs · FL-03 Free lab tests: the FrshLabs Table.
   Add a website, a scan beam sweeps the table while the lab runs the real checks (flab_pt_scan),
   each element lights its dots and fills white or red, the brand tile shows the score and the formula,
   then the table slides over and the email form takes the other side. Elements open to show their checks. */
(function () {
	var root = document.getElementById('pt');
	if (!root) return;
	var $ = function (id) {
			return document.getElementById(id);
		},
		F = window.FLAB || {},
		reduce = (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm')),
		sec = $('audits'),
		tb = $('ptt'),
		g = $('ptg'),
		u = $('ptu'),
		go = $('ptgo'),
		els = [].slice.call(root.querySelectorAll('.pt-el')),
		COUNT = { dm: 6, se: 7, lg: 6, av: 6, wd: 6, br: 6, ec: 6, ad: 3 },
		R = null,
		token = '',
		busy = false,
		beamAnim = null;

	els.forEach(function (el) {
		var n = COUNT[el.dataset.k] || 5,
			d = el.querySelector('.pt-dots'),
			h = '';
		for (var i = 0; i < n; i++) h += '<i></i>';
		d.innerHTML = h;
	});

	function clean(v) {
		return String(v || '')
			.trim()
			.replace(/^https?:\/\//i, '')
			.replace(/^www\./i, '')
			.replace(/\/.*$/, '')
			.toLowerCase();
	}
	u.addEventListener('input', function () {
		$('pte').textContent = '';
		var d = clean(u.value),
			s = d.replace(/[^a-z]/g, '');
		$('ptbsy').textContent = s ? s[0].toUpperCase() + (s[1] || '') : '';
		$('ptbnm').textContent = d || 'Your brand';
		$('ptbst').textContent = d ? 'Ready to test' : 'Add your website to join the table';
	});

	function log(t, c) {
		var l = document.createElement('div');
		l.textContent = t;
		if (c) l.className = c;
		$('ptlog').appendChild(l);
		while ($('ptlog').children.length > 14) $('ptlog').firstChild.remove();
	}
	/* X-ray scanner in the brand tile.
	   Idle: a sample homepage loops under the X-ray. Run: the visitor's real homepage (WordPress.com mShots)
	   goes under it and each element with a failed check gets a red flag on the part of the page it's about.
	   No website: a blank blueprint with the elements to build. */
	var xr = $('ptxr'),
		xc = $('ptxc'),
		xx = xc.getContext('2d'),
		DPR = Math.min(devicePixelRatio || 1, 2),
		XW = 0,
		XH = 0,
		xy = 0,
		xmode = 'idle',
		xHold = 0,
		xPos = null,
		xNeg = null,
		xImg = null,
		xHost = '',
		xTry = 0,
		xFlags = [],
		xVis = false,
		xRaf = 0,
		xLast = 0,
		ZONE = {
			br: [0.03, 0.03, 0.17, 0.07],
			se: [0.04, 0.16, 0.48, 0.09],
			dm: [0.04, 0.29, 0.2, 0.07],
			av: [0.6, 0.14, 0.36, 0.28],
			lg: [0.27, 0.29, 0.25, 0.07],
			wd: [0.03, 0.5, 0.94, 0.27],
			ec: [0.36, 0.53, 0.28, 0.22],
			ad: [0.03, 0.86, 0.32, 0.08],
		},
		NM = { dm: 'Digital marketing', se: 'SEO', lg: 'Lead generation', av: 'Advertising', wd: 'Web design', br: 'Branding', ec: 'Ecommerce', ad: 'App development' },
		SYM = { dm: 'Dm', se: 'Se', lg: 'Lg', av: 'Av', wd: 'Wd', br: 'Br', ec: 'Ec', ad: 'Ad' },
		IDLEF = [
			['se', 'business details for google'],
			['av', 'retargeting not ready'],
			['lg', 'no offer for visitors not ready to buy'],
			['wd', 'images load all at once'],
		];
	function xLabel(t) {
		$('ptxs').textContent = t;
	}
	function xCanvas(w, h) {
		var c = document.createElement('canvas');
		c.width = w;
		c.height = h;
		return c;
	}
	/* a sample homepage, drawn to the zones above */
	function xPage(c, neg, blue) {
		var g = c.getContext('2d'),
			w = c.width,
			h = c.height,
			bg = neg ? '#0A0C00' : '#E9E9E9',
			ink = neg ? 'rgba(244,243,238,.85)' : '#1b1b1b',
			mid = neg ? 'rgba(244,243,238,.32)' : '#bdbdbd',
			img = neg ? 'rgba(244,243,238,.14)' : '#9b9b9b';
		g.fillStyle = bg;
		g.fillRect(0, 0, w, h);
		function R(z, f, dash) {
			if (blue) {
				g.strokeStyle = 'rgba(244,243,238,.4)';
				g.lineWidth = DPR;
				g.setLineDash([4 * DPR, 4 * DPR]);
				g.strokeRect(z[0] * w, z[1] * h, z[2] * w, z[3] * h);
				g.setLineDash([]);
				return;
			}
			g.fillStyle = f;
			g.fillRect(z[0] * w, z[1] * h, z[2] * w, z[3] * h);
		}
		R([0.03, 0.04, 0.12, 0.05], ink);
		for (var i = 0; i < 4; i++) R([0.5 + i * 0.12, 0.055, 0.08, 0.025], mid);
		R([0.04, 0.16, 0.48, 0.035], ink);
		R([0.04, 0.21, 0.36, 0.035], ink);
		R([0.04, 0.29, 0.18, 0.06], blue ? 0 : neg ? '#F4F3EE' : '#1b1b1b');
		R([0.27, 0.3, 0.2, 0.04], mid);
		R([0.6, 0.14, 0.36, 0.28], img);
		for (var k = 0; k < 3; k++) {
			R([0.03 + k * 0.32, 0.53, 0.3, 0.17], img);
			R([0.03 + k * 0.32, 0.72, 0.18, 0.025], mid);
		}
		R([0.03, 0.88, 0.2, 0.04], mid);
		R([0.03, 0.83, 0.94, 0.004], mid);
		if (neg || blue) {
			g.strokeStyle = 'rgba(244,243,238,.05)';
			g.lineWidth = 1;
			for (var x = 0; x < w; x += 16 * DPR) {
				g.beginPath();
				g.moveTo(x, 0);
				g.lineTo(x, h);
				g.stroke();
			}
			for (var y = 0; y < h; y += 16 * DPR) {
				g.beginPath();
				g.moveTo(0, y);
				g.lineTo(w, y);
				g.stroke();
			}
		}
		if (!neg && !blue) {
			g.fillStyle = 'rgba(10,12,0,.5)';
			g.fillRect(0, 0, w, h);
		}
	}
	/* their screenshot: dimmed greyscale on top, the X-ray negative underneath */
	function xShot(c, neg) {
		var g = c.getContext('2d'),
			w = c.width,
			h = c.height,
			s = Math.max(w / xImg.naturalWidth, h / xImg.naturalHeight);
		g.globalCompositeOperation = 'source-over';
		g.fillStyle = '#fff';
		g.fillRect(0, 0, w, h);
		g.drawImage(xImg, 0, 0, xImg.naturalWidth * s, xImg.naturalHeight * s);
		g.globalCompositeOperation = 'saturation';
		g.fillStyle = '#808080';
		g.fillRect(0, 0, w, h);
		if (neg) {
			g.globalCompositeOperation = 'difference';
			g.fillStyle = '#fff';
			g.fillRect(0, 0, w, h);
			g.globalCompositeOperation = 'multiply';
			g.fillStyle = 'rgba(200,200,200,1)';
			g.fillRect(0, 0, w, h);
		} else {
			g.globalCompositeOperation = 'source-over';
			g.fillStyle = 'rgba(10,12,0,.55)';
			g.fillRect(0, 0, w, h);
		}
		g.globalCompositeOperation = 'source-over';
	}
	function xBuild() {
		var r = xr.getBoundingClientRect(),
			w = Math.round(xc.clientWidth * DPR),
			h = Math.round(xc.clientHeight * DPR);
		if (!w || !h) return false;
		XW = w;
		XH = h;
		xc.width = w;
		xc.height = h;
		xPos = xCanvas(w, h);
		xNeg = xCanvas(w, h);
		if (xmode === 'bp') {
			xPage(xPos, true, false);
			xPos.getContext('2d').fillStyle = 'rgba(10,12,0,.75)';
			xPos.getContext('2d').fillRect(0, 0, w, h);
			xPage(xNeg, true, true);
		} else if (xImg) {
			xShot(xPos, false);
			xShot(xNeg, true);
		} else {
			xPage(xPos, false, false);
			xPage(xNeg, true, false);
		}
		return true;
	}
	function xDraw() {
		if (!XW && !xBuild()) return;
		var w = XW,
			h = XH,
			y = Math.max(0, Math.min(h, xy * h));
		xx.clearRect(0, 0, w, h);
		xx.drawImage(xPos, 0, 0);
		xx.save();
		xx.beginPath();
		xx.rect(0, 0, w, y);
		xx.clip();
		xx.drawImage(xNeg, 0, 0);
		var placed = [];
		xFlags.forEach(function (f) {
			var z = ZONE[f[0]];
			if (!z) return;
			var px = z[0] * w,
				py = z[1] * h,
				zw = z[2] * w,
				zh = z[3] * h;
			if (y < py + zh) return;
			var red = f[2] !== 'b';
			xx.strokeStyle = red ? '#FF0000' : 'rgba(244,243,238,.9)';
			xx.lineWidth = 1.5 * DPR;
			xx.setLineDash([4 * DPR, 3 * DPR]);
			xx.strokeRect(px, py, zw, zh);
			xx.setLineDash([]);
			xx.font = '600 ' + 10 * DPR + "px 'IBM Plex Mono',monospace";
			var lb = SYM[f[0]] + ' · ' + f[1],
				tw = xx.measureText(lb).width,
				lx = Math.max(2 * DPR, Math.min(px, w - tw - 10 * DPR)),
				ly = py + zh + 3 * DPR;
			if (ly + 15 * DPR > h) ly = py - 18 * DPR;
			placed.forEach(function (q) {
				if (Math.abs(q[1] - ly) < 16 * DPR && lx < q[0] + q[2] && q[0] < lx + tw + 8 * DPR) ly = q[1] + 17 * DPR;
			});
			placed.push([lx, ly, tw + 8 * DPR]);
			xx.fillStyle = red ? '#FF0000' : '#F4F3EE';
			xx.fillRect(lx, ly, tw + 8 * DPR, 15 * DPR);
			xx.fillStyle = red ? '#fff' : '#0A0C00';
			xx.fillText(lb, lx + 4 * DPR, ly + 11 * DPR);
		});
		xx.restore();
		if (y > 0 && y < h) {
			xx.fillStyle = 'rgba(244,243,238,.10)';
			xx.fillRect(0, y - 24 * DPR, w, 24 * DPR);
			xx.fillStyle = '#F4F3EE';
			xx.fillRect(0, y - 2 * DPR, w, 2 * DPR);
			xx.fillStyle = '#FF0000';
			xx.fillRect(0, y, w, 1 * DPR);
		}
	}
	function xTick(t) {
		xRaf = 0;
		if (!xVis) return;
		var dt = Math.min(60, t - (xLast || t));
		xLast = t;
		if (xHold > 0) xHold -= dt;
		else {
			xy += dt / 3200;
			if (xy >= 1.08) {
				xy = 1.08;
				if (xmode === 'idle' || xmode === 'scan') {
					xHold = 1400;
					xy = -0.04;
				} else {
					xDraw();
					return;
				}
			}
		}
		$('ptxp').textContent = xy > 0 && xy < 1 ? Math.round(xy * 100) + '%' : xmode === 'done' || xmode === 'bp' ? '' : '';
		xDraw();
		xRaf = requestAnimationFrame(xTick);
	}
	function xGo() {
		if (reduce) {
			xy = 1.08;
			xDraw();
			return;
		}
		xLast = 0;
		if (!xRaf && xVis) xRaf = requestAnimationFrame(xTick);
	}
	function xSet(mode, flags) {
		xmode = mode;
		xFlags = flags || [];
		xHold = 0;
		xy = -0.04;
		XW = 0;
		xGo();
	}
	function xIdle() {
		xImg = null;
		xHost = '';
		xLabel('X-ray · sample site');
		xSet('idle', IDLEF);
	}
	function xShotLoad(host) {
		xHost = host;
		xTry = 0;
		var tryOnce = function () {
			if (xHost !== host) return;
			var im = new Image();
			im.onload = function () {
				if (xHost !== host) return;
				if (im.naturalWidth <= 420 && im.naturalHeight <= 320 && xTry < 9) {
					xTry++;
					setTimeout(tryOnce, 3000);
					return;
				}
				xImg = im;
				XW = 0;
				xLabel('X-ray · ' + host);
			};
			im.onerror = function () {};
			im.src = 'https://s0.wp.com/mshots/v1/' + encodeURIComponent('https://' + host) + '?w=1200&h=900&r=' + xTry;
		};
		tryOnce();
	}
	if ('IntersectionObserver' in window) {
		new IntersectionObserver(function (en) {
			xVis = en[0].isIntersecting && !document.hidden;
			if (xVis) xGo();
		}).observe(xr);
	} else xVis = true;
	document.addEventListener('visibilitychange', function () {
		xVis = !document.hidden;
		if (xVis) xGo();
	});
	addEventListener('resize', function () {
		XW = 0;
		xDraw();
	});
	function idleStop() {}
	u.addEventListener('input', function () {
		if (!busy && !R && !clean(u.value) && xmode !== 'idle') xIdle();
	});
	xIdle();


	function reset() {
		els.forEach(function (el) {
			el.className = 'pt-el';
			el.querySelector('.pt-sc').textContent = '';
			[].forEach.call(el.querySelectorAll('.pt-dots i'), function (d) {
				d.className = '';
			});
		});
		$('ptlog').innerHTML = '';
		$('ptdet').classList.remove('on');
		root.classList.remove('ran');
		$('ptbsc').textContent = 'Your score';
	}
	function beam(on) {
		var b = $('ptbeam');
		if (beamAnim) {
			beamAnim.cancel();
			beamAnim = null;
		}
		b.style.opacity = 0;
		if (!on || reduce) return;
		beamAnim = b.animate(
			[
				{ left: '0px', opacity: 1 },
				{ left: g.clientWidth - 2 + 'px', opacity: 1 },
				{ left: '0px', opacity: 1 },
			],
			{ duration: 3600, iterations: Infinity, easing: 'ease-in-out' },
		);
	}

	/* preview without a server (the hosted mock-up) */
	var DEMO = {
		dm: [
			'Clear offer on the homepage',
			'Analytics set up',
			'Social proof',
			'Social profiles linked',
			'Email signup on the site',
			'Links look good when shared',
		],
		se: [
			'Google can show this page',
			'Page title',
			'Homepage description',
			'One main heading',
			'Business details for Google',
			'Images described',
			'Secure connection',
		],
		lg: [
			'Easy to contact',
			'Clear next step',
			'Short form',
			'Offer for visitors not ready to buy',
			'Reviews near your offer',
			'Chat or booking',
		],
		wd: [
			'Set up for phones',
			'Fast first response',
			'Light page',
			'Images load as needed',
			'Easy navigation',
			'Language set',
		],
		br: [
			'Logo on the page',
			'Browser tab icon',
			'Share image',
			'Consistent name',
			'Two or three fonts',
			'Brand color on phones',
		],
		av: ['Google Ads tag', 'Meta Pixel', 'TikTok Pixel', 'Conversions tracked', 'Retargeting ready', 'Offer for ad traffic'],
		ec: [
			'Product details for Google',
			'Express checkout',
			'Shipping shown early',
			'Abandoned cart emails',
			'Product reviews',
			'Sales tracking for ads',
		],
		ad: [],
	};
	function demo(host) {
		var store = Math.random() < 0.65,
			out = [],
			sum = 0,
			n = 0;
		els.forEach(function (el) {
			var k = el.dataset.k,
				L = DEMO[k],
				off = !L.length || (k === 'ec' && !store);
			var cs = off
				? []
				: L.map(function (l) {
						var ok = Math.random() < 0.62;
						return { l: l, ok: ok, d: ok ? 'Looks good.' : 'Needs attention.' };
					});
			var sc = off
				? 0
				: Math.round(
						(100 *
							cs.filter(function (c) {
								return c.ok;
							}).length) /
							cs.length,
					);
			if (!off) {
				sum += sc;
				n++;
			}
			out.push({
				k: k,
				sym: el.querySelector('.pt-sy').textContent,
				name: el.querySelector('.pt-nm').textContent,
				off: off,
				score: sc,
				checks: cs,
			});
		});
		return { host: host, score: Math.round(sum / Math.max(1, n)), els: out };
	}

	$('ptf').addEventListener('submit', function (ev) {
		ev.preventDefault();
		if (busy) return;
		var host = clean(u.value);
		if (!/\w+\.\w{2,}/.test(host)) {
			$('pte').textContent = 'Add your website first, like yourbrand.com';
			u.focus();
			return;
		}
		xImg = null;
		xLabel('X-ray · capturing ' + host);
		xSet('scan', []);
		xShotLoad(host);
		busy = true;
		go.disabled = true;
		go.textContent = 'Running…';
		reset();
		$('ptbst').textContent = 'Testing ' + host;
		log('connecting to ' + host + '…');
		els.forEach(function (el, i) {
			setTimeout(function () {
				if (!R) el.classList.add('lit');
			}, i * 180);
		});
		beam(true);
		var started = Date.now(),
			done = function (res) {
				setTimeout(
					function () {
						reveal(res);
					},
					Math.max(0, 1800 - (Date.now() - started)),
				);
			};
		if (F.demo || !F.ajax) {
			done(demo(host));
			return;
		}
		var fd = new FormData();
		fd.append('action', 'flab_pt_scan');
		fd.append('nonce', F.nonce || '');
		fd.append('url', host);
		fetch(F.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
			.then(function (r) {
				return r.json();
			})
			.then(function (d) {
				if (d && d.success) {
					token = d.data.token || '';
					done(d.data);
				} else fail((d && d.data && d.data.msg) || 'We could not test that website. Check the address and try again.');
			})
			.catch(function () {
				fail('We could not reach the lab. Check your connection and try again.');
			});
	});
	function fail(msg) {
		beam(false);
		xIdle();
		busy = false;
		go.disabled = false;
		go.textContent = 'Run the lab';
		reset();
		$('pte').textContent = msg;
		$('ptbst').textContent = 'Ready to test';
	}

	function reveal(res) {
		R = res;
		xLabel('X-ray · ' + (res.host || xHost));
		xSet(
			'done',
			res.els
				.filter(function (e) {
					return !e.off && e.checks.some(function (c) {
						return !c.ok;
					});
				})
				.sort(function (a, b) {
					return a.score - b.score;
				})
				.slice(0, 5)
				.map(function (e) {
					var c = e.checks.filter(function (c) {
						return !c.ok;
					})[0];
					return [e.k, c.l.toLowerCase()];
				}),
		);
		beam(false);
		var T = reduce ? 200 : 2600,
			by = {};
		res.els.forEach(function (e) {
			by[e.k] = e;
		});
		if (!reduce)
			$('ptbeam').animate(
				[
					{ left: '0px', opacity: 1 },
					{ left: g.clientWidth - 2 + 'px', opacity: 1 },
				],
				{ duration: T, easing: 'linear' },
			);
		els.forEach(function (el) {
			var e = by[el.dataset.k];
			if (!e) return;
			var col = parseInt(el.style.gridColumnStart || el.style.gridColumn, 10) || 1,
				t0 = ((col - 1) / 5) * T + (parseInt(el.style.gridRowStart || el.style.gridRow, 10) || 1) * 60;
			setTimeout(function () {
				el.className = 'pt-el lit';
				if (e.off) {
					setTimeout(function () {
						el.className = 'pt-el off';
						log(e.name.toLowerCase() + ': not on this site, skipped');
					}, 200);
					return;
				}
				var dots = el.querySelectorAll('.pt-dots i');
				e.checks.forEach(function (c, j) {
					setTimeout(function () {
						if (dots[j]) dots[j].className = c.ok ? 'p' : 'f';
						if (j < 2 || !c.ok) log((c.ok ? '✓ ' : '✕ ') + c.l.toLowerCase(), c.ok ? 'p' : 'f');
					}, j * 80);
				});
				setTimeout(
					function () {
						el.querySelector('.pt-sc').textContent = e.score;
						el.className = 'pt-el ' + (e.score < 60 ? 'bad' : 'ok');
					},
					e.checks.length * 80 + 120,
				);
			}, t0);
		});
		setTimeout(function () {
			var on = res.els.filter(function (e) {
					return !e.off;
				}),
				bad = on
					.filter(function (e) {
						return e.score < 60;
					})
					.sort(function (a, b) {
						return a.score - b.score;
					});
			$('ptbsc').textContent = 'Score ' + res.score;
			$('ptlog').innerHTML = '';
			$('ptbst').innerHTML = bad.length
				? '<span class="pt-formula">' +
					bad
						.slice(0, 3)
						.map(function (e) {
							return e.sym + '<sub>' + e.score + '</sub>';
						})
						.join(' ') +
					'</span><span class="pt-bst2">' +
					bad.length +
					(bad.length === 1 ? ' element needs' : ' elements need') +
					' work</span>'
				: 'Every element is stable';
			$('ptstat').textContent =
				on.reduce(function (a, e) {
					return a + e.checks.length;
				}, 0) +
				' checks run · ' +
				res.host;
			$('pthint').textContent = 'Tap an element to see what we found';
			root.classList.add('ran');
			busy = false;
			go.disabled = false;
			go.textContent = 'Run the lab';
			setTimeout(swap, reduce ? 0 : 1200);
		}, T + 900);
	}

	function swap() {
		var a = tb.getBoundingClientRect();
		root.classList.add('done');
		var b = tb.getBoundingClientRect();
		if (!reduce && tb.animate) {
			tb.animate(
				[{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }],
				{ duration: 850, easing: 'cubic-bezier(.2,.7,.2,1)' },
			);
			$('pts').animate(
				[
					{ opacity: 0, transform: 'translateX(40px)' },
					{ opacity: 1, transform: 'none' },
				],
				{ duration: 600, delay: 300, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' },
			);
		}
		dispatchEvent(new Event('resize'));
	}

	function detail(el) {
		var e =
			R &&
			R.els.filter(function (x) {
				return x.k === el.dataset.k;
			})[0];
		if (!e || e.off) return;
		var d = $('ptdet'),
			tr = tb.getBoundingClientRect(),
			xr = el.getBoundingClientRect();
		els.forEach(function (x) {
			x.classList.toggle('sel', x === el);
		});
		var h =
			'<button type="button" class="pt-x" aria-label="Close">×</button><div class="pt-dh"><b></b><span>' +
			e.score +
			'</span></div>';
		d.innerHTML = h;
		d.querySelector('b').textContent = e.name;
		e.checks.forEach(function (c) {
			var r = document.createElement('div');
			r.className = 'pt-ck';
			r.innerHTML = '<span class="' + (c.ok ? 'p' : 'f') + '">' + (c.ok ? '✓' : '✕') + '</span><span></span>';
			r.lastChild.textContent = c.l;
			d.appendChild(r);
		});
		var lk = document.createElement('div');
		lk.className = 'pt-lock';
		lk.textContent = e.checks.some(function (c) {
			return !c.ok;
		})
			? 'How to fix each ✕ is in your report.'
			: 'Nothing to fix here. Nice.';
		d.appendChild(lk);
		var s = tr.width / tb.offsetWidth || 1,
			left = (xr.right - tr.left) / s + 10;
		if (left + 300 > tb.offsetWidth) left = (xr.left - tr.left) / s - 310;
		d.style.left = Math.max(0, left) + 'px';
		d.style.top = Math.max(0, (xr.top - tr.top) / s - 10) + 'px';
		d.classList.add('on');
		d.querySelector('.pt-x').onclick = function () {
			d.classList.remove('on');
			el.classList.remove('sel');
			el.focus();
		};
	}
	els.forEach(function (el) {
		el.addEventListener('click', function (ev) {
			if (!root.classList.contains('ran')) return;
			ev.preventDefault();
			detail(el);
		}); /* before a run they link to the service page */
	});
	document.addEventListener('keydown', function (ev) {
		if (ev.key === 'Escape') $('ptdet').classList.remove('on');
	});
	document.addEventListener('click', function (ev) {
		if ($('ptdet').classList.contains('on') && !ev.target.closest('#ptdet,.pt-el')) $('ptdet').classList.remove('on');
	});

	$('ptagain').addEventListener('click', function () {
		root.classList.remove('done');
		xIdle();
		reset();
		R = null;
		token = '';
		u.value = '';
		u.dispatchEvent(new Event('input'));
		$('ptstat').textContent = '8 elements · 46 checks';
		$('pthint').textContent = 'Each dot is one check';
		$('ptsend').textContent = 'Send my report';
		dispatchEvent(new Event('resize'));
		setTimeout(function () {
			u.focus({ preventScroll: true });
		}, 50);
	});

	$('ptf2').addEventListener('submit', function (ev) {
		ev.preventDefault();
		var m = $('ptem').value.trim(),
			e2 = $('pte2'),
			b = $('ptsend');
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) {
			e2.textContent = 'Add a valid email so we can send your report';
			$('ptem').focus();
			return;
		}
		e2.textContent = '';
		b.textContent = 'Sending…';
		b.disabled = true;
		if (F.demo || !F.ajax) {
			setTimeout(function () {
				b.textContent = 'Report sent';
			}, 600);
			return;
		}
		var fd = new FormData();
		fd.append('action', 'flab_pt_send');
		fd.append('nonce', F.nonce || '');
		fd.append('token', token);
		fd.append('email', m);
		fd.append('name', $('ptnm').value.trim());
		fd.append('page', location.href);
		fd.append('website', ev.target.querySelector('.hp').value);
		fetch(F.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
			.then(function (r) {
				return r.json();
			})
			.then(function (d) {
				b.disabled = false;
				if (d && d.success) {
					b.textContent = 'Report sent';
					e2.textContent = '';
					$('pts').querySelector('.pt-tip').textContent = 'Check your inbox. It comes from the FrshLabs Team.';
				} else {
					b.textContent = 'Send my report';
					e2.textContent = (d && d.data && d.data.msg) || 'We could not send it. Try again.';
				}
			})
			.catch(function () {
				b.disabled = false;
				b.textContent = 'Send my report';
				e2.textContent = 'We could not send it. Check your connection and try again.';
			});
	});

	/* No website yet: six quick questions build a blueprint of the brand, then "Let's build it" opens the intake filled in */
	var BPQ = [
			{ q: "What's your brand called?", t: 1 },
			{ q: 'What does your business do?', o: ['Restaurant or food', 'Retail or products', 'Services', 'Health and wellness', 'Something else'] },
			{ q: 'Where do customers find you now?', o: ['Instagram or TikTok', 'Word of mouth', 'Marketplaces', 'A physical location', 'Nowhere yet'], m: ['dm', 'lg', 'ec', 'se', 'dm'] },
			{ q: 'What do you need most?', o: ['Get found on Google', 'Sell online', 'Look legit', 'Get more leads', 'Run ads', 'Launch an app'], m: ['se', 'ec', 'br', 'lg', 'av', 'ad'] },
			{ q: 'Do you have a logo and brand?', o: ['Yes, ready to use', 'Kind of', 'Not yet'], m: ['', 'br', 'br'] },
			{ q: 'When do you want to launch?', o: ['This month', 'In 1–3 months', 'Just exploring'] },
		],
		SVC = { dm: 'Digital Marketing', se: 'SEO', lg: 'Digital Marketing', av: 'Advertising', wd: 'Web/App Dev.', br: 'Consultancy', ec: 'Ecommerce', ad: 'Web/App Dev.' },
		ORDER = ['wd', 'br', 'se', 'dm', 'lg', 'ec', 'av', 'ad'],
		bp = null;
	function bpSet() {
		return ORDER.filter(function (k) {
			return bp.set[k];
		});
	}
	function bpPaint() {
		var on = bpSet();
		els.forEach(function (el) {
			el.className = 'pt-el ' + (bp.set[el.dataset.k] ? 'bp' : 'dim');
		});
		var n = bp.name,
			s = n.toLowerCase().replace(/[^a-z]/g, '');
		$('ptbsy').textContent = s ? s[0].toUpperCase() + (s[1] || '') : '';
		$('ptbnm').textContent = n || 'Your brand';
		$('ptbsc').textContent = 'Blueprint';
		$('ptbst').textContent = 'Build first: ' + on.map(function (k) { return NM[k]; }).slice(0, 4).join(' + ');
		xLabel('Blueprint · ' + (n || 'your brand'));
		xFlags = on.slice(0, 5).map(function (k) {
			return [k, 'to build', 'b'];
		});
		xDraw();
	}
	function bpStep() {
		var i = bp.i,
			Q = BPQ[i],
			box = $('ptbpa');
		$('ptbpb').style.width = (i / BPQ.length) * 100 + '%';
		if (!Q) {
			$('ptbpn').textContent = BPQ.length;
			$('ptbpq').textContent = 'Your blueprint is ready.';
			box.innerHTML = '<button type="button" class="pt-run" id="ptbpgo">Let\'s build it</button><p class="pt-bpt">Opens the intake with your answers filled in.</p>';
			$('ptbpb').style.width = '100%';
			$('ptbpgo').onclick = bpGo;
			return;
		}
		$('ptbpn').textContent = i + 1;
		$('ptbpq').textContent = Q.q;
		box.innerHTML = '';
		if (Q.t) {
			var f = document.createElement('div');
			f.className = 'pt-field';
			f.innerHTML = '<input id="ptbpi" placeholder="Your brand name" autocomplete="organization" aria-label="Your brand name">';
			box.appendChild(f);
			var nx = document.createElement('button');
			nx.type = 'button';
			nx.className = 'pt-run';
			nx.textContent = 'Next';
			box.appendChild(nx);
			var inp = $('ptbpi');
			inp.value = bp.name;
			inp.addEventListener('input', function () {
				bp.name = inp.value.trim().slice(0, 60);
				bpPaint();
			});
			var next = function () {
				if (!bp.name) {
					inp.focus();
					f.style.borderColor = '#FF0000';
					return;
				}
				bp.a[0] = bp.name;
				bp.i++;
				bpStep();
			};
			nx.onclick = next;
			inp.addEventListener('keydown', function (e) {
				if (e.key === 'Enter') {
					e.preventDefault();
					next();
				}
			});
			setTimeout(function () {
				inp.focus({ preventScroll: true });
			}, 30);
			return;
		}
		Q.o.forEach(function (o, k) {
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'pt-ch';
			b.textContent = o;
			b.onclick = function () {
				bp.a[i] = o;
				if (Q.m && Q.m[k]) bp.set[Q.m[k]] = 1;
				b.classList.add('on');
				bpPaint();
				setTimeout(function () {
					bp.i++;
					bpStep();
				}, reduce ? 0 : 260);
			};
			box.appendChild(b);
		});
	}
	function bpOpen() {
		if (busy) return;
		root.classList.remove('bpdone');
		reset();
		R = null;
		root.classList.remove('done');
		root.classList.add('bpm');
		$('ptbp').hidden = false;
		$('ptstat').textContent = 'Blueprint · no website yet';
		$('pthint').textContent = 'Lit elements are what we would build';
		bp = { i: 0, name: '', a: [], set: { wd: 1 } };
		xImg = null;
		xSet('bp', []);
		bpPaint();
		bpStep();
	}
	function bpClose() {
		root.classList.remove('bpm');
		root.classList.remove('bpdone');
		$('ptbp').hidden = true;
		bp = null;
		reset();
		els.forEach(function (el) {
			el.className = 'pt-el';
		});
		$('ptstat').textContent = '8 elements · 46 checks';
		$('pthint').textContent = 'Each dot is one check';
		u.value = '';
		u.dispatchEvent(new Event('input'));
		$('ptbnm').textContent = 'Your brand';
		$('ptbst').textContent = 'Add your website to join the table';
		xIdle();
		setTimeout(function () {
			u.focus({ preventScroll: true });
		}, 30);
	}
	function bpBrief() {
		var on = bpSet();
		return [
			'No website yet',
			'Brand: ' + bp.a[0],
			'Business: ' + (bp.a[1] || '-'),
			'Customers find them: ' + (bp.a[2] || '-'),
			'Needs most: ' + (bp.a[3] || '-'),
			'Logo and brand: ' + (bp.a[4] || '-'),
			'Launch: ' + (bp.a[5] || '-'),
			'Build first: ' + on.map(function (k) { return NM[k]; }).join(', '),
		].join('\n');
	}
	/* "Let's build it": the table slides over and the contact form takes the other side, like the audit report */
	function bpGo() {
		var on = bpSet(),
			ul = $('ptbpu');
		$('ptbpl').textContent = 'Tell us where to reach you. We reply within one business day with a plan for ' + bp.a[0] + ', in English or Spanish.';
		ul.innerHTML = '';
		on.slice(0, 4).forEach(function (k) {
			var li = document.createElement('li');
			li.textContent = SYM[k] + ' · ' + NM[k];
			ul.appendChild(li);
		});
		$('pte3').textContent = '';
		$('pte3').classList.remove('ok');
		$('ptbsend').disabled = false;
		$('ptbsend').textContent = 'Send my blueprint';
		var a = tb.getBoundingClientRect();
		root.classList.add('bpdone');
		var b2 = tb.getBoundingClientRect();
		if (!reduce && tb.animate) {
			tb.animate([{ transform: 'translate(' + (a.left - b2.left) + 'px,' + (a.top - b2.top) + 'px)' }, { transform: 'none' }], { duration: 850, easing: 'cubic-bezier(.2,.7,.2,1)' });
			$('ptbps').animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 300, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
		}
		dispatchEvent(new Event('resize'));
		if (window.dataLayer) dataLayer.push({ event: 'lab_blueprint', brand: bp.a[0] });
		setTimeout(function () {
			$('ptbnm2').focus({ preventScroll: true });
		}, reduce ? 0 : 700);
	}
	$('ptbback').addEventListener('click', function () {
		root.classList.remove('bpdone');
		dispatchEvent(new Event('resize'));
	});
	$('ptf3').addEventListener('submit', function (ev) {
		ev.preventDefault();
		var nm = $('ptbnm2').value.trim(),
			em = $('ptbem').value.trim(),
			e3 = $('pte3'),
			btn = $('ptbsend');
		e3.classList.remove('ok');
		if (!nm) {
			e3.textContent = 'Add your name.';
			$('ptbnm2').focus();
			return;
		}
		if (!/^\S+@\S+\.\S+$/.test(em)) {
			e3.textContent = 'Add a valid email.';
			$('ptbem').focus();
			return;
		}
		e3.textContent = '';
		btn.disabled = true;
		btn.textContent = 'Sending…';
		var ref = 'FL-' + Math.floor(1000 + Math.random() * 8999),
			ok = function () {
				btn.textContent = 'Blueprint sent';
				e3.classList.add('ok');
				e3.textContent = 'Blueprint ' + ref + ' logged. A strategist replies within one business day.';
				if (window.dataLayer) dataLayer.push({ event: 'lab_request', form: 'blueprint' });
			},
			bad = function (m) {
				btn.disabled = false;
				btn.textContent = 'Send my blueprint';
				e3.classList.remove('ok');
				e3.textContent = m || 'Something went wrong. Call us instead.';
			};
		if (F.demo || !F.ajax) {
			setTimeout(ok, 600);
			return;
		}
		var fd = new FormData();
		fd.append('action', 'flab_request');
		fd.append('kind', 'intake');
		fd.append('nonce', F.nonce || '');
		fd.append('name', nm);
		fd.append('email', em);
		fd.append('phone', $('ptbph').value.trim());
		var bv = $('pbudv');
		fd.append('budget', bv ? bv.value : '');
		fd.append('brief', bpBrief());
		fd.append('ref', ref);
		fd.append('page', location.href);
		fd.append('website', ($('ptf3').querySelector('.hp') || {}).value || '');
		var seen = {};
		bpSet().forEach(function (k) {
			if (!seen[SVC[k]]) {
				seen[SVC[k]] = 1;
				fd.append('services[]', SVC[k]);
			}
		});
		fetch(F.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
			.then(function (r) {
				return r.json();
			})
			.then(function (d) {
				if (d && d.success) ok();
				else bad(d && d.data && d.data.msg);
			})
			.catch(function () {
				bad('Network error. Please try again.');
			});
	});
	$('ptns').addEventListener('click', bpOpen);
	$('ptbpx').addEventListener('click', bpClose);
})();
