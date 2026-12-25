/**
 * 照片与礼物数据管理（默认内置 20 张精选照片 + IndexedDB 本地自定义扩展）
 */

const DB_NAME = 'GestureChristmasTreeDB';
const STORE_NAME = 'photos';
const DB_VERSION = 1;

const BUILTIN_PHOTO_COUNT = 20;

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
    const list = [];
    for (let i = 1; i <= BUILTIN_PHOTO_COUNT; i++) {
      const num = String(i).padStart(2, '0');
      list.push({
        id: `builtin-${num}`,
        name: `记忆 ${num}`,
        dataUrl: `./assets/photos/photo-${num}.jpg`,
        isDefault: true,
        createdAt: i,
      });
    }
    return list;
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
