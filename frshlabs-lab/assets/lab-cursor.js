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

	var SZ = 150, /* css px of the 3D canvas */
		DUR = 520,
		QS = [0.640856, 0.298836, -0.298836, -0.640856], /* side-on, as the cursor points */
		QF = [0.052137, 0.087036, -0.004561, -0.994829], /* facing the screen */
		TIP = [0.31, 0, 1.36];

	var FS = [
		'precision highp float;uniform vec2 R;uniform mat3 MT;uniform mat3 MM;uniform float PR;',
		'float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}',
		'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
		'float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}',
		'float fing(vec3 p,float x,float k){vec3 a=vec3(x,0.,.34),b=vec3(x,-.02,.66),c=vec3(x,-.30,.74),d=vec3(x,-.44,.52);float r=.105*k;',
		' float f=cap(p,a,b,r,r*.97);f=smin(f,cap(p,b,c,r*.97,r*.93),.03);return smin(f,cap(p,c,d,r*.93,r*.9),.03);}',
		'float map(vec3 p){p.x=-p.x;',
		' float palm=rbox(p-vec3(-.02,-.13,.06),vec3(.29,.09,.2),.2);',
		' float ix=cap(p,vec3(-.30,0.,.32),vec3(-.31,.03,.78),.105,.1);ix=smin(ix,cap(p,vec3(-.31,.03,.78),vec3(-.31,.02,1.08),.1,.093),.02);ix=smin(ix,cap(p,vec3(-.31,.02,1.08),vec3(-.31,0.,1.28),.093,.085),.02);',
		' float d=smin(palm,ix,.09);d=smin(d,fing(p,-.08,1.),.05);d=smin(d,fing(p,.13,.98),.05);d=smin(d,fing(p,.31,.9),.05);',
		' float th=cap(p,vec3(-.38,-.2,-.05),vec3(-.47,-.3,.3),.14,.115);th=smin(th,cap(p,vec3(-.47,-.3,.3),vec3(-.24,-.4,.55),.115,.1),.03);d=smin(d,th,.07);',
		' float wr=cap(p,vec3(0.,-.12,-.1),vec3(.03,-.12,-.95),.27,.31);d=smin(d,wr,.12);',
		' float rim=cap(p,vec3(.03,-.12,-.9),vec3(.03,-.12,-.95),.33,.335);d=smin(d,rim,.04);',
		' return max(d,-(p.z+.95));}',
		'vec3 nor(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}',
		'void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec3 ro=vec3(0.,0.,7.),rd=normalize(vec3(uv,-2.4));vec3 off=vec3(0.,0.,-PR*.35);',
		' float d0=0.,mind=9.;bool hit=false;vec3 q;',
		' for(int i=0;i<110;i++){q=MT*(ro+rd*d0-off);float h=map(q)*.9;mind=min(mind,h);if(h<.001){hit=true;break;}d0+=h;if(d0>9.)break;}',
		' if(hit){vec3 nl=nor(q);vec3 n=normalize(MM*nl);vec3 L=normalize(vec3(-.5,.6,.65)),V=-rd,H=normalize(L+V);',
		'  float dif=clamp(dot(n,L)*.6+.4,0.,1.);float sp=pow(clamp(dot(n,H),0.,1.),36.);float fr=pow(1.-clamp(dot(n,V),0.,1.),2.5);',
		'  float o=0.,s=1.;for(int k=1;k<6;k++){float hk=.03*float(k);o+=(hk-map(q+nl*hk))*s;s*=.7;}o=clamp(1.-2.2*o,0.,1.);',
		'  vec3 c=vec3(.95,.955,.96)*(.36+.66*dif)*(.55+.45*o)+.28*sp-.16*fr;gl_FragColor=vec4(clamp(c,0.,1.),1.);}',
		' else{float e=clamp((.02-mind)/.02,0.,1.)*.6;gl_FragColor=vec4(vec3(.42)*e,e);}}',
	].join('\n');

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
				['R', 'MT', 'MM', 'PR'].forEach(function (k) {
					U[k] = gl.getUniformLocation(pr, k);
				});
				gl.viewport(0, 0, cv.width, cv.height);
				gl.uniform2f(U.R, cv.width, cv.height);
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
			k = 2.4 / (7 - pz),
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
			void g.offsetWidth;
			root.classList.add('flcur-press');
			if (gl) {
				g.className = 'd3';
				t0 = performance.now();
				draw3d(0, 0);
				raf = requestAnimationFrame(tick);
			} else {
				im.src = m[1];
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
			if (g && root.classList.contains('flcur-press')) place(e);
		},
		{ passive: true },
	);
})();
