import * as THREE from 'three';

/**
 * 圣诞树炸开（星空散开态）时居中浮现并 360° 旋转的 3D 立方体微缩景观盒
 * 还原用户示例图：夕阳西下，一只憨萌 Q 版小猩猩和白色毛绒小狗在花海草地上开心玩耍
 * - 外壳：12 条香槟鎏金棱边 + 8 颗角珠 + 透明水晶玻璃盒壁
 * - 环境：方正土壤/草地切面 + 泛着夕阳金光的微缩湖泊 + 远方覆雪山脉 + 暖橙粉日落天幕 + 小木栅栏 + 紫粉黄野花海
 * - 角色：
 *   - 右侧：坐姿 Q 版毛绒小猩猩（深褐毛绒圆身子、红棕暖调头冠毛、经典浅褐猩猩脸盘、伸手轻抚/逗玩白狗）
 *   - 左侧：欢快扑跳玩耍的白色毛绒小狗（前爪向前伸展、蓬松卷尾高翘、抬头与小猩猩互动）
 */

function createSunsetBackdropTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // 夕阳西下暖金 -> 蜜桃粉 -> 晚霞紫渐变天空
  const sky = ctx.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, 'rgba(72, 46, 108, 0.72)');
  sky.addColorStop(0.32, 'rgba(186, 98, 146, 0.72)');
  sky.addColorStop(0.62, 'rgba(255, 162, 114, 0.78)');
  sky.addColorStop(0.84, 'rgba(255, 218, 138, 0.82)');
  sky.addColorStop(1, 'rgba(255, 194, 142, 0.25)');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 512);

  // 左侧低垂夕阳光晕
  const sunGlow = ctx.createRadialGradient(118, 250, 12, 118, 250, 190);
  sunGlow.addColorStop(0, 'rgba(255, 252, 224, 0.98)');
  sunGlow.addColorStop(0.28, 'rgba(255, 208, 122, 0.72)');
  sunGlow.addColorStop(0.68, 'rgba(255, 138, 118, 0.25)');
  sunGlow.addColorStop(1, 'rgba(255, 138, 118, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 512, 512);

  // 几缕柔和晚霞云层
  ctx.fillStyle = 'rgba(255, 228, 198, 0.26)';
  for (const [cx, cy, rx, ry] of [
    [320, 130, 110, 18],
    [220, 185, 88, 14],
    [390, 215, 92, 15],
  ]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 精雕 3D 憨萌 Q 版小猩猩（盲盒潮玩软糯质感）
 */
function createCuteGorilla3D() {
  const g = new THREE.Group();

  const furDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b2d2b, // 暖深棕黑毛绒
    roughness: 0.62,
    metalness: 0.02,
    clearcoat: 0.16,
  });
  const crownRedBrownMat = new THREE.MeshPhysicalMaterial({
    color: 0x6b2f2a, // 原图里猩猩头顶在夕阳下泛出的暖红棕毛冠色
    emissive: 0x260d0b,
    emissiveIntensity: 0.22,
    roughness: 0.56,
    clearcoat: 0.18,
  });
  const faceSkinMat = new THREE.MeshPhysicalMaterial({
    color: 0xc29880, // 经典大猩猩浅暖棕肤色脸盘与手掌
    roughness: 0.46,
    clearcoat: 0.2,
  });
  const bellyMat = new THREE.MeshPhysicalMaterial({
    color: 0x54413e,
    roughness: 0.64,
  });
  const grassCollarMat = new THREE.MeshStandardMaterial({
    color: 0x4c6e3b, // 颈周隐约草绿点缀
    roughness: 0.7,
  });
  const darkFeatureMat = new THREE.MeshStandardMaterial({
    color: 0x171110,
    roughness: 0.16,
    metalness: 0.15,
  });
  const eyeHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xf48ea6,
    emissive: 0xc94a6e,
    emissiveIntensity: 0.2,
    roughness: 0.5,
  });

  const sphere = new THREE.SphereGeometry(1, 20, 16);
  const smallSphere = new THREE.SphereGeometry(1, 12, 10);

  // 1. 敦实毛绒圆身体（坐姿微微前倾，憨态可掬）
  const torso = new THREE.Mesh(sphere, furDarkMat);
  torso.scale.set(0.68, 0.72, 0.62);
  torso.position.set(0, 0.66, 0);
  g.add(torso);

  // 宽厚圆润小肩膀
  for (const dir of [-1, 1]) {
    const shoulder = new THREE.Mesh(sphere, furDarkMat);
    shoulder.scale.set(0.32, 0.3, 0.3);
    shoulder.position.set(dir * 0.48, 0.96, 0.04);
    g.add(shoulder);
  }

  // 圆鼓鼓小肚皮
  const belly = new THREE.Mesh(sphere, bellyMat);
  belly.scale.set(0.46, 0.48, 0.34);
  belly.position.set(0, 0.58, 0.34);
  g.add(belly);

  // 蹲坐粗短小腿 + 浅棕小脚掌
  for (const dir of [-1, 1]) {
    const leg = new THREE.Mesh(sphere, furDarkMat);
    leg.scale.set(0.28, 0.25, 0.36);
    leg.position.set(dir * 0.44, 0.24, 0.24);
    g.add(leg);

    const foot = new THREE.Mesh(sphere, faceSkinMat);
    foot.scale.set(0.21, 0.12, 0.26);
    foot.position.set(dir * 0.46, 0.14, 0.46);
    g.add(foot);
  }

  // 颈边自然环绕的一圈绿草/苔绒感点缀
  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.09, 10, 20), grassCollarMat);
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.set(0, 1.18, 0.06);
  g.add(neckRing);

  // 2. 标志性可爱小猩猩大脑袋 + 经典红白毛绒圣诞帽
  const head = new THREE.Mesh(sphere, furDarkMat);
  head.scale.set(0.58, 0.56, 0.55);
  head.position.set(0, 1.62, 0.06);
  g.add(head);

  const crown = new THREE.Mesh(sphere, crownRedBrownMat);
  crown.scale.set(0.5, 0.38, 0.48);
  crown.position.set(0, 1.84, -0.02);
  g.add(crown);

  // 给小猩猩戴上经典立体圣诞红帽（蓬松白毛檐 + 弯折红帽身 + 垂坠小白绒球）
  const santaRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9263e,
    emissive: 0x5c0c18,
    emissiveIntensity: 0.25,
    roughness: 0.45,
    clearcoat: 0.2,
  });
  const santaWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffafa,
    roughness: 0.55,
    clearcoat: 0.12,
  });

  const santaHat = new THREE.Group();
  santaHat.position.set(0.02, 2.02, 0.02);
  santaHat.rotation.z = -0.14;
  santaHat.rotation.x = -0.08;

  const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.12, 12, 28), santaWhiteMat);
  hatBrim.rotation.x = Math.PI / 2;
  santaHat.add(hatBrim);

  const hatBaseCone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.78, 22), santaRedMat);
  hatBaseCone.position.set(0, 0.36, 0);
  santaHat.add(hatBaseCone);

  // 俏皮向一侧微弯垂落的帽尖 + 蓬松白绒球
  const hatTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.44, 16), santaRedMat);
  hatTip.position.set(0.24, 0.68, -0.02);
  hatTip.rotation.z = -1.25;
  santaHat.add(hatTip);

  const hatPom = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), santaWhiteMat);
  hatPom.position.set(0.44, 0.6, -0.02);
  santaHat.add(hatPom);

  g.add(santaHat);

  // 两侧圆圆小猩猩耳朵（深毛外耳 + 浅棕内耳）
  for (const dir of [-1, 1]) {
    const ear = new THREE.Mesh(smallSphere, furDarkMat);
    ear.scale.set(0.18, 0.2, 0.12);
    ear.position.set(dir * 0.56, 1.62, 0.02);
    g.add(ear);

    const innerEar = new THREE.Mesh(smallSphere, faceSkinMat);
    innerEar.scale.set(0.11, 0.13, 0.08);
    innerEar.position.set(dir * 0.56, 1.62, 0.08);
    g.add(innerEar);
  }

  // 3. 经典大猩猩浅棕心形大脸盘（上眼眶脸 + 宽圆下颌嘴筒）
  const upperFace = new THREE.Mesh(sphere, faceSkinMat);
  upperFace.scale.set(0.42, 0.28, 0.26);
  upperFace.position.set(0, 1.68, 0.38);
  g.add(upperFace);

  const muzzle = new THREE.Mesh(sphere, faceSkinMat);
  muzzle.scale.set(0.46, 0.31, 0.32);
  muzzle.position.set(0, 1.44, 0.42);
  g.add(muzzle);

  // 微微凸起的可爱眉弓
  const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.44, 8, 12), furDarkMat);
  brow.rotation.z = Math.PI / 2;
  brow.position.set(0, 1.84, 0.48);
  g.add(brow);

  // 乌黑大亮眼 + 灵动白色眼高光 + 浅粉腮红
  for (const dir of [-1, 1]) {
    const eye = new THREE.Mesh(smallSphere, darkFeatureMat);
    eye.scale.setScalar(0.072);
    eye.position.set(dir * 0.18, 1.69, 0.6);
    g.add(eye);

    const glint = new THREE.Mesh(smallSphere, eyeHighlightMat);
    glint.scale.setScalar(0.024);
    glint.position.set(dir * 0.18 - 0.02, 1.71, 0.665);
    g.add(glint);

    const blush = new THREE.Mesh(smallSphere, blushMat);
    blush.scale.set(0.09, 0.055, 0.03);
    blush.position.set(dir * 0.32, 1.54, 0.6);
    g.add(blush);
  }

  // 标志性猩猩圆鼻梁 + 两个可爱小鼻孔
  const noseBridge = new THREE.Mesh(smallSphere, faceSkinMat);
  noseBridge.scale.set(0.14, 0.09, 0.1);
  noseBridge.position.set(0, 1.56, 0.68);
  g.add(noseBridge);

  for (const dir of [-1, 1]) {
    const nostril = new THREE.Mesh(smallSphere, darkFeatureMat);
    nostril.scale.set(0.032, 0.024, 0.024);
    nostril.position.set(dir * 0.055, 1.55, 0.76);
    g.add(nostril);
  }

  // 温暖开心的弧形微笑嘴
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.18, 1.4, 0.69),
    new THREE.Vector3(0, 1.3, 0.74),
    new THREE.Vector3(0.18, 1.4, 0.69)
  );
  const smileMesh = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 14, 0.022, 8, false), darkFeatureMat);
  g.add(smileMesh);

  // 4. 粗壮萌萌的双臂：左手伸向左侧轻轻抚摸/逗白色小狗，右手自然垂放
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.68, 10, 14), furDarkMat);
  leftArm.position.set(-0.76, 1.05, 0.28);
  leftArm.rotation.z = 1.28;
  leftArm.rotation.y = -0.26;
  g.add(leftArm);

  const leftHand = new THREE.Mesh(sphere, faceSkinMat);
  leftHand.scale.set(0.19, 0.15, 0.2);
  leftHand.position.set(-1.18, 0.96, 0.38);
  g.add(leftHand);

  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.52, 10, 14), furDarkMat);
  rightArm.position.set(0.62, 0.66, 0.16);
  rightArm.rotation.z = -0.32;
  g.add(rightArm);

  const rightHand = new THREE.Mesh(sphere, faceSkinMat);
  rightHand.scale.set(0.17, 0.14, 0.18);
  rightHand.position.set(0.74, 0.26, 0.24);
  g.add(rightHand);

  return g;
}

