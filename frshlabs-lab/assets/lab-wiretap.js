/* FrshLabs · FAQ as intercepted calls. Each call is read aloud by the browser's own voices (caller asks, agent answers)
   over a muffled phone-line bed (band-limited hiss, clicks, crackle); the transcript types out word by word as it is spoken.
   No voice available: the transcript plays on its own clock instead. Answers stay real text in the page for SEO. */
(function () {
	var root = document.getElementById('wtap');
	if (!root) return;
	var cv = document.getElementById('wwave'),
		x = cv.getContext('2d'),
		DPR = Math.min(devicePixelRatio || 1, 2),
		calls = [].slice.call(root.querySelectorAll('.wcallb')),
		play = document.getElementById('wplay'),
		prev = document.getElementById('wprev'),
		next = document.getElementById('wnext'),
		wq = document.getElementById('wq'),
		wa = document.getElementById('wa'),
		wcall = document.getElementById('wcall'),
		wwho = document.getElementById('wwho'),
		tc = document.getElementById('wtc'),
		td = document.getElementById('wtd'),
		reduce = (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('fl-rm')),
		SS = window.speechSynthesis,
		U = window.SpeechSynthesisUtterance,
		cur = -1,
		dur = 1,
		pos = 0,
		playing = false,
		last = 0,
		text = '',
		q = '',
		bars = [],
		said = 0,
		phase = 0,
		talking = 0,
		token = 0;
	var fmt = function (s) {
		s = Math.max(0, Math.floor(s));
		return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
	};
	var seed = function (n) {
		var a = [];
		var r = n * 9301 + 49297;
		for (var i = 0; i < 160; i++) {
			r = (r * 9301 + 49297) % 233280;
			var v = r / 233280;
			a.push(0.18 + 0.82 * Math.abs(Math.sin(i * 0.19 + n) * 0.6 + v * 0.5) * (i % 23 < 2 ? 0.25 : 1));
		}
		return a;
	};

	/* ---- voices: a caller and an agent, distinct, English ---- */
	var VC = null,
		VA = null;
	function pickVoices() {
		if (!SS) return;
		var vs = SS.getVoices().filter(function (v) {
			return /^en(-|_|$)/i.test(v.lang);
		});
		if (!vs.length) return;
		var by = function (re) {
			return vs.filter(function (v) {
				return re.test(v.name);
			})[0];
		};
		VA = by(/Daniel|Google UK English Male|Alex|Fred|Microsoft (Guy|David|Ryan)|Arthur|Aaron/i) || vs[0];
		VC =
			by(/Samantha|Google US English|Karen|Moira|Tessa|Microsoft (Aria|Jenny|Zira)|Victoria|Allison|Ava/i) ||
			vs.filter(function (v) {
				return v !== VA;
			})[0] ||
			VA;
	}
	if (SS) {
		pickVoices();
		if (SS.addEventListener) SS.addEventListener('voiceschanged', pickVoices);
		else SS.onvoiceschanged = pickVoices;
	}

	/* ---- the line: band-limited hiss, low hum, crackle, pickup clicks ---- */
	var AC = null,
		bed = null;
	function line(on) {
		try {
			if (!AC) {
				try {
					if (navigator.audioSession) navigator.audioSession.type = 'playback';
				} catch (e2) {} // iPhone: play even with the silent switch on
				var C = window.AudioContext || window.webkitAudioContext;
				if (!C) return;
				AC = new C();
				var len = AC.sampleRate * 2,
					buf = AC.createBuffer(1, len, AC.sampleRate),
					d = buf.getChannelData(0);
				for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.0009 ? 6 : 1);
				var src = AC.createBufferSource();
				src.buffer = buf;
				src.loop = true;
				var bp = AC.createBiquadFilter();
				bp.type = 'bandpass';
				bp.frequency.value = 1700;
				bp.Q.value = 0.8;
				var hum = AC.createOscillator();
				hum.frequency.value = 60;
				var hg = AC.createGain();
				hg.gain.value = 0.004;
				bed = AC.createGain();
				bed.gain.value = 0;
				src.connect(bp);
				bp.connect(bed);
				hum.connect(hg);
				hg.connect(bed);
				bed.connect(AC.destination);
				src.start();
				hum.start();
			}
			if (AC.state === 'suspended') AC.resume();
			bed.gain.setTargetAtTime(on ? 0.03 : 0, AC.currentTime, 0.08);
		} catch (e) {}
	}
	function click() {
		try {
			if (!AC) return;
			var o = AC.createOscillator(),
				g = AC.createGain();
			o.type = 'square';
			o.frequency.value = 1400;
			g.gain.setValueAtTime(0.05, AC.currentTime);
			g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 0.09);
			o.connect(g);
			g.connect(AC.destination);
			o.start();
			o.stop(AC.currentTime + 0.1);
		} catch (e) {}
	}

	/* ---- recorded calls (pre-made, phone-filtered audio): decoded with Web Audio so they play on any host ---- */
	var REC = { buf: {}, blob: {}, src: null, el: null, mode: '', t0: 0, off: 0, qend: 0 };
	function recOf(i) {
		return calls[i] && calls[i].dataset.audio;
	}
	function getBuf(i) {
		if (REC.buf[i]) return Promise.resolve(REC.buf[i]);
		line(false);
		if (!AC) return Promise.reject();
		var u = recOf(i),
			got;
		if (/^data:/.test(u)) {
			/* inline audio: decode the base64 directly (some hosts forbid fetching data: URLs) */
			got = Promise.resolve(bytesOf(u).buffer);
		} else
			got = fetch(u).then(function (r) {
				return r.arrayBuffer();
			});
		return got
			.then(function (a) {
				return new Promise(function (ok, no) {
					AC.decodeAudioData(a, ok, no);
				});
			})
			.then(function (b) {
				REC.buf[i] = b;
				return b;
			});
	}
	/* Recorded calls play through a plain <audio> element started inside the click (the most widely allowed way to make sound);
	   if the host refuses it, the same bytes go through a blob URL, then through WebAudio. */
	function bytesOf(u) {
		var b64 = atob(u.slice(u.indexOf(',') + 1)),
			arr = new Uint8Array(b64.length);
		for (var c = 0; c < b64.length; c++) arr[c] = b64.charCodeAt(c);
		return arr;
	}
	function recWeb(from, my) {
		getBuf(cur)
			.then(function (b) {
				if (my !== token) return;
				REC.mode = 'web';
				dur = b.duration;
				td.textContent = fmt(dur);
				if (AC.state === 'suspended') AC.resume();
				var s = AC.createBufferSource();
				s.buffer = b;
				s.connect(AC.destination);
				REC.src = s;
				REC.off = Math.min(from, dur - 0.05);
				REC.t0 = AC.currentTime;
				s.start(0, REC.off);
				s.onended = function () {
					if (my === token && playing) done();
				};
			})
			.catch(function () {
				phase = 0;
				REC.mode = '';
				speakFrom(0);
			});
	}
	function recEl(url, from, my, next) {
		var el = REC.el || (REC.el = new Audio());
		el.onended = el.onerror = null;
		if (el.dataset.k !== url.slice(-64) + cur) {
			el.src = url;
			el.dataset.k = url.slice(-64) + cur;
		}
		el.preload = 'auto';
		el.volume = 1;
		el.muted = false;
		var seek = function () {
			try {
				if (Math.abs(el.currentTime - from) > 0.3) el.currentTime = from;
			} catch (e) {}
		};
		if (el.readyState >= 1) seek();
		else el.addEventListener('loadedmetadata', seek, { once: true });
		el.onended = function () {
			if (my === token && playing) done();
		};
		var failed = false,
			fail = function () {
				if (failed || my !== token) return;
				failed = true;
				el.onended = el.onerror = null;
				try {
					el.pause();
				} catch (e) {}
				next();
			};
		el.onerror = fail;
		var p;
		try {
			p = el.play();
		} catch (e) {
			fail();
			return;
		}
		REC.mode = 'el';
		if (p && p.catch) p.catch(fail);
	}
	function recPlay(from) {
		var my = ++token,
			u = recOf(cur);
		phase = 3;
		REC.mode = 'el';
		if (!AC) line(false);
		else if (AC.state === 'suspended') AC.resume(); /* unlock WebAudio inside the click too, for the fallback */
		recEl(u, from, my, function () {
			if (/^data:/.test(u) && window.Blob && window.URL) {
				var bu = REC.blob[cur] || (REC.blob[cur] = URL.createObjectURL(new Blob([bytesOf(u)], { type: 'audio/mpeg' })));
				recEl(bu, from, my, function () {
					recWeb(from, my);
				});
			} else recWeb(from, my);
		});
	}
	function recStop() {
		try {
			if (REC.el) {
				REC.el.onended = null;
				REC.el.pause();
			}
		} catch (e) {}
		try {
			if (REC.src) {
				REC.src.onended = null;
				REC.src.stop();
			}
		} catch (e) {}
		REC.src = null;
	}

	/* ---- speaking: question (caller), then answer (agent) from any character ---- */
	function utter(str, voice, rate, pitch, onb, onend) {
		var u = new U(str);
		if (voice) {
			u.voice = voice;
			u.lang = voice.lang;
		}
		u.rate = rate;
		u.pitch = pitch;
		u.volume = 0.9;
		u.onboundary = onb;
		u.onend = onend;
		u.onerror = onend;
		return u;
	}
	function speakFrom(start) {
		if (!SS || !U || !VA) return false;
		var my = ++token;
		SS.cancel();
		var answer = function () {
			if (my !== token) return;
			phase = 2;
			var rest = text.slice(start);
			SS.speak(
				utter(
					rest,
					VA,
					0.96,
					0.82,
					function (e) {
						if (my !== token) return;
						said = start + e.charIndex + (e.charLength || 0);
						talking = performance.now();
					},
					function () {
						if (my !== token) return;
						said = text.length;
						done();
					},
				),
			);
		};
		if (start === 0) {
			phase = 1;
			SS.speak(
				utter(
					q,
					VC,
					1,
					1.05,
					function () {
						talking = performance.now();
					},
					function () {
						setTimeout(answer, 350);
					},
				),
			);
		} else answer();
		return true;
	}
	function show(n) {
		/* typed part + the rest of the answer, dimmed */
		n = Math.max(0, Math.min(text.length, n));
		var a = document.createElement('span'),
			r = document.createElement('span');
		a.className = 'wtyped';
		a.textContent = text.slice(0, n);
		r.className = 'wrest';
		r.textContent = text.slice(n);
		wa.textContent = '';
		wa.appendChild(a);
		wa.appendChild(r);
	}
	var auto = true;
	try {
		auto = localStorage.getItem('flabAuto') !== '0';
	} catch (e) {}
	var autoBtn = document.getElementById('wauto');
	function paintAuto() {
		if (autoBtn) {
			autoBtn.setAttribute('aria-checked', auto ? 'true' : 'false');
		}
	}
	if (autoBtn) {
		paintAuto();
		autoBtn.addEventListener('click', function () {
			auto = !auto;
			try {
				localStorage.setItem('flabAuto', auto ? '1' : '0');
			} catch (e) {}
			paintAuto();
		});
	}
	function done() {
		pos = dur;
		caption();
		set(false);
		if (phase !== 3) click();
		if (auto && cur < calls.length - 1) {
			var at = cur,
				my = token;
			setTimeout(function () {
				if (cur === at && token === my && !playing) load(at + 1, true);
			}, 1100);
		} /* autoplay: roll into the next call */
	}

	function load(i, autoplay) {
		cur = i;
		token++;
		recStop();
		if (SS) SS.cancel();
		if (recOf(i)) line(false);
		var b = calls[i];
		calls.forEach(function (c) {
			c.classList.toggle('on', c === b);
			c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
		});
		text = document.getElementById('wans-' + i).textContent.trim();
		q = b.querySelector('.wqt').textContent.trim();
		dur = Math.max(6, (q.split(/\s+/).length + text.split(/\s+/).length) / 2.55 + 1);
		pos = 0;
		said = 0;
		bars = seed(i + 1);
		/* the open call card is an accordion panel: its answer text is the live transcript */
		if (wa && wa.dataset.full) {
			wa.textContent = wa.dataset.full;
			wa.classList.remove('wlive');
		}
		calls.forEach(function (c) {
			c.parentNode.classList.toggle('open', c === b);
			c.setAttribute('aria-expanded', c === b ? 'true' : 'false');
		});
		var cap = wwho.parentNode;
		b.parentNode.insertBefore(cap, b.nextSibling);
		root.classList.add('wincard');
		wa = document.getElementById('wans-' + i);
		wa.dataset.full = wa.dataset.full || wa.textContent;
		wa.classList.add('wlive');
		wq.textContent = q;
		show(0);
		wwho.textContent = 'Transcript · Call ' + String(i + 1).padStart(3, '0');
		wcall.textContent = 'Line 07 · Call ' + String(i + 1).padStart(3, '0');
		td.textContent = fmt(dur);
		tc.textContent = '00:00';
		play.disabled = false;
		prev.disabled = i <= 0;
		next.disabled = i >= calls.length - 1;
		if (reduce) {
			pos = dur;
			said = text.length;
			caption();
			return;
		}
		if (autoplay) start(0);
	}
	function start(from) {
		if (recOf(cur)) {
			if (!AC) line(false);
			set(true);
			recPlay(from === 0 ? 0 : pos);
			return;
		} /* the recording carries its own line sound and score */
		line(true);
		click();
		set(true);
		if (!speakFrom(from)) {
			phase = 0;
		} /* no voices: captions run on their own clock */
	}
	function stop() {
		token++;
		recStop();
		if (SS) SS.cancel();
		line(false);
		set(false);
	}
	function set(p) {
		playing = p;
		root.classList.toggle('playing', p);
		play.setAttribute('aria-label', p ? 'Pause' : 'Play');
		last = performance.now();
		if (!p) line(false);
	}
	function caption() {
		var k;
		if (phase === 3) {
			var qe = +(calls[cur].dataset.qend || 0),
				kk = Math.max(0, (pos - qe) / Math.max(0.1, dur - qe));
			k = pos / dur;
			show(Math.ceil(text.length * Math.min(1, kk)));
		} else if (phase && VA) {
			k = said / Math.max(1, text.length);
			show(said);
		} else {
			k = Math.min(1, pos / dur);
			show(Math.ceil(text.length * k));
		}
		tc.textContent = fmt(pos);
		if (!phase && k >= 1 && playing) {
			set(false);
			click();
		}
	}
	calls.forEach(function (b, i) {
		b.addEventListener('click', function () {
			if (i === cur) {
				if (playing) stop();
				else start(said >= text.length || pos >= dur ? 0 : recOf(i) ? 1 : said);
			} else load(i, true);
		});
	});
	play.addEventListener('click', function () {
		if (cur < 0) {
			load(0, true);
			return;
		}
		if (playing) stop();
		else {
			if (said >= text.length || pos >= dur) {
				said = 0;
				pos = 0;
			}
			start(said);
		}
	});
	/* rewind / fast-forward: jump to the previous or next call and play it */
	prev.addEventListener('click', function () {
		if (cur > 0) load(cur - 1, true);
	});
	next.addEventListener('click', function () {
		load(cur < 0 ? 0 : Math.min(calls.length - 1, cur + 1), true);
	});
	cv.addEventListener('click', function (e) {
		if (cur < 0) return;
		var r = cv.getBoundingClientRect(),
			k = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
		pos = dur * k;
		said = Math.floor(text.length * k);
		if (phase === 3 && playing) {
			recStop();
			recPlay(pos);
			caption();
			return;
		}
		var sp = text.lastIndexOf(' ', said);
		said = sp > 0 ? sp + 1 : 0;
		caption();
		if (playing) start(said);
	});
	addEventListener('pagehide', function () {
		if (SS) SS.cancel();
	});

	/* cued on Call 001 from the start: its waveform, length and line label show before anything plays */
	if (calls.length) {
		bars = seed(1);
		wcall.textContent = 'Line 07 · Call 001';
		td.textContent = fmt(+calls[0].dataset.d || 0);
		tc.textContent = '00:00';
	}
	(function L(now) {
		if (playing) {
			if (phase === 3) {
				if (REC.mode === 'el' && REC.el) {
					if (REC.el.duration > 0 && isFinite(REC.el.duration) && Math.abs(dur - REC.el.duration) > 0.2) {
						dur = REC.el.duration;
						td.textContent = fmt(dur);
					}
					pos = Math.min(dur, REC.el.currentTime || 0);
				} else if (REC.src && AC) pos = Math.min(dur, REC.off + AC.currentTime - REC.t0);
			} else if (phase && VA) {
				pos =
					phase === 1
						? Math.min(pos + (now - last) / 1000, dur * 0.15)
						: Math.max(pos, dur * (0.15 + (0.85 * said) / Math.max(1, text.length)));
			} else pos = Math.min(dur, pos + (now - last) / 1000);
			last = now;
			caption();
		}
		var r = cv.getBoundingClientRect();
		if (r.bottom > 0 && r.top < innerHeight) {
			var w = cv.clientWidth,
				h = cv.clientHeight;
			if (cv.width !== Math.round(w * DPR)) {
				cv.width = Math.round(w * DPR);
				cv.height = Math.round(h * DPR);
			}
			x.setTransform(DPR, 0, 0, DPR, 0, 0);
			x.clearRect(0, 0, w, h);
			var n = Math.floor(w / 5),
				k = cur < 0 ? 0 : pos / dur,
				t = now / 1000,
				live = playing && now - talking < 400;
			for (var i = 0; i < n; i++) {
				var v = bars.length ? bars[Math.floor((i / n) * bars.length)] : 0.04 + 0.03 * Math.sin(i * 0.5 + t * 3);
				if (playing && Math.abs(i / n - k) < 0.03)
					v = Math.min(1, v * (live ? 1.2 + 0.5 * Math.abs(Math.sin(t * 24 + i)) : 0.6));
				var bh = Math.max(2, v * h * 0.9);
				x.fillStyle = cur >= 0 && i / n <= k ? '#FF0000' : 'rgba(255,255,255,.22)';
				x.fillRect(i * 5, h / 2 - bh / 2, 3, bh);
			}
			if (cur >= 0 || bars.length) {
				x.fillStyle = '#fff';
				x.fillRect(Math.max(1, k * w) - 1, 0, 2, h);
			}
		}
		requestAnimationFrame(L);
	})(performance.now());
})();
