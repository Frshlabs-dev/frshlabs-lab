/* FrshLabs · glove cursor (decisions 292-295).
   Movement: a native cursor image, so the glove moves exactly like the OS pointer (mouse and trackpad only).
   Click: the native glove hides for half a second and a real-time 3D glove (three.js: an anatomical hand mesh, MIT, posed as the pointing glove, in a latex material) takes its
   place with the fingertip on the click point: it turns from side-on to face the screen with a fist, the finger
   presses in with a red ping, and it turns back. Until it has loaded, or without WebGL, the 2D glove taps instead. */
(function () {
	if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
	var root = document.documentElement;
	root.classList.add('flcur-on');
	var still = function () {
		return matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('fl-rm');
	};

	var SZ = 140, /* css px of the 3D canvas */
		DUR = 560,
		QS = [0.593858, 0.245984, 0.707733, -0.293153], /* as the 2D cursor points */
		QF = [0.475227, -0.476286, 0.543543, -0.501868], /* fist facing you, finger pointing at you */
		TIP = [-0.627, -2.476, -0.515] /* index fingertip of the posed glove */,
		CAM = 13,
		FOC = 1.9;

	function q2m(q) {
		var x = q[0], y = q[1], z = q[2], w = q[3];
		return [
			[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
			[2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
			[2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
		];
	}
	function slerp(a, b, t) {
		var c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
		if (c > 0.9995) return a.map(function (v, i) { return v + (b[i] - v) * t; });
		var th = Math.acos(Math.min(1, c)), s = Math.sin(th), k1 = Math.sin((1 - t) * th) / s, k2 = Math.sin(t * th) / s;
		return a.map(function (v, i) { return v * k1 + b[i] * k2; });
	}
	function ease(t) {
		return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
	}

	var texReady = false;
	var g = null, im = null, cv = null, T = null, R3 = null, SC = null, CA = null, ME = null, raf = 0, t0 = 0, px = 0, py = 0;
	function loadScript(src, ok) {
		var s = document.createElement('script');
		s.src = src;
		s.async = true;
		s.onload = ok;
		document.head.appendChild(s);
	}
	/* the glove mesh: quantised positions, baked ambient occlusion, triangle list (assets/img/glove.bin) */
	function meshFrom(buf) {
		var h = new DataView(buf),
			nv = h.getUint32(0, true),
			nf = h.getUint32(4, true),
			f = new Float32Array(buf, 8, 6),
			q = new Uint16Array(buf, 32, nv * 3),
			ao = new Uint8Array(buf, 32 + nv * 6, nv),
			io = 32 + nv * 7;
		io += io % 2;
		var ix = new Uint16Array(buf, io, nf * 3),
			pos = new Float32Array(nv * 3),
			col = new Float32Array(nv * 3);
		for (var i = 0; i < nv; i++) {
			for (var k = 0; k < 3; k++) pos[i * 3 + k] = f[k] + q[i * 3 + k] * f[3 + k];
			var a = ao[i] / 255;
			col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 0.35 + 0.65 * a;
		}
		var geo = new T.BufferGeometry();
		geo.setAttribute('position', new T.BufferAttribute(pos, 3));
		geo.setAttribute('color', new T.BufferAttribute(col, 3));
		geo.setIndex(new T.BufferAttribute(ix, 1));
		geo.computeVertexNormals();
		return geo;
	}
	function build3d(buf) {
		var dpr = Math.min(devicePixelRatio || 1, 2);
		try {
			R3 = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, premultipliedAlpha: true });
		} catch (e) {
			return;
		}
		R3.setPixelRatio(dpr);
		R3.setSize(SZ, SZ, false);
		R3.toneMapping = T.ACESFilmicToneMapping;
		R3.toneMappingExposure = 0.85;
		R3.outputColorSpace = T.SRGBColorSpace;
		R3.shadowMap.enabled = true;
		R3.shadowMap.type = T.PCFSoftShadowMap;
		SC = new T.Scene();
		var pm = new T.PMREMGenerator(R3);
		SC.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
		SC.environmentIntensity = 0.35;
		CA = new T.PerspectiveCamera((2 * Math.atan(0.5 / FOC) * 180) / Math.PI, 1, 1, 40);
		CA.position.set(0, 0, CAM);
		var key = new T.DirectionalLight(0xffffff, 3);
		key.position.set(-4, 6, 6);
		key.castShadow = true;
		key.shadow.mapSize.set(1024, 1024);
		key.shadow.camera.left = key.shadow.camera.bottom = -4;
		key.shadow.camera.right = key.shadow.camera.top = 4;
		key.shadow.camera.near = 1;
		key.shadow.camera.far = 20;
		key.shadow.bias = -0.0004;
		key.shadow.normalBias = 0.035;
		key.shadow.radius = 4;
		SC.add(key);
		var rim = new T.DirectionalLight(0xdfe6ff, 1.1);
		rim.position.set(5, -2, -4);
		SC.add(rim);
		SC.add(new T.HemisphereLight(0xffffff, 0x555a60, 0.3));
		/* white latex: satin base, a thin glossy coat and a soft cloth-like sheen at grazing angles */
		var mat = new T.MeshPhysicalMaterial({
			color: 0xf1f2f4,
			vertexColors: true,
			roughness: 0.38,
			metalness: 0,
			clearcoat: 0.55,
			clearcoatRoughness: 0.2,
			sheen: 0.4,
			sheenRoughness: 0.4,
			side: T.DoubleSide,
			sheenColor: 0xffffff,
		});
		ME = new T.Mesh(meshFrom(buf), mat);
		ME.castShadow = ME.receiveShadow = true;
		ME.matrixAutoUpdate = false;
		SC.add(ME);
		draw3d(1, 0);
		R3.compile(SC, CA); /* compile the shaders now, not on the first click */
		texReady = true;
	}
	function make() {
		g = document.createElement('div');
		g.id = 'flglove';
		g.setAttribute('aria-hidden', 'true');
		g.innerHTML = '<img alt=""><canvas></canvas><i></i>';
		im = g.querySelector('img');
		cv = g.querySelector('canvas');
		document.body.appendChild(g);
		cv.style.width = cv.style.height = SZ + 'px';
		var F = window.FLAB || {};
		if (!F.three || !F.gmesh || !window.fetch) return;
		var buf = null,
			go = function () {
				if (buf && T) build3d(buf);
			};
		(F.gmesh.indexOf('data:') === 0
			? Promise.resolve(
					Uint8Array.from(atob(F.gmesh.slice(F.gmesh.indexOf(',') + 1)), function (c) {
						return c.charCodeAt(0);
					}).buffer,
				)
			: fetch(F.gmesh).then(function (r) {
					return r.arrayBuffer();
				})
		)
			.then(function (b) {
				buf = b;
				go();
			})
			.catch(function () {});
		var tries = 0,
			wait = function () {
				/* the library may already be on the page (inlined), or still arriving */
				if (window.FLTHREE) {
					T = window.FLTHREE;
					go();
				} else if (tries++ < 100) setTimeout(wait, 100);
			};
		if (window.FLTHREE || F.three === 'inline') wait();
		else loadScript(F.three, wait);
	}
	/* draw the 3D glove for turn t (0 side-on, 1 facing) and press amount, fingertip on the pointer */
	function draw3d(t, press) {
		var M = q2m(slerp(QS, QF, ease(t)));
		ME.matrix.set(M[0][0], M[0][1], M[0][2], 0, M[1][0], M[1][1], M[1][2], 0, M[2][0], M[2][1], M[2][2], -press * 0.35, 0, 0, 0, 1);
		ME.matrixWorldNeedsUpdate = true;
		R3.render(SC, CA);
		var w = [0, 1, 2].map(function (r) {
				return M[r][0] * TIP[0] + M[r][1] * TIP[1] + M[r][2] * TIP[2];
			}),
			pz = w[2] - press * 0.35,
			k = FOC / (CAM - pz),
			sx = (w[0] * k + 0.5) * SZ,
			sy = (0.5 - w[1] * k) * SZ;
		cv.style.transform = 'translate(' + (px - sx) + 'px,' + (py - sy) + 'px)';
	}
	function tick(now) {
		var e = now - t0;
		if (e >= DUR) return end();
		var t, press = 0;
		if (e < 170) t = e / 170;
		else if (e < 300) {
			t = 1;
			press = Math.sin(((e - 170) / 130) * Math.PI);
			if (e >= 200 && !g.classList.contains('pg')) g.classList.add('pg');
		} else t = 1 - (e - 300) / 220;
		draw3d(t, press);
		var f = t < 0.35 ? t / 0.35 : 1;
		im.style.opacity = 1 - f;
		cv.style.opacity = f; /* the real glove hands over to the 3D one, and back */
		raf = requestAnimationFrame(tick);
	}
	function end() {
		cancelAnimationFrame(raf);
		root.classList.remove('flcur-press');
		g.className = '';
	}
	function place(e) {
		px = e.clientX;
		py = e.clientY;
		g.style.setProperty('--x', px + 'px');
		g.style.setProperty('--y', py + 'px');
	}
	addEventListener(
		'pointerdown',
		function (e) {
			if (e.pointerType !== 'mouse' || e.button !== 0 || still()) return;
			var c = getComputedStyle(e.target).cursor || '',
				m = c.match(/url\(["']?([^"')]+)["']?\)/);
			if (!m) return; /* text fields keep their I-beam */
			if (!g) make();
			end();
			place(e);
			im.src = m[1];
			im.style.opacity = 1;
			void g.offsetWidth;
			root.classList.add('flcur-press');
			if (texReady) {
				g.className = 'd3';
				t0 = performance.now();
				cv.style.opacity = 0;
				draw3d(0, 0);
				raf = requestAnimationFrame(tick);
			} else {
				g.className = 'd2 go';
				clearTimeout(raf);
				raf = setTimeout(end, 600);
			}
		},
		true,
	);
	addEventListener(
		'pointermove',
		function (e) {
			if (!g && e.pointerType === 'mouse' && !still()) make(); /* warm up the 3D glove before the first click */
			if (g && root.classList.contains('flcur-press')) place(e);
		},
		{ passive: true },
	);
})();
