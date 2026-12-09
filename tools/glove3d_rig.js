/* glove rig: pose the open MIT hand into the pointing glove and add a latex cuff */
export function buildGlove(T, gltf, P = {}) {
	const root = gltf.scene, B = n => root.getObjectByName(n);
	const CH = {};
	for (const f of ['index-finger', 'middle-finger', 'ring-finger', 'pinky-finger']) CH[f] = ['metacarpal', 'phalanx-proximal', 'phalanx-intermediate', 'phalanx-distal', 'tip'].map(x => B(f + '-' + x));
	CH.thumb = ['metacarpal', 'phalanx-proximal', 'phalanx-distal', 'tip'].map(x => B('thumb-' + x));
	const bend = (ch, k, ax, ang) => {
		const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(...ax).normalize(), ang), pv = ch[k].position.clone();
		for (let j = k; j < ch.length; j++) { const o = ch[j]; o.position.sub(pv).applyQuaternion(q).add(pv); o.quaternion.premultiply(q); }
	};
	/* palm normal from the knuckle line and the wrist; each finger bends about the axis across it, toward the palm */
	const W0 = B('wrist').position, iM = CH['index-finger'][1].position, pM = CH['pinky-finger'][1].position;
	const pn = new T.Vector3().crossVectors(iM.clone().sub(W0), pM.clone().sub(W0)).normalize().multiplyScalar(P.ps ?? -1);
	const axOf = (ch, k) => { const d = ch[k + 1].position.clone().sub(ch[k].position).normalize(); return new T.Vector3().crossVectors(d, pn).normalize().toArray(); };
	for (const f of ['middle-finger', 'ring-finger', 'pinky-finger']) { const ch = CH[f]; bend(ch, 1, axOf(ch, 1), P.a ?? 1.5); bend(ch, 2, axOf(ch, 2), P.b ?? 1.75); bend(ch, 3, axOf(ch, 3), P.c ?? 0.9); }
	window.__pn = pn.toArray();
	bend(CH['index-finger'], 1, [0, 0, -1], P.ib ?? 0.06);
	{
		const sv = CH['index-finger'][1].position.clone().sub(CH['pinky-finger'][1].position).normalize();
		const o = P.to || [0.6, 0.012, 0.0];
		const tg = CH['middle-finger'][P.tj ?? 2].position.clone().addScaledVector(sv, o[0] * 0.02).addScaledVector(pn, o[1]).addScaledVector(CH['index-finger'][4].position.clone().sub(CH['index-finger'][1].position).normalize(), o[2]);
		const m = CH.thumb[0].position, tp = CH.thumb[3].position.clone();
		const q = new T.Quaternion().setFromUnitVectors(tp.clone().sub(m).normalize(), tg.clone().sub(m).normalize()), pv = m.clone();
		for (const o of CH.thumb) { o.position.sub(pv).applyQuaternion(q).add(pv); o.quaternion.premultiply(q); }
	}
	root.updateMatrixWorld(true);
	const mat = new T.MeshPhysicalMaterial({ color: 0xf1f2f4, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.2, sheen: 0.4, sheenRoughness: 0.4, sheenColor: 0xffffff });
	let skin;
	root.traverse(o => { if (o.isSkinnedMesh) { skin = o; o.material = mat; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
	/* cuff: a thin latex sleeve past the wrist with a rolled lip */
	const C = new T.Vector3(0.0304, 0, 0.0102), rx = 0.0118, rz = 0.0268;
	const pts = [];
	for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new T.Vector2(1.06 + 0.24 * t * t, 0.064 + 0.058 * t)); }
	const lg = new T.LatheGeometry(pts, 48);
	lg.scale(rx, 1, rz);
	const cm = new T.MeshPhysicalMaterial({ color: 0xf1f2f4, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: 0.2, sheen: 0.4, sheenRoughness: 0.4, sheenColor: 0xffffff, side: T.DoubleSide });
	const cuff = new T.Mesh(lg, cm); cuff.position.copy(C); cuff.castShadow = cuff.receiveShadow = true;
	const lip = new T.Mesh(new T.TorusGeometry(1, 0.055, 12, 48), mat);
	lip.rotation.x = Math.PI / 2; lip.scale.set(rx * 1.3, rz * 1.3, rx * 1.3 * 1.15); lip.position.set(C.x, 0.122, C.z);
	const g = new T.Group(); g.add(root, cuff, lip);
	const tip = new T.Vector3(); CH['index-finger'][4].getWorldPosition(tip);
	return { group: g, tip, CH, skin };
}
