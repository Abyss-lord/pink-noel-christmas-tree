import { ChristmasTreeScene, SCENE_MODE } from './treeScene.js?v=30';
import { PhotoStore, processImageFile } from './photos.js?v=32';
import { ChristmasMusicEngine } from './music.js';
import { HandTracker, GESTURE } from './handTracker.js';

const dom = {
  canvasContainer: document.getElementById('canvas-container'),
  modeLabel: document.getElementById('mode-label'),
  gestureIcon: document.getElementById('gesture-icon'),
  gestureLabel: document.getElementById('gesture-label'),

  focusCaption: document.getElementById('focus-caption'),
  focusCounter: document.getElementById('focus-counter'),
  btnPrevPhoto: document.getElementById('btn-prev-photo'),
  btnCloseFocus: document.getElementById('btn-close-focus'),
  btnNextPhoto: document.getElementById('btn-next-photo'),

  guidePanel: document.getElementById('guide-panel'),
  btnToggleGuide: document.getElementById('btn-toggle-guide'),

  btnCamera: document.getElementById('btn-camera'),
  cameraBtnText: document.getElementById('camera-btn-text'),
  btnToggleScatter: document.getElementById('btn-toggle-scatter'),
  scatterBtnText: document.getElementById('scatter-btn-text'),
  btnGrabRandom: document.getElementById('btn-grab-random'),
  btnPhotos: document.getElementById('btn-photos'),
  photoCount: document.getElementById('photo-count'),
  btnMusic: document.getElementById('btn-music'),
  musicEmoji: document.getElementById('music-emoji'),
  musicLabel: document.getElementById('music-label'),
  btnNextSong: document.getElementById('btn-next-song'),
  btnZen: document.getElementById('btn-zen'),
  btnExitZen: document.getElementById('btn-exit-zen'),

  cameraWidget: document.getElementById('camera-widget'),
  webcamVideo: document.getElementById('webcam-video'),
  handOverlay: document.getElementById('hand-overlay'),
  cameraStatus: document.getElementById('camera-status'),

  photoDrawer: document.getElementById('photo-drawer'),
  drawerBackdrop: document.getElementById('drawer-backdrop'),
  btnCloseDrawer: document.getElementById('btn-close-drawer'),
  dropZone: document.getElementById('drop-zone'),
  photoFileInput: document.getElementById('photo-file-input'),
  musicFileInput: document.getElementById('music-file-input'),
  btnExportPhotos: document.getElementById('btn-export-photos'),
  btnResetPhotos: document.getElementById('btn-reset-photos'),
  photoGrid: document.getElementById('photo-grid'),

  toast: document.getElementById('toast'),
};

let toastTimer = null;
function showToast(msg, duration = 2600) {
  dom.toast.textContent = msg;
  dom.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.add('hidden'), duration);
}

// 1. 初始化核心模块
const photoStore = new PhotoStore();
let photos = [];
let cameraActive = false;

const scene = new ChristmasTreeScene(dom.canvasContainer, {
  onModeChange(mode) {
    if (mode === SCENE_MODE.TREE) {
      dom.modeLabel.textContent = '圣诞树形态';
      dom.scatterBtnText.textContent = '星空散开';
      dom.btnToggleScatter.classList.remove('active');
    } else if (mode === SCENE_MODE.SCATTER) {
      dom.modeLabel.textContent = '星空照片墙';
      dom.scatterBtnText.textContent = '聚合圣诞树';
      dom.btnToggleScatter.classList.add('active');
    } else if (mode === SCENE_MODE.FOCUS) {
      dom.modeLabel.textContent = '礼物拆开展示';
    }
  },
  onFocusChange(photo, idx, total) {
    if (!photo) {
      dom.focusCaption.classList.add('hidden');
      document.body.classList.remove('focus-active');
      return;
    }
    dom.focusCounter.textContent = `${idx + 1} / ${total}`;
    dom.focusCaption.classList.remove('hidden');
    document.body.classList.add('focus-active');
  },
});

const music = new ChristmasMusicEngine((trackName) => {
  if (music.isPlaying) {
    dom.musicEmoji.textContent = '🎶';
    dom.musicLabel.textContent = trackName.length > 14 ? `${trackName.slice(0, 14)}…` : trackName;
    dom.btnMusic.classList.add('active');
  }
});

