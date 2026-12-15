const fs = require('fs');
const path = require('path');
const { supabase, isSupabaseConfigured } = require('./supabaseClient');

const DEFAULT_BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'solvency-uploads';

function sanitizeFolder(folder) {
  return String(folder || 'general')
    .replace(/\\/g, '/')
    .replace(/[^a-zA-Z0-9/_-]/g, '_')
    .replace(/^\/+|\/+$/g, '');
}

function parseStorageRef(storedUrl) {
  if (!storedUrl || typeof storedUrl !== 'string') return null;
  if (!storedUrl.startsWith('storage://')) return null;
  const withoutScheme = storedUrl.slice('storage://'.length);
  const slashIdx = withoutScheme.indexOf('/');
  if (slashIdx <= 0) return null;
  return {
    bucket: withoutScheme.slice(0, slashIdx),
    objectPath: withoutScheme.slice(slashIdx + 1)
  };
}

async function uploadToStorage(file, folder) {
  const safeFolder = sanitizeFolder(folder);
  const ext = path.extname(file.originalname || '').replace(/[^a-zA-Z0-9.]/g, '');
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const objectPath = `${safeFolder}/${filename}`;

  if (isSupabaseConfigured() && supabase) {
    const { error } = await supabase.storage
      .from(DEFAULT_BUCKET)
      .upload(objectPath, file.buffer, {
        contentType: file.mimetype || 'application/octet-stream',
        upsert: false
      });

    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }

    return `storage://${DEFAULT_BUCKET}/${objectPath}`;
  }

  // Fallback to local disk only if Supabase secret key isn't set
  const targetDir = path.join(__dirname, '..', 'uploads', safeFolder);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  fs.writeFileSync(path.join(targetDir, filename), file.buffer);
  return `/uploads/${objectPath}`;
}

async function resolveFileUrl(storedUrl, expiresIn = 3600) {
  if (!storedUrl) return '';
  if (storedUrl.startsWith('http://') || storedUrl.startsWith('https://')) {
    return storedUrl;
  }

  const ref = parseStorageRef(storedUrl);
  if (ref && isSupabaseConfigured() && supabase) {
    const { data, error } = await supabase.storage
      .from(ref.bucket)
      .createSignedUrl(ref.objectPath, expiresIn);

    if (!error && data?.signedUrl) {
      return data.signedUrl;
    }
    console.error('Supabase signed URL error:', error?.message || 'Unknown error');
  }

  return storedUrl;
}

async function deleteFromStorage(storedUrl) {
  const ref = parseStorageRef(storedUrl);
  if (!ref || !isSupabaseConfigured() || !supabase) return;

  const { error } = await supabase.storage
    .from(ref.bucket)
    .remove([ref.objectPath]);

  if (error) {
    console.error('Supabase Storage delete error:', error.message);
  }
}

module.exports = {
  DEFAULT_BUCKET,
  uploadToStorage,
  resolveFileUrl,
  deleteFromStorage
};
