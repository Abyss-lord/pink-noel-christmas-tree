import * as THREE from 'three';

/**
 * 3D 圣诞经典元素装饰物建模模块（共 4 款）
 * 0: 鎏金双铃铛 + 粉红蝴蝶结
 * 1: 圣诞花环（松绿花环 + 粉红浆果 + 蝴蝶结）
 * 2: 晶莹平安果（红苹果 + 果蒂 + 绿叶）
 * 3: 圣诞袜（粉红毛绒袜 + 白毛边 + 金星）
 */

let shared = null;

function getShared() {
  if (shared) return shared;

  const goldBellMat = new THREE.MeshPhysicalMaterial({
    color: 0xffdf8c,
    emissive: 0x7a5514,
    emissiveIntensity: 0.28,
    metalness: 0.88,
    roughness: 0.16,
    clearcoat: 0.8,
  });

  const wreathGreenMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e6b4a,
    emissive: 0x0a2e1f,
    emissiveIntensity: 0.22,
    roughness: 0.48,
    metalness: 0.08,
    clearcoat: 0.2,
  });

  const appleRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    emissive: 0x6b0a20,
    emissiveIntensity: 0.22,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
  });

  const pinkBowMat = new THREE.MeshPhysicalMaterial({
    color: 0xff77b0,
    emissive: 0x701940,
    emissiveIntensity: 0.22,
    roughness: 0.34,
    clearcoat: 0.35,
  });

  const stockingMat = new THREE.MeshPhysicalMaterial({
    color: 0xf43f72,
    emissive: 0x6b1230,
    emissiveIntensity: 0.2,
    roughness: 0.46,
    clearcoat: 0.18,
  });

  const whiteFluffMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8fb,
    roughness: 0.55,
    clearcoat: 0.15,
  });

  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e26,
    roughness: 0.65,
  });

  const leafMat = new THREE.MeshPhysicalMaterial({
    color: 0x34d399,
    emissive: 0x0d4f38,
    emissiveIntensity: 0.2,
    roughness: 0.35,
    clearcoat: 0.3,
  });

  const sphere = new THREE.SphereGeometry(1, 16, 14);
  const smallSphere = new THREE.SphereGeometry(1, 10, 10);
  const torus = new THREE.TorusGeometry(0.46, 0.14, 12, 24);
  const cylinder = new THREE.CylinderGeometry(0.16, 0.34, 0.46, 18);
  const sockCyl = new THREE.CylinderGeometry(0.24, 0.21, 0.48, 16);
  const stemCyl = new THREE.CylinderGeometry(0.035, 0.045, 0.22, 8);

  shared = {
    goldBellMat,
    wreathGreenMat,
    appleRedMat,
    pinkBowMat,
    stockingMat,
    whiteFluffMat,
    stemMat,
    leafMat,
    sphere,
    smallSphere,
    torus,
    cylinder,
    sockCyl,
    stemCyl,
  };
  return shared;
}

function addMiniBow(parent, s, y, z = 0.06, scale = 1) {
  const g = new THREE.Group();
  for (const dir of [-1, 1]) {
    const loop = new THREE.Mesh(s.smallSphere, s.pinkBowMat);
    loop.scale.set(0.2, 0.12, 0.09);
    loop.position.set(dir * 0.16, 0, 0);
    loop.rotation.z = dir * -0.22;
    g.add(loop);
  }
  const knot = new THREE.Mesh(s.smallSphere, s.goldBellMat);
  knot.scale.setScalar(0.08);
  g.add(knot);
  g.position.set(0, y, z);
  g.scale.setScalar(scale);
  parent.add(g);
}