const handTracker = new HandTracker(dom.webcamVideo, dom.handOverlay, {
  onStatus(text) {
    dom.cameraStatus.textContent = text;
  },
  onHandMove(nx, ny, gesture) {
    // 抓取看照片时保持画面稳定，其余手势实时控制旋转
    if (gesture !== GESTURE.PINCH && scene.mode !== SCENE_MODE.FOCUS) {
      scene.applyHandRotation(nx, ny);
    }
  },
  onGestureChange(gesture) {
    if (gesture === GESTURE.PINCH) {
      dom.gestureIcon.textContent = '🤏';
      dom.gestureLabel.textContent = '捏合抓取 · 打开礼物照片';
      scene.focusPhoto();
    } else if (gesture === GESTURE.OPEN_PALM) {
      dom.gestureIcon.textContent = '🖐️';
      dom.gestureLabel.textContent = '五指张开 · 星空散开';
      scene.setMode(SCENE_MODE.SCATTER);
    } else if (gesture === GESTURE.FIST) {
      dom.gestureIcon.textContent = '✊';
      dom.gestureLabel.textContent = '握拳聚合 · 圣诞树';
      scene.setMode(SCENE_MODE.TREE);
    } else if (gesture === GESTURE.MOVE) {
      dom.gestureIcon.textContent = '👋';
      dom.gestureLabel.textContent = '手掌移动 · 旋转视角';
    }
  },
  onHandLost() {
    scene.releaseHandControl();
    if (cameraActive) {
      dom.gestureIcon.textContent = '👀';
      dom.gestureLabel.textContent = '等待手部进入镜头...';
    }
  },
});

// 2. 照片加载、渲染与上传
function renderPhotoGrid() {
  dom.photoCount.textContent = photos.length;
  dom.photoGrid.innerHTML = '';

  photos.forEach((photo, idx) => {
    const card = document.createElement('div');
    card.className = 'photo-card';
    card.title = '点击立即在圣诞树上展示这张照片';

    const img = document.createElement('img');
    img.src = photo.dataUrl;
    img.alt = '';

    const footer = document.createElement('div');
    footer.className = 'photo-card-footer';

    const delBtn = document.createElement('button');
    delBtn.className = 'photo-delete-btn';
    delBtn.textContent = '×';
    delBtn.title = '移除照片';
    delBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      photos.splice(idx, 1);
      if (photos.length === 0) {
        photos = photoStore.getDefaultPhotos();
        await photoStore.clearUserPhotos();
        showToast('已恢复默认圣诞卡片');
      } else {
        await photoStore.saveUserPhotos(photos);
      }
      syncPhotos();
    });

    footer.append(delBtn);
    card.append(img, footer);
    card.addEventListener('click', () => {
      closeDrawer();
      scene.focusPhoto(idx);
    });

    dom.photoGrid.appendChild(card);
  });
}

function syncPhotos() {
  scene.setPhotos(photos);
  renderPhotoGrid();
}

async function handleImageFiles(fileList) {
  const imageFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
  if (imageFiles.length === 0) {
    showToast('请选择图片文件（JPG / PNG / WebP）');
    return;
  }

  showToast(`正在处理 ${imageFiles.length} 张照片...`);
  const processed = [];
  for (const file of imageFiles) {
    try {
      const item = await processImageFile(file);
      processed.push(item);
    } catch {
      // 跳过损坏文件
    }
  }

  if (processed.length === 0) {
    showToast('照片处理失败，请重试');
    return;
  }

  // 如果当前全是默认示例卡片，首次上传直接替换掉默认卡片，让整棵树都是用户自己的照片
  const onlyDefaults = photos.every((p) => p.isDefault);
  photos = onlyDefaults ? processed : [...photos, ...processed];

  await photoStore.saveUserPhotos(photos);
  syncPhotos();
  showToast(`已将 ${processed.length} 张照片挂上圣诞树 🎁`);
}

// 3. 抽屉与按钮交互
function openDrawer() {
  dom.photoDrawer.classList.remove('hidden');
  dom.photoDrawer.setAttribute('aria-hidden', 'false');
}

function closeDrawer() {
  dom.photoDrawer.classList.add('hidden');
  dom.photoDrawer.setAttribute('aria-hidden', 'true');
}

dom.btnPhotos.addEventListener('click', openDrawer);
dom.btnCloseDrawer.addEventListener('click', closeDrawer);
dom.drawerBackdrop.addEventListener('click', closeDrawer);

dom.photoFileInput.addEventListener('change', (e) => {
  if (e.target.files?.length) {
    handleImageFiles(e.target.files);
    e.target.value = '';
  }
});

// 支持拖拽照片到上传区
['dragenter', 'dragover'].forEach((evt) => {
  dom.dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dom.dropZone.classList.add('drag-over');
  });
});
['dragleave', 'drop'].forEach((evt) => {
  dom.dropZone.addEventListener(evt, (e) => {
    e.preventDefault();
    dom.dropZone.classList.remove('drag-over');
  });
});
dom.dropZone.addEventListener('drop', (e) => {
  if (e.dataTransfer?.files?.length) {
    handleImageFiles(e.dataTransfer.files);
  }
});

