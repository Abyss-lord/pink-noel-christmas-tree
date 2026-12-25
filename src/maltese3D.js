import * as THREE from 'three';

/**
 * 3D 盲盒潮玩质感线条小狗（马尔济斯小白狗 4 款 & 小金毛 4 款，共 8 款）
 * - 奶油软胶/陶瓷微光泽材质 (MeshPhysicalMaterial) + 蓬松圆润体积感
 *
 * 小白狗 (偶数 0, 2, 4, 6):
 *   0: 叼着 3D 立体鲷鱼烧的蓬松小白狗
 *   2: 戴樱花粉绒球圣诞帽的蓬松小白狗
 *   4: 戴粉色蝴蝶结、捧着果冻小爱心的蓬松小白狗
 *   6: 钻进粉红白毛边圣诞袜里探头的蓬松小白狗
 *
 * 小金毛 (奇数 1, 3, 5, 7):
 *   1: 穿过半透明果冻粉红 3D 爱心的开心小金毛
 *   3: 抱着粉金丝带小礼物的开心小金毛
 *   5: 戴立体圣诞麋鹿角发箍 + 粉红围巾的开心小金毛
 *   7: 戴圣诞帽、捧着发光小金星的开心小金毛
 */

let shared = null;

function getShared() {
  if (shared) return shared;

  const whiteFurMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff9fc,
    roughness: 0.42,
    metalness: 0.02,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
  });

  const goldenFurMat = new THREE.MeshPhysicalMaterial({
    color: 0xead1a3,
    roughness: 0.44,
    metalness: 0.02,
    clearcoat: 0.22,
    clearcoatRoughness: 0.38,
  });

  const goldenEarMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2c38d,
    roughness: 0.46,
    metalness: 0.02,
    clearcoat: 0.2,
  });

  const darkFeatureMat = new THREE.MeshStandardMaterial({
    color: 0x1b151a,
    roughness: 0.18,
    metalness: 0.12,
  });

  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xff8cb8,
    roughness: 0.55,
    emissive: 0xff5c9a,
    emissiveIntensity: 0.18,
  });

  const tongueMat = new THREE.MeshStandardMaterial({
    color: 0xd94862,
    roughness: 0.35,
  });

  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xff6b8b,
    roughness: 0.32,
    emissive: 0x80203a,
    emissiveIntensity: 0.25,
  });

  const taiyakiMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4c274,
    roughness: 0.48,
    clearcoat: 0.15,
  });

  const taiyakiCrustMat = new THREE.MeshStandardMaterial({
    color: 0x7c4a2d,
    roughness: 0.6,
  });

  const antlerMat = new THREE.MeshStandardMaterial({
    color: 0x9c6438,
    roughness: 0.52,
    metalness: 0.05,
  });

  const jellyHeartMat = new THREE.MeshPhysicalMaterial({
    color: 0xff9ec7,
    emissive: 0xff5c9e,
    emissiveIntensity: 0.28,
    roughness: 0.14,
    metalness: 0.05,
    transmission: 0.42,
    transparent: true,
    opacity: 0.8,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });

  const pinkHatMat = new THREE.MeshPhysicalMaterial({
    color: 0xff6ba3,
    emissive: 0x7a1c44,
    emissiveIntensity: 0.22,
    roughness: 0.4,
    clearcoat: 0.2,
  });

  const stockingMat = new THREE.MeshPhysicalMaterial({
    color: 0xff5e93,
    emissive: 0x6b1434,
    emissiveIntensity: 0.2,
    roughness: 0.45,
    clearcoat: 0.18,
  });

  const goldRibbonMat = new THREE.MeshStandardMaterial({
    color: 0xffe09e,
    emissive: 0x8a6118,
    emissiveIntensity: 0.35,
    metalness: 0.78,
    roughness: 0.2,
  });

  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffe596,
    emissive: 0xffb838,
    emissiveIntensity: 0.72,
    metalness: 0.55,
    roughness: 0.18,
  });

  const sphere = new THREE.SphereGeometry(1, 20, 16);
  const smallSphere = new THREE.SphereGeometry(1, 12, 10);
  const capsule = new THREE.CapsuleGeometry(0.18, 0.22, 8, 12);
  const cone = new THREE.ConeGeometry(0.46, 0.72, 18);
  const torus = new THREE.TorusGeometry(0.42, 0.11, 12, 24);
  const cylinder = new THREE.CylinderGeometry(0.48, 0.42, 0.72, 20);
  const box = new THREE.BoxGeometry(0.56, 0.48, 0.46);

  // 立体果冻爱心几何体
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.78);
  heartShape.bezierCurveTo(-1.18, -0.05, -1.24, 0.98, -0.52, 1.04);
  heartShape.bezierCurveTo(-0.16, 1.07, 0, 0.72, 0, 0.56);
  heartShape.bezierCurveTo(0, 0.72, 0.16, 1.07, 0.52, 1.04);
  heartShape.bezierCurveTo(1.24, 0.98, 1.18, -0.05, 0, -0.78);

  const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 4,
  });
  heartGeo.center();

  // 立体五角星几何体（给捧星星的小金毛）
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.36 : 0.16;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = -Math.sin(a) * r;
    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  starGeo.center();

  // 立体微笑嘴弧线
  const smileCurveL = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.07, -0.09, 0.02),
    new THREE.Vector3(-0.14, -0.02, 0)
  );
  const smileCurveR = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.07, -0.09, 0.02),
    new THREE.Vector3(0.14, -0.02, 0)
  );
  const smileGeoL = new THREE.TubeGeometry(smileCurveL, 10, 0.024, 8, false);
  const smileGeoR = new THREE.TubeGeometry(smileCurveR, 10, 0.024, 8, false);

  shared = {
    whiteFurMat,
    goldenFurMat,
    goldenEarMat,
    darkFeatureMat,
    blushMat,
    tongueMat,
    collarMat,
    taiyakiMat,
    taiyakiCrustMat,
    antlerMat,
    jellyHeartMat,
    pinkHatMat,
    stockingMat,
    goldRibbonMat,
    starMat,
    sphere,
    smallSphere,
    capsule,
    cone,
    torus,
    cylinder,
    box,
    heartGeo,
    starGeo,
    smileGeoL,
    smileGeoR,
  };
  return shared;
}

