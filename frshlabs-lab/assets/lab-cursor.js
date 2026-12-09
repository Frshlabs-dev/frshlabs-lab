/* FrshLabs · glove cursor (decisions 292-295).
   Movement: a native cursor image, so the glove moves exactly like the OS pointer (mouse and trackpad only).
   Click: the native glove hides for half a second and a real-time 3D glove (WebGL, raymarched latex) takes its
   place with the fingertip on the click point: it turns from side-on to face the screen with a fist, the finger
   presses in with a red ping, and it turns back. Without WebGL, the 2D glove taps instead. */
(function () {
	if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
	var root = document.documentElement;
	root.classList.add('flcur-on');
	var still = function () {
		return matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('fl-rm');
	};

	var MAP = 'float map0(vec3 p){float ix=cap(p,vec3(0.2,0.3,-0.08),vec3(-0.45,0.36,-0.05),0.21,0.18);ix=smin(ix,cap(p,vec3(-0.45,0.36,-0.05),vec3(-1.1,0.39,-0.02),0.18,0.16),0.09);ix=smin(ix,cap(p,vec3(-1.1,0.39,-0.02),vec3(-1.7,0.4,0),0.16,0.145),0.09);ix=smin(ix,cap(p,vec3(-1.7,0.4,0),vec3(-2.16,0.39,0),0.145,0.13),0.09);float th=cap(p,vec3(0.38,-0.02,0.04),vec3(-0.25,0.05,0.18),0.28,0.25);th=smin(th,cap(p,vec3(-0.25,0.05,0.18),vec3(-0.85,0.12,0.23),0.25,0.22),0.05);th=smin(th,cap(p,vec3(-0.85,0.12,0.23),vec3(-1.06,0.13,0.21),0.22,0.18),0.05);float mi=cap(p,vec3(0.28,-0.32,-0.06),vec3(-0.8,-0.3,-0.02),0.27,0.26);mi=smin(mi,cap(p,vec3(-0.8,-0.3,-0.02),vec3(-0.96,-0.3,0.14),0.26,0.24),0.11);mi=smin(mi,cap(p,vec3(-0.96,-0.3,0.14),vec3(-0.8,-0.28,0.26),0.24,0.2),0.11);float ri=cap(p,vec3(0.28,-0.6,-0.08),vec3(-0.72,-0.6,-0.04),0.24,0.24);ri=smin(ri,cap(p,vec3(-0.72,-0.6,-0.04),vec3(-0.86,-0.6,0.12),0.24,0.22),0.11);ri=smin(ri,cap(p,vec3(-0.86,-0.6,0.12),vec3(-0.7,-0.58,0.22),0.22,0.18),0.11);float pi=cap(p,vec3(0.26,-0.85,-0.1),vec3(-0.42,-0.86,-0.08),0.2,0.2);pi=smin(pi,cap(p,vec3(-0.42,-0.86,-0.08),vec3(-0.54,-0.86,0.06),0.2,0.18),0.11);pi=smin(pi,cap(p,vec3(-0.54,-0.86,0.06),vec3(-0.42,-0.84,0.14),0.18,0.15),0.11);float pa=ell(p,vec3(0.48,-0.26,-0.1),vec3(0.62,0.72,0.4));float d=smin(smin(smin(smin(ix,th,.08),mi,.13),ri,.14),pi,.13);d=smin(d,pa,.12);d=smin(d,length(p-vec3(0.1,0.28,-0.2))-0.17,.07);d=smin(d,length(p-vec3(0.14,-0.3,-0.22))-0.19,.07);d=smin(d,length(p-vec3(0.14,-0.59,-0.22))-0.18,.07);d=smin(d,length(p-vec3(0.12,-0.85,-0.2))-0.16,.07);d=smin(d,length(p-vec3(-0.9,-0.3,0.04))-0.19,.12);d=smin(d,length(p-vec3(-0.8,-0.6,0.04))-0.17,.12);d=smin(d,length(p-vec3(-0.5,-0.86,0.04))-0.14,.12);d=smin(d,cap(p,vec3(0.9,-0.32,-0.1),vec3(1.8,-0.44,-0.1),.62,.62),.14);return max(d,dot(p-vec3(1.82,-0.38,-0.1),vec3(.996,-.09,0.)));}';
	var SZ = 150, /* css px of the 3D canvas */
		DUR = 560,
		QS = [0, 0, -0.358368, 0.93358], /* side-on, as the cursor points */
		QF = [-0.557208, 0.557208, 0.435338, 0.435338], /* back of the fist facing the screen, finger at you */
		TIP = [-2.285, 0.39, 0],
		CAM = 13,
		FOC = 2.6;

	/* the glove is modelled on the supplied flat pointing glove (same proportions) and wears its real
	   surface: the photo is projected on from the side and relit as the hand turns */
	var FS = [
		'precision highp float;uniform vec2 R;uniform mat3 MT;uniform mat3 MM;uniform float PR;uniform sampler2D TX;',
		'float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}',
		'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
		'float ell(vec3 p,vec3 c,vec3 r){vec3 q=(p-c)/r;float k0=length(q),k1=length(q/r);return k0*(k0-1.)/max(k1,1e-6);}',
		'MAPSRC',
		/* fine latex creases: across the knuckles and the folded cuff only */
		'float map(vec3 p){float knk=exp(-pow((p.x-.12)/.18,2.))+.6*exp(-pow((p.x+.8)/.12,2.));float cuf=clamp((p.x-.8)/.5,0.,1.);',
		' return map0(p)+sin(46.*p.x+5.*sin(5.*p.y+2.*p.z))*.0012*knk+sin(14.*(p.x*.55+p.y*.85)+2.5*sin(7.*p.z))*.0045*cuf;}',
		'vec3 nor(vec3 p){vec2 e=vec2(.0012,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}',
		'float soft(vec3 p,vec3 l){float r=1.,t=.03;for(int i=0;i<24;i++){float h=map(p+l*t);r=min(r,9.*h/t);t+=clamp(h,.02,.25);if(r<.01||t>3.)break;}return clamp(r,0.,1.);}',
		'float occ(vec3 p,vec3 n){float o=0.,s=1.;for(int k=1;k<7;k++){float h=.025*float(k);o+=(h-map(p+n*h))*s;s*=.72;}return clamp(1.-2.6*o,0.,1.);}',
		'void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec3 ro=vec3(0.,0.,13.),rd=normalize(vec3(uv,-2.6));vec3 off=vec3(0.,0.,-PR*.35);',
		' float d0=0.,mind=9.;bool hit=false;vec3 q;',
		' for(int i=0;i<130;i++){q=MT*(ro+rd*d0-off);float h=map(q)*.85;mind=min(mind,h);if(h<.0008){hit=true;break;}d0+=h;if(d0>26.)break;}',
		' if(hit){vec3 nl=nor(q);vec3 n=normalize(MM*nl);vec3 L=normalize(vec3(-.5,.65,.6));vec3 V=-rd;',
		'  float s=soft(q+nl*.004,MT*L);float ao=occ(q,nl);float df=clamp((dot(n,L)+.45)/1.45,0.,1.)*(.35+.65*s);',
		'  vec3 H=normalize(L+V);float nh=clamp(dot(n,H),0.,1.);float sp=(.10*pow(nh,10.)+.22*pow(nh,70.))*s;',
		'  float sky=clamp(n.y*.5+.5,0.,1.);float fr=1.-clamp(dot(n,V),0.,1.);',
		'  vec3 c=df*vec3(.955,.957,.962)+(1.-df)*vec3(.62,.64,.68)*.85;c=c*(.78+.22*sky)*(.45+.55*ao)+sp;c*=1.-.28*fr*fr*fr;',
		'  vec3 tx=texture2D(TX,clamp(vec2((q.x*100.+230.)/423.,(-q.y*100.+60.)/166.),0.,1.)).rgb;',
		'  float w=clamp(abs(nl.z)*2.2-.9,0.,1.)*.55;float dl=clamp(dot(tx,vec3(1./3.))/.8,.75,1.12);c*=1.-w+w*dl;',
		'  gl_FragColor=vec4(clamp(c,0.,1.),1.);}',
		' else{float e=clamp((.012-mind)/.012,0.,1.)*.6;gl_FragColor=vec4(vec3(.5)*e,e);}}',
	].join('\n').replace('MAPSRC', MAP);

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
	var g = null, im = null, cv = null, gl = null, U = {}, raf = 0, t0 = 0, px = 0, py = 0, mode = '';
	function make() {
		g = document.createElement('div');
		g.id = 'flglove';
		g.setAttribute('aria-hidden', 'true');
		g.innerHTML = '<img alt=""><canvas></canvas><i></i>';
		im = g.querySelector('img');
		cv = g.querySelector('canvas');
		document.body.appendChild(g);
		var dpr = Math.min(devicePixelRatio || 1, 2);
		cv.width = cv.height = Math.round(SZ * dpr);
		cv.style.width = cv.style.height = SZ + 'px';
		try {
			gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true });
		} catch (e) {
			gl = null;
		}
		if (gl) {
			var sh = function (t, s) {
				var o = gl.createShader(t);
				gl.shaderSource(o, s);
				gl.compileShader(o);
				return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
			};
			var v = sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'),
				f = sh(gl.FRAGMENT_SHADER, FS);
			if (!v || !f) gl = null;
			else {
				var pr = gl.createProgram();
				gl.attachShader(pr, v);
				gl.attachShader(pr, f);
				gl.linkProgram(pr);
				gl.useProgram(pr);
				var b = gl.createBuffer();
				gl.bindBuffer(gl.ARRAY_BUFFER, b);
				gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
				var lp = gl.getAttribLocation(pr, 'p');
				gl.enableVertexAttribArray(lp);
				gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
				['R', 'MT', 'MM', 'PR', 'TX'].forEach(function (k) {
					U[k] = gl.getUniformLocation(pr, k);
				});
				gl.viewport(0, 0, cv.width, cv.height);
				gl.uniform2f(U.R, cv.width, cv.height);
				texReady = false;
				var F = window.FLAB || {},
					tim = new Image();
				tim.onload = function () {
					var tx = gl.createTexture();
					gl.bindTexture(gl.TEXTURE_2D, tx);
					gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tim);
					gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
					gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
					gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
					gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
					gl.uniform1i(U.TX, 0);
					texReady = true;
				};
				if (F.glove) tim.src = F.glove;
			}
		}
	}
	/* draw the 3D glove for turn t (0 side-on, 1 facing) and press amount, fingertip on the pointer */
	function draw3d(t, press) {
		var M = q2m(slerp(QS, QF, ease(t)));
		/* MT (to model space) is M transposed; GLSL reads column-major, so rows of M upload as MT */
		gl.uniformMatrix3fv(U.MT, false, [M[0][0], M[0][1], M[0][2], M[1][0], M[1][1], M[1][2], M[2][0], M[2][1], M[2][2]]);
		gl.uniformMatrix3fv(U.MM, false, [M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]);
		gl.uniform1f(U.PR, press);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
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
			if (gl && texReady) {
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