dom.btnExportPhotos?.addEventListener('click', () => {
  const payload = JSON.stringify({
    photos: photos.map((p) => ({ id: p.id, name: p.name, dataUrl: p.dataUrl })),
  });
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'exported-photos.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  showToast(`已导出 ${photos.length} 张照片`);
});

dom.btnResetPhotos.addEventListener('click', async () => {
  await photoStore.clearUserPhotos();
  photos = photoStore.getDefaultPhotos();
  syncPhotos();
  showToast('已恢复 8 张默认圣诞礼物卡片');
});

// 自定义音乐上传
dom.musicFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  music.loadCustomFile(file);
  showToast(`正在播放：${music.getCurrentTrackName()}`);
  e.target.value = '';
});

// 摄像头开关
dom.btnCamera.addEventListener('click', async () => {
  if (cameraActive) {
    handTracker.stop();
    cameraActive = false;
    dom.cameraWidget.classList.add('hidden');
    dom.btnCamera.classList.remove('active');
    dom.cameraBtnText.textContent = '手势识别';
    dom.gestureIcon.textContent = '🖐️';
    dom.gestureLabel.textContent = '鼠标模式（点击开启摄像头）';
    showToast('已关闭摄像头手势识别');
    return;
  }

  dom.cameraWidget.classList.remove('hidden');
  dom.cameraBtnText.textContent = '初始化中...';
  try {
    await handTracker.start();
    cameraActive = true;
    dom.btnCamera.classList.add('active');
    dom.cameraBtnText.textContent = '关闭手势';
    dom.gestureIcon.textContent = '👋';
    dom.gestureLabel.textContent = '摄像头已就绪 · 请伸出手掌';
    showToast('手势识别已开启！移动手掌旋转，捏合抓取照片 ✨');
  } catch (err) {
    dom.cameraWidget.classList.add('hidden');
    dom.cameraBtnText.textContent = '手势识别';
    showToast(err.message || '摄像头启动失败', 3600);
  }
});

// 形态切换 & 抓取礼物
dom.btnToggleScatter.addEventListener('click', () => scene.toggleScatter());
dom.btnGrabRandom.addEventListener('click', () => scene.focusRandomPhoto());
dom.btnPrevPhoto.addEventListener('click', () => scene.stepFocus(-1));
dom.btnNextPhoto.addEventListener('click', () => scene.stepFocus(1));
dom.btnCloseFocus.addEventListener('click', () => scene.closeFocus());

// 音乐控制
dom.btnMusic.addEventListener('click', () => {
  const playing = music.toggle();
  if (playing) {
    dom.musicEmoji.textContent = '🎶';
    const name = music.getCurrentTrackName();
    dom.musicLabel.textContent = name.length > 14 ? `${name.slice(0, 14)}…` : name;
    dom.btnMusic.classList.add('active');
  } else {
    dom.musicEmoji.textContent = '🎵';
    dom.musicLabel.textContent = '圣诞歌';
    dom.btnMusic.classList.remove('active');
  }
});

dom.btnNextSong.addEventListener('click', () => {
  music.nextSong();
  showToast(`切换圣诞歌曲：${music.getCurrentTrackName()}`);
});

// 折叠操作指南
dom.btnToggleGuide.addEventListener('click', () => {
  const collapsed = dom.guidePanel.classList.toggle('collapsed');
  dom.btnToggleGuide.textContent = collapsed ? '+' : '−';
});

// 纯净沉浸/录屏模式
function toggleZenMode() {
  const isZen = document.body.classList.toggle('zen-mode');
  dom.btnExitZen?.classList.toggle('hidden', !isZen);
  if (isZen) {
    showToast('已进入纯净录屏模式（按 H 或点右下角恢复）', 2000);
  }
}

dom.btnZen?.addEventListener('click', toggleZenMode);
dom.btnExitZen?.addEventListener('click', toggleZenMode);

// 键盘快捷键
window.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') {
    toggleZenMode();
  } else if (e.key === 'Escape') {
    if (document.body.classList.contains('zen-mode')) toggleZenMode();
    else if (!dom.photoDrawer.classList.contains('hidden')) closeDrawer();
    else scene.closeFocus();
  } else if (e.key === 'ArrowRight' && scene.mode === SCENE_MODE.FOCUS) {
    scene.stepFocus(1);
  } else if (e.key === 'ArrowLeft' && scene.mode === SCENE_MODE.FOCUS) {
    scene.stepFocus(-1);
  } else if (e.key === ' ') {
    e.preventDefault();
    scene.toggleScatter();
  }
});

// 启动初始化
(async function bootstrap() {
  await photoStore.init();
  photos = await photoStore.loadPhotos();
  syncPhotos();
})();
