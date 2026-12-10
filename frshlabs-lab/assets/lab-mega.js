/* FrshLabs · Services menu (decision 276): hover (or tap) "Services" in the nav to open the full-page bento. */
(function () {
	var mega = document.getElementById('mega');
	if (!mega) return;
	var trig = [].slice.call(document.querySelectorAll('.flnav nav a')).filter(function (a) {
		var t = [].slice.call(a.childNodes).filter(function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join('');
		return /^\s*(services|servicios)\s*$/i.test(t);
	})[0];
	var burger = document.getElementById('mgb');
	if (!trig && !burger) return;
	trig = trig || burger;
	var hoverable = matchMedia('(hover: hover)').matches,
		t = 0,
		open = false,
		at = 0;
	trig.classList.add('mg-trig');
	trig.setAttribute('aria-haspopup', 'true');
	trig.setAttribute('aria-expanded', 'false');
	trig.setAttribute('aria-controls', 'mega');
	mega.removeAttribute('hidden');
	function fit() {
		var nb = document.querySelector('.flnav');
		mega.style.setProperty('--mgt', Math.round(nb ? nb.getBoundingClientRect().bottom : 56) + 'px');
	}
	function show() {
		clearTimeout(t);
		if (open) return;
		open = true;
		lockOn();
		at = Date.now();
		fit();
		document.documentElement.classList.add('mg-lock');
		if (burger) {
			burger.classList.add('on');
			burger.setAttribute('aria-expanded', 'true');
			burger.setAttribute('aria-label', 'Close the menu');
		}
		var xb = document.getElementById('mgx');
		if (xb) xb.hidden = false;
		mega.classList.add('on');
		trig.classList.add('mg-on');
		trig.setAttribute('aria-expanded', 'true');
	}
	function hide() {
		clearTimeout(t);
		if (!open) return;
		open = false;
		lockOff();
		document.documentElement.classList.remove('mg-lock');
		if (burger) {
			burger.classList.remove('on');
			burger.setAttribute('aria-expanded', 'false');
			burger.setAttribute('aria-label', 'Open the menu');
		}
		var xb = document.getElementById('mgx');
		if (xb) xb.hidden = true;
		mega.classList.remove('on');
		trig.classList.remove('mg-on');
		trig.setAttribute('aria-expanded', 'false');
	}
	/* v4.81 (decision 302): the whole nav bar and the menu are one hover zone; before closing, check where the pointer actually is, so moving between Services, Close and the tiles never flickers the menu */
	var px = -1,
		py = -1,
		hdr = trig.closest('header') || document.querySelector('.flnav');
	addEventListener(
		'pointermove',
		function (e) {
			px = e.clientX;
			py = e.clientY;
		},
		{ passive: true },
	);
	function inside() {
		if (px < 0) return false;
		var el = document.elementFromPoint(px, py);
		return !!el && (mega.contains(el) || (hdr && hdr.contains(el) && !el.closest('a:not(.mg-trig),.lr')));
	}
	function later() {
		clearTimeout(t);
		t = setTimeout(function () {
			if (open && inside()) return;
			hide();
		}, 260);
	}
	var mouse = function (e) {
		return !e.pointerType || e.pointerType === 'mouse' || e.pointerType === 'pen';
	};
	trig.addEventListener('pointerenter', function (e) {
		if (mouse(e)) show();
	});
	trig.addEventListener('pointerleave', function (e) {
		if (mouse(e)) later();
	});
	mega.addEventListener('pointerenter', function () {
		clearTimeout(t);
	});
	if (hdr) {
		hdr.addEventListener('pointerleave', function (e) {
			if (open && mouse(e)) later();
		});
	}
	mega.addEventListener('pointerleave', function (e) {
		if (mouse(e)) later();
	});
	trig.addEventListener('click', function (e) {
		e.preventDefault();
		if (open && Date.now() - at < 500) return;
		open ? hide() : show();
	});
	trig.addEventListener('keydown', function (e) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			show();
			var f = mega.querySelector('.mg-t');
			if (f) f.focus();
		}
	});
	mega.addEventListener('focusout', function (e) {
		if (!mega.contains(e.relatedTarget) && e.relatedTarget !== trig) later();
	});
	mega.addEventListener(
		'click',
		function (e) {
			if (e.target === mega) hide();
			else if (e.target.closest('a')) setTimeout(hide, 60);
		},
		true,
	);
	if (burger && burger !== trig)
		burger.addEventListener('click', function (e) {
			e.preventDefault();
			open ? hide() : show();
		});
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && open) {
			hide();
			trig.focus();
		}
	});
	var x = document.getElementById('mgx');
	if (x) {
		x.addEventListener('click', function (e) {
			e.stopPropagation();
			hide();
			trig.focus();
		});
		x.addEventListener('pointerenter', function () {
			clearTimeout(t);
		});
		x.addEventListener('pointerleave', function (e) {
			if (mouse(e)) later();
		});
	}

	/* v4.82: block page scroll while the menu is open without touching overflow, so the sticky nav stays put */
	function scroller(el) {
		for (var n = el; n && n !== mega.parentNode; n = n.parentNode) {
			if (n === mega || (n.nodeType === 1 && mega.contains(n))) {
				var cs = getComputedStyle(n);
				if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) return n;
			}
		}
		return null;
	}
	function block(e) {
		if (!open) return;
		var sc = scroller(e.target);
		if (!sc) {
			e.preventDefault();
			return;
		}
		if (e.type === 'wheel') {
			var d = e.deltaY;
			if ((d < 0 && sc.scrollTop <= 0) || (d > 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 1))
				e.preventDefault();
		}
	}
	/* v5.0.3 the scroll lock only listens while the menu is open, so normal page scrolling never waits on this script */
	function lockOn() {
		addEventListener('wheel', block, { passive: false });
		addEventListener('touchmove', block, { passive: false });
	}
	function lockOff() {
		removeEventListener('wheel', block, { passive: false });
		removeEventListener('touchmove', block, { passive: false });
	}
	addEventListener('keydown', function (e) {
		if (
			open &&
			/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key) &&
			!/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')
		)
			e.preventDefault();
	});
	addEventListener('resize', function () {
		if (open) fit();
	});
})();
