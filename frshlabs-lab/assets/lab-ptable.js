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
		$('ptbsy').textContent = s ? s[0].toUpperCase() + (s[1] || '') : '?';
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
	/* idle: a quiet demo scan runs in the brand tile until someone types their site */
	var IDLE = [
			['dm', 'Clear offer on the homepage', 1], ['dm', 'Analytics set up', 1], ['se', 'Page title', 1], ['se', 'Business details for Google', 0],
			['lg', 'Clear next step', 1], ['lg', 'Offer for visitors not ready to buy', 0], ['av', 'Meta Pixel', 1], ['av', 'Retargeting ready', 0],
			['wd', 'Set up for phones', 1], ['wd', 'Fast first response', 0], ['br', 'Consistent name', 1], ['br', 'Share image', 0],
			['ec', 'Shipping shown early', 1], ['ec', 'Abandoned cart emails', 0], ['ad', 'App Store link', 1], ['se', 'Images described', 0]
		],
		NAMES = { dm: 'digital marketing', se: 'seo', lg: 'lead generation', av: 'advertising', wd: 'web design', br: 'branding', ec: 'ecommerce', ad: 'app development' },
		idleT = null,
		idleI = 0;
	function idleOn() {
		return !busy && !R && !clean(u.value) && !root.classList.contains('done');
	}
	function idleLine() {
		var c = IDLE[idleI++ % IDLE.length];
		if (idleI % 4 === 1) log('scanning ' + NAMES[c[0]] + '…', 'idl');
		log((c[2] ? '✓ ' : '✕ ') + c[1].toLowerCase(), c[2] ? 'p idl' : 'f idl');
	}
	function idleStart() {
		if (idleT || !idleOn()) return;
		$('ptlog').classList.add('idle');
		if (reduce) {
			for (var k = 0; k < 8; k++) idleLine();
			idleT = true;
			return;
		}
		idleLine();
		idleT = setInterval(function () {
			if (!idleOn()) return idleStop();
			if (document.hidden) return;
			var r = sec.getBoundingClientRect();
			if (r.bottom < 0 || r.top > innerHeight) return;
			idleLine();
		}, 1100);
	}
	function idleStop() {
		if (!idleT) return;
		if (idleT !== true) clearInterval(idleT);
		idleT = null;
		[].slice.call($('ptlog').querySelectorAll('.idl')).forEach(function (l) {
			l.remove();
		});
		$('ptlog').classList.remove('idle');
	}
	u.addEventListener('input', function () {
		if (clean(u.value)) idleStop();
		else setTimeout(idleStart, 400);
	});
	setTimeout(idleStart, 600);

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
		idleStop();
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
		busy = false;
		go.disabled = false;
		go.textContent = 'Run the lab';
		reset();
		$('pte').textContent = msg;
		$('ptbst').textContent = 'Ready to test';
	}

	function reveal(res) {
		R = res;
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
})();