/** 款 0：3D 鎏金双铃铛 */
function createJingleBells3D(s) {
  const root = new THREE.Group();
  for (const dir of [-1, 1]) {
    const bellGroup = new THREE.Group();
    const body = new THREE.Mesh(s.cylinder, s.goldBellMat);
    bellGroup.add(body);

    const rim = new THREE.Mesh(s.torus, s.goldBellMat);
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(0.76, 0.76, 0.52);
    rim.position.y = -0.22;
    bellGroup.add(rim);

    const clapper = new THREE.Mesh(s.smallSphere, s.whiteFluffMat);
    clapper.scale.setScalar(0.09);
    clapper.position.y = -0.27;
    bellGroup.add(clapper);

    bellGroup.position.set(dir * 0.22, -0.06, 0);
    bellGroup.rotation.z = dir * 0.28;
    root.add(bellGroup);
  }
  addMiniBow(root, s, 0.24, 0.08, 1.05);
  return root;
}

/** 款 1：3D 圣诞花环 */
function createWreath3D(s) {
  const root = new THREE.Group();
  const ring = new THREE.Mesh(s.torus, s.wreathGreenMat);
  root.add(ring);

  // 环绕小金珠与红粉浆果
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const berry = new THREE.Mesh(
      s.smallSphere,
      i % 2 === 0 ? s.appleRedMat : s.goldBellMat
    );
    berry.scale.setScalar(0.075);
    berry.position.set(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0.13);
    root.add(berry);
  }
  addMiniBow(root, s, 0.48, 0.14, 1.1);
  return root;
}

/** 款 2：3D 平安果（红苹果） */
function createChristmasApple3D(s) {
  const root = new THREE.Group();
  // 双瓣圆润苹果造型
  const leftLobe = new THREE.Mesh(s.sphere, s.appleRedMat);
  leftLobe.scale.set(0.34, 0.36, 0.34);
  leftLobe.position.set(-0.08, -0.02, 0);
  const rightLobe = new THREE.Mesh(s.sphere, s.appleRedMat);
  rightLobe.scale.set(0.34, 0.36, 0.34);
  rightLobe.position.set(0.08, -0.02, 0);
  root.add(leftLobe, rightLobe);

  // 棕色果蒂
  const stem = new THREE.Mesh(s.stemCyl, s.stemMat);
  stem.position.set(0, 0.38, 0);
  stem.rotation.z = -0.18;
  root.add(stem);

  // 嫩绿小叶片
  const leaf = new THREE.Mesh(s.smallSphere, s.leafMat);
  leaf.scale.set(0.18, 0.08, 0.04);
  leaf.position.set(0.16, 0.42, 0.04);
  leaf.rotation.z = 0.45;
  root.add(leaf);
  return root;
}

/** 款 3：3D 圣诞袜 */
function createChristmasStocking3D(s) {
  const root = new THREE.Group();
  const leg = new THREE.Mesh(s.sockCyl, s.stockingMat);
  leg.position.set(-0.04, 0, 0);
  root.add(leg);

  const foot = new THREE.Mesh(s.sphere, s.stockingMat);
  foot.scale.set(0.32, 0.2, 0.22);
  foot.position.set(0.14, -0.24, 0.04);
  root.add(foot);

  // 白色毛绒袜口
  const cuff = new THREE.Mesh(s.torus, s.whiteFluffMat);
  cuff.rotation.x = Math.PI / 2;
  cuff.scale.set(0.6, 0.6, 0.85);
  cuff.position.set(-0.04, 0.24, 0);
  root.add(cuff);

  // 袜身小金扣点缀
  const dot = new THREE.Mesh(s.smallSphere, s.goldBellMat);
  dot.scale.setScalar(0.08);
  dot.position.set(0.04, 0.0, 0.23);
  root.add(dot);
  return root;
}

/**
 * 创建指定款式的 3D 圣诞经典挂饰
 * variant: 0 (双铃铛) | 1 (圣诞花环) | 2 (平安果) | 3 (圣诞袜)
 */
export function createChristmasOrnament3D(variant = 0) {
  const s = getShared();
  switch (variant % 4) {
    case 0:
      return createJingleBells3D(s);
    case 1:
      return createWreath3D(s);
    case 2:
      return createChristmasApple3D(s);
    case 3:
    default:
      return createChristmasStocking3D(s);
  }
}