function createTaiyakiMesh(s) {
  const g = new THREE.Group();
  const crustBody = new THREE.Mesh(s.sphere, s.taiyakiCrustMat);
  crustBody.scale.set(0.38, 0.27, 0.12);
  g.add(crustBody);

  const innerBody = new THREE.Mesh(s.sphere, s.taiyakiMat);
  innerBody.scale.set(0.32, 0.22, 0.14);
  g.add(innerBody);

  const tailCrust = new THREE.Mesh(s.sphere, s.taiyakiCrustMat);
  tailCrust.scale.set(0.16, 0.21, 0.1);
  tailCrust.position.set(0.35, 0, 0);
  g.add(tailCrust);

  const tailInner = new THREE.Mesh(s.sphere, s.taiyakiMat);
  tailInner.scale.set(0.11, 0.15, 0.12);
  tailInner.position.set(0.34, 0, 0);
  g.add(tailInner);

  const eye = new THREE.Mesh(s.smallSphere, s.taiyakiCrustMat);
  eye.scale.setScalar(0.032);
  eye.position.set(-0.18, 0.04, 0.12);
  g.add(eye);
  return g;
}

function createSantaHat(s) {
  const hatGroup = new THREE.Group();
  const brim = new THREE.Mesh(s.torus, s.whiteFurMat);
  brim.rotation.x = Math.PI / 2;
  brim.scale.set(0.95, 0.95, 0.9);
  hatGroup.add(brim);

  const hatCone = new THREE.Mesh(s.cone, s.pinkHatMat);
  hatCone.position.set(0, 0.36, 0);
  hatGroup.add(hatCone);

  const pom = new THREE.Mesh(s.smallSphere, s.whiteFurMat);
  pom.scale.setScalar(0.14);
  pom.position.set(0.04, 0.74, 0);
  hatGroup.add(pom);
  return hatGroup;
}

function createPinkBow(s) {
  const g = new THREE.Group();
  for (const dir of [-1, 1]) {
    const loop = new THREE.Mesh(s.smallSphere, s.pinkHatMat);
    loop.scale.set(0.22, 0.14, 0.1);
    loop.position.set(dir * 0.18, 0, 0);
    loop.rotation.z = dir * -0.2;
    g.add(loop);
  }
  const knot = new THREE.Mesh(s.smallSphere, s.collarMat);
  knot.scale.setScalar(0.1);
  g.add(knot);
  return g;
}