/**
 * 精雕 3D 欢快玩耍的白色毛绒小狗（游戏鞠躬扑跳姿势，抬头望向小猩猩）
 */
function createPlayfulWhiteDog3D() {
  const pup = new THREE.Group();

  const whiteFurMat = new THREE.MeshPhysicalMaterial({
    color: 0xead1a3, // 示例图同款暖奶茶浅棕色
    roughness: 0.44,
    clearcoat: 0.22,
  });
  const creamEarMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2c38d, // 略深一点的焦糖浅棕耳朵
    roughness: 0.48,
    clearcoat: 0.18,
  });
  const darkFeatureMat = new THREE.MeshStandardMaterial({ color: 0x1b1518, roughness: 0.18 });
  const eyeHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xf06584, roughness: 0.35 });

  const sphere = new THREE.SphereGeometry(1, 18, 14);
  const smallSphere = new THREE.SphereGeometry(1, 10, 10);

  // 微微前倾的活泼身体（前低后高的玩耍鞠躬姿态）
  const body = new THREE.Mesh(sphere, whiteFurMat);
  body.scale.set(0.56, 0.4, 0.4);
  body.position.set(-0.14, 0.42, 0);
  body.rotation.z = -0.18;
  pup.add(body);

  // 胸前蓬松毛簇
  const chestFluff = new THREE.Mesh(sphere, whiteFurMat);
  chestFluff.scale.set(0.32, 0.3, 0.34);
  chestFluff.position.set(0.22, 0.42, 0);
  pup.add(chestFluff);

  // 圣诞主题红绿白条纹针织围巾（环绕小白狗脖颈 + 飘逸双围巾尾与流苏小白球）
  const scarfRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    emissive: 0x5c0a1d,
    emissiveIntensity: 0.25,
    roughness: 0.52,
  });
  const scarfGreenMat = new THREE.MeshPhysicalMaterial({
    color: 0x15803d,
    emissive: 0x0a381b,
    emissiveIntensity: 0.22,
    roughness: 0.52,
  });
  const scarfWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfff8f8, roughness: 0.55 });

  const dogScarf = new THREE.Group();
  dogScarf.position.set(0.22, 0.56, 0);
  dogScarf.rotation.z = -0.35;

  // 主围巾环（红主环 + 绿/白圣诞条纹环交错）
  const sRingMain = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.088, 10, 24), scarfRedMat);
  sRingMain.rotation.x = Math.PI / 2;
  dogScarf.add(sRingMain);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const stripe = new THREE.Mesh(
      new THREE.SphereGeometry(0.092, 8, 8),
      i % 2 === 0 ? scarfGreenMat : scarfWhiteMat
    );
    stripe.scale.set(0.55, 0.96, 0.96);
    stripe.position.set(Math.cos(a) * 0.31, 0, Math.sin(a) * 0.31);
    stripe.rotation.y = -a;
    dogScarf.add(stripe);
  }

  // 两条欢快向侧后方微扬的圣诞围巾垂尾（带绿白条纹与白色毛球流苏）
  for (const side of [1, -1]) {
    const tail = new THREE.Group();
    const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.07), scarfRedMat);
    const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.072), scarfGreenMat);
    seg2.position.y = -0.11;
    const seg3 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.072), scarfWhiteMat);
    seg3.position.y = -0.18;
    const seg4 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.07), scarfRedMat);
    seg4.position.y = -0.25;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), scarfWhiteMat);
    pom.position.y = -0.33;
    tail.add(seg1, seg2, seg3, seg4, pom);

    tail.position.set(0.06, -0.05, side * 0.28);
    tail.rotation.z = side > 0 ? -0.55 : -0.35;
    tail.rotation.x = side * 0.25;
    dogScarf.add(tail);
  }
  pup.add(dogScarf);

  // 两条欢快向前伸出的前爪（还原原图向右前扑的小白狗动作！）
  for (const dir of [-1, 1]) {
    const frontLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 8, 12), whiteFurMat);
    frontLeg.position.set(0.38, 0.2, dir * 0.22);
    frontLeg.rotation.z = 1.05;
    pup.add(frontLeg);

    // 后腿支起发力准备蹦跳
    const backLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.28, 8, 12), whiteFurMat);
    backLeg.position.set(-0.46, 0.24, dir * 0.22);
    backLeg.rotation.z = -0.25;
    pup.add(backLeg);
  }

  // 高高翘起开心摇摆的蓬松大卷毛尾巴
  const tailBase = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 8, 12), whiteFurMat);
  tailBase.position.set(-0.68, 0.68, 0);
  tailBase.rotation.z = 0.48;
  pup.add(tailBase);

  const tailTip = new THREE.Mesh(smallSphere, whiteFurMat);
  tailTip.scale.setScalar(0.15);
  tailTip.position.set(-0.78, 0.88, 0);
  pup.add(tailTip);

  // 圆滚滚蓬松大脑袋（微微仰头望向小猩猩）
  const headGroup = new THREE.Group();
  headGroup.position.set(0.34, 0.78, 0);
  headGroup.rotation.z = 0.14;

  const head = new THREE.Mesh(sphere, whiteFurMat);
  head.scale.set(0.44, 0.4, 0.42);
  headGroup.add(head);

  // 圆润小口鼻部
  const snout = new THREE.Mesh(sphere, whiteFurMat);
  snout.scale.set(0.24, 0.18, 0.22);
  snout.position.set(0.32, -0.06, 0);
  headGroup.add(snout);

  // 毛茸茸双垂耳
  for (const dir of [-1, 1]) {
    const ear = new THREE.Mesh(sphere, creamEarMat);
    ear.scale.set(0.16, 0.26, 0.14);
    ear.position.set(0.02, -0.02, dir * 0.38);
    ear.rotation.x = dir * 0.22;
    headGroup.add(ear);
  }

  // 乌黑圆豆眼 + 白色高光
  for (const dir of [-1, 1]) {
    const eye = new THREE.Mesh(smallSphere, darkFeatureMat);
    eye.scale.setScalar(0.056);
    eye.position.set(0.36, 0.1, dir * 0.17);
    headGroup.add(eye);

    const glint = new THREE.Mesh(smallSphere, eyeHighlightMat);
    glint.scale.setScalar(0.02);
    glint.position.set(0.41, 0.12, dir * 0.17);
    headGroup.add(glint);
  }

  // 黑亮小鼻头 + 立体黑色 w 微笑嘴巴 + 开心吐出的粉红小舌头
  const nose = new THREE.Mesh(smallSphere, darkFeatureMat);
  nose.scale.set(0.06, 0.048, 0.06);
  nose.position.set(0.52, -0.02, 0);
  headGroup.add(nose);

  // 朝向 +X 正前方的立体 w 微笑嘴弧线
  const pupSmileL = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.52, -0.04, 0),
    new THREE.Vector3(0.53, -0.11, -0.06),
    new THREE.Vector3(0.5, -0.06, -0.12)
  );
  const pupSmileR = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.52, -0.04, 0),
    new THREE.Vector3(0.53, -0.11, 0.06),
    new THREE.Vector3(0.5, -0.06, 0.12)
  );
  headGroup.add(
    new THREE.Mesh(new THREE.TubeGeometry(pupSmileL, 10, 0.02, 8, false), darkFeatureMat),
    new THREE.Mesh(new THREE.TubeGeometry(pupSmileR, 10, 0.02, 8, false), darkFeatureMat)
  );

  const tongue = new THREE.Mesh(smallSphere, tongueMat);
  tongue.scale.set(0.06, 0.085, 0.075);
  tongue.position.set(0.5, -0.13, 0);
  headGroup.add(tongue);

  pup.add(headGroup);
  return pup;
}

