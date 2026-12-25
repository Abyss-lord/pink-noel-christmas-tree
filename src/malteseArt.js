/**
 * 线条小狗 (Maltese 马尔济斯小白狗 & 小金毛) 圣诞限定矢量手绘模块
 * 风格：圆润 Q 版粗黑手绘线条 + 纯白/奶油黄填色 + 樱花粉腮红 + 圣诞配饰
 */

const LINE_COLOR = '#241b22';
const BLUSH_COLOR = 'rgba(255, 138, 180, 0.72)';

function drawHeart(ctx, x, y, size, color = '#ff85b3') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.strokeStyle = LINE_COLOR;
  ctx.lineWidth = Math.max(2, size * 0.14);
  ctx.beginPath();
  ctx.moveTo(0, size * 0.3);
  ctx.bezierCurveTo(-size * 0.65, -size * 0.35, -size * 0.95, size * 0.45, 0, size * 0.95);
  ctx.bezierCurveTo(size * 0.95, size * 0.45, size * 0.65, -size * 0.35, 0, size * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSantaHat(ctx, x, y, scale = 1, tint = '#ff5e8e') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = LINE_COLOR;
  ctx.lineWidth = 6.5;

  // 帽身
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.moveTo(-42, 10);
  ctx.quadraticCurveTo(-18, -55, 36, -42);
  ctx.quadraticCurveTo(18, -14, 38, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 白色毛边
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(-48, 2, 92, 22, 11);
  ctx.fill();
  ctx.stroke();

  // 顶部绒球
  ctx.beginPath();
  ctx.arc(42, -38, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawReindeerAntlers(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = LINE_COLOR;
  ctx.fillStyle = '#c88d55';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 发箍
  ctx.beginPath();
  ctx.arc(0, 12, 42, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();

  // 左鹿角
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(22, -20);
    ctx.lineTo(34, -52);
    ctx.moveTo(28, -36);
    ctx.lineTo(46, -44);
    ctx.moveTo(26, -32);
    ctx.lineTo(14, -48);
    ctx.strokeStyle = '#9c6639';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = LINE_COLOR;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawPinkBow(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ff8cc6';
  ctx.strokeStyle = LINE_COLOR;
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';

  // 左瓣
  ctx.beginPath();
  ctx.ellipse(-20, 0, 20, 13, -0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // 右瓣
  ctx.beginPath();
  ctx.ellipse(20, 0, 20, 13, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // 中心结
  ctx.fillStyle = '#ff5e9e';
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * 绘制一只线条小狗（type: 'white' 马尔济斯小白狗 | 'golden' 小金毛）
 */
export function drawLineDog(ctx, opts = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    type = 'white',
    hat = 'santa', // 'santa' | 'antlers' | 'bow' | 'none'
    scarf = true,
    happy = false,
    holdingGift = false,
    flip = false,
  } = opts;

  const furColor = type === 'golden' ? '#f6d186' : '#ffffff';
  const earColor = type === 'golden' ? '#ecc06b' : '#ffffff';

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = LINE_COLOR;
  ctx.lineWidth = 7.5;

  // 圆润小身体
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.ellipse(0, 62, 54, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 小尾巴
  ctx.beginPath();
  ctx.moveTo(48, 70);
  ctx.quadraticCurveTo(78, 52, 68, 36);
  ctx.stroke();

  // 两只垂耳
  for (const dir of [-1, 1]) {
    ctx.fillStyle = earColor;
    ctx.beginPath();
    ctx.ellipse(dir * 54, -4, 21, 35, dir * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 圆滚滚大脑袋
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.ellipse(0, -14, 58, 50, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 头顶一撮可爱呆毛（小白狗标志特征）
  if (type === 'white') {
    ctx.beginPath();
    ctx.moveTo(-10, -63);
    ctx.quadraticCurveTo(-2, -78, 6, -63);
    ctx.quadraticCurveTo(14, -76, 18, -61);
    ctx.fillStyle = furColor;
    ctx.fill();
    ctx.stroke();
  }

  // 樱花粉腮红
  ctx.fillStyle = BLUSH_COLOR;
  ctx.beginPath();
  ctx.ellipse(-32, -2, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.ellipse(32, -2, 12, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 眼睛
  ctx.fillStyle = LINE_COLOR;
  if (happy) {
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.arc(-21, -18, 8.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(21, -18, 8.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-21, -18, 6.2, 0, Math.PI * 2);
    ctx.arc(21, -18, 6.2, 0, Math.PI * 2);
    ctx.fill();
    // 眼眸小高光
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-23, -20, 2, 0, Math.PI * 2);
    ctx.arc(19, -20, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 小黑鼻 & 可爱 w 嘴
  ctx.fillStyle = LINE_COLOR;
  ctx.beginPath();
  ctx.ellipse(0, -8, 6.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.quadraticCurveTo(-7, 7, -14, 2);
  ctx.moveTo(0, -3);
  ctx.quadraticCurveTo(7, 7, 14, 2);
  ctx.stroke();

  // 红色/粉色圣诞围巾
  if (scarf) {
    ctx.fillStyle = type === 'golden' ? '#ff7eb6' : '#ff5e8e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-42, 26, 84, 18, 9);
    ctx.fill();
    ctx.stroke();
    // 围巾垂尾
    ctx.beginPath();
    ctx.roundRect(14, 36, 18, 30, 7);
    ctx.fill();
    ctx.stroke();
  }

  // 两只小爪爪
  ctx.fillStyle = furColor;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.ellipse(-34, 62, 13, 10, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(34, 62, 13, 10, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 抱一个小粉色礼物盒
  if (holdingGift) {
    ctx.fillStyle = '#ff9ed2';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.roundRect(-24, 54, 48, 42, 8);
    ctx.fill();
    ctx.stroke();
    // 金色丝带
    ctx.fillStyle = '#ffe08a';
    ctx.fillRect(-5, 56, 10, 38);
    ctx.fillRect(-22, 70, 44, 9);
    ctx.strokeRect(-5, 56, 10, 38);
  }

  // 头饰
  if (hat === 'santa') {
    drawSantaHat(ctx, 2, -62, 0.92, type === 'golden' ? '#ff6fa5' : '#ff5277');
  } else if (hat === 'antlers') {
    drawReindeerAntlers(ctx, 0, -56, 0.9);
  } else if (hat === 'bow') {
    drawPinkBow(ctx, 26, -58, 0.85);
  }

  ctx.restore();
}

/**
 * 生成透明背景亚克力发光风线条小狗 3D 挂件 Canvas
 * variant: 0..5 不同圣诞造型
 */
export function createMalteseCharmCanvas(variant = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  // 柔和透明粉白亚克力外光晕
  const glow = ctx.createRadialGradient(160, 165, 30, 160, 165, 145);
  glow.addColorStop(0, 'rgba(255, 214, 236, 0.35)');
  glow.addColorStop(0.65, 'rgba(255, 160, 210, 0.14)');
  glow.addColorStop(1, 'rgba(255, 160, 210, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 320, 320);

  // 白色柔和外描边垫底（让暗夜背景下的小狗清晰立体）
  ctx.save();
  ctx.shadowColor = 'rgba(255, 198, 228, 0.85)';
  ctx.shadowBlur = 16;

  switch (variant % 6) {
    case 0:
      // 戴圣诞帽的小白狗
      drawLineDog(ctx, { x: 160, y: 175, scale: 1.05, type: 'white', hat: 'santa', scarf: true, happy: true });
      drawHeart(ctx, 238, 104, 18, '#ff8cc6');
      break;
    case 1:
      // 戴麋鹿角抱礼物的小金毛
      drawLineDog(ctx, { x: 160, y: 175, scale: 1.05, type: 'golden', hat: 'antlers', scarf: true, holdingGift: true });
      break;
    case 2:
      // 白狗 & 小金毛贴贴比心
      drawLineDog(ctx, { x: 112, y: 186, scale: 0.78, type: 'white', hat: 'santa', scarf: true, happy: true });
      drawLineDog(ctx, { x: 208, y: 186, scale: 0.78, type: 'golden', hat: 'antlers', scarf: true, happy: true, flip: true });
      drawHeart(ctx, 160, 88, 24, '#ff6fa5');
      break;
    case 3:
      // 戴粉蝴蝶结的小白狗抱礼物
      drawLineDog(ctx, { x: 160, y: 175, scale: 1.05, type: 'white', hat: 'bow', scarf: false, holdingGift: true });
      drawHeart(ctx, 84, 106, 16, '#ffd1e8');
      break;
    case 4:
      // 戴圣诞帽的小金毛
      drawLineDog(ctx, { x: 160, y: 175, scale: 1.05, type: 'golden', hat: 'santa', scarf: true, happy: true });
      drawHeart(ctx, 236, 104, 16, '#ffe08a');
      break;
    case 5:
      // 圣诞袜里探头的小白狗
      drawLineDog(ctx, { x: 160, y: 148, scale: 0.88, type: 'white', hat: 'bow', scarf: false, happy: true });
      // 粉色圣诞袜
      ctx.fillStyle = '#ff6fa5';
      ctx.strokeStyle = LINE_COLOR;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.roundRect(112, 180, 96, 88, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(104, 166, 112, 26, 12);
      ctx.fill();
      ctx.stroke();
      break;
  }

  ctx.restore();
  return canvas;
}

/**
 * 生成树脚双狗贴贴大立牌 Canvas（宽画幅）
 */
export function createMalteseDuoStandeeCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  // 柔和樱花粉背光
  const halo = ctx.createRadialGradient(256, 200, 30, 256, 200, 215);
  halo.addColorStop(0, 'rgba(255, 198, 228, 0.42)');
  halo.addColorStop(0.7, 'rgba(255, 145, 200, 0.12)');
  halo.addColorStop(1, 'rgba(255, 145, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 512, 360);

  ctx.save();
  ctx.shadowColor = 'rgba(255, 205, 232, 0.9)';
  ctx.shadowBlur = 18;

  // 左：马尔济斯小白狗
  drawLineDog(ctx, {
    x: 176,
    y: 215,
    scale: 1.08,
    type: 'white',
    hat: 'santa',
    scarf: true,
    happy: true,
    holdingGift: true,
  });

  // 右：小金毛
  drawLineDog(ctx, {
    x: 336,
    y: 215,
    scale: 1.08,
    type: 'golden',
    hat: 'antlers',
    scarf: true,
    happy: true,
    flip: true,
  });

  // 中间漂浮爱心
  drawHeart(ctx, 256, 86, 30, '#ff6fa5');
  drawHeart(ctx, 214, 62, 14, '#ffd1e8');
  drawHeart(ctx, 298, 66, 15, '#ffe08a');

  ctx.restore();
  return canvas;
}

/**
 * 在拍立得相框角落绘制迷你线条小狗小贴纸
 */
export function drawMiniMalteseSticker(ctx, x, y, type = 'white', scale = 0.34) {
  ctx.save();
  drawLineDog(ctx, {
    x,
    y,
    scale,
    type,
    hat: type === 'white' ? 'bow' : 'santa',
    scarf: false,
    happy: true,
  });
  ctx.restore();
}
