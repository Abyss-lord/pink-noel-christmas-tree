import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { createMaltese3DFigurine } from './maltese3D.js';
import { createChristmasOrnament3D } from './christmasOrnaments3D.js';
import {
  createCenterDiorama3D,
  createTopperSantaWhiteDog3D,
  createTopperSantaGorilla3D,
} from './centerDiorama3D.js?v=30';
import { SkyFireworksSystem } from './fireworks.js';

/**
 * 梦幻粉色 3D 粒子圣诞树 × 线条小狗 IP 核心场景
 * 视觉参考 noel-particle-tree：
 * - 6 层蓬松垂坠树冠 + 樱花粉/奶油白/丁香紫细腻呼吸闪烁着色器粒子
 * - 4.25 圈丝滑粉金螺旋流光丝带 + 马卡龙色泽装饰球
 * - 树顶璀璨粉金立体爱心 + 树脚旋转粉白涟漪星河光环
 * - 树身环绕 10 个线条小狗（白狗马尔济斯 & 小金毛）圣诞挂件 + 树脚双狗贴贴立体立牌
 */

export const SCENE_MODE = {
  TREE: 'TREE',
  SCATTER: 'SCATTER',
  FOCUS: 'FOCUS',
};

const LEAF_PALETTE = [0xd9468f, 0xff7eb6, 0xff9ed2, 0xc056a8, 0xf472b6, 0xffc4e3];
const CORE_PALETTE = [0x6d1b58, 0x8f246e, 0xa8327d, 0x58164b];
const ORNAMENT_PALETTE = [0x93dcff, 0x9ef5d8, 0xd8b4fe, 0xffd08a, 0xff7eb6, 0xffe4f2];

function createSoftGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,222,240,0.88)');
  grad.addColorStop(0.65, 'rgba(255,158,210,0.25)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 程序化生成巴洛克画框复古玫瑰丝绒背面纹理（菱格压纹 + 居中鎏金雪花爱心印章）
 */
function createVintageBackTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 612;
  const ctx = canvas.getContext('2d');

  // 深玫瑰紫丝绒渐变底色
  const grad = ctx.createRadialGradient(256, 306, 40, 256, 306, 360);
  grad.addColorStop(0, '#6a2656');
  grad.addColorStop(0.65, '#3e1538');
  grad.addColorStop(1, '#260b24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 612);

  // 细腻菱格暗纹
  ctx.strokeStyle = 'rgba(245, 208, 138, 0.14)';
  ctx.lineWidth = 1.5;
  const step = 44;
  for (let x = -612; x < 1124; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 612, 612);
    ctx.moveTo(x + 612, 0);
    ctx.lineTo(x, 612);
    ctx.stroke();
  }

  // 双层鎏金内框
  ctx.strokeStyle = 'rgba(245, 208, 138, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 460, 560);
  ctx.strokeStyle = 'rgba(245, 208, 138, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 432, 532);

  // 居中复古鎏金徽章环 + 精致雪花/爱心印章
  ctx.strokeStyle = 'rgba(255, 224, 158, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 306, 68, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.arc(256, 306, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffe2a0';
  ctx.font = '56px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('❄', 256, 308);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * 程序化生成微磨砂冰面纹理（冰晶划痕 + 径向柔雾渐隐 + 树底倒影高光）
 */
function createIceFloorTextures() {
  const size = 512;

  // 1. 冰面漫反射 + 柔和粉蓝倒影光晕
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bgGrad = cCtx.createRadialGradient(256, 256, 12, 256, 256, 252);
  bgGrad.addColorStop(0, 'rgba(210, 175, 225, 0.52)');
  bgGrad.addColorStop(0.24, 'rgba(130, 115, 175, 0.36)');
  bgGrad.addColorStop(0.55, 'rgba(42, 34, 62, 0.24)');
  bgGrad.addColorStop(0.85, 'rgba(16, 10, 24, 0.08)');
  bgGrad.addColorStop(1, 'rgba(10, 4, 16, 0)');
  cCtx.fillStyle = bgGrad;
  cCtx.fillRect(0, 0, size, size);

  // 细腻冰面薄雾斑驳与微滑冰痕
  for (let i = 0; i < 95; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 20 + Math.random() * 210;
    const x = 256 + Math.cos(a) * r;
    const y = 256 + Math.sin(a) * r;
    const w = 24 + Math.random() * 68;
    cCtx.save();
    cCtx.translate(x, y);
    cCtx.rotate(Math.random() * Math.PI);
    cCtx.strokeStyle = `rgba(225, 235, 255, ${0.03 + Math.random() * 0.05})`;
    cCtx.lineWidth = 1 + Math.random() * 1.5;
    cCtx.beginPath();
    cCtx.moveTo(-w / 2, 0);
    cCtx.quadraticCurveTo(0, (Math.random() - 0.5) * 14, w / 2, 0);
    cCtx.stroke();
    cCtx.restore();
  }

  // 2. 粗糙度贴图（中心更光滑似镜面冰，外围微磨砂）
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');
  const rGrad = rCtx.createRadialGradient(256, 256, 20, 256, 256, 256);
  rGrad.addColorStop(0, '#242424');
  rGrad.addColorStop(0.5, '#4c4c4c');
  rGrad.addColorStop(1, '#999999');
  rCtx.fillStyle = rGrad;
  rCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  return { map, roughnessMap };
}

/**
 * 程序化生成欧式古典巴洛克雕花鎏金画框纹理（漫反射 + 浮雕凹凸贴图）
 */
function createBaroqueFrameTextures() {
  const w = 512;
  const h = 128;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  // 古典鎏金渐变底色（带做旧古铜暗沟）
  const baseGrad = cCtx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#6e4714');
  baseGrad.addColorStop(0.14, '#f5d284');
  baseGrad.addColorStop(0.28, '#9a6820');
  baseGrad.addColorStop(0.5, '#ffe7a6');
  baseGrad.addColorStop(0.72, '#9a6820');
  baseGrad.addColorStop(0.86, '#f5d284');
  baseGrad.addColorStop(1, '#5e3b0e');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, w, h);

  // 凹凸基座
  const bumpGrad = bCtx.createLinearGradient(0, 0, 0, h);
  bumpGrad.addColorStop(0, '#222');
  bumpGrad.addColorStop(0.16, '#ccc');
  bumpGrad.addColorStop(0.3, '#555');
  bumpGrad.addColorStop(0.5, '#eee');
  bumpGrad.addColorStop(0.7, '#555');
  bumpGrad.addColorStop(0.84, '#ccc');
  bumpGrad.addColorStop(1, '#222');
  bCtx.fillStyle = bumpGrad;
  bCtx.fillRect(0, 0, w, h);

  // 巴洛克重复卷草花纹 + 串珠连珠浮雕
  const repeats = 8;
  const step = w / repeats;
  for (let i = 0; i < repeats; i++) {
    const cx = i * step + step / 2;

    // 卷草 S 形浮雕花纹
    for (const target of [
      { ctx: cCtx, stroke: '#fff2c4', shadow: '#5b390c', fill: '#ffe39a' },
      { ctx: bCtx, stroke: '#ffffff', shadow: '#333333', fill: '#eeeeee' },
    ]) {
      const ctx = target.ctx;
      ctx.save();
      ctx.lineWidth = 4;
      ctx.strokeStyle = target.shadow;
      ctx.beginPath();
      ctx.arc(cx - 12, h * 0.5, 16, 0.2, Math.PI * 1.3);
      ctx.arc(cx + 12, h * 0.5, 16, Math.PI * 1.2, Math.PI * 2.3);
      ctx.stroke();

      ctx.lineWidth = 2.6;
      ctx.strokeStyle = target.stroke;
      ctx.beginPath();
      ctx.arc(cx - 12, h * 0.49, 14, 0.2, Math.PI * 1.3);
      ctx.arc(cx + 12, h * 0.49, 14, Math.PI * 1.2, Math.PI * 2.3);
      ctx.stroke();

      // 中心菱形雕花花蕊
      ctx.fillStyle = target.fill;
      ctx.beginPath();
      ctx.moveTo(cx, h * 0.36);
      ctx.lineTo(cx + 9, h * 0.5);
      ctx.lineTo(cx, h * 0.64);
      ctx.lineTo(cx - 9, h * 0.5);
      ctx.closePath();
      ctx.fill();

      // 上下两排古典连珠纹
      for (const py of [h * 0.16, h * 0.84]) {
        for (let b = 0; b < 4; b++) {
          const bx = i * step + b * (step / 4) + step / 8;
          ctx.beginPath();
          ctx.arc(bx, py, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * 磨砂毛玻璃质感照片纹理（完全不透底，保留温润磨砂反光与精致内衬，不显示文件名）
 */
function createFrostedPhotoTexture(dataUrl) {
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  const drawGlassPhoto = (img) => {
    ctx.fillStyle = '#241225';
    ctx.fillRect(0, 0, 600, 720);

    if (img) {
      const imgRatio = img.width / img.height;
      const boxRatio = 600 / 720;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgRatio > boxRatio) {
        sw = img.height * boxRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxRatio;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 600, 720);
    }

    // 细腻磨砂毛玻璃柔雾层（不透明，仅呈现优雅磨砂光泽，不透出背后物体）
    const frostGrad = ctx.createLinearGradient(0, 0, 600, 720);
    frostGrad.addColorStop(0, 'rgba(255, 242, 250, 0.24)');
    frostGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.05)');
    frostGrad.addColorStop(0.5, 'rgba(255, 232, 246, 0.16)');
    frostGrad.addColorStop(0.72, 'rgba(255, 255, 255, 0.04)');
    frostGrad.addColorStop(1, 'rgba(255, 220, 240, 0.2)');
    ctx.fillStyle = frostGrad;
    ctx.fillRect(0, 0, 600, 720);

    // 内凹古铜金雕花内衬线 + 四角卷花小角饰
    ctx.strokeStyle = 'rgba(246, 211, 142, 0.85)';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 580, 700);
    ctx.strokeStyle = 'rgba(120, 76, 22, 0.72)';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 560, 680);

    ctx.fillStyle = 'rgba(255, 230, 168, 0.85)';
    ctx.font = '24px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('❦', 38, 40);
    ctx.fillText('❦', 562, 40);
    ctx.fillText('❦', 38, 680);
    ctx.fillText('❦', 562, 680);
  };

  drawGlassPhoto(null);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    drawGlassPhoto(img);
    texture.needsUpdate = true;
  };
  img.src = dataUrl;

  return texture;
}

export class ChristmasTreeScene {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.mode = SCENE_MODE.TREE;
    this.prevModeBeforeFocus = SCENE_MODE.TREE;
    this.focusedIndex = -1;

    this.targetRotY = 0;
    this.currentRotY = 0;
    this.targetRotX = 0.05;
    this.currentRotX = 0.05;
    this.autoSpinSpeed = 0.22;
    this.handControlling = false;
    this.cameraDistance = 29.6;
    this.targetCameraDistance = 29.6;

    this.isDragging = false;
    this.dragMoved = false;
    this.lastPointer = { x: 0, y: 0 };
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();

    this.photos = [];
    this.photoItems = [];
    this.ornaments = [];
    this.starOrnaments = [];
    this.christmasOrnaments = [];
    this.baseGifts = [];

    this._initThree();
    this._buildLights();
    this._buildPinkTreeParticles();
    this._buildBaseRippleRing();
    this._buildBaseGifts();
    this._buildOrnaments();
    this._buildChristmasElements();
    this._buildStarOrnaments();
    this._buildTopHeart();
    this._buildCenterDiorama();
    this._buildSnow();
    this.fireworks = new SkyFireworksSystem(this.scene, this.glowTexture);
    this._bindEvents();

    this.clock = new THREE.Clock();
    this._animate();
  }

  _initThree() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x130716, 0.014);

    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 180);
    this.camera.position.set(0, 0.6, this.cameraDistance);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.container.appendChild(this.renderer.domElement);

    // 柔和浪漫的粉金泛光（不把树心烧白）
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(new THREE.Vector2(w, h), 0.42, 0.42, 0.88);
    this.composer.addPass(this.bloomPass);

    this.treeGroup = new THREE.Group();
    this.treeGroup.position.y = -0.95;
    this.scene.add(this.treeGroup);

    this.photoGroup = new THREE.Group();
    this.treeGroup.add(this.photoGroup);

    this.glowTexture = createSoftGlowTexture();
  }

  _buildLights() {
    const ambient = new THREE.AmbientLight(0xfff0f8, 1.18);
    this.scene.add(ambient);

    const frontFill = new THREE.DirectionalLight(0xffffff, 1.05);
    frontFill.position.set(4, 8, 14);
    this.scene.add(frontFill);

    const pinkKey = new THREE.PointLight(0xff9ed2, 2.8, 52);
    pinkKey.position.set(8, 10, 11);
    this.scene.add(pinkKey);

    const lilacRim = new THREE.PointLight(0xd8b4fe, 2.0, 45);
    lilacRim.position.set(-10, 0, -9);
    this.scene.add(lilacRim);

    const warmCore = new THREE.PointLight(0xffd7a2, 2.2, 24);
    warmCore.position.set(0, 1.8, 0);
    this.treeGroup.add(warmCore);
  }

  /**
   * 高密度梦幻粉色圣诞树着色器粒子：
   * 6 层蓬松垂坠树冠 + 4.25 圈粉金流光螺旋丝带 + 独立呼吸闪烁相位
   */
  _buildPinkTreeParticles() {
    // 树身 48,000 颗粒子（基础 28,000 + 底部额外 +10,000 + 中部额外 +10,000）+ 4 条光链 2,800 颗 = 50,800 颗
    const baseLeafCount = 28000;
    const extraBottomCount = 10000;
    const extraMidCount = 10000;
    const leafCount = baseLeafCount + extraBottomCount + extraMidCount;
    const chainCount = 4;
    const pointsPerChain = 700;
    const ribbonCount = chainCount * pointsPerChain;
    const count = leafCount + ribbonCount;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    this.particleTreePos = new Float32Array(count * 3);
    this.particleScatterPos = new Float32Array(count * 3);

    const leafColors = LEAF_PALETTE.map((hex) => new THREE.Color(hex));
    const coreColors = CORE_PALETTE.map((hex) => new THREE.Color(hex));
    const accentColors = ORNAMENT_PALETTE.map((hex) => new THREE.Color(hex));
    const cSparkWhite = new THREE.Color(0xfff5fb);
    const chainPalettes = [
      [new THREE.Color(0xff9ed2), new THREE.Color(0xfff1f8)], // 链 1：樱花粉白
      [new THREE.Color(0xffe0a8), new THREE.Color(0xfff6dc)], // 链 2：暖香槟金
      [new THREE.Color(0xecc4ff), new THREE.Color(0xffd2ea)], // 链 3：丁香粉紫
      [new THREE.Color(0xffffff), new THREE.Color(0xffb8df)], // 链 4：奶油星白
    ];

    const treeHeight = 14.4;
    const baseRadius = 5.85;
    const branchTiers = 6;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const isRibbon = i >= leafCount;
      let tx, ty, tz;
      const col = new THREE.Color();

      if (isRibbon) {
        const ribIdx = i - leafCount;
        const chainIdx = Math.floor(ribIdx / pointsPerChain);
        const t = (ribIdx % pointsPerChain) / pointsPerChain;
        const phaseOffset = chainIdx * (Math.PI / 2) + 0.55;
        const angle = t * Math.PI * 2 * 3.5 + phaseOffset;
        const tierWave = Math.sin(t * Math.PI * branchTiers) * 0.2 * (1 - t);
        const radius = (1 - t * 0.95) * (baseRadius + 0.62) + tierWave;
        const spread = (Math.random() - 0.5) * 0.18;

        tx = Math.cos(angle) * (radius + spread * 0.4);
        ty = t * treeHeight - treeHeight / 2 + spread;
        tz = Math.sin(angle) * (radius + spread * 0.4);

        const pal = chainPalettes[chainIdx % chainPalettes.length];
        col.copy(pal[0]).lerp(pal[1], Math.random());

        sizes[i] = 3.6 + Math.random() * 3.4;
      } else {
        // 6 层超高密度蓬松树冠：基础 2.8W + 底部(0~0.38)额外 1W + 中部(0.32~0.72)额外 1W
        let t;
        if (i < baseLeafCount) {
          t = Math.pow(Math.random(), 1.08);
        } else if (i < baseLeafCount + extraBottomCount) {
          t = Math.random() * 0.38;
        } else {
          t = 0.32 + Math.random() * 0.4;
        }
        const tierPhase = (t * branchTiers) % 1;
        const tierFlare = Math.pow(1 - tierPhase, 1.35) * 0.84 * (1 - t * 0.72);
        const coneR = (1 - t) * baseRadius + tierFlare;
        const radialNorm = Math.random() < 0.38 ? Math.sqrt(Math.random()) * 0.74 : 0.46 + 0.54 * Math.pow(Math.random(), 0.46);
        const radial = coneR * radialNorm;
        const theta = Math.random() * Math.PI * 2;
        const droop = -Math.pow(radialNorm, 1.6) * 0.34 * (1 - t);

        tx = Math.cos(theta) * radial;
        ty = t * treeHeight - treeHeight / 2 + droop + (Math.random() - 0.5) * 0.24;
        tz = Math.sin(theta) * radial;

        if (radialNorm < 0.55) {
          col.copy(coreColors[Math.floor(Math.random() * coreColors.length)]);
          sizes[i] = 2.0 + Math.random() * 2.1;
        } else {
          const rnd = Math.random();
          if (rnd < 0.75) {
            col.copy(leafColors[Math.floor(Math.random() * leafColors.length)]);
            sizes[i] = 1.55 + Math.random() * 2.0;
          } else if (rnd < 0.91) {
            col.copy(cSparkWhite);
            sizes[i] = 1.25 + Math.random() * 1.6;
          } else {
            col.copy(accentColors[Math.floor(Math.random() * accentColors.length)]);
            sizes[i] = 1.85 + Math.random() * 1.9;
          }
        }
      }

      this.particleTreePos[i3] = tx;
      this.particleTreePos[i3 + 1] = ty;
      this.particleTreePos[i3 + 2] = tz;

      // 散开形态：梦幻粉紫星河球壳
      const u = Math.random();
      const v = Math.random();
      const thetaS = u * Math.PI * 2;
      const phiS = Math.acos(2 * v - 1);
      const radiusS = 8.5 + Math.random() * 14.5;

      this.particleScatterPos[i3] = radiusS * Math.sin(phiS) * Math.cos(thetaS);
      this.particleScatterPos[i3 + 1] = radiusS * Math.cos(phiS) * 0.72;
      this.particleScatterPos[i3 + 2] = radiusS * Math.sin(phiS) * Math.sin(thetaS);

      positions[i3] = tx;
      positions[i3 + 1] = ty;
      positions[i3 + 2] = tz;

      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.treeParticleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.treeParticleUniforms,
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        varying vec3 vColor;
        varying float vTwinkle;
        uniform float uTime;
        uniform float uPixelRatio;

        void main() {
          vColor = color;
          float twinkle = 0.72 + 0.28 * sin(uTime * 2.4 + aPhase);
          vTwinkle = twinkle;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * twinkle * uPixelRatio * (25.2 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vTwinkle;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.08, d);
          float glow = pow(core, 2.35);
          vec3 finalCol = mix(vColor, vec3(1.0, 0.93, 0.98), smoothstep(0.14, 0.0, d) * 0.28);
          gl_FragColor = vec4(finalCol, glow * (0.14 + 0.11 * vTwinkle));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    this.treeParticles = new THREE.Points(geo, mat);
    this.treeGroup.add(this.treeParticles);
  }

  /**
   * 冰湖镜面地面 + 交错起伏的发光冰蓝/粉白极光丝带（参考效果图）
   */
  _buildBaseRippleRing() {
    this.baseRipple = new THREE.Group();
    const floorY = -7.38;

    // 1. 广袤微磨砂镜面冰湖地面
    const iceTex = createIceFloorTextures();
    const iceGeo = new THREE.CircleGeometry(36, 72);
    const iceMat = new THREE.MeshPhysicalMaterial({
      map: iceTex.map,
      roughnessMap: iceTex.roughnessMap,
      color: 0xdce6ff,
      emissive: 0x261538,
      emissiveIntensity: 0.45,
      metalness: 0.22,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.14,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const iceDisc = new THREE.Mesh(iceGeo, iceMat);
    iceDisc.rotation.x = -Math.PI / 2;
    iceDisc.position.y = floorY;
    this.baseRipple.add(iceDisc);

    // 2. 冰面柔和树底倒影光斑（模拟圣诞树与极光落在冰面上的朦胧倒影）
    const glowMat = new THREE.MeshBasicMaterial({
      map: this.glowTexture,
      color: 0xc2d8ff,
      transparent: true,
      opacity: 0.38,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const reflectDisc = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 17.5), glowMat);
    reflectDisc.rotation.x = -Math.PI / 2;
    reflectDisc.position.y = floorY + 0.02;
    this.baseRipple.add(reflectDisc);

    // 3. 冰面碎钻闪闪发光粒子层（900 颗独立高频闪烁的冰晶微光）
    const sparkleCount = 900;
    const spPos = new Float32Array(sparkleCount * 3);
    const spCol = new Float32Array(sparkleCount * 3);
    const spSize = new Float32Array(sparkleCount);
    const spPhase = new Float32Array(sparkleCount);
    const cIceWhite = new THREE.Color(0xffffff);
    const cIceBlue = new THREE.Color(0xbce8ff);
    const cIcePink = new THREE.Color(0xffc9e8);
    const cIceGold = new THREE.Color(0xffe8a8);

    for (let i = 0; i < sparkleCount; i++) {
      const r = 1.8 + Math.pow(Math.random(), 0.72) * 16.5;
      const a = Math.random() * Math.PI * 2;
      spPos[i * 3] = Math.cos(a) * r;
      spPos[i * 3 + 1] = floorY + 0.05 + Math.random() * 0.08;
      spPos[i * 3 + 2] = Math.sin(a) * r;

      const rnd = Math.random();
      const col = rnd < 0.48 ? cIceWhite : rnd < 0.72 ? cIceBlue : rnd < 0.88 ? cIcePink : cIceGold;
      spCol[i * 3] = col.r;
      spCol[i * 3 + 1] = col.g;
      spCol[i * 3 + 2] = col.b;

      spSize[i] = 3.2 + Math.random() * 5.2;
      spPhase[i] = Math.random() * Math.PI * 2;
    }

    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    spGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 3));
    spGeo.setAttribute('aSize', new THREE.BufferAttribute(spSize, 1));
    spGeo.setAttribute('aPhase', new THREE.BufferAttribute(spPhase, 1));

    this.iceSparkleUniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
    };

    const spMat = new THREE.ShaderMaterial({
      uniforms: this.iceSparkleUniforms,
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        varying vec3 vColor;
        varying float vSpark;
        uniform float uTime;
        uniform float uPixelRatio;

        void main() {
          vColor = color;
          float wave = 0.5 + 0.5 * sin(uTime * 3.8 + aPhase * 3.0);
          vSpark = pow(wave, 3.2);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (0.45 + 0.95 * vSpark) * uPixelRatio * (18.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vSpark;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          // 十字星芒 + 柔光碎钻内核
          float star = exp(-abs(uv.x) * 14.0) * exp(-abs(uv.y) * 3.2)
                     + exp(-abs(uv.y) * 14.0) * exp(-abs(uv.x) * 3.2);
          float core = smoothstep(0.45, 0.0, d);
          float alpha = clamp((core * 0.65 + star * 0.85) * (0.15 + 0.85 * vSpark), 0.0, 1.0);
          gl_FragColor = vec4(mix(vColor, vec3(1.0), 0.45), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    });

    const iceSparkles = new THREE.Points(spGeo, spMat);
    this.baseRipple.add(iceSparkles);

    this.treeGroup.add(this.baseRipple);
  }

  _buildOrnaments() {
    const sphereGeo = new THREE.SphereGeometry(0.18, 16, 16);
    const materials = ORNAMENT_PALETTE.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 0.32,
          metalness: 0.72,
          roughness: 0.2,
        })
    );

    // 精简装饰物数量：16 只 3D 盲盒线条小狗（覆盖全部 8 款，每款 2 只）+ 36 颗小巧马卡龙彩球
    const totalCount = 52;
    const treeHeight = 13.0;
    const baseRadius = 5.55;
    let dogVariant = 0;

    for (let i = 0; i < totalCount; i++) {
      const isDogFigurine = i % 3 === 1 && dogVariant < 16;

      const t = 0.06 + (i / totalCount) * 0.82;
      const r = (1 - t) * baseRadius * (isDogFigurine ? 0.96 : 0.78 + Math.random() * 0.22);
      const angle = i * 2.39996;
      const treePos = new THREE.Vector3(
        Math.cos(angle) * r,
        t * treeHeight - treeHeight / 2 - 0.35,
        Math.sin(angle) * r
      );

      // 散开态：避开中间 y ∈ [-3.4, +3.8] 的照片观赏走廊，分布于上下星海冠层，绝不遮挡照片
      const sr = 9.5 + Math.random() * 5.2;
      const sTheta = Math.random() * Math.PI * 2;
      const isUpper = i % 2 === 0;
      const sy = isUpper ? 4.4 + Math.random() * 4.8 : -7.0 + Math.random() * 2.8;
      const scatterPos = new THREE.Vector3(
        Math.cos(sTheta) * sr,
        sy,
        Math.sin(sTheta) * sr
      );

      let mesh;
      let baseScale;
      if (isDogFigurine) {
        mesh = createMaltese3DFigurine(dogVariant++);
        // 3D 小狗面向树外侧，略带俏皮歪头
        mesh.rotation.y = Math.atan2(treePos.x, treePos.z);
        baseScale = 0.56 + (1 - t) * 0.16; // 树下半部公仔略大、顶部略小，比例更自然
      } else {
        const mat = materials[i % materials.length];
        mesh = new THREE.Mesh(sphereGeo, mat);
        baseScale = 0.58 + Math.random() * 0.45;
      }

      mesh.position.copy(treePos);
      mesh.scale.setScalar(baseScale);

      this.treeGroup.add(mesh);
      this.ornaments.push({
        mesh,
        treePos,
        scatterPos,
        baseScale,
        isDog: isDogFigurine,
        baseYaw: Math.atan2(treePos.x, treePos.z),
        phase: i * 0.7,
        rotSpeed: (Math.random() - 0.5) * 1.1,
      });
    }
  }

  /**
   * 圣诞树底部 3D 精美礼物盒堆（参考效果图：奶油白、樱花粉、深梅紫、玫瑰粉，带盒盖、交叉丝带与立体蝴蝶结）
   */
  _buildBaseGifts() {
    const boxPalettes = [
      { box: 0xfff4f8, ribbon: 0xff85bc }, // 奶油白盒 + 樱花粉丝带
      { box: 0xff7eb6, ribbon: 0xfff0f6 }, // 樱花粉盒 + 奶油白丝带
      { box: 0x431c54, ribbon: 0xffd6ec }, // 深梅紫盒 + 浅粉丝带
      { box: 0xf48fb1, ribbon: 0xffe0a8 }, // 玫瑰粉盒 + 香槟金丝带
      { box: 0xffe6d6, ribbon: 0xff6fa5 }, // 香槟杏盒 + 玫粉丝带
    ];

    const bowLoopGeo = new THREE.TorusGeometry(0.18, 0.045, 10, 20);
    const knotGeo = new THREE.SphereGeometry(0.075, 10, 10);

    const createGiftBox = (w, h, d, pal) => {
      const group = new THREE.Group();

      const boxMat = new THREE.MeshPhysicalMaterial({
        color: pal.box,
        roughness: 0.36,
        metalness: 0.05,
        clearcoat: 0.28,
        clearcoatRoughness: 0.3,
      });

      const ribbonMat = new THREE.MeshPhysicalMaterial({
        color: pal.ribbon,
        emissive: pal.ribbon,
        emissiveIntensity: 0.12,
        roughness: 0.22,
        metalness: 0.32,
        clearcoat: 0.55,
      });

      // 主盒身
      const bodyH = h * 0.78;
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), boxMat);
      body.position.y = bodyH / 2;
      group.add(body);

      // 微凸独立盒盖
      const lidH = h * 0.26;
      const lid = new THREE.Mesh(new THREE.BoxGeometry(w * 1.07, lidH, d * 1.07), boxMat);
      lid.position.y = bodyH + lidH * 0.42;
      group.add(lid);

      // 交叉丝带（水平 + 垂直包覆盒身与盒盖）
      const ribW = Math.min(w, d) * 0.16;
      const fullH = bodyH + lidH * 0.92;
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(ribW, fullH + 0.02, d * 1.09), ribbonMat);
      rib1.position.y = fullH / 2;
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(w * 1.09, fullH + 0.02, ribW), ribbonMat);
      rib2.position.y = fullH / 2;
      group.add(rib1, rib2);

      // 顶部立体双环丝带蝴蝶结
      const bowY = fullH + 0.08;
      const bowScale = Math.min(w, d) * 0.9;
      for (const dir of [-1, 1]) {
        const loop = new THREE.Mesh(bowLoopGeo, ribbonMat);
        loop.scale.set(bowScale * 1.1, bowScale * 0.78, bowScale * 0.75);
        loop.position.set(dir * 0.15 * bowScale, bowY + 0.06 * bowScale, 0);
        loop.rotation.z = dir * -0.45;
        loop.rotation.y = dir * 0.22;
        group.add(loop);
      }
      const knot = new THREE.Mesh(knotGeo, ribbonMat);
      knot.scale.setScalar(bowScale);
      knot.position.set(0, bowY, 0);
      group.add(knot);

      return group;
    };

    // 14 个大小高低错落的礼物盒环绕铺在树脚（前排偏多、层次饱满）
    const specs = [
      // 前排视觉主群组
      { angle: 0.05, r: 3.7, w: 1.55, h: 1.25, d: 1.4, rotY: 0.25, pal: 1 },
      { angle: -0.42, r: 4.15, w: 1.15, h: 1.05, d: 1.15, rotY: -0.35, pal: 0 },
      { angle: 0.52, r: 4.05, w: 1.3, h: 1.35, d: 1.25, rotY: 0.55, pal: 0 },
      { angle: -0.82, r: 4.55, w: 0.92, h: 0.95, d: 0.92, rotY: 0.18, pal: 2 },
      { angle: 0.95, r: 4.4, w: 0.98, h: 0.88, d: 0.98, rotY: -0.22, pal: 4 },
      { angle: -0.15, r: 4.85, w: 0.85, h: 0.76, d: 0.85, rotY: 0.42, pal: 3 },
      // 中后排环绕
      { angle: 1.48, r: 3.9, w: 1.4, h: 1.15, d: 1.25, rotY: 0.3, pal: 3 },
      { angle: 2.05, r: 4.2, w: 1.25, h: 1.3, d: 1.15, rotY: -0.4, pal: 0 },
      { angle: 2.65, r: 3.8, w: 1.45, h: 1.1, d: 1.35, rotY: 0.15, pal: 1 },
      { angle: 3.22, r: 4.15, w: 1.05, h: 1.0, d: 1.05, rotY: 0.6, pal: 2 },
      { angle: 3.78, r: 3.95, w: 1.35, h: 1.2, d: 1.25, rotY: -0.28, pal: 4 },
      { angle: 4.35, r: 4.3, w: 1.15, h: 1.15, d: 1.1, rotY: 0.35, pal: 0 },
      { angle: 4.92, r: 3.85, w: 1.42, h: 1.05, d: 1.3, rotY: -0.5, pal: 1 },
      { angle: -1.25, r: 4.1, w: 1.2, h: 1.28, d: 1.15, rotY: 0.22, pal: 3 },
    ];

    const floorY = -7.35;
    specs.forEach((sp, idx) => {
      const gift = createGiftBox(sp.w, sp.h, sp.d, boxPalettes[sp.pal % boxPalettes.length]);
      const treePos = new THREE.Vector3(
        Math.sin(sp.angle) * sp.r,
        floorY,
        Math.cos(sp.angle) * sp.r
      );
      const scatterPos = new THREE.Vector3(
        Math.sin(sp.angle) * (sp.r + 5.8),
        floorY + 2.2 + (idx % 3) * 1.4,
        Math.cos(sp.angle) * (sp.r + 5.8)
      );

      gift.position.copy(treePos);
      gift.rotation.y = sp.rotY;
      this.treeGroup.add(gift);

      this.baseGifts.push({
        mesh: gift,
        treePos,
        scatterPos,
        baseRotY: sp.rotY,
        phase: idx * 0.65,
      });
    });
  }

  /**
   * 圣诞树上的 3D 圣诞经典元素挂饰：小铃铛、圣诞花环、平安果、圣诞袜（精简至 12 个，每款 3 个）
   */
  _buildChristmasElements() {
    const count = 12;
    const treeHeight = 13.0;
    const baseRadius = 5.65;

    for (let i = 0; i < count; i++) {
      const mesh = createChristmasOrnament3D(i);
      const t = 0.08 + (i / (count - 1)) * 0.76;
      const r = (1 - t) * baseRadius * (0.95 + (i % 2) * 0.06);
      const angle = i * 2.39996 + 2.15;
      const treePos = new THREE.Vector3(
        Math.cos(angle) * r,
        t * treeHeight - treeHeight / 2 - 0.25,
        Math.sin(angle) * r
      );

      // 散开态避开中间照片带，落于上下星空层，不挡照片
      const sr = 9.2 + Math.random() * 4.8;
      const sTheta = Math.random() * Math.PI * 2;
      const sy = i % 2 === 0 ? 4.6 + Math.random() * 4.2 : -6.6 + Math.random() * 2.4;
      const scatterPos = new THREE.Vector3(
        Math.cos(sTheta) * sr,
        sy,
        Math.sin(sTheta) * sr
      );

      const baseScale = 0.74 + (1 - t) * 0.28;
      mesh.position.copy(treePos);
      mesh.scale.setScalar(baseScale);
      const baseYaw = Math.atan2(treePos.x, treePos.z);
      mesh.rotation.y = baseYaw;

      this.treeGroup.add(mesh);
      this.christmasOrnaments.push({
        mesh,
        treePos,
        scatterPos,
        baseScale,
        baseYaw,
        phase: i * 0.9,
      });
    }
  }

  /**
   * 圣诞树中部与底部的粉色、金色 3D 立体五角星装饰（28 颗）
   */
  _buildStarOrnaments() {
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 0.34 : 0.15;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = -Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
    starGeo.center();

    const pinkStarMat = new THREE.MeshPhysicalMaterial({
      color: 0xff88c2,
      emissive: 0xff4d9a,
      emissiveIntensity: 0.55,
      metalness: 0.65,
      roughness: 0.18,
      clearcoat: 0.8,
    });

    const goldStarMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe299,
      emissive: 0xd99b26,
      emissiveIntensity: 0.55,
      metalness: 0.82,
      roughness: 0.16,
      clearcoat: 0.85,
    });

    const count = 16;
    const treeHeight = 13.4;
    const baseRadius = 5.75;

    for (let i = 0; i < count; i++) {
      const mat = i % 2 === 0 ? pinkStarMat : goldStarMat;
      const mesh = new THREE.Mesh(starGeo, mat);

      // 重点分布在树的中部和底部 (t ∈ [0.05, 0.66])
      const t = 0.05 + (i / (count - 1)) * 0.61;
      const r = (1 - t) * baseRadius * (0.94 + (i % 3) * 0.05);
      const angle = i * 2.39996 + 1.15;
      const treePos = new THREE.Vector3(
        Math.cos(angle) * r,
        t * treeHeight - treeHeight / 2 - 0.3,
        Math.sin(angle) * r
      );

      // 散开态避开中间照片带，点缀上下星空层，不挡照片
      const sr = 9.0 + Math.random() * 5.0;
      const sTheta = Math.random() * Math.PI * 2;
      const sy = i % 2 === 0 ? 4.3 + Math.random() * 4.5 : -6.8 + Math.random() * 2.6;
      const scatterPos = new THREE.Vector3(
        Math.cos(sTheta) * sr,
        sy,
        Math.sin(sTheta) * sr
      );

      const baseScale = 0.85 + (1 - t) * 0.48;
      mesh.position.copy(treePos);
      mesh.scale.setScalar(baseScale);
      mesh.rotation.y = Math.atan2(treePos.x, treePos.z);

      this.treeGroup.add(mesh);
      this.starOrnaments.push({
        mesh,
        treePos,
        scatterPos,
        baseScale,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.7 + (i % 4) * 0.25),
        phase: i * 0.8,
      });
    }
  }

  /**
   * 树顶多面钻石切割水晶粉心 + 左右两颗迷你金星伴星（360° 晶莹精致）
   */
  _buildTopHeart() {
    this.topHeart = new THREE.Group();
    this.topHeart.position.set(0, 7.95, 0);

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.78);
    heartShape.bezierCurveTo(-1.18, -0.08, -1.22, 0.96, -0.5, 1.03);
    heartShape.bezierCurveTo(-0.15, 1.06, 0, 0.72, 0, 0.55);
    heartShape.bezierCurveTo(0, 0.72, 0.15, 1.06, 0.5, 1.03);
    heartShape.bezierCurveTo(1.22, 0.96, 1.18, -0.08, 0, -0.78);

    // 折面宝石切割感（较少 bevelSegments + flatShading 呈现钻石折射切面）
    const geo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.26,
      bevelSize: 0.18,
      bevelSegments: 2,
    });
    geo.center();

    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xff8ec9,
      emissive: 0xff4c9b,
      emissiveIntensity: 0.82,
      metalness: 0.28,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      flatShading: true,
    });

    const heartMesh = new THREE.Mesh(geo, crystalMat);
    this.topHeart.add(heartMesh);

    // 替代原来的两颗金色五角星：左右两只趴在粉色水晶爱心上、穿着圣诞服饰的 3D 小白狗 & 白胡子圣诞小猩猩
    const topperWhiteDog = createTopperSantaWhiteDog3D();
    topperWhiteDog.scale.setScalar(0.88);
    topperWhiteDog.position.set(-0.92, 0.88, 0.05);
    topperWhiteDog.rotation.z = 0.24;
    topperWhiteDog.rotation.y = 0.22;

    const topperSantaGorilla = createTopperSantaGorilla3D();
    topperSantaGorilla.scale.setScalar(0.88);
    topperSantaGorilla.position.set(0.92, 0.88, 0.05);
    topperSantaGorilla.rotation.z = -0.24;
    topperSantaGorilla.rotation.y = -0.22;

    this.topHeart.add(topperWhiteDog, topperSantaGorilla);

    // 爱心外柔和樱粉光晕
    const haloMat = new THREE.SpriteMaterial({
      map: this.glowTexture,
      color: 0xff8cc6,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(3.8, 3.8, 1);
    this.topHeart.add(halo);

    this.treeGroup.add(this.topHeart);
  }

  /**
   * 圣诞树炸开（星空散开态）时居中浮现旋转的 3D 微缩梦境模型
   */
  _buildCenterDiorama() {
    this.centerDiorama = createCenterDiorama3D(this.glowTexture);
    this.centerDiorama.position.set(0, -0.6, 0);
    this.centerDiorama.scale.setScalar(0.001);
    this.centerDiorama.visible = false;
    this.scene.add(this.centerDiorama);
  }

  _buildSnow() {
    // 落雪密度加倍（1100 颗大小层次丰富的飘雪粒子）
    const count = 1100;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.snowVelocities = new Float32Array(count);

    const cWhite = new THREE.Color(0xfff5fa);
    const cPink = new THREE.Color(0xffc9e6);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 48;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
      this.snowVelocities[i] = 0.55 + Math.random() * 1.25;

      const c = i % 3 === 0 ? cPink : cWhite;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.27,
      map: this.glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.76,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.snow = new THREE.Points(geo, mat);
    this.scene.add(this.snow);
  }

  setPhotos(photos) {
    this.photos = photos;

    this.photoItems.forEach((item) => {
      this.photoGroup.remove(item.group);
      item.photoMat.map?.dispose();
      item.photoMat.dispose();
      item.backMat.dispose();
    });
    this.photoItems = [];

    const total = photos.length;
    if (total === 0) return;

    const cardGeo = new THREE.PlaneGeometry(1.92, 2.3);
    const frameHGeo = new THREE.BoxGeometry(2.3, 0.2, 0.18);
    const frameVGeo = new THREE.BoxGeometry(0.2, 2.58, 0.18);
    const innerHGeo = new THREE.BoxGeometry(2.04, 0.06, 0.21);
    const innerVGeo = new THREE.BoxGeometry(0.06, 2.38, 0.21);
    const cornerGemGeo = new THREE.OctahedronGeometry(0.14, 0);
    const cornerBeadGeo = new THREE.SphereGeometry(0.068, 10, 10);
    const scrollRingGeo = new THREE.TorusGeometry(0.095, 0.028, 8, 16);

    // 欧式巴洛克雕花鎏金画框材质（带程序化卷草浮雕纹理 + 凹凸法线）
    const baroqueTex = createBaroqueFrameTextures();
    const antiqueGoldMat = new THREE.MeshPhysicalMaterial({
      map: baroqueTex.map,
      bumpMap: baroqueTex.bumpMap,
      bumpScale: 0.06,
      color: 0xf4d284,
      emissive: 0x4f3510,
      emissiveIntensity: 0.2,
      metalness: 0.86,
      roughness: 0.26,
      clearcoat: 0.6,
    });

    const ornateAccentMat = new THREE.MeshPhysicalMaterial({
      color: 0xffe4a8,
      emissive: 0x6b4b12,
      emissiveIntensity: 0.28,
      metalness: 0.92,
      roughness: 0.16,
    });

    const backPlateGeo = new THREE.BoxGeometry(2.06, 2.44, 0.06);
    const vintageBackTex = createVintageBackTexture();
    const backPlateMat = new THREE.MeshPhysicalMaterial({
      map: vintageBackTex,
      color: 0xffffff,
      metalness: 0.25,
      roughness: 0.45,
      clearcoat: 0.3,
    });

    photos.forEach((photo, idx) => {
      const group = new THREE.Group();

      // 完全不透底的磨砂毛玻璃质感照片面（不再透出后方物体）
      const photoTex = createFrostedPhotoTexture(photo.dataUrl);
      const photoMat = new THREE.MeshPhysicalMaterial({
        map: photoTex,
        color: new THREE.Color(0.96, 0.94, 0.97),
        roughness: 0.3,
        metalness: 0.04,
        clearcoat: 0.72,
        clearcoatRoughness: 0.34,
        transparent: false,
        opacity: 1.0,
      });
      const photoMesh = new THREE.Mesh(cardGeo, photoMat);
      photoMesh.position.z = 0.05;
      photoMesh.userData = { photoIndex: idx };

      // 实心丝绒背板（彻底隔绝背面透光）
      const backMesh = new THREE.Mesh(backPlateGeo, backPlateMat);
      backMesh.position.z = -0.02;
      backMesh.userData = { photoIndex: idx };

      // 3D 立体巴洛克雕花鎏金外画框
      const topBar = new THREE.Mesh(frameHGeo, antiqueGoldMat);
      topBar.position.set(0, 1.24, 0.02);
      const botBar = new THREE.Mesh(frameHGeo, antiqueGoldMat);
      botBar.position.set(0, -1.24, 0.02);
      const leftBar = new THREE.Mesh(frameVGeo, antiqueGoldMat);
      leftBar.position.set(-1.06, 0, 0.02);
      const rightBar = new THREE.Mesh(frameVGeo, antiqueGoldMat);
      rightBar.position.set(1.06, 0, 0.02);

      const inTop = new THREE.Mesh(innerHGeo, ornateAccentMat);
      inTop.position.set(0, 1.13, 0.03);
      const inBot = new THREE.Mesh(innerHGeo, ornateAccentMat);
      inBot.position.set(0, -1.13, 0.03);
      const inLeft = new THREE.Mesh(innerVGeo, ornateAccentMat);
      inLeft.position.set(-0.96, 0, 0.03);
      const inRight = new THREE.Mesh(innerVGeo, ornateAccentMat);
      inRight.position.set(0.96, 0, 0.03);

      [topBar, botBar, leftBar, rightBar, inTop, inBot, inLeft, inRight].forEach((m) => {
        m.userData = { photoIndex: idx };
      });

      group.add(backMesh, photoMesh, topBar, botBar, leftBar, rightBar, inTop, inBot, inLeft, inRight);

      // 四角巴洛克立体卷草雕花角饰（菱钻 + 卷花金环 + 对称双珠）
      const corners = [
        [-1.08, 1.25, -1, 1],
        [1.08, 1.25, 1, 1],
        [-1.08, -1.25, -1, -1],
        [1.08, -1.25, 1, -1],
      ];
      for (const [cx, cy, sx, sy] of corners) {
        const gem = new THREE.Mesh(cornerGemGeo, ornateAccentMat);
        gem.scale.set(1.08, 1.08, 0.55);
        gem.position.set(cx, cy, 0.11);
        gem.userData = { photoIndex: idx };
        group.add(gem);

        const scroll = new THREE.Mesh(scrollRingGeo, ornateAccentMat);
        scroll.position.set(cx - sx * 0.16, cy - sy * 0.04, 0.1);
        group.add(scroll);

        const beadA = new THREE.Mesh(cornerBeadGeo, ornateAccentMat);
        beadA.scale.setScalar(0.75);
        beadA.position.set(cx - sx * 0.28, cy, 0.1);
        const beadB = new THREE.Mesh(cornerBeadGeo, ornateAccentMat);
        beadB.scale.setScalar(0.75);
        beadB.position.set(cx, cy - sy * 0.24, 0.1);
        group.add(beadA, beadB);
      }

      // 顶部中央巴洛克皇冠雕花饰件 + 底部与两侧中点对称雕花珠
      const crownCenter = new THREE.Mesh(cornerGemGeo, ornateAccentMat);
      crownCenter.scale.set(1.25, 0.95, 0.55);
      crownCenter.position.set(0, 1.38, 0.09);
      const crownL = new THREE.Mesh(scrollRingGeo, ornateAccentMat);
      crownL.position.set(-0.2, 1.33, 0.09);
      const crownR = new THREE.Mesh(scrollRingGeo, ornateAccentMat);
      crownR.position.set(0.2, 1.33, 0.09);

      const botCrest = new THREE.Mesh(cornerGemGeo, ornateAccentMat);
      botCrest.scale.set(0.95, 0.72, 0.5);
      botCrest.position.set(0, -1.32, 0.09);
      const midL = new THREE.Mesh(cornerBeadGeo, ornateAccentMat);
      midL.position.set(-1.12, 0, 0.1);
      const midR = new THREE.Mesh(cornerBeadGeo, ornateAccentMat);
      midR.position.set(1.12, 0, 0.1);

      group.add(crownCenter, crownL, crownR, botCrest, midL, midR);

      // 照片悬浮在树身外侧独立错相轨道，避免遮挡树上的小狗与旋转链
      const t = 0.14 + (idx / Math.max(total - 1, 1)) * 0.68;
      const treeR = (1 - t) * 5.8 + 2.35;
      const angle = (idx / Math.max(total, 1)) * Math.PI * 2 * 2 + 0.9;
      const treePos = new THREE.Vector3(
        Math.cos(angle) * treeR,
        t * 12.6 - 5.6,
        Math.sin(angle) * treeR
      );

      // 散开态：照片独享中层黄金观赏环廊 (y ∈ [-2.2, 2.2])，上下挂饰彻底分离，绝不挡脸
      const ringAngle = (idx / total) * Math.PI * 2;
      const ringR = 10.2 + (idx % 2) * 1.1;
      const scatterPos = new THREE.Vector3(
        Math.cos(ringAngle) * ringR,
        Math.sin(idx * 1.7) * 2.1,
        Math.sin(ringAngle) * ringR
      );

      group.position.copy(treePos);
      group.scale.setScalar(0.54);
      this.photoGroup.add(group);

      this.photoItems.push({
        index: idx,
        photo,
        group,
        photoMesh,
        photoMat,
        backMat: backPlateMat,
        treePos,
        scatterPos,
        treeAngle: angle,
      });
    });

    if (this.mode === SCENE_MODE.FOCUS && this.focusedIndex >= total) {
      this.closeFocus();
    }
  }

  setMode(newMode) {
    if (newMode === SCENE_MODE.FOCUS) return;
    if (this.mode === SCENE_MODE.FOCUS) {
      this.focusedIndex = -1;
      this.callbacks.onFocusChange?.(null, -1, this.photos.length);
    }
    this.mode = newMode;
    this.callbacks.onModeChange?.(newMode);
  }

  toggleScatter() {
    if (this.mode === SCENE_MODE.SCATTER) {
      this.setMode(SCENE_MODE.TREE);
    } else {
      this.setMode(SCENE_MODE.SCATTER);
    }
  }

  focusPhoto(index = null) {
    if (this.photoItems.length === 0) return;

    let targetIdx = index;
    if (targetIdx === null || targetIdx < 0 || targetIdx >= this.photoItems.length) {
      let bestDist = Infinity;
      const worldPos = new THREE.Vector3();
      this.photoItems.forEach((item, idx) => {
        item.group.getWorldPosition(worldPos);
        const dist = worldPos.distanceTo(this.camera.position);
        if (dist < bestDist) {
          bestDist = dist;
          targetIdx = idx;
        }
      });
    }

    if (this.mode !== SCENE_MODE.FOCUS) {
      this.prevModeBeforeFocus = this.mode;
    }
    this.mode = SCENE_MODE.FOCUS;
    this.focusedIndex = targetIdx;
    this.callbacks.onModeChange?.(SCENE_MODE.FOCUS);
    this.callbacks.onFocusChange?.(this.photos[targetIdx], targetIdx, this.photos.length);
  }

  focusRandomPhoto() {
    if (this.photoItems.length === 0) return;
    let next = Math.floor(Math.random() * this.photoItems.length);
    if (next === this.focusedIndex && this.photoItems.length > 1) {
      next = (next + 1) % this.photoItems.length;
    }
    this.focusPhoto(next);
  }

  stepFocus(delta) {
    if (this.photoItems.length === 0) return;
    const base = this.focusedIndex < 0 ? 0 : this.focusedIndex;
    const next = (base + delta + this.photoItems.length) % this.photoItems.length;
    this.focusPhoto(next);
  }

  closeFocus() {
    if (this.mode !== SCENE_MODE.FOCUS) return;
    this.mode = this.prevModeBeforeFocus || SCENE_MODE.TREE;
    this.focusedIndex = -1;
    this.callbacks.onModeChange?.(this.mode);
    this.callbacks.onFocusChange?.(null, -1, this.photos.length);
  }

  applyHandRotation(nx, ny) {
    this.handControlling = true;
    this.targetRotY = (0.5 - nx) * Math.PI * 2.8;
    this.targetRotX = THREE.MathUtils.clamp((ny - 0.5) * 0.75, -0.32, 0.42);
  }

  releaseHandControl() {
    this.handControlling = false;
  }

  _bindEvents() {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (e) => {
      this.isDragging = true;
      this.dragMoved = false;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        this.dragMoved = true;
      }
      this.targetRotY += dx * 0.008;
      this.targetRotX = THREE.MathUtils.clamp(this.targetRotX + dy * 0.004, -0.35, 0.45);
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    });

    window.addEventListener('pointerup', (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (!this.dragMoved) {
        this._handleClick(e);
      }
    });

    dom.addEventListener('dblclick', () => {
      if (this.mode === SCENE_MODE.FOCUS) this.closeFocus();
      else this.toggleScatter();
    });

    dom.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.targetCameraDistance = THREE.MathUtils.clamp(
          this.targetCameraDistance + e.deltaY * 0.015,
          14,
          36
        );
      },
      { passive: false }
    );

    window.addEventListener('resize', () => this._onResize());
  }

  _handleClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hitTargets = this.photoItems.flatMap((item) => item.group.children);
    const intersects = this.raycaster.intersectObjects(hitTargets, false);

    if (intersects.length > 0) {
      const idx = intersects[0].object.userData.photoIndex;
      if (typeof idx === 'number') {
        if (this.mode === SCENE_MODE.FOCUS && this.focusedIndex === idx) {
          this.closeFocus();
        } else {
          this.focusPhoto(idx);
        }
        return;
      }
    }

    if (this.mode === SCENE_MODE.FOCUS) {
      this.closeFocus();
    }
  }

  _onResize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.treeParticleUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    if (this.iceSparkleUniforms) {
      this.iceSparkleUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    }
  }

  _animate() {
    requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    this.treeParticleUniforms.uTime.value = elapsed;
    if (this.iceSparkleUniforms) {
      this.iceSparkleUniforms.uTime.value = elapsed;
    }

    // 1. 旋转与视角平滑缓动
    if (!this.isDragging && !this.handControlling && this.mode !== SCENE_MODE.FOCUS) {
      this.targetRotY += this.autoSpinSpeed * dt;
    }

    const rotLerp = this.handControlling ? 0.1 : 0.06;
    this.currentRotY += (this.targetRotY - this.currentRotY) * rotLerp;
    this.currentRotX += (this.targetRotX - this.currentRotX) * rotLerp;

    this.treeGroup.rotation.y = this.currentRotY;
    this.treeGroup.rotation.x = this.currentRotX;

    this.cameraDistance += (this.targetCameraDistance - this.cameraDistance) * 0.07;
    this.camera.position.z = this.cameraDistance;

    // 2. 粉色粒子形态插值
    const isScatter =
      this.mode === SCENE_MODE.SCATTER ||
      (this.mode === SCENE_MODE.FOCUS && this.prevModeBeforeFocus === SCENE_MODE.SCATTER);
    const posAttr = this.treeParticles.geometry.attributes.position;
    const arr = posAttr.array;
    const targetArr = isScatter ? this.particleScatterPos : this.particleTreePos;
    const lerpSpeed = 1 - Math.exp(-3.8 * dt);

    for (let i = 0; i < arr.length; i += 3) {
      arr[i] += (targetArr[i] - arr[i]) * lerpSpeed;
      arr[i + 1] += (targetArr[i + 1] - arr[i + 1]) * lerpSpeed;
      arr[i + 2] += (targetArr[i + 2] - arr[i + 2]) * lerpSpeed;
    }
    posAttr.needsUpdate = true;

    // 3. 冰湖地面轻柔呼吸缩放
    if (this.baseRipple) {
      const rScale = isScatter ? 1.25 : 1.0;
      this.baseRipple.scale.lerp(new THREE.Vector3(rScale, 1, rScale), 0.05);
    }

    // 4. 3D 线条小狗公仔 & 马卡龙彩球插值与微摆动画
    for (const orn of this.ornaments) {
      const tp = isScatter ? orn.scatterPos : orn.treePos;
      orn.mesh.position.lerp(tp, lerpSpeed);
      if (orn.isDog) {
        orn.mesh.rotation.y = orn.baseYaw + Math.sin(elapsed * 1.6 + orn.phase) * 0.22;
        orn.mesh.rotation.z = Math.sin(elapsed * 2.1 + orn.phase) * 0.08;
      } else {
        orn.mesh.rotation.y += orn.rotSpeed * dt;
      }
      const targetScale = this.mode === SCENE_MODE.FOCUS ? orn.baseScale * 0.72 : orn.baseScale;
      orn.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
    }

    // 4.4 3D 圣诞经典元素（铃铛、花环、平安果、圣诞袜）插值与微摆
    for (const co of this.christmasOrnaments) {
      const tp = isScatter ? co.scatterPos : co.treePos;
      co.mesh.position.lerp(tp, lerpSpeed);
      co.mesh.rotation.y = co.baseYaw + Math.sin(elapsed * 1.4 + co.phase) * 0.2;
      co.mesh.rotation.z = Math.sin(elapsed * 2.0 + co.phase) * 0.07;
      const targetScale = this.mode === SCENE_MODE.FOCUS ? co.baseScale * 0.72 : co.baseScale;
      co.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
    }

    // 4.5 粉色 & 金色 3D 五角星装饰动画
    for (const st of this.starOrnaments) {
      const tp = isScatter ? st.scatterPos : st.treePos;
      st.mesh.position.lerp(tp, lerpSpeed);
      st.mesh.rotation.y += st.rotSpeed * dt;
      const twinkleScale = st.baseScale * (0.94 + Math.sin(elapsed * 2.8 + st.phase) * 0.08);
      const targetScale = this.mode === SCENE_MODE.FOCUS ? twinkleScale * 0.72 : twinkleScale;
      st.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
    }

    // 5. 树脚 3D 礼物盒堆插值（聚合成堆 / 散开时轻盈漂浮）
    for (const g of this.baseGifts) {
      const targetPos = isScatter ? g.scatterPos : g.treePos;
      g.mesh.position.lerp(targetPos, lerpSpeed);
      if (isScatter) {
        g.mesh.rotation.y += 0.35 * dt;
        g.mesh.rotation.x = Math.sin(elapsed + g.phase) * 0.18;
      } else {
        g.mesh.rotation.y += (g.baseRotY - g.mesh.rotation.y) * 0.08;
        g.mesh.rotation.x += (0 - g.mesh.rotation.x) * 0.08;
      }
      const gs = this.mode === SCENE_MODE.FOCUS ? 0.78 : 1.0;
      g.mesh.scale.lerp(new THREE.Vector3(gs, gs, gs), 0.08);
    }

    // 6. 树顶多面水晶爱心跳动与旋转
    if (this.topHeart) {
      this.topHeart.rotation.y = elapsed * 0.85;
      const beat = 1 + Math.sin(elapsed * 3.4) * 0.07;
      this.topHeart.scale.setScalar(isScatter ? 0.6 : beat);
      this.topHeart.position.y += ((isScatter ? 10.6 : 7.95) - this.topHeart.position.y) * 0.06;
    }

    // 6.5 圣诞树炸开（星空散开态）居中浮现并独立旋转的 3D 立方体微缩景观盒
    // 与查看照片（FOCUS）完全解耦：看照片及返回时立方体保持连续自转，绝不重置旋转角度
    if (this.centerDiorama) {
      if (isScatter && !this.wasScatterForDiorama) {
        // 仅在从圣诞树形态初次炸开成星空时，从正面偏微侧优雅亮相
        this.dioramaAngle = -0.18;
      }
      this.wasScatterForDiorama = isScatter;

      const targetS = isScatter ? (this.mode === SCENE_MODE.FOCUS ? 1.26 : 1.62) : 0.001;
      const nextS = THREE.MathUtils.lerp(this.centerDiorama.scale.x, targetS, 0.08);
      this.centerDiorama.scale.setScalar(nextS);
      this.centerDiorama.visible = nextS > 0.02;
      if (this.centerDiorama.visible) {
        this.dioramaAngle = (this.dioramaAngle ?? -0.18) + 0.34 * dt;
        this.centerDiorama.rotation.y = this.dioramaAngle;
        this.centerDiorama.position.y = -0.75 + Math.sin(elapsed * 1.4) * 0.2;
      }
    }

    // 6. 照片礼物挂件动画（聚焦时拉到镜头绝对最前景，物理杜绝任何装饰物遮挡照片）
    const invTreeQuat = this.treeGroup.quaternion.clone().invert();
    const faceCameraLocalQuat = invTreeQuat.clone().multiply(this.camera.quaternion);
    const focusWorldPos = new THREE.Vector3(0, 0.15, -5.6).applyMatrix4(this.camera.matrixWorld);
    const focusLocalPos = this.treeGroup.worldToLocal(focusWorldPos.clone());

    this.photoItems.forEach((item, idx) => {
      const isFocused = this.mode === SCENE_MODE.FOCUS && idx === this.focusedIndex;

      if (isFocused) {
        item.group.position.lerp(focusLocalPos, 0.15);
        item.group.quaternion.slerp(faceCameraLocalQuat, 0.15);
        item.group.scale.lerp(new THREE.Vector3(1.5, 1.5, 1.5), 0.15);
      } else {
        const baseTarget = isScatter ? item.scatterPos : item.treePos;
        const floatY = Math.sin(elapsed * 1.4 + idx * 1.1) * 0.16;
        const targetPos = new THREE.Vector3(baseTarget.x, baseTarget.y + floatY, baseTarget.z);
        item.group.position.lerp(targetPos, 0.08);

        const targetEuler = new THREE.Euler(
          0,
          Math.atan2(targetPos.x, targetPos.z),
          Math.sin(elapsed + idx) * 0.05
        );
        const targetQuat = new THREE.Quaternion().setFromEuler(targetEuler);
        item.group.quaternion.slerp(targetQuat, 0.08);

        const baseScale = isScatter ? 1.02 : 0.56;
        const s = this.mode === SCENE_MODE.FOCUS ? baseScale * 0.65 : baseScale;
        item.group.scale.lerp(new THREE.Vector3(s, s, s), 0.08);
      }
    });

    // 8. 樱粉飘雪
    const snowArr = this.snow.geometry.attributes.position;
    const sArr = snowArr.array;
    for (let i = 0; i < this.snowVelocities.length; i++) {
      const i3 = i * 3;
      sArr[i3 + 1] -= this.snowVelocities[i] * dt;
      sArr[i3] += Math.sin(elapsed * 0.7 + i) * 0.008;
      if (sArr[i3 + 1] < -15) sArr[i3 + 1] = 15;
    }
    snowArr.needsUpdate = true;

    // 9. 左上 & 右上夜空浪漫烟花
    if (this.fireworks) {
      this.fireworks.update(dt);
    }

    this.composer.render();
  }
}
