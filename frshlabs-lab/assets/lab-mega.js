/* FrshLabs · Services menu (decision 276): hover (or tap) "Services" in the nav to open the full-page bento. */
(function () {
	var mega = document.getElementById('mega'); if (!mega) return;
	var trig = [].slice.call(document.querySelectorAll('.flnav nav a')).filter(function (a) { return /^\s*services\s*$/i.test(a.textContent); })[0];
	if (!trig) return;
	var hoverable = matchMedia('(hover: hover)').matches, t = 0, open = false, at = 0;
	trig.classList.add('mg-trig'); trig.setAttribute('aria-haspopup', 'true'); trig.setAttribute('aria-expanded', 'false'); trig.setAttribute('aria-controls', 'mega');
	mega.removeAttribute('hidden');
	function show() { clearTimeout(t); if (open) return; open = true; at = Date.now(); mega.classList.add('on'); trig.classList.add('mg-on'); trig.setAttribute('aria-expanded', 'true'); }
	function hide() { clearTimeout(t); if (!open) return; open = false; mega.classList.remove('on'); trig.classList.remove('mg-on'); trig.setAttribute('aria-expanded', 'false'); }
	function later() { clearTimeout(t); t = setTimeout(hide, 220); }
	var mouse = function (e) { return !e.pointerType || e.pointerType === 'mouse' || e.pointerType === 'pen'; };
	trig.addEventListener('pointerenter', function (e) { if (mouse(e)) show(); }); trig.addEventListener('pointerleave', function (e) { if (mouse(e)) later(); });
	mega.addEventListener('pointerenter', function () { clearTimeout(t); }); mega.addEventListener('pointerleave', function (e) { if (mouse(e)) later(); });
	trig.addEventListener('click', function (e) { e.preventDefault(); if (open && Date.now() - at < 500) return; open ? hide() : show(); });
	trig.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); show(); var f = mega.querySelector('.mg-t'); if (f) f.focus(); } });
	mega.addEventListener('focusout', function (e) { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== trig) later(); });
	mega.addEventListener('click', function (e) { if (e.target === mega) hide(); else if (e.target.closest('a')) setTimeout(hide, 60); }, true);
	document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) { hide(); trig.focus(); } });
	addEventListener('scroll', function () { if (open && !hoverable) hide(); }, { passive: true });
})();
