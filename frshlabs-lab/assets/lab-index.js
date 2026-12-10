/* Sub-services index: the specimen panel on the right sticks while you scroll and follows the service in the middle of the screen (hover also selects). */
(function () {
	var list = document.querySelector('.sx-list');
	if (!list) return;
	var wrap = list.parentNode,
		prev = wrap.querySelector('.sx-prev'),
		pvs = prev ? [].slice.call(prev.querySelectorAll('.sx-pv')) : [],
		rows = [].slice.call(list.querySelectorAll('.sx-row')),
		cur = -1,
		hovering = false;
	function show(i) {
		if (i === cur) return;
		if (cur >= 0) {
			rows[cur].classList.remove('act');
			pvs[cur] && pvs[cur].classList.remove('on');
		}
		rows[i].classList.add('act');
		pvs[i] && pvs[i].classList.add('on');
		cur = i;
	}
	function onScroll() {
		if (hovering) return;
		var mid = innerHeight * 0.5,
			best = 0,
			bd = 1e9;
		rows.forEach(function (r, i) {
			var b = r.getBoundingClientRect(),
				d = Math.abs(b.top + b.height / 2 - mid);
			if (d < bd) {
				bd = d;
				best = i;
			}
		});
		show(best);
	}
	rows.forEach(function (r, i) {
		r.addEventListener('mouseenter', function () {
			hovering = true;
			show(i);
		});
		r.addEventListener('focusin', function () {
			show(i);
		});
	});
	list.addEventListener('mouseleave', function () {
		hovering = false;
		onScroll();
	});
	addEventListener('scroll', onScroll, { passive: true });
	addEventListener('resize', onScroll);
	onScroll();
})();

/* tools and specialties: "More" opens the rest of the description inside the card */
document.addEventListener('click', function (e) {
	var b = e.target.closest && e.target.closest('.svtm');
	if (!b) return;
	var c = b.closest('.svtool'),
		o = c.classList.toggle('open');
	b.setAttribute('aria-expanded', o ? 'true' : 'false');
	b.textContent = o ? 'Less' : 'More';
});
