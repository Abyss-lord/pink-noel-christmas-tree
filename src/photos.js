/**
 * 照片与礼物数据管理（纯粹唯美冬日圣诞默认卡片 + IndexedDB 本地持久化）
 */

const DB_NAME = 'GestureChristmasTreeDB';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

const DEFAULT_CARDS = [
  { title: '平安夜星光', subtitle: 'May your Christmas be merry & bright', colors: ['#351633', '#6b2859', '#ff9ed2'], emoji: '🌟' },
  { title: '冬日热可可', subtitle: 'Warm wishes for a cozy winter', colors: ['#3d1b26', '#7c2d45', '#ffd7a2'], emoji: '☕' },
  { title: '雪夜驯鹿铃', subtitle: 'Jingle all the way into the new year', colors: ['#1f1c42', '#49316e', '#b5e9ff'], emoji: '🦌' },
  { title: '圣诞树下的礼物', subtitle: 'Every memory is a precious gift', colors: ['#3b1838', '#7d2f68', '#ffc2e2'], emoji: '🎁' },
  { title: '樱粉初雪心愿', subtitle: 'Make a wish under the falling snow', colors: ['#28163e', '#582e78', '#e1caff'], emoji: '❄️' },
  { title: '炉火旁的欢笑', subtitle: 'Together is the best place to be', colors: ['#451428', '#8c2848', '#ffa9ca'], emoji: '🕯️' },
  { title: '冬日圣诞钟声', subtitle: 'Peace, joy and love forever', colors: ['#2d1642', '#642c72', '#f8d0e4'], emoji: '🔔' },
  { title: '新年倒计时', subtitle: 'Cheers to a sparkling new chapter', colors: ['#381833', '#7a2b5e', '#ffe5f2'], emoji: '🥂' },
];

function generateDefaultCardDataUrl(card, index) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 640, 800);
  grad.addColorStop(0, card.colors[0]);
  grad.addColorStop(0.55, card.colors[1]);
  grad.addColorStop(1, '#140818');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 800);

  // 柔和星点雪花
  for (let i = 0; i < 68; i++) {
    const x = (Math.sin(i * 19.3 + index * 3.1) * 0.5 + 0.5) * 640;
    const y = (Math.cos(i * 11.7 + index * 2.3) * 0.5 + 0.5) * 620;
    const r = (i % 4) * 1.4 + 1.2;
    ctx.fillStyle = `rgba(255, 232, 246, ${0.18 + (i % 5) * 0.12})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 光晕圆环
  const halo = ctx.createRadialGradient(320, 310, 20, 320, 310, 220);
  halo.addColorStop(0, 'rgba(255, 198, 228, 0.36)');
  halo.addColorStop(1, 'rgba(255, 158, 210, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(320, 310, 220, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 200, 228, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(34, 34, 572, 732);

  ctx.font = '132px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.emoji, 320, 310);

  ctx.fillStyle = '#fff5fa';
  ctx.font = '600 40px "Noto Sans SC", sans-serif';
  ctx.fillText(card.title, 320, 520);

  ctx.fillStyle = 'rgba(255, 208, 234, 0.9)';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(card.subtitle, 320, 575);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.font = '16px sans-serif';
  ctx.fillText('点击“我的照片”上传你的专属回忆', 320, 690);

  return canvas.toDataURL('image/jpeg', 0.9);
}

export function processImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('解析图片失败'));
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        resolve({
          id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name.replace(/\.[^.]+$/, '') || '粉色圣诞回忆',
          dataUrl,
          isDefault: false,
          createdAt: Date.now(),
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export class PhotoStore {
  constructor() {
    this.db = null;
  }

  async init() {
    return new Promise((resolve) => {
      if (!window.indexedDB) {
        resolve();
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = (e) => {
        this.db = e.target.result;
        resolve();
      };
      req.onerror = () => resolve();
    });
  }

  getDefaultPhotos() {
    return DEFAULT_CARDS.map((card, idx) => ({
      id: `default-${idx}`,
      name: card.title,
      dataUrl: generateDefaultCardDataUrl(card, idx),
      isDefault: true,
      createdAt: idx,
    }));
  }

  async loadPhotos() {
    if (!this.db) return this.getDefaultPhotos();
    return new Promise((resolve) => {
      const tx = this.db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (req.result || []).sort((a, b) => a.createdAt - b.createdAt);
        resolve(list.length > 0 ? list : this.getDefaultPhotos());
      };
      req.onerror = () => resolve(this.getDefaultPhotos());
    });
  }

  async saveUserPhotos(photos) {
    if (!this.db) return;
    return new Promise((resolve) => {
      const tx = this.db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      photos.forEach((p) => {
        if (!p.isDefault) store.put(p);
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }

  async clearUserPhotos() {
    if (!this.db) return;
    return new Promise((resolve) => {
      const tx = this.db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
}
