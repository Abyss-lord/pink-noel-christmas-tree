import * as THREE from 'three';

/**
 * 圣诞树左上方 & 右上方夜空 3D 粒子烟花系统
 * 包含上升流星尾迹 + 高空双色球形粒子绽放 + 重力下坠闪烁衰减
 */

const FIREWORK_PALETTES = [
  [0xff85c0, 0xffe6f2, 0xffd78a], // 樱粉 + 奶油白 + 香槟金
  [0xffd08a, 0xfff6d6, 0xff9ed2], // 暖金 + 星白 + 玫瑰粉
  [0xd8b4fe, 0xffb8df, 0xffffff], // 丁香紫 + 樱花粉 + 纯白
  [0x93dcff, 0xe0f2fe, 0xffb7d5], // 冰晶蓝 + 雪白 + 粉霞
  [0xff6fa5, 0xffb3c6, 0xffe09e], // 玫红 + 蜜桃粉 + 浅金
];

class FireworkBurst {
  constructor(origin, target, palette, glowTexture) {
    this.phase = 'rise'; // 'rise' -> 'explode' -> 'done'
    this.origin = origin.clone();
    this.target = target.clone();
    this.palette = palette;
    this.age = 0;
    this.riseDuration = 0.52 + Math.random() * 0.22;
    this.explodeDuration = 2.1 + Math.random() * 0.6;

    this.group = new THREE.Group();

    // 1. 上升流星尾迹（16 颗粒子）
    const trailCount = 16;
    const trailPos = new Float32Array(trailCount * 3);
    for (let i = 0; i < trailCount; i++) {
      trailPos[i * 3] = origin.x;
      trailPos[i * 3 + 1] = origin.y;
      trailPos[i * 3 + 2] = origin.z;
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    this.trailMat = new THREE.PointsMaterial({
      size: 0.36,
      map: glowTexture,
      color: palette[1],
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.trailPoints = new THREE.Points(trailGeo, this.trailMat);
    this.group.add(this.trailPoints);

    // 2. 绽放粒子（约 150 颗双层配色绚丽球形烟花）
    this.burstCount = 150;
    const burstPos = new Float32Array(this.burstCount * 3);
    const burstCol = new Float32Array(this.burstCount * 3);
    this.velocities = new Float32Array(this.burstCount * 3);

    const cMain = new THREE.Color(palette[0]);
    const cCore = new THREE.Color(palette[1]);
    const cTip = new THREE.Color(palette[2]);

    for (let i = 0; i < this.burstCount; i++) {
      const i3 = i * 3;
      burstPos[i3] = target.x;
      burstPos[i3 + 1] = target.y;
      burstPos[i3 + 2] = target.z;

      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1);
      const isInner = i < 45;
      const speed = isInner ? 2.8 + Math.random() * 2.0 : 5.4 + Math.random() * 3.6;

      this.velocities[i3] = Math.sin(phi) * Math.cos(theta) * speed;
      this.velocities[i3 + 1] = Math.cos(phi) * speed;
      this.velocities[i3 + 2] = Math.sin(phi) * Math.sin(theta) * speed * 0.5;

      const col = isInner ? cCore : Math.random() < 0.65 ? cMain : cTip;
      burstCol[i3] = col.r;
      burstCol[i3 + 1] = col.g;
      burstCol[i3 + 2] = col.b;
    }

    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    burstGeo.setAttribute('color', new THREE.BufferAttribute(burstCol, 3));

    this.burstMat = new THREE.PointsMaterial({
      size: 0.56,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.burstPoints = new THREE.Points(burstGeo, this.burstMat);
    this.burstPoints.visible = false;
    this.group.add(this.burstPoints);
  }

  update(dt) {
    this.age += dt;

    if (this.phase === 'rise') {
      const t = Math.min(this.age / this.riseDuration, 1);
      const ease = 1 - Math.pow(1 - t, 2.2);
      const curX = THREE.MathUtils.lerp(this.origin.x, this.target.x, ease);
      const curY = THREE.MathUtils.lerp(this.origin.y, this.target.y, ease);
      const curZ = THREE.MathUtils.lerp(this.origin.z, this.target.z, ease);

      const pos = this.trailPoints.geometry.attributes.position.array;
      for (let i = pos.length / 3 - 1; i > 0; i--) {
        pos[i * 3] = pos[(i - 1) * 3];
        pos[i * 3 + 1] = pos[(i - 1) * 3 + 1];
        pos[i * 3 + 2] = pos[(i - 1) * 3 + 2];
      }
      pos[0] = curX;
      pos[1] = curY;
      pos[2] = curZ;
      this.trailPoints.geometry.attributes.position.needsUpdate = true;

      if (t >= 1) {
        this.phase = 'explode';
        this.age = 0;
        this.trailPoints.visible = false;
        this.burstPoints.visible = true;
        this.burstMat.opacity = 1;
      }
      return false;
    }

    if (this.phase === 'explode') {
      const t = Math.min(this.age / this.explodeDuration, 1);
      const pos = this.burstPoints.geometry.attributes.position.array;
      const drag = Math.pow(0.26, dt); // 空气阻力让烟花优雅舒展后缓缓飘落
      const gravity = -1.65 * dt;

      for (let i = 0; i < this.burstCount; i++) {
        const i3 = i * 3;
        this.velocities[i3] *= drag;
        this.velocities[i3 + 1] = this.velocities[i3 + 1] * drag + gravity;
        this.velocities[i3 + 2] *= drag;

        pos[i3] += this.velocities[i3] * dt;
        pos[i3 + 1] += this.velocities[i3 + 1] * dt;
        pos[i3 + 2] += this.velocities[i3 + 2] * dt;
      }
      this.burstPoints.geometry.attributes.position.needsUpdate = true;

      // 后半段带柔和星闪衰减
      const twinkle = 0.85 + 0.15 * Math.sin(this.age * 24);
      this.burstMat.opacity = Math.max(0, (1 - Math.pow(t, 1.8)) * twinkle);
      this.burstMat.size = 0.58 * (1 - t * 0.35);

      if (t >= 1) {
        this.phase = 'done';
        return true;
      }
    }
    return false;
  }

  dispose() {
    this.trailPoints.geometry.dispose();
    this.trailMat.dispose();
    this.burstPoints.geometry.dispose();
    this.burstMat.dispose();
  }
}

export class SkyFireworksSystem {
  constructor(scene, glowTexture) {
    this.scene = scene;
    this.glowTexture = glowTexture;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.bursts = [];
    this.nextSide = -1; // -1 左上, +1 右上 交替绽放
    this.cooldown = 0.18;

    // 初始在左上与右上各预放 2 朵（数量加倍），进页面即见满天烟花
    this._spawn(-1, true);
    this._spawn(1, true);
    this._spawn(-1, false);
    this._spawn(1, false);
  }

  _spawn(side, instant = false) {
    const x = side * (5.2 + Math.random() * 6.4);
    const y = 2.8 + Math.random() * 5.8;
    const z = -5.5 - Math.random() * 4.5;

    const origin = new THREE.Vector3(x + (Math.random() - 0.5) * 1.4, y - 5.2, z);
    const target = new THREE.Vector3(x, y, z);
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];

    const burst = new FireworkBurst(origin, target, palette, this.glowTexture);
    if (instant) {
      burst.age = burst.riseDuration * 0.85;
    }
    this.group.add(burst.group);
    this.bursts.push(burst);
  }

  update(dt) {
    this.cooldown -= dt;
    if (this.cooldown <= 0 && this.bursts.length < 10) {
      this._spawn(this.nextSide, false);
      this.nextSide *= -1;
      this.cooldown = 0.45 + Math.random() * 0.4;
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const done = this.bursts[i].update(dt);
      if (done) {
        this.group.remove(this.bursts[i].group);
        this.bursts[i].dispose();
        this.bursts.splice(i, 1);
      }
    }
  }
}
