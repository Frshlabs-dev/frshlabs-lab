/* FrshLabs · FL-05 free lab tests: one tabbed folder holding every audit and estimator.
   The service folders (FL-02) no longer open; their audit label jumps here and opens that test. */
/* v4.91 (decision 313): "Free marketing audit" (nav, menu, case files, or any link to /#audits) brings the audit up at once,
   wherever you are on the page: a quick cut to the section instead of scrolling through everything in between.
   Arriving from another page with #audits in the address lands there directly too. */
(function () {
	function cut(then) {
		var veil = document.createElement('div');
		veil.className = 'flveil';
		document.body.appendChild(veil);
		requestAnimationFrame(function () {
			veil.classList.add('on');
			setTimeout(function () {
				then();
				setTimeout(function () {
					veil.classList.remove('on');
					setTimeout(function () {
						veil.remove();
					}, 400);
				}, 120);
			}, 220);
		});
	}
	function pageTop(el) {
		/* where the section starts in the page. On phones the sections are sticky, so once you are past one its own
		   position reads as "stuck"; a zero-height marker placed just before it always reports the true start. */
		var m = el.previousElementSibling;
		if (!m || !m.classList || !m.classList.contains('flmark')) {
			m = document.createElement('div');
			m.className = 'flmark';
			m.setAttribute('aria-hidden', 'true');
			el.parentNode.insertBefore(m, el);
		}
		return m.getBoundingClientRect().top + scrollY + (parseFloat(getComputedStyle(el).marginTop) || 0);
	}
	function showAudit(fx) {
		var go = function () {
			if (window.FLSTAGE) window.FLSTAGE.go('audits', true);
			else {
				var s = document.getElementById('audits');
				if (s) scrollTo({ top: pageTop(s) - FLHDR, behavior: 'auto' });
			}
			/* sections above can still be settling (fonts, images, scroll scenes): re-aim until it holds */
			[350, 900, 1600, 2600, 4000].forEach(function (ms) {
				setTimeout(function () {
					var s = document.getElementById('audits');
					if (!s || window.FLSTAGE) return;
					var want = pageTop(s) - FLHDR;
					if (Math.abs(scrollY - want) > 12) scrollTo({ top: want, behavior: 'auto' });
				}, ms);
			});
			setTimeout(function () {
				var u = document.getElementById('ptu');
				if (u) u.focus({ preventScroll: true });
			}, 500);
		};
		if (fx === false || (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm'))) go();
		else cut(go);
	}
	window.FLAUDIT = showAudit;
	/* Let's Talk (anywhere on the page): same instant cut, straight to the intake form */
	function showIntake(fx) {
		var go = function () {
			if (window.FLSTAGE) window.FLSTAGE.go('hello', true);
			else {
				var s = document.getElementById('hello');
				if (s) scrollTo({ top: pageTop(s) - FLHDR, behavior: 'auto' });
			}
			[350, 900, 1600, 2600].forEach(function (ms) {
				setTimeout(function () {
					var s = document.getElementById('hello');
					if (!s || window.FLSTAGE) return;
					var want = pageTop(s) - FLHDR;
					if (Math.abs(scrollY - want) > 12) scrollTo({ top: want, behavior: 'auto' });
				}, ms);
			});
			setTimeout(function () {
				var n = document.querySelector('#hello input[name=name], #hello #fnm, #hello input[name="your-name"]');
				if (n) n.focus({ preventScroll: true });
			}, 500);
		};
		if (fx === false || (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm'))) go();
		else cut(go);
	}
	window.FLINTAKE = showIntake;
	document.addEventListener(
		'click',
		function (e) {
			var a = e.target.closest && e.target.closest('a');
			if (!a || !document.getElementById('hello') || a.closest('#hello')) return;
			var t = (a.textContent || '').replace(/\s+/g, ' ').trim();
			if (!/^let.?s talk$/i.test(t) && !/#hello$/.test(a.getAttribute('href') || '')) return;
			/* every Let's Talk points at /#hello, a same-page link, so hosts that catch outside links leave it to this handler */
			e.preventDefault();
			e.stopPropagation();
			if (document.documentElement.classList.contains('mg-lock')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
			showIntake();
		},
		true,
	);
	if (location.hash === '#hello') {
		if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
		var landI = function () {
			setTimeout(function () {
				showIntake(false);
			}, 350);
		};
		if (document.readyState === 'complete') landI();
		else addEventListener('load', landI, { once: true });
	}
	document.addEventListener(
		'click',
		function (e) {
			var a = e.target.closest && e.target.closest('a[data-test]:not(.fau), a[href$="#audits"]');
			if (!a || !document.getElementById('audits')) return;
			e.preventDefault();
			e.stopPropagation();
			if (document.documentElement.classList.contains('mg-lock')) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
			showAudit();
		},
		true,
	);
	if (location.hash === '#audits') {
		if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
		var land = function () {
			setTimeout(function () {
				showAudit(false);
			}, 350);
		};
		if (document.readyState === 'complete') land();
		else addEventListener('load', land, { once: true });
	}
})();
(function () {
	var box = document.getElementById('afold');
	if (!box) return;
	var sec = document.getElementById('audits'),
		tabs = [].slice.call(box.querySelectorAll('.ftab')),
		panels = [].slice.call(box.querySelectorAll('.fp')),
		stack = box.querySelector('.fstack'),
		cur = 0,
		reduce = (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm'));

	function setTabs(i) {
		tabs.forEach(function (t, k) {
			var on = k === i;
			t.classList.toggle('on', on);
			t.setAttribute('aria-selected', on ? 'true' : 'false');
			t.tabIndex = on ? 0 : -1;
		});
	}
	function show(i) {
		panels.forEach(function (p, k) {
			var on = k === i;
			p.classList.toggle('on', on);
			p.hidden = !on;
		});
	}
	function swap(i, focus) {
		if (i === cur || i < 0 || i >= tabs.length) return;
		setTabs(i);
		if (focus) tabs[i].focus();
		cur = i;
		show(i);
		if (reduce) return;
		var to = panels[i];
		to.classList.add('entering');
		setTimeout(function () {
			to.classList.remove('entering');
		}, 700);
	}
	tabs.forEach(function (t, k) {
		t.addEventListener('click', function () {
			swap(k, false);
		});
		t.addEventListener('keydown', function (e) {
			var n = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: tabs.length - 1 }[e.key];
			if (n === undefined) return;
			e.preventDefault();
			swap((n + tabs.length) % tabs.length, true);
		});
	});
	box.addEventListener('flab:test', function () {
		stack.style.height = '';
	});

	/* app cost estimator */
	var est = box.querySelector('.est');
	if (est) {
		var P = JSON.parse(est.dataset.p),
			plat = est.querySelectorAll('.eplat .echip'),
			feats = est.querySelectorAll('.efeat input'),
			out = est.querySelector('.eout'),
			wk = est.querySelector('.ewk'),
			brk = est.querySelector('.ebrk'),
			f = est.querySelector('#estf'),
			msg = est.querySelector('#ebo'),
			last = '';
		var money = function (n) {
			return '$' + (Math.round(n / 500) * 500).toLocaleString('en-US');
		};
		var calc = function () {
			var pk = est.querySelector('.eplat .on').dataset.k,
				base = P.plat[pk][1],
				sum = base,
				rows = [[P.plat[pk][0], base]],
				n = 0;
			feats.forEach(function (c) {
				if (c.checked) {
					n++;
					sum += P.feat[c.value][1];
					rows.push([P.feat[c.value][0], P.feat[c.value][1]]);
				}
			});
			last = money(sum) + ' – ' + money(sum * 1.45);
			out.textContent = last;
			wk.textContent = 6 + Math.round(n * 1.5) + ' to ' + (9 + n * 2) + ' weeks';
			brk.innerHTML = '';
			rows.forEach(function (r) {
				var li = document.createElement('li'),
					a = document.createElement('span'),
					b = document.createElement('b');
				a.textContent = r[0];
				b.textContent = money(r[1]);
				li.appendChild(a);
				li.appendChild(b);
				brk.appendChild(li);
			});
		};
		plat.forEach(function (b) {
			b.addEventListener('click', function () {
				plat.forEach(function (x) {
					var on = x === b;
					x.classList.toggle('on', on);
					x.setAttribute('aria-checked', on ? 'true' : 'false');
				});
				calc();
			});
		});
		feats.forEach(function (c) {
			c.addEventListener('change', function () {
				c.parentNode.classList.toggle('on', c.checked);
				calc();
			});
		});
		calc();
		f.addEventListener('submit', function (e) {
			e.preventDefault();
			var em = f.querySelector('#ee').value.trim();
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
				msg.textContent = 'Add a valid email.';
				return;
			}
			var F = window.FLAB || {};
			msg.textContent = 'Sending…';
			if (F.demo) {
				setTimeout(function () {
					msg.textContent = 'Scope for ' + last + ' is on its way.';
				}, 500);
				return;
			}
			var fd = new FormData();
			fd.append('action', 'flab_request');
			fd.append('kind', 'estimate');
			fd.append('nonce', F.nonce || '');
			fd.append('email', em);
			fd.append('page', location.href);
			fd.append('platform', est.querySelector('.eplat .on').textContent);
			fd.append('estimate', last);
			feats.forEach(function (c) {
				if (c.checked) fd.append('services[]', P.feat[c.value][0]);
			});
			fetch(F.ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
				.then(function (r) {
					return r.json();
				})
				.then(function (d) {
					msg.textContent =
						d && d.success
							? 'Scope for ' + last + ' is on its way.'
							: (d && d.data && d.data.msg) || 'Could not send. Try again.';
				})
				.catch(function () {
					msg.textContent = 'Could not send. Try again.';
				});
		});
	}
})();
/* EXP-10 · unlisted experiment: the same Lab intake as the bottom of the page, on the red case file (decision 274) */
(function () {
	var f = document.getElementById('bform');
	if (!f) return;
	var o = document.getElementById('bfo'),
		ok = function (v) {
			return /^\S+@\S+\.\S+$/.test(v);
		};
	f.addEventListener('submit', function (ev) {
		ev.preventDefault();
		var n = f.elements.name,
			e = f.elements.email;
		[n, e].forEach(function (x) {
			x.classList.remove('err');
		});
		if (!n.value.trim()) {
			n.classList.add('err');
			o.textContent = 'Add your name.';
			n.focus();
			return;
		}
		if (!ok(e.value)) {
			e.classList.add('err');
			o.textContent = 'Add a valid email.';
			e.focus();
			return;
		}
		var fd = new FormData(f);
		fd.append('action', 'flab_request');
		fd.append('kind', 'intake');
		fd.append('ref', 'EXP-10');
		fd.append('nonce', (window.FLAB || {}).nonce || '');
		fd.append('page', location.href);
		var b = f.querySelector('button');
		b.disabled = true;
		o.textContent = 'Sending…';
		var done = function () {
			f.classList.add('sent');
			o.textContent = 'Lab request logged. A strategist replies within one business day.';
			if (window.dataLayer) dataLayer.push({ event: 'lab_request', form: 'exp-07' });
		};
		if ((window.FLAB || {}).demo) {
			setTimeout(done, 600);
			return;
		}
		fetch((window.FLAB || {}).ajax, { method: 'POST', body: fd, credentials: 'same-origin' })
			.then(function (r) {
				return r.json();
			})
			.then(function (j) {
				if (j && j.success) done();
				else {
					b.disabled = false;
					o.textContent = (j && j.data && j.data.msg) || 'Something went wrong. Call us instead.';
				}
			})
			.catch(function () {
				b.disabled = false;
				o.textContent = 'Network error. Please try again.';
			});
	});
})();