function createReindeerAntlers(s) {
  const g = new THREE.Group();
  // 发箍弧
  const band = new THREE.Mesh(s.torus, s.collarMat);
  band.scale.set(1.25, 1.15, 0.45);
  band.position.set(0, -0.05, 0);
  g.add(band);

  for (const dir of [-1, 1]) {
    const mainBranch = new THREE.Mesh(s.capsule, s.antlerMat);
    mainBranch.scale.set(0.42, 1.45, 0.42);
    mainBranch.position.set(dir * 0.34, 0.56, 0);
    mainBranch.rotation.z = dir * -0.28;
    g.add(mainBranch);

    const sideBranch = new THREE.Mesh(s.capsule, s.antlerMat);
    sideBranch.scale.set(0.32, 0.85, 0.32);
    sideBranch.position.set(dir * 0.5, 0.68, 0);
    sideBranch.rotation.z = dir * -0.82;
    g.add(sideBranch);

    const innerBranch = new THREE.Mesh(s.capsule, s.antlerMat);
    innerBranch.scale.set(0.3, 0.72, 0.3);
    innerBranch.position.set(dir * 0.22, 0.74, 0);
    innerBranch.rotation.z = dir * 0.45;
    g.add(innerBranch);
  }
  return g;
}

function addDogFace(parent, s, { openSmile = false, yOffset = 0, zOffset = 0.52 } = {}) {
  for (const dir of [-1, 1]) {
    const eye = new THREE.Mesh(s.smallSphere, s.darkFeatureMat);
    eye.scale.setScalar(0.056);
    eye.position.set(dir * 0.22, yOffset + 0.06, zOffset);
    parent.add(eye);

    const blush = new THREE.Mesh(s.smallSphere, s.blushMat);
    blush.scale.set(0.09, 0.055, 0.03);
    blush.position.set(dir * 0.34, yOffset - 0.06, zOffset - 0.04);
    parent.add(blush);
  }

  const nose = new THREE.Mesh(s.smallSphere, s.darkFeatureMat);
  nose.scale.set(0.062, 0.046, 0.052);
  nose.position.set(0, yOffset + 0.02, zOffset + 0.04);
  parent.add(nose);

  const smileL = new THREE.Mesh(s.smileGeoL, s.darkFeatureMat);
  smileL.position.set(0, yOffset - 0.01, zOffset + 0.03);
  const smileR = new THREE.Mesh(s.smileGeoR, s.darkFeatureMat);
  smileR.position.set(0, yOffset - 0.01, zOffset + 0.03);
  parent.add(smileL, smileR);

  if (openSmile) {
    const mouth = new THREE.Mesh(s.smallSphere, s.tongueMat);
    mouth.scale.set(0.11, 0.085, 0.055);
    mouth.position.set(0, yOffset - 0.09, zOffset + 0.02);
    parent.add(mouth);
  }
}

/**
 * 马尔济斯小白狗（4 款造型）
 * style: 'taiyaki' | 'hat' | 'bowHeart' | 'stocking'
 */