export function createCenterDiorama3D(glowTexture) {
  const root = new THREE.Group();

  // ========== 1. 鎏金边框透明水晶立方体微缩景观盒 ==========
  const cubeW = 5.0;
  const cubeH = 4.3;
  const cubeD = 5.0;
  const yBot = -0.62;
  const yTop = yBot + cubeH;
  const hx = cubeW / 2;
  const hz = cubeD / 2;

  const baseSoilMat = new THREE.MeshPhysicalMaterial({
    color: 0x3a2634,
    roughness: 0.76,
    metalness: 0.06,
  });
  const grassMat = new THREE.MeshPhysicalMaterial({
    color: 0x627c42, // 暖夕阳映照下的橄榄绿草坪
    emissive: 0x262812,
    emissiveIntensity: 0.25,
    roughness: 0.68,
    clearcoat: 0.1,
  });
  const goldRimMat = new THREE.MeshPhysicalMaterial({
    color: 0xf5d08a,
    emissive: 0x6b4b12,
    emissiveIntensity: 0.32,
    metalness: 0.88,
    roughness: 0.2,
    clearcoat: 0.65,
  });

  // 方正土壤切面底座 + 草坪顶层
  const soilBase = new THREE.Mesh(new THREE.BoxGeometry(cubeW - 0.12, 0.56, cubeD - 0.12), baseSoilMat);
  soilBase.position.y = -0.34;
  root.add(soilBase);

  const meadow = new THREE.Mesh(new THREE.BoxGeometry(cubeW - 0.12, 0.2, cubeD - 0.12), grassMat);
  meadow.position.y = 0.04;
  root.add(meadow);

  // 泛着夕阳金色倒影的微缩湖面（收在草地左中偏后，给左侧小屋留出草坪）
  const lakeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffc68f,
    emissive: 0xd97848,
    emissiveIntensity: 0.42,
    roughness: 0.12,
    metalness: 0.35,
    clearcoat: 1.0,
  });
  const lake = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.05, 0.95), lakeMat);
  lake.position.set(-0.32, 0.135, -0.78);
  root.add(lake);

  // 后侧半透明夕阳晚霞天幕（单层柔光，360° 旋转时依然通透）
  const sunsetTex = createSunsetBackdropTexture();
  const backdropMat = new THREE.MeshBasicMaterial({
    map: sunsetTex,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const sunsetWall = new THREE.Mesh(new THREE.PlaneGeometry(cubeW - 0.16, cubeH - 0.72), backdropMat);
  sunsetWall.position.set(0, yBot + 0.68 + (cubeH - 0.72) / 2, -hz + 0.08);
  root.add(sunsetWall);

  // 透明水晶玻璃立方体外壳
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff0f8,
    roughness: 0.08,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
  });
  const glassCube = new THREE.Mesh(new THREE.BoxGeometry(cubeW, cubeH, cubeD), glassMat);
  glassCube.position.y = cubeH / 2 + yBot;
  root.add(glassCube);

  // 12 条立体香槟鎏金立方体棱边 + 8 颗角珠
  const edgeThick = 0.085;
  const edgeGeoX = new THREE.BoxGeometry(cubeW + edgeThick, edgeThick, edgeThick);
  const edgeGeoY = new THREE.BoxGeometry(edgeThick, cubeH + edgeThick, edgeThick);
  const edgeGeoZ = new THREE.BoxGeometry(edgeThick, edgeThick, cubeD + edgeThick);
  const cornerBeadGeo = new THREE.SphereGeometry(0.11, 10, 10);

  for (const sy of [yBot, yTop]) {
    for (const sz of [-hz, hz]) {
      const ex = new THREE.Mesh(edgeGeoX, goldRimMat);
      ex.position.set(0, sy, sz);
      root.add(ex);
    }
    for (const sx of [-hx, hx]) {
      const ez = new THREE.Mesh(edgeGeoZ, goldRimMat);
      ez.position.set(sx, sy, 0);
      root.add(ez);
    }
  }
  for (const sx of [-hx, hx]) {
    for (const sz of [-hz, hz]) {
      const ey = new THREE.Mesh(edgeGeoY, goldRimMat);
      ey.position.set(sx, (yBot + yTop) / 2, sz);
      root.add(ey);
      for (const sy of [yBot, yTop]) {
        const bead = new THREE.Mesh(cornerBeadGeo, goldRimMat);
        bead.position.set(sx, sy, sz);
        root.add(bead);
      }
    }
  }

  // ========== 2. 远方覆雪山脉 + 低垂金红夕阳 + 右侧微缩木栅栏 ==========
  const mountainRockMat = new THREE.MeshStandardMaterial({
    color: 0x625a82,
    roughness: 0.72,
    flatShading: true,
  });
  const snowCapMat = new THREE.MeshStandardMaterial({
    color: 0xfff4f8,
    emissive: 0xffd2b8,
    emissiveIntensity: 0.28,
    roughness: 0.42,
    flatShading: true,
  });

  // 严格校验边界：每座雪山满足 |x|+r <= 2.24 且 |z|+r <= 2.24，绝不超出透明立方体 (内壁 ±2.42)
  const peaks = [
    { x: 0.68, z: -1.42, r: 0.8, h: 1.92 },
    { x: 1.56, z: -1.48, r: 0.64, h: 1.42 },
    { x: -0.22, z: -1.58, r: 0.58, h: 1.28 },
  ];
  for (const pk of peaks) {
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(pk.r, pk.h, 7), mountainRockMat);
    mtn.position.set(pk.x, pk.h / 2 + 0.1, pk.z);
    root.add(mtn);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(pk.r * 0.48, pk.h * 0.46, 7), snowCapMat);
    cap.position.set(pk.x, pk.h * 0.78 + 0.11, pk.z);
    root.add(cap);
  }

  // 雪山旁、小白狗后侧的 3D 温馨童话圣诞小狗木屋（斜向正前方，正面一眼可见红屋顶、圆拱花环门洞与暖黄小窗）
  const doghouse = new THREE.Group();
  doghouse.position.set(-1.56, 0.14, -1.04);
  doghouse.rotation.y = -0.34;

  const cabinWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7e3c8,
    roughness: 0.62,
  });
  const cabinTrimMat = new THREE.MeshStandardMaterial({
    color: 0x7c4a2b,
    roughness: 0.72,
  });
  const cabinRoofMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9385a,
    emissive: 0x4d0e1e,
    emissiveIntensity: 0.22,
    roughness: 0.48,
    clearcoat: 0.18,
  });
  const cabinSnowMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff8fc,
    roughness: 0.5,
    clearcoat: 0.2,
  });
  const doorHoleMat = new THREE.MeshStandardMaterial({
    color: 0x26151c,
    roughness: 0.85,
  });
  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: 0xffe89e,
    emissive: 0xffb838,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });

  // 屋身 + 门前小木阶
  const cabinBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 0.96), cabinWallMat);
  cabinBody.position.y = 0.34;
  doghouse.add(cabinBody);

  const porchStep = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.28), cabinTrimMat);
  porchStep.position.set(0, 0.04, 0.56);
  doghouse.add(porchStep);

  // 人字形斜坡红屋顶 + 屋顶积雪层
  for (const side of [-1, 1]) {
    const slope = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 1.16), cabinRoofMat);
    slope.position.set(side * 0.28, 0.84, 0);
    slope.rotation.z = side * -0.68;
    doghouse.add(slope);

    const snowSlope = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 1.18), cabinSnowMat);
    snowSlope.position.set(side * 0.29, 0.89, 0);
    snowSlope.rotation.z = side * -0.68;
    doghouse.add(snowSlope);
  }
  // 屋脊积雪圆条 + 前后山墙三角补面
  const ridgeSnow = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.18, 10), cabinSnowMat);
  ridgeSnow.rotation.x = Math.PI / 2;
  ridgeSnow.position.set(0, 1.07, 0);
  doghouse.add(ridgeSnow);

  const gableGeo = new THREE.ConeGeometry(0.65, 0.38, 4);
  const gable = new THREE.Mesh(gableGeo, cabinWallMat);
  gable.rotation.y = Math.PI / 4;
  gable.scale.set(1.0, 1.0, 1.02);
  gable.position.set(0, 0.85, 0);
  doghouse.add(gable);

  // 正面温暖圆拱小狗门洞 + 木门框 + 门顶迷你圣诞小花环
  const doorRect = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.06), doorHoleMat);
  doorRect.position.set(0, 0.18, 0.47);
  const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 16), doorHoleMat);
  doorArch.rotation.x = Math.PI / 2;
  doorArch.position.set(0, 0.34, 0.47);
  doghouse.add(doorRect, doorArch);

  const miniWreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.036, 8, 16),
    new THREE.MeshStandardMaterial({ color: 0x1e6b4a, roughness: 0.5 })
  );
  miniWreath.position.set(0, 0.68, 0.5);
  const wreathBow = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), cabinRoofMat);
  wreathBow.position.set(0, 0.79, 0.52);
  doghouse.add(miniWreath, wreathBow);

  // 右侧墙温暖发光小窗户（带十字窗棂）
  const winPane = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.24), warmWindowMat);
  winPane.position.set(0.46, 0.38, 0.04);
  const winFrameH = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.28), cabinTrimMat);
  winFrameH.position.set(0.46, 0.38, 0.04);
  const winFrameV = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.03), cabinTrimMat);
  winFrameV.position.set(0.46, 0.38, 0.04);
  doghouse.add(winPane, winFrameH, winFrameV);

  // 小烟囱 + 蓬松小雪球烟云
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.16), cabinTrimMat);
  chimney.position.set(-0.22, 1.06, -0.2);
  const puff1 = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), cabinSnowMat);
  puff1.position.set(-0.22, 1.32, -0.2);
  const puff2 = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), cabinSnowMat);
  puff2.position.set(-0.16, 1.48, -0.24);
  doghouse.add(chimney, puff1, puff2);

  root.add(doghouse);

  // 左后方暖金落日 + 晚霞光晕
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffecaa }));
  sun.position.set(-1.35, 1.95, -1.78);
  root.add(sun);

  if (glowTexture) {
    const sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffaa5c,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
      })
    );
    sunHalo.scale.set(3.8, 3.8, 1);
    sun.add(sunHalo);
  }

  // 右侧微缩乡村木栅栏（还原原图右背景木篱笆）
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b472f, roughness: 0.8 });
  const postGeo = new THREE.BoxGeometry(0.08, 0.62, 0.08);
  for (let i = 0; i < 4; i++) {
    const post = new THREE.Mesh(postGeo, woodMat);
    post.position.set(1.98, 0.42, -0.55 + i * 0.58);
    root.add(post);
  }
  for (const ry of [0.34, 0.56]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.85), woodMat);
    rail.position.set(1.98, ry, 0.32);
    root.add(rail);
  }

  // 铺满整个草坪地面的立体鲜花花海（140 朵 3D 五瓣立体鲜花 + 嫩绿花叶，避开湖泊与角色正脚下）
  const flowerColors = [0xff7eb6, 0xc084fc, 0xfde047, 0xf43f5e, 0xffc8e6, 0xa855f7, 0xfff5f8];
  const petalGeo = new THREE.SphereGeometry(0.078, 7, 7);
  const centerGeo = new THREE.SphereGeometry(0.055, 7, 7);
  const leafGeo = new THREE.SphereGeometry(0.095, 6, 6);

  const petalMats = flowerColors.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.26,
        roughness: 0.4,
      })
  );
  const centerMat = new THREE.MeshStandardMaterial({
    color: 0xffd54f,
    emissive: 0xd98a00,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x3f8f45,
    roughness: 0.6,
  });

  // 确定性低差异网格铺满整个 4.8×4.8 立方体草坪（仅避开左后方夕阳湖泊和远山基底）
  let flowerIdx = 0;
  const gridCols = 14;
  const gridRows = 12;
  for (let row = 0; row < gridRows; row++) {
    for (let col = 0; col < gridCols; col++) {
      const jitterX = (Math.sin(flowerIdx * 12.7 + 1.3) * 0.5) * 0.28;
      const jitterZ = (Math.cos(flowerIdx * 9.3 + 2.1) * 0.5) * 0.28;
      const fx = -2.18 + (col / (gridCols - 1)) * 4.36 + jitterX;
      const fz = -2.05 + (row / (gridRows - 1)) * 4.22 + jitterZ;
      flowerIdx++;

      // 避开湖泊、雪山基底、左侧圣诞小屋以及小猩猩/白狗正下方
      if (fx > -1.12 && fx < 0.5 && fz < -0.28) continue;
      if (fz < -1.02) continue;
      if (Math.hypot(fx + 1.46, fz + 1.16) < 0.72) continue;
      if (Math.hypot(fx - 0.76, fz - 0.38) < 0.52) continue;
      if (Math.hypot(fx + 0.98, fz - 0.62) < 0.42) continue;

      const flower = new THREE.Group();
      const pMat = petalMats[flowerIdx % petalMats.length];

      // 底部两片嫩绿小花叶
      const lf1 = new THREE.Mesh(leafGeo, leafMat);
      lf1.scale.set(1.25, 0.28, 0.65);
      lf1.position.set(0.06, 0.02, 0);
      lf1.rotation.y = flowerIdx * 0.7;
      flower.add(lf1);

      // 5 片立体小花瓣围成一圈 + 亮黄花蕊
      for (let p = 0; p < 5; p++) {
        const pa = (p / 5) * Math.PI * 2;
        const petal = new THREE.Mesh(petalGeo, pMat);
        petal.scale.set(1.0, 0.48, 0.85);
        petal.position.set(Math.cos(pa) * 0.085, 0.075, Math.sin(pa) * 0.085);
        flower.add(petal);
      }
      const core = new THREE.Mesh(centerGeo, centerMat);
      core.scale.set(1.0, 0.65, 1.0);
      core.position.y = 0.095;
      flower.add(core);

      const fScale = 0.72 + (flowerIdx % 4) * 0.16;
      flower.scale.setScalar(fScale);
      flower.position.set(fx, 0.14 + (flowerIdx % 3) * 0.025, fz);
      flower.rotation.y = flowerIdx * 1.1;
      root.add(flower);
    }
  }

  // ========== 3. 核心互动主角：小猩猩 & 白色毛绒小狗 ==========
  const gorilla = createCuteGorilla3D();
  gorilla.position.set(0.76, 0.14, 0.38);
  gorilla.rotation.y = -0.36;
  gorilla.scale.setScalar(0.95);
  root.add(gorilla);

  const whiteDog = createPlayfulWhiteDog3D();
  whiteDog.position.set(-0.98, 0.14, 0.62);
  whiteDog.rotation.y = 0.42;
  whiteDog.scale.setScalar(1.02);
  root.add(whiteDog);

  // 夕阳暖橙补光（让小猩猩和白狗身上泛出柔和温暖的夕阳金边）
  const sunsetLight = new THREE.PointLight(0xffbd78, 2.6, 13);
  sunsetLight.position.set(-1.6, 2.5, 2.2);
  root.add(sunsetLight);

  return root;
}

