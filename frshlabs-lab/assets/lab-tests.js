/* FrshLabs · free lab tests (SEO report, UI/UX audit, marketing audit) */
(function () {
	var strips = document.querySelectorAll('.tst');
	if (!strips.length) return;
	var F = window.FLAB || {};
	var STEPS = {
		seo: [
			'Fetching page',
			'Reading title and meta',
			'Counting headings',
			'Checking indexing',
			'Looking for schema',
			'Timing the server',
		],
		ux: [
			'Fetching page',
			'Checking mobile viewport',
			'Weighing the page',
			'Counting scripts',
			'Checking images',
			'Finding contact paths',
		],
		lead: [
			'Fetching page',
			'Finding forms',
			'Counting form fields',
			'Looking for calls to action',
			'Checking chat and booking',
			'Looking for social proof',
		],
		brand: [
			'Fetching page',
			'Finding your logo',
			'Checking icons',
			'Reading share previews',
			'Counting fonts',
			'Checking name consistency',
		],
		mkt: [
			'Fetching page',
			'Looking for Google Analytics',
			'Looking for Meta and TikTok pixels',
			'Checking email capture',
			'Reading social previews',
			'Checking business schema',
		],
	};
	function esc(s) {
		return String(s).replace(/[&<>"']/g, function (c) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
		});
	}
	function post(data) {
		var fd = new FormData();
		Object.keys(data).forEach(function (k) {
			fd.append(k, data[k]);
		});
		fd.append('nonce', F.nonce || '');
		return fetch(F.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) {
			return r.json();
		});
	}
	function demo(mode, url) {
		/* preview only: used when FLAB.demo is set */
		var host = url.replace(/^https?:\/\//, '').split('/')[0];
		var L = {
			seo: [
				['Meta description', 0, 'Missing. Google will pick random text for your snippet.'],
				['Structured data', 0, 'No schema markup. You miss rich results in Google.'],
				['One H1 heading', 0, '3 H1 headings found. Use exactly one.'],
				['Image alt text', 0, '4 of 19 images have alt text.'],
				['Page title', 1, '52 characters. Aim for 30 to 65.'],
				['Indexable', 1, 'Search engines are allowed to index this page.'],
				['Secure connection (HTTPS)', 1, 'Served over HTTPS.'],
				['Mobile viewport', 1, 'Mobile viewport set.'],
				['Canonical URL', 1, 'Canonical tag set.'],
				['Server response', 1, 'Responded in 0.6 s.'],
			],
			ux: [
				['Script count', 0, '34 external scripts. Each one slows the first paint.'],
				['Lazy-loaded images', 0, '2 of 19 images load lazily.'],
				['Easy to contact', 0, 'No phone link, email link or form on this page.'],
				['Mobile ready', 1, 'Viewport tag set for phones.'],
				['Load time', 1, 'First response in 0.8 s.'],
				['Page language set', 1, 'Language: en.'],
				['Clear navigation', 1, 'Navigation landmark found.'],
				['Favicon', 1, 'Favicon set.'],
			],
			lead: [
				['Short form', 0, '11 fields. Every extra field costs leads. Aim for 5 or fewer.'],
				['Lead magnet', 0, 'No free offer (quote, guide, audit) to trade for an email.'],
				['Online booking', 0, 'No online booking. Leads wait for a reply instead of picking a time.'],
				['Contact form on the page', 1, 'A form is on this page.'],
				['Call to action near the top', 1, 'An action button shows early on the page.'],
				['Tap-to-call', 1, 'Phone link found.'],
				['Social proof', 1, 'Reviews or testimonials found.'],
				['Secure connection (HTTPS)', 1, 'Served over HTTPS.'],
			],
			brand: [
				['Share image', 0, 'No share image. Links show a random picture or none.'],
				['Font discipline', 0, '6 font families. Strong brands use 2 or 3.'],
				['Consistent name', 0, "Page title and brand name don't match."],
				['Favicon', 1, 'Favicon set.'],
				['Logo on the page', 1, 'Logo found.'],
				['Social profiles linked', 1, '4 social links found.'],
				['Brand color on mobile', 1, 'Theme color set.'],
				['Business schema', 1, 'Organization schema found.'],
			],
			mkt: [
				['Meta Pixel', 0, 'No Meta Pixel. Facebook and Instagram ads fly blind.'],
				['Email capture', 0, 'No way to join your list from this page.'],
				['TikTok Pixel', 0, 'No TikTok Pixel. TikTok ads cannot optimize.'],
				['Behavior analytics', 0, 'No heatmaps. You cannot see where visitors get stuck.'],
				['Google Analytics 4', 1, 'GA4 tag detected.'],
				['Google Tag Manager', 1, 'Tag Manager container found.'],
				['Social previews', 1, '6 Open Graph tags.'],
				['Click-to-call', 1, 'Phone link found.'],
			],
		}[mode];
		var ok = L.filter(function (c) {
			return c[1];
		}).length;
		return {
			success: true,
			data: {
				mode: mode,
				url: url,
				host: host,
				demo: 1,
				score: Math.round((100 * ok) / L.length),
				issues: L.length - ok,
				token: 'demo',
				checks: L.map(function (c) {
					return { l: c[0], ok: !!c[1], d: c[2] };
				}),
			},
		};
	}
	strips.forEach(function (s) {
		var mode = s.dataset.mode,
			form = s.querySelector('.tf'),
			inp = s.querySelector('.tu'),
			msg = s.querySelector('.tmsg'),
			res = s.querySelector('.tres'),
			btn = form.querySelector('button'),
			last = null;
		function scanning(url) {
			res.innerHTML =
				'<div class="tscan"><div class="mono">Specimen · ' +
				esc(url.replace(/^https?:\/\//, '')) +
				'</div><ol class="tsteps">' +
				STEPS[mode]
					.map(function (t) {
						return '<li>' + esc(t) + '</li>';
					})
					.join('') +
				'</ol><div class="tbar"><i></i></div></div>';
			var li = res.querySelectorAll('.tsteps li'),
				i = 0;
			return setInterval(function () {
				if (i < li.length) {
					if (i) li[i - 1].className = 'ok';
					li[i].className = 'on';
					i++;
				}
			}, 320);
		}
		function render(r) {
			last = r;
			var shown = r.checks.slice(0, 3),
				rest = r.checks.slice(3);
			var row = function (c) {
				return (
					'<li class="' +
					(c.ok ? 'p' : 'f') +
					'"><span class="tk">' +
					(c.ok ? 'Pass' : 'Fix') +
					'</span><span><b>' +
					esc(c.l) +
					'</b><em>' +
					esc(c.d) +
					'</em></span></li>'
				);
			};
			res.innerHTML =
				'<div class="tout"><div class="thd"><div class="tgauge"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="50" class="g0"/><circle cx="60" cy="60" r="50" class="g1" pathLength="100" stroke-dasharray="0 100"/></svg><b class="tsc">0</b></div><div><div class="mono">' +
				esc(r.host) +
				(r.demo ? ' · sample result' : '') +
				'</div><div class="tsum">' +
				r.issues +
				' thing' +
				(r.issues === 1 ? '' : 's') +
				' to fix</div><div class="mono">Score out of 100</div></div></div>' +
				'<ul class="tck">' +
				shown.map(row).join('') +
				'</ul>' +
				(rest.length
					? '<div class="tlock"><ul class="tck tbl" aria-hidden="true">' +
						rest.map(row).join('') +
						'</ul><form class="tgate" novalidate><div class="tgt">See all ' +
						r.checks.length +
						' checks. We email you the full report.</div><label class="sr-only" for="te-' +
						mode +
						'">Email</label><div class="trow"><input class="in" id="te-' +
						mode +
						'" type="email" placeholder="you@company.com" autocomplete="email" required><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="lr" type="submit"><i></i>Email me the full report</button></div><div class="mono tgm" aria-live="polite"></div></form></div>'
					: '') +
				'</div>';
			var g = res.querySelector('.g1'),
				sc = res.querySelector('.tsc'),
				t0 = performance.now();
			(function an(now) {
				var k = Math.min(1, (now - t0) / 900),
					e = 1 - Math.pow(1 - k, 3),
					v = Math.round(r.score * e);
				sc.textContent = v;
				g.setAttribute('stroke-dasharray', v + ' 100');
				if (k < 1) requestAnimationFrame(an);
			})(t0);
			var gate = res.querySelector('.tgate');
			if (gate)
				gate.addEventListener('submit', function (ev) {
					ev.preventDefault();
					var em = gate.querySelector('input[type=email]'),
						gm = gate.querySelector('.tgm'),
						b = gate.querySelector('button');
					if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) {
						em.classList.add('err');
						gm.textContent = 'Add a valid email.';
						em.focus();
						return;
					}
					em.classList.remove('err');
					b.disabled = true;
					gm.textContent = 'Sending…';
					var done = function () {
						var lk = res.querySelector('.tlock');
						lk.classList.add('open');
						lk.querySelector('.tbl').removeAttribute('aria-hidden');
						gate.outerHTML = '<div class="tsent mono">Full report sent to ' + esc(em.value.trim()) + '</div>';
					};
					if (r.demo) {
						setTimeout(done, 600);
						return;
					}
					post({
						action: 'flab_audit_send',
						token: r.token,
						email: em.value.trim(),
						website: gate.querySelector('.hp').value,
						page: location.href,
					})
						.then(function (d) {
							if (d && d.success) done();
							else {
								b.disabled = false;
								gm.textContent = (d && d.data && d.data.msg) || 'Could not send. Try again.';
							}
						})
						.catch(function () {
							b.disabled = false;
							gm.textContent = 'Could not send. Try again.';
						});
				});
		}
		form.addEventListener('submit', function (ev) {
			ev.preventDefault();
			var v = inp.value.trim();
			if (!/^(https?:\/\/)?[^\s\/]+\.[^\s]{2,}/i.test(v)) {
				inp.classList.add('err');
				msg.textContent = 'Enter a website, like yourwebsite.com';
				inp.focus();
				return;
			}
			inp.classList.remove('err');
			msg.textContent = '';
			btn.disabled = true;
			s.dispatchEvent(new CustomEvent('flab:test', { bubbles: true }));
			var url = /^https?:\/\//i.test(v) ? v : 'https://' + v,
				tick = scanning(url),
				t0 = Date.now();
			var req = F.demo ? Promise.resolve(demo(mode, url)) : post({ action: 'flab_audit', mode: mode, url: url });
			req
				.then(function (d) {
					setTimeout(
						function () {
							clearInterval(tick);
							btn.disabled = false;
							if (d && d.success) render(d.data);
							else {
								res.innerHTML = '';
								msg.textContent = (d && d.data && d.data.msg) || 'Something went wrong. Try again.';
							}
						},
						Math.max(0, 2100 - (Date.now() - t0)),
					);
				})
				.catch(function () {
					clearInterval(tick);
					btn.disabled = false;
					res.innerHTML = '';
					msg.textContent = 'Could not reach the lab. Try again.';
				});
		});
	});
})();