function createWhiteMaltese3D(s, style = 'taiyaki') {
  const root = new THREE.Group();

  if (style === 'stocking') {
    // 钻进粉红白毛边圣诞袜里探头的小白狗
    const sockBody = new THREE.Mesh(s.cylinder, s.stockingMat);
    sockBody.position.set(0, -0.45, 0);
    root.add(sockBody);

    // 袜子脚尖（圆润翘起）
    const sockToe = new THREE.Mesh(s.sphere, s.stockingMat);
    sockToe.scale.set(0.46, 0.34, 0.42);
    sockToe.position.set(0.24, -0.78, 0.14);
    root.add(sockToe);

    // 白色毛绒袜口
    const cuff = new THREE.Mesh(s.torus, s.whiteFurMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.scale.set(1.22, 1.22, 1.35);
    cuff.position.set(0, -0.06, 0);
    root.add(cuff);

    // 搭在袜口的两只小白爪
    for (const dir of [-1, 1]) {
      const paw = new THREE.Mesh(s.smallSphere, s.whiteFurMat);
      paw.scale.set(0.16, 0.13, 0.18);
      paw.position.set(dir * 0.28, -0.02, 0.46);
      root.add(paw);
    }
  } else {
    // 坐姿圆润小身体
    const body = new THREE.Mesh(s.sphere, s.whiteFurMat);
    body.scale.set(0.56, 0.52, 0.5);
    body.position.set(0, -0.42, -0.02);
    root.add(body);

    for (const dir of [-1, 1]) {
      const paw = new THREE.Mesh(s.sphere, s.whiteFurMat);
      paw.scale.set(0.19, 0.16, 0.22);
      paw.position.set(dir * 0.28, -0.78, 0.22);
      root.add(paw);
    }

    const tail = new THREE.Mesh(s.sphere, s.whiteFurMat);
    tail.scale.set(0.24, 0.14, 0.16);
    tail.position.set(-0.56, -0.68, -0.18);
    tail.rotation.z = 0.25;
    root.add(tail);
  }

  // 蓬松云朵大脑袋
  const headY = style === 'stocking' ? 0.36 : 0.24;
  const head = new THREE.Mesh(s.sphere, s.whiteFurMat);
  head.scale.set(0.64, 0.56, 0.56);
  head.position.set(0, headY, 0.04);
  root.add(head);

  const puffs = [
    [-0.22, headY + 0.48, 0.04, 0.22],
    [0.02, headY + 0.52, 0.05, 0.24],
    [0.25, headY + 0.47, 0.04, 0.21],
    [-0.48, headY - 0.12, 0.02, 0.22],
    [0.48, headY - 0.12, 0.02, 0.22],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const puff = new THREE.Mesh(s.smallSphere, s.whiteFurMat);
    puff.scale.setScalar(pr);
    puff.position.set(px, py, pz);
    root.add(puff);
  }

  for (const dir of [-1, 1]) {
    const ear = new THREE.Mesh(s.sphere, s.whiteFurMat);
    ear.scale.set(0.26, 0.22, 0.18);
    ear.position.set(dir * 0.64, headY + 0.2, -0.02);
    ear.rotation.z = dir * -0.35;
    root.add(ear);
  }

  addDogFace(root, s, { openSmile: false, yOffset: headY, zOffset: 0.56 });

  if (style === 'taiyaki') {
    const fish = createTaiyakiMesh(s);
    fish.position.set(0.08, headY - 0.28, 0.64);
    fish.rotation.z = 0.22;
    fish.rotation.y = -0.15;
    root.add(fish);
  } else if (style === 'hat') {
    const hat = createSantaHat(s);
    hat.position.set(0.06, headY + 0.52, 0.02);
    hat.rotation.z = -0.18;
    root.add(hat);
  } else if (style === 'bowHeart') {
    // 戴粉色蝴蝶结 + 双爪捧着晶莹果冻小爱心
    const bow = createPinkBow(s);
    bow.position.set(0.28, headY + 0.5, 0.18);
    bow.rotation.z = -0.25;
    root.add(bow);

    const miniHeart = new THREE.Mesh(s.heartGeo, s.jellyHeartMat);
    miniHeart.scale.setScalar(0.38);
    miniHeart.position.set(0, -0.36, 0.54);
    root.add(miniHeart);
  } else if (style === 'stocking') {
    // 圣诞袜小白狗头顶也配一个小蝴蝶结更萌
    const bow = createPinkBow(s);
    bow.scale.setScalar(0.85);
    bow.position.set(-0.24, headY + 0.5, 0.18);
    bow.rotation.z = 0.25;
    root.add(bow);
  }

  return root;
}

/**
 * 小金毛（4 款造型）
 * style: 'jellyHeart' | 'gift' | 'antlers' | 'starHat'
 */
function createGoldenPup3D(s, style = 'jellyHeart') {
  const root = new THREE.Group();

  const head = new THREE.Mesh(s.sphere, s.goldenFurMat);
  head.scale.set(0.62, 0.5, 0.54);
  head.position.set(0, 0.16, 0.16);
  root.add(head);

  for (const dir of [-1, 1]) {
    const cheek = new THREE.Mesh(s.smallSphere, s.goldenFurMat);
    cheek.scale.set(0.26, 0.22, 0.24);
    cheek.position.set(dir * 0.44, 0.02, 0.18);
    root.add(cheek);

    const ear = new THREE.Mesh(s.capsule, s.goldenEarMat);
    ear.scale.set(1.15, 1.35, 0.85);
    ear.position.set(dir * 0.52, 0.56, 0.06);
    ear.rotation.z = dir * -0.58;
    root.add(ear);
  }

  // 项圈或温暖圣诞围巾
  const collar = new THREE.Mesh(s.torus, style === 'antlers' ? s.pinkHatMat : s.collarMat);
  collar.scale.set(1.08, 0.98, style === 'antlers' ? 1.15 : 0.7);
  collar.rotation.x = Math.PI / 2.2;
  collar.position.set(0, -0.22, 0.06);
  root.add(collar);

  if (style === 'antlers') {
    // 围巾垂尾
    const scarfTail = new THREE.Mesh(s.capsule, s.pinkHatMat);
    scarfTail.scale.set(0.62, 1.15, 0.35);
    scarfTail.position.set(0.32, -0.44, 0.34);
    scarfTail.rotation.z = 0.2;
    root.add(scarfTail);
  }

  const body = new THREE.Mesh(s.sphere, s.goldenFurMat);
  body.scale.set(0.46, 0.4, 0.62);
  body.position.set(0, -0.32, -0.24);
  root.add(body);

  for (const dir of [-1, 1]) {
    const frontLeg = new THREE.Mesh(s.capsule, s.goldenFurMat);
    frontLeg.scale.set(0.85, 0.85, 0.85);
    frontLeg.position.set(dir * 0.28, -0.56, 0.22);
    root.add(frontLeg);

    const backLeg = new THREE.Mesh(s.capsule, s.goldenFurMat);
    backLeg.scale.set(0.82, 0.8, 0.82);
    backLeg.position.set(dir * 0.28, -0.52, -0.44);
    backLeg.rotation.x = 0.45;
    root.add(backLeg);
  }

  const tail = new THREE.Mesh(s.capsule, s.goldenEarMat);
  tail.scale.set(0.55, 0.75, 0.55);
  tail.position.set(0, -0.18, -0.82);
  tail.rotation.x = -0.85;
  root.add(tail);

  addDogFace(root, s, { openSmile: true, yOffset: 0.12, zOffset: 0.66 });

  if (style === 'jellyHeart') {
    const heart = new THREE.Mesh(s.heartGeo, s.jellyHeartMat);
    heart.scale.setScalar(1.02);
    heart.position.set(0, 0.05, -0.16);
    root.add(heart);
  } else if (style === 'gift') {
    const gift = new THREE.Group();
    const boxMesh = new THREE.Mesh(s.box, s.pinkHatMat);
    gift.add(boxMesh);
    const ribV = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.52, 0.5), s.goldRibbonMat);
    const ribH = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.11, 0.5), s.goldRibbonMat);
    gift.add(ribV, ribH);
    gift.position.set(0, -0.45, 0.52);
    root.add(gift);
  } else if (style === 'antlers') {
    const antlers = createReindeerAntlers(s);
    antlers.position.set(0, 0.56, 0.12);
    root.add(antlers);
  } else if (style === 'starHat') {
    const hat = createSantaHat(s);
    hat.scale.setScalar(0.92);
    hat.position.set(0, 0.6, 0.14);
    hat.rotation.z = 0.14;
    root.add(hat);

    const star = new THREE.Mesh(s.starGeo, s.starMat);
    star.position.set(0, -0.42, 0.56);
    star.rotation.z = 0.12;
    root.add(star);
  }

  return root;
}

/**
 * 创建指定款式的 3D 盲盒质感线条小狗挂件（共 8 款：小白狗 4 款 + 小金毛 4 款）
 */
export function createMaltese3DFigurine(variant = 0) {
  const s = getShared();
  switch (variant % 8) {
    case 0:
      return createWhiteMaltese3D(s, 'taiyaki');
    case 1:
      return createGoldenPup3D(s, 'jellyHeart');
    case 2:
      return createWhiteMaltese3D(s, 'hat');
    case 3:
      return createGoldenPup3D(s, 'gift');
    case 4:
      return createWhiteMaltese3D(s, 'bowHeart');
    case 5:
      return createGoldenPup3D(s, 'antlers');
    case 6:
      return createWhiteMaltese3D(s, 'stocking');
    case 7:
    default:
      return createGoldenPup3D(s, 'starHat');
  }
}
