/* FrshLabs · hero mission as a full-bleed three.js story.
   Hero: seven dormant specimens in the incubation bay · Disrupt: the charge that wakes them · Develop: they grow ·
   Launch: the roof opens and rockets carry them to orbit · Grow: they circle Earth and the world lights up. */
(function () {
	var sec = document.getElementById('dev'), cv = document.getElementById('gxc');
	if (!sec || !cv) return;
	var vp = window.FLVP, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches,
		cl = function (v, a, b) { a = a || 0; b = b === undefined ? 1 : b; return Math.max(a, Math.min(b, v)); },
		ease = function (k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
		panels = [].slice.call(sec.querySelectorAll('.gxp')), marks = [].slice.call(sec.querySelectorAll('.gxs')),
		T = document.getElementById('mcT'), D = document.getElementById('mcAlt'), DU = document.getElementById('mcAu'), V = document.getElementById('mcVel'), VU = document.getElementById('mcVu'),
		LOC = document.getElementById('mcLoc'), FILL = document.getElementById('mcFill'), cur = -1, sp = 0;
	function size() { sec.style.height = (vp.clientHeight * 6) + 'px'; }
	size(); addEventListener('resize', size);
	marks.forEach(function (m, i) { m.addEventListener('click', function () { var top = sec.offsetTop + (sec.offsetHeight - vp.clientHeight) * (.12 + i * .185 + .03); vp.scrollTo({ top: top, behavior: 'smooth' }); }); });

	var FADE = sec.querySelector('.gxfade'), IMP = 0, ST = function (v, i) { return cl((v - (.12 + i * .185)) / .185); };
	function hud(SP, RAW) {
		var R = RAW == null ? SP : RAW, P = cl((R - .12) / .74),
			i = R < .12 ? 0 : R < .86 ? 1 + Math.min(3, Math.floor(P * 4 + .0001)) : 5;
		if (i !== cur) { cur = i; panels.forEach(function (p, k) { p.classList.toggle('on', k === i); }); LOC.textContent = panels[i].dataset.loc; sec.classList.toggle('gxin', i === 5); }
		var mi = i === 5 ? 5 : i; marks.forEach(function (m, k) { m.classList.toggle('done', k < mi - 1); m.classList.toggle('on', k === mi - 1); });
		FILL.style.width = (P * 100) + '%';
		if (FADE) FADE.style.opacity = cl((R - .9) / .1) * .45;
		T.textContent = R < .12 ? 'T-60' : P < .25 ? 'T-' + Math.round(60 - P / .25 * 60) : 'T+' + Math.round((P - .25) * 4 * 3600).toLocaleString('en-US') + 's';
		var n, nu, v, vu;
		if (i === 0) { n = 7; nu = '/ 7 incubating'; v = 'Dormant'; vu = ''; }
		else if (i === 1) { n = Math.min(7, Math.floor(ST(R, 0) * 8)); nu = '/ 7 charged'; v = Math.round(ST(R, 0) * 480); vu = 'kV'; }
		else if (i === 2) { n = Math.min(7, Math.floor(ST(R, 1) * 8)); nu = '/ 7 developed'; v = Math.round(ST(R, 1) * 100); vu = '% grown'; }
		else if (i === 3) { n = Math.min(7, Math.floor(cl((ST(R, 2) - .2) * 1.25) * 8)); nu = '/ 7 launched'; v = Math.round(Math.pow(cl((ST(R, 2) - .2) * 1.25), 1.5) * 2000).toLocaleString('en-US'); vu = 'km altitude'; }
		else { n = 7; nu = '/ 7 in orbit'; v = '+' + Math.round(ST(R, 3) * 100); vu = '% world growth'; }
		D.textContent = n; DU.textContent = nu; V.textContent = v; VU.textContent = vu;
	}

	var THREE = window.THREE, gl = null;
	if (THREE) { try { gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { gl = null; } }
	if (!gl) {
		sec.classList.add('nogl');
		(function L() { var r = sec.getBoundingClientRect(); sp = cl(-r.top / Math.max(1, sec.offsetHeight - vp.clientHeight)); hud(sp); requestAnimationFrame(L); })();
		return;
	}
	var mob = innerWidth < 760;
	gl.setPixelRatio(Math.min(devicePixelRatio || 1, mob ? 1.5 : 2));
	gl.outputEncoding = THREE.sRGBEncoding; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
	var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, .05, 60000);
	var SUN = new THREE.Vector3(-1, .25, -.4).normalize();

	var NOISE = '\
vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}\
vec4 perm(vec4 x){return m289(((x*34.)+1.)*x);}vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}\
float sn(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);\
vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;\
i=m289(i);vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));\
float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);\
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);\
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;\
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);vec4 nm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));\
p0*=nm.x;p1*=nm.y;p2*=nm.z;p3*=nm.w;vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;\
return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}\
float fbm(vec3 p){float f=0.,a=.5;for(int i=0;i<6;i++){f+=a*sn(p);p*=2.03;a*=.5;}return f;}';

	/* Earth: procedural continents, oceans with sun glint, night-side city lights, clouds, atmosphere */
	var VS = 'varying vec3 vN;varying vec3 vP;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
	var earth = new THREE.Mesh(new THREE.SphereGeometry(10, 128, 128), new THREE.ShaderMaterial({
		uniforms: { sun: { value: SUN }, cpos: { value: cam.position }, grow: { value: 0 } },
		vertexShader: VS,
		fragmentShader: 'uniform vec3 sun;uniform vec3 cpos;uniform float grow;varying vec3 vN;varying vec3 vP;varying vec3 vW;' + NOISE + '\
void main(){vec3 p=normalize(vP);float c=fbm(p*2.2)+.18*fbm(p*9.);float land=smoothstep(.04,.09,c);float lat=abs(p.y);\
vec3 ocean=mix(vec3(.01,.05,.12),vec3(.02,.12,.24),smoothstep(-.4,.05,c));\
vec3 ground=mix(vec3(.13,.2,.08),vec3(.36,.3,.18),smoothstep(.1,.45,c+fbm(p*14.)*.15));ground=mix(ground,vec3(.85,.88,.9),smoothstep(.72,.84,lat));\
vec3 col=mix(ocean,ground,land);float d=dot(vN,sun);float day=smoothstep(-.15,.25,d);\
vec3 V=normalize(cpos-vW);vec3 H=normalize(sun+V);float spec=pow(max(dot(vN,H),0.),60.)*(1.-land)*day;\
float city=smoothstep(.55-grow*.3,.8-grow*.15,sn(p*60.))*land*(1.-smoothstep(.6,.8,lat))*smoothstep(.1+grow*.2,-.2,d)*(1.+grow*.8);\
vec3 night=vec3(1.,.62,.3)*city*1.6;vec3 lit=col*(.06+1.15*max(d,0.))+vec3(1.,.95,.85)*spec*.8;\
float rim=pow(1.-max(dot(vN,V),0.),3.);vec3 o=mix(night,lit,day)+vec3(.3,.55,1.)*rim*day*.6;gl_FragColor=vec4(o,1.);}'
	}));
	var G = new THREE.Group(); scene.add(G); G.add(earth);
	var clouds = new THREE.Mesh(new THREE.SphereGeometry(10.08, 96, 96), new THREE.ShaderMaterial({
		uniforms: { sun: { value: SUN }, t: { value: 0 } }, transparent: true, depthWrite: false,
		vertexShader: VS,
		fragmentShader: 'uniform vec3 sun;uniform float t;varying vec3 vN;varying vec3 vP;' + NOISE + 'void main(){vec3 p=normalize(vP);float c=fbm(p*3.+vec3(t*.01,0.,0.))+.3*fbm(p*12.);float a=smoothstep(.1,.45,c)*.85;float d=smoothstep(-.1,.3,dot(vN,sun));gl_FragColor=vec4(vec3(.95)*(.08+d),a*(.15+.85*d));}'
	}));
	G.add(clouds);
	var atmo = new THREE.Mesh(new THREE.SphereGeometry(10.55, 96, 96), new THREE.ShaderMaterial({
		uniforms: { sun: { value: SUN } }, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
		vertexShader: VS,
		fragmentShader: 'uniform vec3 sun;varying vec3 vN;varying vec3 vW;void main(){vec3 V=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(vN,V)),2.2);float d=smoothstep(-.35,.4,dot(vN,sun));gl_FragColor=vec4(mix(vec3(1.,.35,.15),vec3(.35,.6,1.),d)*f*(.25+d)*1.6,f);}'
	}));
	scene.add(atmo);

	/* Moon */
	var moon = new THREE.Mesh(new THREE.SphereGeometry(2.7, 64, 64), new THREE.ShaderMaterial({
		uniforms: { sun: { value: SUN } }, vertexShader: VS,
		fragmentShader: 'uniform vec3 sun;varying vec3 vN;varying vec3 vP;' + NOISE + 'void main(){vec3 p=normalize(vP);float n=fbm(p*4.)*.5+.5;float cr=smoothstep(.62,.7,sn(p*18.)*.5+.5);float m=smoothstep(.45,.55,fbm(p*1.5)*.5+.5);vec3 c=mix(vec3(.62,.6,.57),vec3(.28,.27,.26),m)*(.8+.4*n)-cr*.12;gl_FragColor=vec4(c*(.02+1.1*max(dot(vN,sun),0.)),1.);}'
	}));
	moon.position.set(-34, 20, -46);
	scene.add(moon);

	function glowTex(stops) { var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(function (s) { r.addColorStop(s[0], s[1]); }); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
	function spr(tex, sc) { var m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 })); m.scale.set(sc, sc, 1); return m; }
	var sunSpr = spr(glowTex([[0, 'rgba(255,255,250,1)'], [.08, 'rgba(255,245,220,1)'], [.2, 'rgba(255,190,120,.5)'], [.5, 'rgba(255,120,60,.12)'], [1, 'rgba(255,80,40,0)']]), 1400);
	sunSpr.material.opacity = 1; sunSpr.position.copy(SUN).multiplyScalar(4000); scene.add(sunSpr);

	function stars(n, r0, r1, sz) {
		var g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), col = new THREE.Color();
		for (var i = 0; i < n; i++) {
			var u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = r0 + Math.random() * (r1 - r0), s = Math.sqrt(1 - u * u);
			p[i * 3] = r * s * Math.cos(th); p[i * 3 + 1] = r * u; p[i * 3 + 2] = r * s * Math.sin(th);
			var k = Math.random(); col.setHSL(k < .15 ? .6 : k < .25 ? .08 : .12, k < .25 ? .6 : .1, .7 + Math.random() * .3);
			c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
		}
		g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
		return new THREE.Points(g, new THREE.PointsMaterial({ size: sz, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: .9, depthWrite: false }));
	}
	scene.add(stars(mob ? 5000 : 12000, 20000, 40000, 1.4 * (devicePixelRatio > 1 ? 1.3 : 1)));

	/* Galaxy far behind the final wide shot */
	var GAL = new THREE.Vector3(-5000, -3300, -15000), galaxy = new THREE.Group();
	galaxy.position.copy(GAL); galaxy.rotation.x = .6;
	(function () {
		var n = mob ? 30000 : 80000, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), c = new Float32Array(n * 3), col = new THREE.Color(), R = 6000;
		for (var i = 0; i < n; i++) {
			var arm = i % 4, r = Math.pow(Math.random(), 1.6) * R, br = r / R, ang = br * 9.5 + arm * Math.PI / 2, sc = (1 - br * .4) * (Math.random() - .5) * 2, sp2 = Math.pow(Math.random(), 2) * 900 * (1 - br * .5) + 60, a = ang + sc * .35;
			p[i * 3] = Math.cos(a) * r + (Math.random() - .5) * sp2; p[i * 3 + 2] = Math.sin(a) * r + (Math.random() - .5) * sp2; p[i * 3 + 1] = (Math.random() - .5) * 260 * Math.exp(-br * 2.2);
			var hot = Math.random(); if (br < .18) col.setRGB(1, .9, .74); else if (hot < .06) col.setRGB(1, .3, .35); else if (hot < .5) col.setRGB(.62, .75, 1); else col.setRGB(.95, .9, .86);
			var f = .45 + .55 * (1 - br); c[i * 3] = col.r * f; c[i * 3 + 1] = col.g * f; c[i * 3 + 2] = col.b * f;
		}
		g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
		galaxy.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 9, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })));
		var core = spr(glowTex([[0, 'rgba(255,245,225,1)'], [.15, 'rgba(255,220,170,.7)'], [.45, 'rgba(255,150,110,.15)'], [1, 'rgba(255,100,80,0)']]), 5200); galaxy.add(core);
	})();
	scene.add(galaxy);

	/* ---------- THE LAB: incubation bay, seven tanks, a rocket under the roof hatch ---------- */
	var lab = new THREE.Scene(); lab.fog = new THREE.FogExp2(0x040503, .035); lab.background = new THREE.Color(0x030402);
	var V3 = function (x, y, z) { return new THREE.Vector3(x, y, z); }, Y = V3(0, 1, 0), RX = -14, RZ = -1.2;
	var pmrem = new THREE.PMREMGenerator(gl), ENV = THREE.RoomEnvironment ? pmrem.fromScene(new THREE.RoomEnvironment(), .04).texture : null;
	lab.environment = ENV;
	lab.add(new THREE.HemisphereLight(0x7f949c, 0x080906, .12));
	var key = new THREE.SpotLight(0xe8eeff, 2.4, 40, .62, .7, 1.6); key.position.set(0, 8.8, 4); key.target.position.set(0, 0, 0); lab.add(key, key.target);
	var fillL = new THREE.PointLight(0x5f8088, .35, 30, 2); fillL.position.set(-10, 6, 5); lab.add(fillL);
	var zap = new THREE.PointLight(0xff2010, 0, 14, 2); lab.add(zap);
	var fire = new THREE.PointLight(0xff8a3a, 0, 34, 1.6); fire.position.set(RX, 1.2, RZ + 1.5); lab.add(fire);
	var sky = new THREE.PointLight(0xdfeaff, 0, 30, 2); sky.position.set(RX, 9.5, RZ); lab.add(sky);
	function canvasTex(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.encoding = THREE.sRGBEncoding; return t; }
	/* floor: glossy dark resin that mirrors the tanks */
	if (THREE.Reflector && !mob) {
		var mir = new THREE.Reflector(new THREE.PlaneGeometry(70, 70), { textureWidth: Math.round(innerWidth * .5), textureHeight: Math.round(innerHeight * .5), color: 0x3a3a38, clipBias: .003 });
		mir.rotation.x = -Math.PI / 2; mir.position.y = -.002; lab.add(mir);
	}
	var floorT = canvasTex(1024, 1024, function (g, w, h) { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(10,11,8,.78)'; g.fillRect(0, 0, w, h); for (var k = 0; k < 9000; k++) { g.fillStyle = 'rgba(' + (Math.random() < .5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * .05 + ')'; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2; for (var i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, h); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); } g.fillStyle = 'rgba(255,204,0,.5)'; for (var z = 0; z < 16; z++) { g.save(); g.translate(z * 64, 900); g.rotate(-.6); g.fillRect(0, 0, 18, 70); g.restore(); } });
	floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(7, 7);
	var floor = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ map: floorT, transparent: !!(THREE.Reflector && !mob), roughness: .55, metalness: .2, color: 0xffffff }));
	floor.rotation.x = -Math.PI / 2; lab.add(floor);
	var wallT = canvasTex(1024, 512, function (g, w, h) { g.fillStyle = '#0c0d0a'; g.fillRect(0, 0, w, h); for (var i = 0; i < 16; i++) { var gx = i * 64; var gr = g.createLinearGradient(gx, 0, gx + 64, 0); gr.addColorStop(0, '#121310'); gr.addColorStop(.5, '#0d0e0b'); gr.addColorStop(1, '#090a08'); g.fillStyle = gr; g.fillRect(gx + 2, 10, 60, h - 20); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(gx + 8, 30, 3, 3); g.fillRect(gx + 52, 30, 3, 3); } g.fillStyle = '#ff1a0a'; g.fillRect(0, h * .64, w, 3); g.font = '500 11px monospace'; g.fillStyle = 'rgba(255,255,255,.3)'; g.fillText('FRSHLABS · INCUBATION BAY 01', 40, h * .6); });
	wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(3, 1);
	var wall = new THREE.Mesh(new THREE.PlaneGeometry(70, 12), new THREE.MeshStandardMaterial({ map: wallT, roughness: .6, metalness: .5, emissive: 0xffffff, emissiveMap: wallT, emissiveIntensity: .12 })); wall.position.set(0, 6, -5.5); lab.add(wall);
	var ceilM = new THREE.MeshStandardMaterial({ color: 0x0b0c09, roughness: .8, metalness: .4 });
	[[-42, 0, 50], [RX - 4, 0, 0], [RX + 4, 0, 0], [0, 0, 0]].forEach(function () {});
	var ceilA = new THREE.Mesh(new THREE.BoxGeometry(40, .4, 34), ceilM); ceilA.position.set(RX + 4 + 20, 9.2, 6); lab.add(ceilA);
	var ceilB = new THREE.Mesh(new THREE.BoxGeometry(40, .4, 34), ceilM); ceilB.position.set(RX - 4 - 20, 9.2, 6); lab.add(ceilB);
	var ceilC = new THREE.Mesh(new THREE.BoxGeometry(8, .4, 12), ceilM); ceilC.position.set(RX, 9.2, RZ + 10); lab.add(ceilC);
	var ceilD = new THREE.Mesh(new THREE.BoxGeometry(8, .4, 8), ceilM); ceilD.position.set(RX, 9.2, RZ - 8); lab.add(ceilD);
	var hatchM = new THREE.MeshStandardMaterial({ color: 0x24251f, roughness: .35, metalness: .85 }), hatchL = new THREE.Mesh(new THREE.BoxGeometry(4, .5, 8), hatchM), hatchR = hatchL.clone();
	hatchL.position.set(RX - 2, 9.15, RZ); hatchR.position.set(RX + 2, 9.15, RZ); lab.add(hatchL, hatchR);
	var stripeT = canvasTex(256, 32, function (g, w, h) { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c200'; for (var i = -2; i < 20; i++) { g.beginPath(); g.moveTo(i * 24, h); g.lineTo(i * 24 + 12, h); g.lineTo(i * 24 + 28, 0); g.lineTo(i * 24 + 16, 0); g.fill(); } });
	var sm = new THREE.MeshStandardMaterial({ map: stripeT, roughness: .6 });
	[[RX - 4, RZ, 8, .1], [RX + 4, RZ, 8, .1]].forEach(function (q) { var e = new THREE.Mesh(new THREE.BoxGeometry(.25, .12, q[2]), sm); e.position.set(q[0], 8.97, q[1]); lab.add(e); });
	var skyT = canvasTex(64, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2c6fd6'); gr.addColorStop(.6, '#9cc4f2'); gr.addColorStop(1, '#f6f2ea'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
	var skyP = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: skyT, toneMapped: false })); skyP.rotation.x = Math.PI / 2; skyP.position.set(RX, 18, RZ); lab.add(skyP);
	var shaftT = canvasTex(64, 256, function (g, w, h) { var gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); var gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(.3, 'rgba(0,0,0,0)'); gx.addColorStop(.7, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
	function shaft(w, h) { return new THREE.Mesh(new THREE.CylinderGeometry(w * .6, w, h, 32, 1, true), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); }
	var sunShaft = shaft(4.2, 9); sunShaft.position.set(RX, 4.5, RZ); lab.add(sunShaft);
	var lampShafts = [];
	for (var li = -3; li <= 3; li++) {
		var lp = new THREE.Mesh(new THREE.BoxGeometry(1.6, .08, .5), new THREE.MeshBasicMaterial({ color: 0xdfe8ff, toneMapped: false })); lp.position.set(li * 3.1, 8.95, -Math.abs(li) * .35 + .2); lab.add(lp);
		var ls = shaft(1.4, 8.6); ls.position.set(li * 3.1, 4.6, -Math.abs(li) * .35); ls.material.opacity = .035; lab.add(ls); lampShafts.push(ls);
	}
	/* dust in the air */
	var DN = mob ? 300 : 900, dp = new Float32Array(DN * 3); for (var di = 0; di < DN; di++) { dp[di * 3] = (Math.random() - .5) * 34 - 2; dp[di * 3 + 1] = Math.random() * 9; dp[di * 3 + 2] = (Math.random() - .5) * 14 + 1; }
	var dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
	var dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xc8d4dc, size: .018, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending })); lab.add(dust);

	var glassVS = 'varying vec3 vN;varying vec3 vW;varying vec2 vU;void main(){vU=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
	var rimFS = 'uniform float heat;varying vec3 vN;varying vec3 vW;varying vec2 vU;void main(){vec3 V=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(vN,V)),4.);float hl=smoothstep(.025,.0,abs(vU.x-.16))*.55+smoothstep(.012,.0,abs(vU.x-.2))*.35+smoothstep(.04,.0,abs(vU.x-.66))*.12;vec3 c=mix(vec3(.7,.85,.9),vec3(1.,.4,.35),heat*.6);gl_FragColor=vec4(c*(f*.9+hl),1.);}';
	var liqFS = 'uniform float heat;uniform float t;uniform float lvl;varying vec3 vN;varying vec3 vW;varying vec2 vU;' + NOISE + 'void main(){if(vU.y>lvl)discard;vec3 V=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(vN,V)),1.4);float n=sn(vec3(vU.x*7.,vU.y*4.-t*.22,t*.08))*.5+.5;float caust=pow(sn(vec3(vU.x*18.,vU.y*10.+t*.4,t*.3))*.5+.5,6.)*.6;vec3 cool=vec3(.006,.05,.048),hot=vec3(.28,.008,.004);vec3 c=mix(cool,hot,heat)*(.5+.8*n)+mix(vec3(.06,.3,.28),vec3(.9,.12,.06),heat)*(f*.3+caust*.35);float surf=smoothstep(lvl-.012,lvl,vU.y);c+=surf*.35;gl_FragColor=vec4(c,.72+.18*f);}';
	var orgVS = 'uniform float t;uniform float seed;uniform float grow;varying vec3 vN;varying vec3 vW;varying float vD;varying vec3 vO;' + NOISE + 'void main(){vec3 p=position;vec3 q=normalize(p);float d=sn(q*(1.4+grow*1.2)+vec3(seed,t*.22,seed*2.))*(.16+grow*.3)+sn(q*6.+vec3(t*.3))*.04*(1.+grow);vD=d;vO=q;p+=normal*d;vec3 e=normalize(p+normal*.001);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
	var orgFS = 'uniform float glow;uniform float t;uniform vec3 L;varying vec3 vN;varying vec3 vW;varying float vD;varying vec3 vO;' + NOISE + 'void main(){vec3 N=normalize(vN+.35*vec3(sn(vO*14.+t*.2),sn(vO*14.+3.),sn(vO*14.+7.)));vec3 V=normalize(cameraPosition-vW);float f=pow(1.-max(dot(N,V),0.),2.5);float dif=max(dot(N,L),0.)*.8+.2;float sss=pow(max(dot(V,-L),0.),2.)*.6;float vein=smoothstep(.45,.5,abs(sn(vO*5.+vec3(t*.05))));vec3 skin=mix(vec3(.2,.13,.12),vec3(.85,.08,.05),glow);vec3 c=skin*dif*(.6+.4*smoothstep(-.2,.3,vD))+vec3(1.,.25,.15)*glow*(sss+vein*.5)+vec3(1.,.6,.5)*f*(.15+glow*.7);vec3 H=normalize(L+V);c+=pow(max(dot(N,H),0.),60.)*.6;gl_FragColor=vec4(c,1.);}';
	var steel = new THREE.MeshStandardMaterial({ color: 0x8a8d88, roughness: .3, metalness: 1, envMapIntensity: .42 }), dark = new THREE.MeshStandardMaterial({ color: 0x1a1b17, roughness: .42, metalness: .9, envMapIntensity: .3 }), redLED = new THREE.MeshBasicMaterial({ color: 0xff2010, toneMapped: false });
	var TK = [], LDIR = V3(.3, 1, .6).normalize();
	for (var ti = 0; ti < 7; ti++) {
		var g = new THREE.Group(), x = (ti - 3) * 3.1; g.position.set(x, 0, -Math.abs(ti - 3) * .35); lab.add(g);
		var base = new THREE.Mesh(new THREE.CylinderGeometry(1.22, 1.38, .8, 64), dark); base.position.y = .4; g.add(base);
		var trim = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, .08, 64), steel); trim.position.y = .78; g.add(trim);
		var ringB = new THREE.Mesh(new THREE.TorusGeometry(1.06, .035, 8, 64), redLED); ringB.rotation.x = Math.PI / 2; ringB.position.y = .84; g.add(ringB);
		var plate = new THREE.Mesh(new THREE.BoxGeometry(1.4, .3, .04), steel); plate.position.set(0, .45, 1.33); g.add(plate);
		var barBg = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .06), new THREE.MeshBasicMaterial({ color: 0x222420 })); barBg.position.set(0, .45, 1.355); g.add(barBg);
		var bar = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .06), redLED); bar.position.set(0, .45, 1.36); g.add(bar);
		var lid = new THREE.Group(); g.add(lid);
		var cap = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.22, .5, 64), dark); cap.position.y = 4.85; lid.add(cap);
		var capT = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.24, .07, 64), steel); capT.position.y = 4.62; lid.add(capT);
		for (var bo = 0; bo < 6; bo++) { var rod = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 3.8, 8), steel); var ba2 = bo / 6 * Math.PI * 2 + .3; rod.position.set(Math.cos(ba2) * 1.12, 2.7, Math.sin(ba2) * 1.12); lid.add(rod); }
		var elec = new THREE.Mesh(new THREE.CylinderGeometry(.05, .015, .7, 12), steel); elec.position.y = 4.3; lid.add(elec);
		var pipe = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, 4.2, 16), steel); pipe.position.set(.5, 7.1, -.3); g.add(pipe);
		var pipe2 = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 4.2, 12), dark); pipe2.position.set(-.45, 7.1, -.2); g.add(pipe2);
		var org = new THREE.Mesh(new THREE.IcosahedronGeometry(.55, mob ? 4 : 5), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, seed: { value: ti * 3.7 }, grow: { value: 0 }, glow: { value: 0 }, L: { value: LDIR } }, vertexShader: orgVS, fragmentShader: orgFS }));
		org.position.y = 2.5; g.add(org);
		var liq = new THREE.Mesh(new THREE.CylinderGeometry(.97, .97, 3.75, 64, 1, true), new THREE.ShaderMaterial({ uniforms: { heat: { value: 0 }, t: { value: 0 }, lvl: { value: .93 } }, vertexShader: glassVS, fragmentShader: liqFS, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
		liq.position.y = 2.7; liq.renderOrder = 2; g.add(liq);
		var glassG = new THREE.Group(); glassG.position.y = 2.7; lid.add(glassG);
		var glass = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 3.8, 72, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .03, transparent: true, opacity: .07, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.1, side: THREE.DoubleSide, depthWrite: false }));
		glass.renderOrder = 3; glassG.add(glass);
		var rim = new THREE.Mesh(glass.geometry, new THREE.ShaderMaterial({ uniforms: { heat: { value: 0 } }, vertexShader: glassVS, fragmentShader: rimFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide }));
		rim.renderOrder = 4; glassG.add(rim);
		var NB = 30, bp = new Float32Array(NB * 3), bs = []; for (var bi = 0; bi < NB; bi++) { var ba = Math.random() * 6.28, br = Math.random() * .85; bp[bi * 3] = Math.cos(ba) * br; bp[bi * 3 + 1] = .9 + Math.random() * 3.4; bp[bi * 3 + 2] = Math.sin(ba) * br; bs.push(.2 + Math.random() * .5); }
		var bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
		var bub = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xd8f4ee, size: .05, transparent: true, opacity: .6, depthWrite: false })); bub.renderOrder = 2; g.add(bub);
		var ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(new Float32Array(22 * 3), 3));
		var arc = new THREE.Line(ag, new THREE.LineBasicMaterial({ color: 0xfff0ea, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); arc.renderOrder = 5; g.add(arc);
		var halo = spr(glowTex([[0, 'rgba(255,140,120,1)'], [.25, 'rgba(255,20,0,.4)'], [1, 'rgba(255,0,0,0)']]), 3); halo.position.y = 2.5; halo.renderOrder = 5; g.add(halo);
		TK.push({ g: g, lid: lid, org: org, liq: liq, glassG: glassG, rim: rim, bub: bub, bs: bs, arc: arc, halo: halo, bar: bar, x: x, z: g.position.z, open: 0 });
	}

	/* the rocket on its pad, with a gantry, under the hatch */
	var ROCK = new THREE.Group(); ROCK.position.set(RX, .35, RZ); lab.add(ROCK);
	var hullT = canvasTex(512, 1024, function (g, w, h) { g.fillStyle = '#ecebe6'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.05)'; for (var i = 0; i < 40; i++) g.fillRect(0, i * 26, w, 1); g.fillStyle = '#0d0e0b'; g.fillRect(0, h * .08, w, h * .05); g.fillRect(0, h * .55, w, h * .025); g.fillStyle = '#ff1a0a'; g.fillRect(0, h * .9, w, h * .02); g.save(); g.translate(w * .3, h * .5); g.rotate(-Math.PI / 2); g.font = '700 64px Inter Tight, Arial Black, sans-serif'; g.fillStyle = '#0d0e0b'; g.fillText('FRSHLABS', -160, 20); g.restore(); g.save(); g.translate(w * .8, h * .5); g.rotate(-Math.PI / 2); g.font = '500 26px monospace'; g.fillStyle = '#ff1a0a'; g.fillText('EXP-001 · PAYLOAD 7', -150, 10); g.restore(); });
	var hull = new THREE.MeshStandardMaterial({ map: hullT, roughness: .38, metalness: .15, envMapIntensity: 1 });
	var prof = [V3(0, 0, 0), V3(.62, 0, 0), V3(.66, .3, 0), V3(.66, 5.2, 0), V3(.6, 5.9, 0), V3(.42, 6.6, 0), V3(.2, 7.05, 0), V3(0, 7.25, 0)].map(function (v) { return new THREE.Vector2(v.x, v.y); });
	var body = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), hull); body.position.y = .6; ROCK.add(body);
	var bell = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.18, 0), new THREE.Vector2(.26, -.2), new THREE.Vector2(.44, -.62), new THREE.Vector2(.48, -.7)], 48), new THREE.MeshStandardMaterial({ color: 0x3a3632, roughness: .3, metalness: 1, side: THREE.DoubleSide, envMapIntensity: 1 })); bell.position.y = .62; ROCK.add(bell);
	for (var fi = 0; fi < 4; fi++) { var fin = new THREE.Mesh(new THREE.BoxGeometry(.06, 1.2, .7), new THREE.MeshStandardMaterial({ color: 0xff1a0a, roughness: .45, metalness: .2 })); var fa = fi * Math.PI / 2 + Math.PI / 4; fin.position.set(Math.cos(fa) * .82, 1.15, Math.sin(fa) * .82); fin.rotation.y = -fa; ROCK.add(fin); }
	var pad = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, .35, 64), dark); pad.position.set(RX, .17, RZ); lab.add(pad);
	var gant = new THREE.Group(); gant.position.set(RX + 1.9, 0, RZ - .9); lab.add(gant);
	var gm = new THREE.MeshStandardMaterial({ color: 0x3b3d37, roughness: .5, metalness: .9 });
	[[-.35, -.35], [.35, -.35], [-.35, .35], [.35, .35]].forEach(function (q) { var c = new THREE.Mesh(new THREE.BoxGeometry(.08, 8.6, .08), gm); c.position.set(q[0], 4.3, q[1]); gant.add(c); });
	for (var gi = 0; gi < 14; gi++) { var cb = new THREE.Mesh(new THREE.BoxGeometry(.75, .05, .05), gm); cb.position.set(0, gi * .62 + .3, -.35); cb.rotation.z = gi % 2 ? .65 : -.65; gant.add(cb); var cb2 = cb.clone(); cb2.position.z = .35; gant.add(cb2); var lt2 = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), redLED); lt2.position.set(.4, gi * .62 + .3, .4); if (gi % 3 === 0) gant.add(lt2); }
	var arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, .12, .3), gm); arm.position.set(-.9, 5.6, .9); gant.add(arm);
	var flameVS = 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
	var flameFS = 'uniform float t;uniform float k;varying vec2 vU;' + NOISE + 'void main(){float y=1.-vU.y;float n=sn(vec3(vU.x*8.,y*6.-t*14.,t))*.5+.5;float core=smoothstep(.0,.6,1.-y)*(.6+.6*n);vec3 c=mix(vec3(1.,.95,.85),vec3(1.,.42,.1),smoothstep(.0,.5,y));c=mix(c,vec3(.6,.1,.05),smoothstep(.5,1.,y));gl_FragColor=vec4(c*2.2,core*k*(1.-smoothstep(.75,1.,y)));}';
	var flame = new THREE.Mesh(new THREE.ConeGeometry(.5, 3.4, 32, 1, true), new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: flameVS, fragmentShader: flameFS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
	flame.rotation.x = Math.PI; flame.position.y = -1.75; ROCK.add(flame);
	var smokeT = canvasTex(128, 128, function (g, w, h) { for (var i = 0; i < 60; i++) { var x = 64 + (Math.random() - .5) * 60, y = 64 + (Math.random() - .5) * 60, r = 14 + Math.random() * 30, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
	var SMK = [], SN = mob ? 70 : 160;
	for (var si = 0; si < SN; si++) { var m = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: 0x9a9a96, transparent: true, opacity: 0, depthWrite: false })); m.material.rotation = Math.random() * 6.28; lab.add(m); SMK.push({ m: m, a: Math.random() * Math.PI * 2, sp: .6 + Math.random(), ph: Math.random(), up: Math.random() }); }

	/* gloved hands at work (MIT hand model), lab-coat sleeves, a probe */
	var HANDS = { ok: false, L: null, R: null }, glove = new THREE.MeshPhysicalMaterial({ color: 0x0c0d10, roughness: .42, metalness: 0, clearcoat: .35, clearcoatRoughness: .4, envMapIntensity: .3, skinning: true }),
		coat = new THREE.MeshStandardMaterial({ color: 0x8e8d87, roughness: .95, metalness: 0 }),
		probe = new THREE.Group(), probeTip = spr(glowTex([[0, 'rgba(255,255,255,1)'], [.2, 'rgba(255,60,40,.9)'], [1, 'rgba(255,0,0,0)']]), .5),
		beamG = new THREE.BufferGeometry(); beamG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
	var pb = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, .9, 16), steel); pb.rotation.x = Math.PI / 2; probe.add(pb);
	var pgrip = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .4, 16), dark); pgrip.rotation.x = Math.PI / 2; pgrip.position.z = -.15; probe.add(pgrip);
	probeTip.position.z = .47; probe.add(probeTip); probe.visible = false; lab.add(probe);
	var beam = new THREE.Line(beamG, new THREE.LineBasicMaterial({ color: 0xff3020, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, toneMapped: false })); lab.add(beam);
	var spark = spr(glowTex([[0, 'rgba(255,255,255,1)'], [.15, 'rgba(255,120,80,.8)'], [1, 'rgba(255,0,0,0)']]), .9); lab.add(spark);
	function mkHand(url, right) {
		if (!THREE.GLTFLoader || !url) return;
		new THREE.GLTFLoader().load(url, function (gt) {
			var root = gt.scene, J = {}, mesh = null;
			root.traverse(function (o) { if (o.isSkinnedMesh) { mesh = o; o.material = glove; o.frustumCulled = false; } if (o.isBone || o.type === 'Object3D' || o.type === 'Bone') J[o.name] = o; });
			if (!mesh) return;
			var bind = {}; Object.keys(J).forEach(function (n) { bind[n] = J[n].quaternion.clone(); });
			root.updateMatrixWorld(true);
			var wp = function (n) { return J[n].getWorldPosition(new THREE.Vector3()); };
			var fwd = wp('middle-finger-phalanx-proximal').sub(wp('wrist')).normalize(), across = wp('pinky-finger-phalanx-proximal').sub(wp('index-finger-phalanx-proximal')).normalize();
			var up = new THREE.Vector3().crossVectors(fwd, across).normalize(); across.crossVectors(up, fwd).normalize();
			if (!right) up.negate();
			var basis = new THREE.Matrix4().makeBasis(across, up, fwd), inv = new THREE.Quaternion().setFromRotationMatrix(basis).invert();
			var wr = wp('wrist');
			var inner = new THREE.Group(); inner.add(root); root.position.copy(wr).negate(); inner.quaternion.copy(inv); root.position.applyQuaternion(new THREE.Quaternion());
			var holder = new THREE.Group(); holder.add(inner); inner.position.set(0, 0, 0);
			var off = new THREE.Group(); off.add(root); root.position.copy(wr).negate(); inner.remove(root); inner.add(off);
			var pivot = new THREE.Group(); pivot.add(holder); holder.scale.setScalar(4.6);
			var sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.15, .19, 3.2, 24, 1, true), coat); sleeve.rotation.x = Math.PI / 2; sleeve.position.z = -1.8; pivot.add(sleeve);
			var cuff = new THREE.Mesh(new THREE.TorusGeometry(.15, .03, 10, 24), coat); cuff.position.z = -.22; pivot.add(cuff);
			var wrist = new THREE.Mesh(new THREE.CylinderGeometry(.11, .145, .3, 20), glove); wrist.rotation.x = Math.PI / 2; wrist.position.z = -.1; pivot.add(wrist);
			pivot.visible = false; lab.add(pivot);
			HANDS[right ? 'R' : 'L'] = { pivot: pivot, J: J, bind: bind, right: right, root: root };
			HANDS.ok = !!(HANDS.L && HANDS.R);
		});
	}
	var MOD = (window.FLAB && FLAB.models) || '';
	mkHand((window.FLAB && FLAB.handL) || (MOD && MOD + 'left.glb'), false);
	mkHand((window.FLAB && FLAB.handR) || (MOD && MOD + 'right.glb'), true);
	var qx = new THREE.Quaternion(), AX = V3(1, 0, 0), FING = ['index-finger', 'middle-finger', 'ring-finger', 'pinky-finger'], SEG = ['phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal'];
	function pose(H, curls, thumb) {
		FING.forEach(function (f, i) { SEG.forEach(function (sg, j) { var n = f + '-' + sg, b = H.J[n]; if (!b) return; qx.setFromAxisAngle(AX, -curls[i] * (j ? 1.05 : .8)); b.quaternion.copy(H.bind[n]).multiply(qx); }); });
		['thumb-phalanx-proximal', 'thumb-phalanx-distal'].forEach(function (n, j) { var b = H.J[n]; if (!b) return; qx.setFromAxisAngle(AX, -thumb * (j ? .9 : .6)); b.quaternion.copy(H.bind[n]).multiply(qx); });
	}

	/* camera keyframes through the lab: [sp, position, look] */
	var KEYS = [
		[0, V3(9.5, 4.4, 12.5), V3(-3.5, 2.4, -1.5)], [.12, V3(8, 4, 10.5), V3(-3, 2.4, -1)], [.24, V3(3.4, 3.3, 6.8), V3(-.4, 2.6, 0)], [.305, V3(2.6, 3.4, 6.3), V3(-.6, 2.5, 0)],
		[.37, V3(.4, 4.2, 5.4), V3(-2.4, 3, .1)], [.43, V3(-3.1, 4.2, 5.4), V3(-5.8, 3, -.2)], [.462, V3(-6, 3.1, 7.6), V3(-11, 3.6, -1)],
		[.485, V3(-7.6, 1.9, 8.8), V3(RX, 4.2, RZ)], [.5, V3(-8.6, 1.5, 8.6), V3(RX, 6, RZ)], [.515, V3(-9.4, 2.2, 8.2), V3(RX, 16, RZ)]];
	if (mob) KEYS.forEach(function (k) { k[1].z += 5.5; k[1].y += 1.2; k[1].x = k[1].x * .8 + k[2].x * .2; });
	var KC = new THREE.CatmullRomCurve3(KEYS.map(function (k) { return k[1]; })), KL = new THREE.CatmullRomCurve3(KEYS.map(function (k) { return k[2]; }));
	function keyU(v) { for (var i = 0; i < KEYS.length - 1; i++) if (v <= KEYS[i + 1][0]) return (i + cl((v - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0]))) / (KEYS.length - 1); return 1; }

	/* post: bloom for the glow, everything tone-mapped */
	var comp = null, rp = null, bloom = null;
	if (THREE.EffectComposer && THREE.UnrealBloomPass) {
		comp = new THREE.EffectComposer(gl); rp = new THREE.RenderPass(lab, cam); comp.addPass(rp);
		bloom = new THREE.UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .75, .55, .82); comp.addPass(bloom);
		var outPass = new THREE.ShaderPass({ uniforms: { tDiffuse: { value: null }, exposure: { value: .92 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
			fragmentShader: 'uniform sampler2D tDiffuse;uniform float exposure;varying vec2 vUv;vec3 aces(vec3 x){x*=exposure*.6;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 d=vUv-.5;float vig=1.-dot(d,d)*.55;gl_FragColor=vec4(srgb(aces(c.rgb))*vig,1.);}' });
		comp.addPass(outPass);
	}

	/* ---------- ORBIT: launch pads, rockets and orbits on Earth ---------- */
	var D0 = V3(-.3, .39, .87).normalize(), TX = new THREE.Vector3().crossVectors(Y, D0).normalize(), TY = new THREE.Vector3().crossVectors(D0, TX).normalize(),
		hotT = glowTex([[0, 'rgba(255,255,255,1)'], [.12, 'rgba(255,190,170,1)'], [.35, 'rgba(255,40,20,.55)'], [1, 'rgba(255,0,0,0)']]),
		redT = glowTex([[0, 'rgba(255,120,100,1)'], [.3, 'rgba(255,0,0,.5)'], [1, 'rgba(255,0,0,0)']]),
		RED = 0xff2010, SPEC = [], t0 = performance.now(), OFF = [[0, 0], [-.42, .2], [.4, .26], [-.2, -.36], [.3, -.3], [-.55, -.16], [.08, .46]];
	OFF.forEach(function (o, i) {
		var S = D0.clone().addScaledVector(TX, o[0] * .04).addScaledVector(TY, o[1] * .04).normalize(), o2 = { S: S }, w = new THREE.Vector3(), k;
		o2.glow = spr(redT, i ? .01 : 1.6); o2.glow.position.copy(S).multiplyScalar(10.12); G.add(o2.glow);
		var N = new THREE.Vector3().crossVectors(S, V3(Math.sin(i * 1.7), 1, Math.cos(i * 1.3)).normalize()).normalize(), U = new THREE.Vector3().crossVectors(N, S).normalize(), R0 = 13.2 + i * 1.05, NP = 90, ap = new Float32Array(NP * 3);
		o2.at = function (u, out) { var th = Math.pow(u, 1.5) * Math.PI * .5, r = 10.05 + (R0 - 10.05) * Math.sqrt(u); return out.copy(S).multiplyScalar(Math.cos(th)).addScaledVector(U, Math.sin(th)).multiplyScalar(r); };
		o2.orb = function (th, out) { return out.copy(S).multiplyScalar(Math.cos(th)).addScaledVector(U, Math.sin(th)).multiplyScalar(R0); };
		for (k = 0; k < NP; k++) { o2.at(k / (NP - 1), w); ap[k * 3] = w.x; ap[k * 3 + 1] = w.y; ap[k * 3 + 2] = w.z; }
		var ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(ap, 3)); ag.setDrawRange(0, 0);
		o2.asc = new THREE.Line(ag, new THREE.LineBasicMaterial({ color: 0xff4630, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); G.add(o2.asc); o2.NP = NP;
		var op = new Float32Array(129 * 3); for (k = 0; k <= 128; k++) { o2.orb(k / 128 * Math.PI * 2, w); op[k * 3] = w.x; op[k * 3 + 1] = w.y; op[k * 3 + 2] = w.z; }
		var og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.BufferAttribute(op, 3));
		o2.orbit = new THREE.Line(og, new THREE.LineBasicMaterial({ color: RED, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); G.add(o2.orbit);
		o2.rk = spr(hotT, 1.3); G.add(o2.rk);
		SPEC.push(o2);
	});
	var path = new THREE.CatmullRomCurve3([V3(-2.2, 5.6, 12.2), V3(-1, 7.5, 15), V3(3, 11, 21), V3(9, 15, 28), V3(7, 14, 42), V3(6, 12, 54), V3(6, 12, 55)]);
	var look = new THREE.CatmullRomCurve3([V3(-7, 10, 6), V3(-6.5, 9, 4), V3(-6, 8, 2), V3(-7, 8, 0), V3(-10, 3, 0), V3(-12, 0, 0), V3(-12, 0, 0)]);
	if (mob) { path.points.forEach(function (p, i) { if (i > 1) p.multiplyScalar(1.25); }); look.points.forEach(function (p) { p.x *= .45; }); }

	var FLASH = sec.querySelector('.gxflash');
	var mx = 0, my = 0, tx = 0, ty = 0;
	addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
	function resize() { var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); if (comp) { comp.setSize(w, h); } cam.aspect = w / h; cam.updateProjectionMatrix(); }
	resize(); addEventListener('resize', resize);
	var lookAt = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), CUT = .515, hx = new THREE.Vector3(-2, 2.5, 0), hxS = new THREE.Vector3(), lastT = 0;
	function draw(sc) { if (comp) { rp.scene = sc; comp.render(); } else gl.render(sc, cam); }
	(function L(now) {
		var r = sec.getBoundingClientRect(), vr = vp.getBoundingClientRect ? vp.getBoundingClientRect() : { top: 0 },
			P = cl((vr.top - r.top) / Math.max(1, sec.offsetHeight - vp.clientHeight));
		sp += (P - sp) * (reduce ? 1 : .07);
		var vis = r.bottom > vr.top - 50 && r.top < vr.top + vp.clientHeight + 50, t = (now - t0) / 1000, dt = Math.min(.05, t - lastT); lastT = t;
		if (vis) {
			hud(sp, P);
			var dis = ST(sp, 0), dev = ST(sp, 1), lau = ST(sp, 2), gro = ST(sp, 3);
			mx += (tx - mx) * .04; my += (ty - my) * .04;
			if (FLASH) FLASH.style.opacity = Math.max(0, 1 - Math.abs(sp - CUT) / .02);
			if (cv.clientWidth !== gl.domElement.width / gl.getPixelRatio()) resize();
			if (sp < CUT) {
				var u = keyU(sp); KC.getPoint(u, cam.position); KL.getPoint(u, lookAt);
				var shake = cl((sp - .482) / .01) * (1 - cl((sp - .512) / .004)) * .05;
				cam.position.x += mx * .7 + (Math.random() - .5) * shake; cam.position.y -= my * .45 - (Math.random() - .5) * shake; cam.lookAt(lookAt);
				if (cam.fov !== 46) { cam.fov = 46; cam.updateProjectionMatrix(); }
				if (bloom) { bloom.strength = .7 + cl((sp - .48) / .02) * .5; bloom.threshold = .82; }
				var open = ease(cl((sp - .455) / .025)), load = cl((sp - .455) / .025), ign = cl((sp - .48) / .006), lift = Math.pow(cl((sp - .487) / .028), 2.2);
				hatchL.position.x = RX - 2 - open * 4.2; hatchR.position.x = RX + 2 + open * 4.2;
				sunShaft.material.opacity = open * .5; sky.intensity = open * 4;
				ROCK.position.y = .35 + lift * 16; flame.material.uniforms.t.value = t; flame.material.uniforms.k.value = ign; flame.scale.set(1 + lift * .3, 1 + ign * .4 + lift * 1.5 + Math.sin(t * 40) * .05, 1 + lift * .3);
				fire.intensity = ign * (14 + Math.random() * 8); fire.position.y = ROCK.position.y + .2;
				SMK.forEach(function (s, i) {
					if (ign <= 0) { s.m.material.opacity = 0; return; }
					var age = ((t * .35 * s.sp + s.ph) % 1), out = 1.2 + age * (8 + s.up * 5) * (.4 + ign * .6), y = .4 + age * (s.up < .3 ? 5 * s.up : .6) + (s.up > .8 ? age * lift * 6 : 0);
					s.m.position.set(RX + Math.cos(s.a) * out, y, RZ + Math.sin(s.a) * out * .8 + 1);
					s.m.scale.setScalar(1.4 + age * 4.5); s.m.material.opacity = ign * .55 * (1 - age) * cl(age * 6);
					s.m.material.color.setRGB(.55 + .45 * (1 - age) * ign, .5 + .25 * (1 - age) * ign, .46);
				});
				var ri = 0, rd = 1e9; TK.forEach(function (k, i) { var d = Math.abs(k.x - lookAt.x); if (d < rd) { rd = d; ri = i; } });
				var hon = cl((sp - .31) / .03) * (1 - cl((sp - .445) / .02));
				var zi = -1;
				TK.forEach(function (k, i) {
					var ch = cl(dis * 7.4 - i * .95 - .2), live = ch > 0, gr = ease(cl(dev * 1.25 - (i < 3 ? 3 - i : i - 3) * .08 - .02)), out = ease(cl(load * 1.6 - Math.abs(i - 0) * .08));
					k.open += ((i === ri && hon > .5 ? 1 : 0) - k.open) * .06;
					var un = k.org.material.uniforms; un.t.value = t + i; un.grow.value = gr; un.glow.value = live ? .4 + .6 * Math.max(gr, ch * .8) : .06;
					var sc = (.42 + gr * .8) * (1 - out * .75) + (live ? .04 * Math.sin(t * 7 + i) * (1 - gr) : 0);
					k.org.scale.setScalar(sc);
					var hy = 2.5 + Math.sin(t * .8 + i) * .07 + k.open * .55;
					if (out > 0) {
						var px = k.x + (RX - k.x) * out, py = hy + Math.sin(out * Math.PI) * 4 + (6.6 - hy) * out, pz = k.z + (RZ + .7 - k.z) * out;
						k.org.position.set(px - k.x, py, pz - k.z);
					} else k.org.position.set(0, hy, 0);
					k.liq.material.uniforms.heat.value = cl(ch * .55 + gr * .45); k.liq.material.uniforms.t.value = t; k.liq.material.uniforms.lvl.value = .93 - Math.max(out * .9, k.open * .86);
					k.rim.material.uniforms.heat.value = ch;
					k.lid.position.y = Math.max(k.open * 2.4, out * 4.6);
					k.halo.material.opacity = live ? (.3 + gr * .5 + k.open * .3) * (1 - out) : 0; k.halo.position.copy(k.org.position); k.halo.scale.setScalar(2.2 + gr * 2);
					k.bar.scale.x = Math.max(.001, gr); k.bar.position.x = -.6 + .6 * gr;
					var bp = k.bub.geometry.attributes.position; for (var b = 0; b < bp.count; b++) { var yy = bp.getY(b) + k.bs[b] * dt * (.6 + gr * 1.6 + ch * 1.2); if (yy > 4.4) yy = .9; bp.setY(b, yy); } bp.needsUpdate = true;
					k.bub.material.opacity = .6 * (1 - out) * (1 - k.open);
					var fl = live && ch < 1 ? 1 : (dis > 0 && dev < .05 && Math.random() < .03 ? 1 : 0);
					if (fl) {
						var ap = k.arc.geometry.attributes.position, top = 4.1 + k.lid.position.y, bot = k.org.position.y + .35;
						for (var a = 0; a < 22; a++) { var f = a / 21, j = a && a < 21 ? .26 * Math.sin(f * Math.PI) : 0; ap.setXYZ(a, (Math.random() - .5) * j, top + (bot - top) * f, (Math.random() - .5) * j); } ap.needsUpdate = true;
						k.arc.material.opacity = .7 + Math.random() * .3; if (ch < 1) zi = i;
					} else k.arc.material.opacity *= .7;
				});
				if (zi >= 0) { zap.position.set(TK[zi].x, 3.6, TK[zi].z + 1); zap.intensity = 4 + Math.random() * 5; } else zap.intensity *= .85;
				lampShafts.forEach(function (ls, i) { ls.material.opacity = .03 + (TK[i].org.material.uniforms.glow.value > .3 ? .015 : 0); });
				/* hands */
				if (HANDS.ok) {
					var T = TK[ri], tgt = tmp.set(T.x, 2.5 + T.open * .55, T.z); hx.lerp(tgt, .06); hxS.copy(hx);
					var vis2 = hon > .01; HANDS.L.pivot.visible = HANDS.R.pivot.visible = probe.visible = vis2;
					if (vis2) {
						var enter = ease(hon), wob = Math.sin(t * 1.7) * .04, work = Math.sin(t * 2.6);
						var Rp = HANDS.R.pivot, Lp = HANDS.L.pivot, toward = tmp2.copy(cam.position).sub(hxS).setY(0).normalize(), side = new THREE.Vector3(-toward.z, 0, toward.x);
						Rp.position.copy(hxS).addScaledVector(toward, .85 + (1 - enter) * 3).addScaledVector(side, .55).add(V3(0, .3 + wob - (1 - enter) * 2, 0));
						Lp.position.copy(hxS).addScaledVector(toward, .8 + (1 - enter) * 3).addScaledVector(side, -.6).add(V3(0, -.05 - wob - (1 - enter) * 2, 0));
						Rp.lookAt(hxS.x + work * .05, hxS.y + .1, hxS.z); Lp.lookAt(hxS.x, hxS.y - .15, hxS.z);
						Rp.rotateZ(-1.1); Lp.rotateZ(1.2);
						pose(HANDS.R, [.75 + work * .08, 1.05, 1.15, 1.2], .55 + work * .1);
						pose(HANDS.L, [.55 + Math.sin(t * 1.3) * .15, .65 + Math.sin(t * 1.3 + .4) * .15, .75, .8], .35);
						HANDS.R.pivot.updateMatrixWorld(true);
						var ti2 = HANDS.R.J['thumb-tip'].getWorldPosition(new THREE.Vector3()), ii2 = HANDS.R.J['index-finger-tip'].getWorldPosition(new THREE.Vector3());
						probe.position.copy(ti2).add(ii2).multiplyScalar(.5); probe.lookAt(hxS); probe.translateZ(.25);
						var tipW = probeTip.getWorldPosition(new THREE.Vector3()), zapOn = (Math.sin(t * 5) > .2) ? 1 : 0;
						var bpos = beam.geometry.attributes.position; bpos.setXYZ(0, tipW.x, tipW.y, tipW.z); bpos.setXYZ(1, hxS.x, hxS.y - .2, hxS.z); bpos.needsUpdate = true;
						beam.material.opacity = zapOn * enter * .9; spark.position.set(hxS.x, hxS.y - .2, hxS.z).lerp(tipW, .55); spark.position.copy(tmp.set(hxS.x, hxS.y - .2, hxS.z).addScaledVector(tmp2.copy(tipW).sub(tmp).normalize(), .5)); spark.material.opacity = zapOn * enter * (.6 + Math.random() * .4);
						probeTip.material.opacity = enter;
					} else { beam.material.opacity = 0; spark.material.opacity = 0; }
				}
				var dpos = dust.geometry.attributes.position; for (var q = 0; q < dpos.count; q += 3) dpos.setY(q, (dpos.getY(q) + dt * .05) % 9); dpos.needsUpdate = true;
				draw(lab);
			} else {
				var k2 = cl((sp - CUT) / (.9 - CUT));
				path.getPoint(k2, cam.position); look.getPoint(k2, lookAt);
				cam.position.x += mx * 1.6; cam.position.y -= my * 1.2; cam.lookAt(lookAt);
				if (cam.fov !== 50) { cam.fov = 50; cam.updateProjectionMatrix(); }
				if (bloom) { bloom.strength = .55; bloom.threshold = .7; }
				G.rotation.y = t * .004; clouds.rotation.y = t * .003; clouds.material.uniforms.t.value = t;
				earth.material.uniforms.grow.value = ease(gro);
				var lr = cl((sp - CUT) / (.675 - CUT));
				SPEC.forEach(function (o, i) {
					var lt = ease(cl(lr * 1.3 - i * .05)), gone = lt >= .999;
					o.glow.material.opacity = (1 - lt) * (.75 + .25 * Math.sin(t * 3 + i));
					o.asc.geometry.setDrawRange(0, lt > 0 ? Math.floor(lt * (o.NP - 1)) + 1 : 0); o.asc.material.opacity = .95 * (1 - cl(gro * 1.4));
					o.orbit.material.opacity = cl(gro * 2) * .55;
					if (lt > 0 && !gone) { o.at(lt, o.rk.position); o.rk.material.opacity = 1; o.rk.scale.setScalar(i ? 1.1 : 1.8); }
					else if (gone) { o.orb(Math.PI * .5 + (t * .25 + i) * (.6 + i * .05) * cl(gro * 3 + .1) + gro * 1.2, o.rk.position); o.rk.material.opacity = 1; o.rk.scale.setScalar(1.2 + gro * .6); }
					else o.rk.material.opacity = 0;
				});
				var ga = cl((sp - .62) / .2);
				galaxy.children.forEach(function (c) { c.material.opacity = (c.isPoints ? .7 : .6) * ga; }); galaxy.visible = ga > 0; galaxy.rotation.y = t * .01;
				draw(scene);
			}
		}
		requestAnimationFrame(L);
	})(performance.now());
})();
