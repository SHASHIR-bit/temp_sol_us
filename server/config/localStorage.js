const fs = require('fs');
const path = require('path');

function sanitizeFolder(folder) {
  return String(folder || 'general')
    .replace(/\\/g, '/')
    .replace(/[^a-zA-Z0-9/_-]/g, '_')
    .replace(/^\/+|\/+$/g, '');
}

async function uploadToStorage(file, folder) {
  const safeFolder = sanitizeFolder(folder);
  const ext = path.extname(file.originalname || '').replace(/[^a-zA-Z0-9.]/g, '');
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const objectPath = `${safeFolder}/${filename}`;

  const targetDir = path.join(__dirname, '..', 'uploads', safeFolder);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  fs.writeFileSync(path.join(targetDir, filename), file.buffer);
  return `/uploads/${objectPath}`;
}

async function resolveFileUrl(storedUrl) {
  return storedUrl || '';
}

async function deleteFromStorage(storedUrl) {
  if (!storedUrl || typeof storedUrl !== 'string') return;
  if (!storedUrl.startsWith('/uploads/')) return;

  const relativePath = storedUrl.replace(/^\/uploads\//, '');
  const diskPath = path.join(__dirname, '..', 'uploads', relativePath);
  if (fs.existsSync(diskPath)) {
    fs.unlinkSync(diskPath);
  }
}

module.exports = {
  uploadToStorage,
  resolveFileUrl,
  deleteFromStorage
};