/**
 * 树顶粉色爱心左侧专用：趴在爱心上、穿着圣诞服饰的 3D 蓬松小白狗
 */
export function createTopperSantaWhiteDog3D() {
  const g = new THREE.Group();

  const whiteFurMat = new THREE.MeshPhysicalMaterial({
    color: 0xead1a3, // 示例图同款暖奶茶浅棕色
    roughness: 0.42,
    clearcoat: 0.22,
  });
  const earBrownMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2c38d,
    roughness: 0.46,
    clearcoat: 0.18,
  });
  const santaRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    emissive: 0x6b0b22,
    emissiveIntensity: 0.28,
    roughness: 0.42,
    clearcoat: 0.22,
  });
  const trimWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.5,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffe08a,
    emissive: 0x8a6118,
    emissiveIntensity: 0.4,
    metalness: 0.8,
    roughness: 0.2,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1418, roughness: 0.16 });
  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xff8cb8,
    emissive: 0xff5c9a,
    emissiveIntensity: 0.25,
  });

  const sphere = new THREE.SphereGeometry(1, 18, 14);
  const smallSphere = new THREE.SphereGeometry(1, 10, 10);

  // 趴姿圆润小身子（穿红白圣诞小外套）
  const coatBody = new THREE.Mesh(sphere, santaRedMat);
  coatBody.scale.set(0.46, 0.34, 0.56);
  coatBody.position.set(0, 0.18, -0.06);
  g.add(coatBody);

  // 圣诞外套白色毛绒领边与下摆
  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 10, 20), trimWhiteMat);
  collarTrim.rotation.x = Math.PI / 2 - 0.35;
  collarTrim.position.set(0, 0.34, 0.24);
  g.add(collarTrim);

  const beltGold = new THREE.Mesh(smallSphere, goldMat);
  beltGold.scale.set(0.09, 0.09, 0.06);
  beltGold.position.set(0, 0.34, 0.36);
  g.add(beltGold);

  // 两只扒在爱心弧顶上的小白前爪 + 背后微翘的两只后爪
  for (const dir of [-1, 1]) {
    const frontPaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 8, 10), whiteFurMat);
    frontPaw.position.set(dir * 0.28, 0.06, 0.42);
    frontPaw.rotation.x = Math.PI / 2.2;
    frontPaw.rotation.z = dir * -0.15;
    g.add(frontPaw);

    const backPaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.2, 8, 10), whiteFurMat);
    backPaw.position.set(dir * 0.26, 0.14, -0.52);
    backPaw.rotation.x = Math.PI / 2.6;
    g.add(backPaw);
  }

  // 蓬松翘起小白尾
  const tail = new THREE.Mesh(smallSphere, whiteFurMat);
  tail.scale.set(0.14, 0.18, 0.14);
  tail.position.set(0, 0.34, -0.62);
  g.add(tail);

  // 圆滚滚蓬松大脑袋（微微抬头向前卖萌）
  const head = new THREE.Mesh(sphere, whiteFurMat);
  head.scale.set(0.46, 0.42, 0.44);
  head.position.set(0, 0.54, 0.34);
  g.add(head);

  // 垂耳
  for (const dir of [-1, 1]) {
    const ear = new THREE.Mesh(sphere, earBrownMat);
    ear.scale.set(0.16, 0.26, 0.14);
    ear.position.set(dir * 0.42, 0.46, 0.3);
    ear.rotation.z = dir * -0.22;
    g.add(ear);
  }

  // 五官（亮豆眼 + 粉腮红 + 小黑鼻）
  for (const dir of [-1, 1]) {
    const eye = new THREE.Mesh(smallSphere, darkMat);
    eye.scale.setScalar(0.055);
    eye.position.set(dir * 0.16, 0.58, 0.74);
    g.add(eye);

    const blush = new THREE.Mesh(smallSphere, blushMat);
    blush.scale.set(0.085, 0.05, 0.03);
    blush.position.set(dir * 0.27, 0.49, 0.71);
    g.add(blush);
  }
  const nose = new THREE.Mesh(smallSphere, darkMat);
  nose.scale.set(0.06, 0.045, 0.05);
  nose.position.set(0, 0.51, 0.78);
  g.add(nose);

  // 立体黑色 w 微笑嘴巴 + 开心小红舌（还原示例图超萌表情）
  const topSmileL = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0.49, 0.77),
    new THREE.Vector3(-0.06, 0.42, 0.78),
    new THREE.Vector3(-0.12, 0.47, 0.75)
  );
  const topSmileR = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0.49, 0.77),
    new THREE.Vector3(0.06, 0.42, 0.78),
    new THREE.Vector3(0.12, 0.47, 0.75)
  );
  g.add(
    new THREE.Mesh(new THREE.TubeGeometry(topSmileL, 10, 0.02, 8, false), darkMat),
    new THREE.Mesh(new THREE.TubeGeometry(topSmileR, 10, 0.02, 8, false), darkMat)
  );

  const topTongueMat = new THREE.MeshStandardMaterial({ color: 0xd94862, roughness: 0.35 });
  const topTongue = new THREE.Mesh(smallSphere, topTongueMat);
  topTongue.scale.set(0.085, 0.075, 0.05);
  topTongue.position.set(0, 0.41, 0.76);
  g.add(topTongue);

  // 歪戴的红白绒球圣诞帽
  const hat = new THREE.Group();
  hat.position.set(-0.04, 0.88, 0.32);
  hat.rotation.z = 0.22;
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.085, 10, 22), trimWhiteMat);
  brim.rotation.x = Math.PI / 2;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.56, 18), santaRedMat);
  cone.position.y = 0.28;
  const pom = new THREE.Mesh(smallSphere, trimWhiteMat);
  pom.scale.setScalar(0.11);
  pom.position.set(-0.08, 0.58, 0);
  hat.add(brim, cone, pom);
  g.add(hat);

  return g;
}

