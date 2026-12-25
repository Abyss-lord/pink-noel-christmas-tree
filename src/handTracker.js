/**
 * MediaPipe HandLandmarker 实时手势识别引擎
 * 支持手势：
 * - PINCH: 拇指与食指捏合 -> 抓取并放大礼物照片
 * - OPEN_PALM: 五指张开 -> 粒子散开成星空照片墙
 * - FIST: 握拳 -> 粒子聚合成圣诞树
 * - MOVE: 手掌在画面中移动 -> 旋转圣诞树与调整俯仰角
 */

const VISION_BUNDLE_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const WASM_BASE_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const HAND_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

export const GESTURE = {
  NONE: 'NONE',
  MOVE: 'MOVE',
  PINCH: 'PINCH',
  OPEN_PALM: 'OPEN_PALM',
  FIST: 'FIST',
};

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function classifyGesture(lm) {
  const wrist = lm[0];
  const palmCenter = lm[9];
  const palmSize = Math.max(dist2D(wrist, palmCenter), 0.05);

  const pinchRatio = dist2D(lm[4], lm[8]) / palmSize;

  // 统计食指、中指、无名指、小指是否伸直
  const fingerPairs = [
    [8, 6],   // 食指
    [12, 10], // 中指
    [16, 14], // 无名指
    [20, 18], // 小指
  ];

  let extendedCount = 0;
  let curledCount = 0;
  for (const [tipIdx, pipIdx] of fingerPairs) {
    const tipDist = dist2D(lm[tipIdx], wrist);
    const pipDist = dist2D(lm[pipIdx], wrist);
    if (tipDist > pipDist * 1.14) extendedCount++;
    if (tipDist < pipDist * 1.02) curledCount++;
  }

  // 1. 捏合抓取：拇指和食指靠得很近，且至少有其他手指未全部攥紧（或明显捏合）
  if (pinchRatio < 0.34 && curledCount <= 3) {
    return GESTURE.PINCH;
  }

  // 2. 五指张开
  if (extendedCount >= 4 && pinchRatio > 0.48) {
    return GESTURE.OPEN_PALM;
  }

  // 3. 握拳
  if (curledCount >= 3 && extendedCount === 0) {
    return GESTURE.FIST;
  }

  return GESTURE.MOVE;
}

export class HandTracker {
  constructor(videoEl, canvasEl, callbacks = {}) {
    this.videoEl = videoEl;
    this.canvasEl = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    this.callbacks = callbacks;

    this.landmarker = null;
    this.stream = null;
    this.running = false;
    this.rafId = null;
    this.lastVideoTime = -1;

    // 防抖状态
    this.pendingGesture = GESTURE.NONE;
    this.pendingFrames = 0;
    this.stableGesture = GESTURE.NONE;
  }

  async start() {
    if (this.running) return;
    this.callbacks.onStatus?.('正在请求摄像头权限...');

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' },
        audio: false,
      });
      this.videoEl.srcObject = this.stream;
      await this.videoEl.play();
    } catch (err) {
      throw new Error('无法访问摄像头，请检查浏览器摄像头权限');
    }

    if (!this.landmarker) {
      this.callbacks.onStatus?.('正在加载 MediaPipe 手势模型...');
      const vision = await import(VISION_BUNDLE_URL);
      const fileset = await vision.FilesetResolver.forVisionTasks(WASM_BASE_URL);
      this.landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: HAND_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.55,
        minTrackingConfidence: 0.5,
      });
    }

    this.running = true;
    this.callbacks.onStatus?.('手势识别运行中');
    this._loop();
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.videoEl.srcObject = null;
    this.ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);
    this.stableGesture = GESTURE.NONE;
    this.callbacks.onHandLost?.();
  }

  _loop() {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(() => this._loop());

    if (this.videoEl.readyState < 2) return;
    if (this.videoEl.currentTime === this.lastVideoTime) return;
    this.lastVideoTime = this.videoEl.currentTime;

    const nowMs = performance.now();
    const result = this.landmarker.detectForVideo(this.videoEl, nowMs);

    this.ctx.clearRect(0, 0, this.canvasEl.width, this.canvasEl.height);

    if (!result.landmarks || result.landmarks.length === 0) {
      if (this.stableGesture !== GESTURE.NONE) {
        this.stableGesture = GESTURE.NONE;
        this.pendingGesture = GESTURE.NONE;
        this.pendingFrames = 0;
        this.callbacks.onHandLost?.();
      }
      return;
    }

    const lm = result.landmarks[0];
    const rawGesture = classifyGesture(lm);
    this._drawHand(lm, rawGesture);

    // 镜像后的手掌中心坐标 (0~1)，让画面左移对应树向左转
    const nx = 1 - lm[9].x;
    const ny = lm[9].y;
    this.callbacks.onHandMove?.(nx, ny, rawGesture);

    // 4 帧防抖确认手势状态切换
    if (rawGesture === this.pendingGesture) {
      this.pendingFrames++;
    } else {
      this.pendingGesture = rawGesture;
      this.pendingFrames = 1;
    }

    if (this.pendingFrames >= 4 && rawGesture !== this.stableGesture) {
      const prev = this.stableGesture;
      this.stableGesture = rawGesture;
      this.callbacks.onGestureChange?.(rawGesture, prev);
    }
  }

  _drawHand(lm, gesture) {
    const w = this.canvasEl.width;
    const h = this.canvasEl.height;
    const ctx = this.ctx;

    ctx.lineWidth = 2;
    ctx.strokeStyle = gesture === GESTURE.PINCH
      ? '#ffdf8c'
      : gesture === GESTURE.OPEN_PALM
        ? '#34d399'
        : 'rgba(245, 208, 138, 0.75)';

    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo(lm[a].x * w, lm[a].y * h);
      ctx.lineTo(lm[b].x * w, lm[b].y * h);
      ctx.stroke();
    }

    for (let i = 0; i < lm.length; i++) {
      const isPinchTip = i === 4 || i === 8;
      ctx.fillStyle = isPinchTip && gesture === GESTURE.PINCH ? '#f43f5e' : '#fff5d6';
      ctx.beginPath();
      ctx.arc(lm[i].x * w, lm[i].y * h, isPinchTip ? 4.2 : 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
