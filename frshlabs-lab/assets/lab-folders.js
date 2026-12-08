/* FrshLabs · services: closed case folders (FAQ style) that transform into an open tabbed folder */
(function () {
	var fold = document.getElementById('fold');
	if (!fold) return;
	var grid = document.getElementById('cgrid'),
		openEl = document.getElementById('fopen'),
		back = document.getElementById('fback'),
		fst = document.getElementById('fst'),
		closed = [].slice.call(grid.querySelectorAll('.sfd[data-k]')),
		tabs = [].slice.call(fold.querySelectorAll('.ftab')),
		panels = [].slice.call(fold.querySelectorAll('.fp')),
		stack = fold.querySelector('.fstack'),
		cur = 0, busy = false, mode = 'grid',
		reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
		V = window.FLVP;

	function setTabs(i) {
		tabs.forEach(function (t, k) {
			var on = k === i;
			t.classList.toggle('on', on);
			t.setAttribute('aria-selected', on ? 'true' : 'false');
			t.tabIndex = on ? 0 : -1;
		});
		if (fst) fst.textContent = 'EXP-0' + (i + 1) + ' · File 0' + (i + 1) + '/07';
	}
	function show(i) { panels.forEach(function (p, k) { var on = k === i; p.classList.toggle('on', on); p.hidden = !on; }); }

	/* switch between open folders (tabs) */
	function swap(i, focus) {
		if (i === cur || busy || i < 0 || i >= tabs.length) return;
		var from = panels[cur], to = panels[i];
		setTabs(i);
		if (focus) tabs[i].focus();
		fold.style.setProperty('--dir', i > cur ? 1 : -1);
		cur = i;
		show(i);
		if (reduce) return;
		/* the folder stays attached to its tab: only the papers inside change */
		to.classList.add('entering');
		setTimeout(function () { to.classList.remove('entering'); }, 700);
	}

	function rel(el) {
		var r = el.getBoundingClientRect(), f = fold.getBoundingClientRect();
		return { x: r.left - f.left, y: r.top - f.top, w: r.width, h: r.height };
	}
	function clone(el, r) {
		var c = el.cloneNode(true);
		c.classList.add('fclone');
		c.removeAttribute('data-k');
		c.style.left = r.x + 'px'; c.style.top = r.y + 'px'; c.style.width = r.w + 'px'; c.style.height = r.h + 'px';
		fold.appendChild(c);
		return c;
	}
	function scrollToFold() {
		if (!V) return;
		var y = fold.getBoundingClientRect().top - (V.getBoundingClientRect ? V.getBoundingClientRect().top : 0);
		if (y < 60 || y > innerHeight * .4) V.scrollTo({ top: V.scrollTop + y - 90, behavior: 'smooth' });
	}

	/* closed grid -> open folder: it simply opens */
	function openFolder(k) {
		if (busy || mode === 'open') return;
		setTabs(k); show(k); cur = k;
		mode = 'open'; fold.classList.add('is-open');
		grid.hidden = true; openEl.hidden = false;
		if (!reduce) openEl.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.2,.7,.2,1)' });
		tabs[k].focus({ preventScroll: true });
		scrollToFold();
	}

	/* open folder -> back to the closed grid */
	function closeFolders() {
		if (busy || mode === 'grid') return;
		busy = true; mode = 'grid'; fold.classList.remove('is-open');
		var to = null;
		openEl.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(16px) scale(.99)' }], { duration: reduce ? 1 : 260, fill: 'forwards' }).onfinish = function () {
			openEl.hidden = true; openEl.getAnimations().forEach(function (a) { a.cancel(); });
			grid.hidden = false;
			if (!reduce) closed.concat(grid.querySelector('.sfd.red') || []).forEach(function (el, i) {
				el.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 45, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
			});
			busy = false; closed[cur].querySelector('.fdb').focus({ preventScroll: true });
			scrollToFold();
		};
	}

	closed.forEach(function (el, k) {
		el.addEventListener('click', function (e) { if (e.target.closest('a')) return; openFolder(k); });
	});
	tabs.forEach(function (t, k) {
		t.addEventListener('click', function () { swap(k, false); });
		t.addEventListener('keydown', function (e) {
			var n = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: tabs.length - 1 }[e.key];
			if (n === undefined) return;
			e.preventDefault(); swap((n + tabs.length) % tabs.length, true);
		});
	});
	if (back) back.addEventListener('click', closeFolders);
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mode === 'open' && fold.contains(document.activeElement)) closeFolders(); });
	fold.addEventListener('flab:test', function () { stack.style.height = ''; });

	/* equal folders: long abstracts scroll inside a fixed window */
	var fit = function () {
		panels.forEach(function (p) {
			if (p.hidden) return;
			var sc = p.querySelector('.fscroll'), h = p.querySelector('.fhint');
			if (!sc) return;
			var over = sc.scrollHeight > sc.clientHeight + 4;
			p.classList.toggle('scrolls', over);
			var end = sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 4;
			p.classList.toggle('scrolled', !over || end);
		});
	};
	panels.forEach(function (p) { var sc = p.querySelector('.fscroll'); if (sc) sc.addEventListener('scroll', fit, { passive: true }); });
	var mo = new MutationObserver(fit); panels.forEach(function (p) { mo.observe(p, { attributes: true, attributeFilter: ['hidden'] }); });
	addEventListener('resize', fit); setTimeout(fit, 300);

	/* app cost estimator */
	var est = fold.querySelector('.est');
	if (est) {
		var P = JSON.parse(est.dataset.p), plat = est.querySelectorAll('.eplat .echip'), feats = est.querySelectorAll('.efeat input'),
			out = est.querySelector('.eout'), wk = est.querySelector('.ewk'), brk = est.querySelector('.ebrk'), f = est.querySelector('#estf'), msg = est.querySelector('#ebo'), last = '';
		var money = function (n) { return '$' + (Math.round(n / 500) * 500).toLocaleString('en-US'); };
		var calc = function () {
			var pk = est.querySelector('.eplat .on').dataset.k, base = P.plat[pk][1], sum = base, rows = [[P.plat[pk][0], base]], n = 0;
			feats.forEach(function (c) { if (c.checked) { n++; sum += P.feat[c.value][1]; rows.push([P.feat[c.value][0], P.feat[c.value][1]]); } });
			last = money(sum) + ' – ' + money(sum * 1.45);
			out.textContent = last;
			wk.textContent = (6 + Math.round(n * 1.5)) + ' to ' + (9 + n * 2) + ' weeks';
			brk.innerHTML = '';
			rows.forEach(function (r) { var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = r[0]; b.textContent = money(r[1]); li.appendChild(a); li.appendChild(b); brk.appendChild(li); });
		};
		plat.forEach(function (b) { b.addEventListener('click', function () { plat.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on ? 'true' : 'false'); }); calc(); }); });
		feats.forEach(function (c) { c.addEventListener('change', function () { c.parentNode.classList.toggle('on', c.checked); calc(); }); });
		calc();
		f.addEventListener('submit', function (e) {
			e.preventDefault();
			var em = f.querySelector('#ee').value.trim();
			if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { msg.textContent = 'Add a valid email.'; return; }
			var F = window.FLAB || {};
			msg.textContent = 'Sending…';
			if (F.demo) { setTimeout(function () { msg.textContent = 'Scope for ' + last + ' is on its way.'; }, 500); return; }
			var fd = new FormData();
			fd.append('action', 'flab_request'); fd.append('kind', 'estimate'); fd.append('nonce', F.nonce || ''); fd.append('email', em); fd.append('page', location.href);
			fd.append('platform', est.querySelector('.eplat .on').textContent); fd.append('estimate', last);
			feats.forEach(function (c) { if (c.checked) fd.append('services[]', P.feat[c.value][0]); });
			fetch(F.ajax, { method: 'POST', body: fd, credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (d) {
				msg.textContent = d && d.success ? 'Scope for ' + last + ' is on its way.' : ((d && d.data && d.data.msg) || 'Could not send. Try again.');
			}).catch(function () { msg.textContent = 'Could not send. Try again.'; });
		});
	}
})();
/* folder copy: drop the bottom fade once the reader has scrolled to the end */
(function () { [].forEach.call(document.querySelectorAll('#vp .sfd .sfp'), function (el) { function f() { el.classList.toggle('end', el.scrollTop + el.clientHeight >= el.scrollHeight - 4); } el.addEventListener('scroll', f, { passive: true }); f(); }); })();