/**
 * 树顶粉色爱心右侧专用：趴在爱心上、穿着圣诞老人服饰、留着蓬松白胡子的 3D 圣诞小猩猩
 */
export function createTopperSantaGorilla3D() {
  const g = new THREE.Group();

  const furDarkMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b2d2b,
    roughness: 0.58,
    clearcoat: 0.16,
  });
  const faceSkinMat = new THREE.MeshPhysicalMaterial({
    color: 0xc99f86,
    roughness: 0.45,
    clearcoat: 0.2,
  });
  const santaRedMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9263e,
    emissive: 0x5c0c18,
    emissiveIntensity: 0.28,
    roughness: 0.44,
    clearcoat: 0.2,
  });
  const beardWhiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    emissive: 0xffeef6,
    emissiveIntensity: 0.15,
    roughness: 0.48,
    clearcoat: 0.18,
  });
  const beltBlackMat = new THREE.MeshStandardMaterial({ color: 0x1b1518, roughness: 0.3 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xffe08a,
    emissive: 0x8a6118,
    emissiveIntensity: 0.4,
    metalness: 0.82,
    roughness: 0.2,
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x171110, roughness: 0.15 });
  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xf48ea6,
    emissive: 0xc94a6e,
    emissiveIntensity: 0.24,
  });

  const sphere = new THREE.SphereGeometry(1, 18, 14);
  const smallSphere = new THREE.SphereGeometry(1, 10, 10);

  // 趴姿红白圣诞老人外套身体 + 黑腰带小金扣
  const santaBody = new THREE.Mesh(sphere, santaRedMat);
  santaBody.scale.set(0.5, 0.38, 0.58);
  santaBody.position.set(0, 0.2, -0.06);
  g.add(santaBody);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 22), beltBlackMat);
  belt.scale.set(1.08, 0.85, 1.0);
  belt.position.set(0, 0.2, -0.06);
  g.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), goldMat);
  buckle.position.set(0, 0.54, -0.06);
  g.add(buckle);

  const collarTrim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.085, 10, 22), beardWhiteMat);
  collarTrim.rotation.x = Math.PI / 2 - 0.32;
  collarTrim.position.set(0, 0.38, 0.24);
  g.add(collarTrim);

  // 趴在爱心弧顶上的红袖双臂 + 浅棕小手掌 + 后腿小靴子
  for (const dir of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.26, 8, 10), santaRedMat);
    arm.position.set(dir * 0.34, 0.1, 0.38);
    arm.rotation.x = Math.PI / 2.2;
    arm.rotation.z = dir * -0.18;
    g.add(arm);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.04, 8, 14), beardWhiteMat);
    cuff.position.set(dir * 0.34, 0.06, 0.52);
    g.add(cuff);

    const paw = new THREE.Mesh(smallSphere, faceSkinMat);
    paw.scale.set(0.13, 0.1, 0.14);
    paw.position.set(dir * 0.34, 0.04, 0.58);
    g.add(paw);

    const boot = new THREE.Mesh(smallSphere, beltBlackMat);
    boot.scale.set(0.14, 0.11, 0.18);
    boot.position.set(dir * 0.28, 0.14, -0.56);
    g.add(boot);
  }

  // 圆润小猩猩脑袋
  const head = new THREE.Mesh(sphere, furDarkMat);
  head.scale.set(0.46, 0.44, 0.44);
  head.position.set(0, 0.62, 0.3);
  g.add(head);

  // 两侧小圆耳
  for (const dir of [-1, 1]) {
    const ear = new THREE.Mesh(smallSphere, furDarkMat);
    ear.scale.set(0.14, 0.16, 0.1);
    ear.position.set(dir * 0.44, 0.62, 0.28);
    g.add(ear);
  }

  // 经典浅棕猩猩脸盘 + 眉弓 + 亮眼 + 鼻头
  const face = new THREE.Mesh(sphere, faceSkinMat);
  face.scale.set(0.34, 0.28, 0.24);
  face.position.set(0, 0.6, 0.54);
  g.add(face);

  for (const dir of [-1, 1]) {
    const eye = new THREE.Mesh(smallSphere, darkMat);
    eye.scale.setScalar(0.056);
    eye.position.set(dir * 0.14, 0.68, 0.72);
    g.add(eye);

    const blush = new THREE.Mesh(smallSphere, blushMat);
    blush.scale.set(0.075, 0.045, 0.03);
    blush.position.set(dir * 0.24, 0.58, 0.7);
    g.add(blush);
  }
  const nose = new THREE.Mesh(smallSphere, faceSkinMat);
  nose.scale.set(0.1, 0.07, 0.08);
  nose.position.set(0, 0.58, 0.76);
  g.add(nose);

  // 标志性蓬松雪白圣诞老人大胡子（八字胡 + 多团云朵白络腮胡）
  const beardPuffs = [
    [0, 0.36, 0.72, 0.18],
    [-0.16, 0.42, 0.7, 0.15],
    [0.16, 0.42, 0.7, 0.15],
    [-0.26, 0.5, 0.64, 0.12],
    [0.26, 0.5, 0.64, 0.12],
    [0, 0.26, 0.7, 0.14],
  ];
  for (const [bx, by, bz, br] of beardPuffs) {
    const puff = new THREE.Mesh(smallSphere, beardWhiteMat);
    puff.scale.setScalar(br);
    puff.position.set(bx, by, bz);
    g.add(puff);
  }
  // 蓬松白色八字胡
  for (const dir of [-1, 1]) {
    const stache = new THREE.Mesh(smallSphere, beardWhiteMat);
    stache.scale.set(0.14, 0.075, 0.08);
    stache.position.set(dir * 0.11, 0.51, 0.78);
    stache.rotation.z = dir * -0.22;
    g.add(stache);
  }

  // 红白绒球圣诞老人帽
  const hat = new THREE.Group();
  hat.position.set(0.04, 0.96, 0.28);
  hat.rotation.z = -0.2;
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.095, 10, 22), beardWhiteMat);
  brim.rotation.x = Math.PI / 2;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.62, 18), santaRedMat);
  cone.position.y = 0.3;
  const pom = new THREE.Mesh(smallSphere, beardWhiteMat);
  pom.scale.setScalar(0.12);
  pom.position.set(0.1, 0.62, 0);
  hat.add(brim, cone, pom);
  g.add(hat);

  return g;
}

