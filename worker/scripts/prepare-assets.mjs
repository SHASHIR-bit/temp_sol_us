import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workerDir = path.resolve(__dirname, '..');
const repoRoot = path.resolve(workerDir, '..');

const webDistDir = path.join(repoRoot, 'frontend-website', 'dist');
const portalDistDir = path.join(repoRoot, 'client', 'dist');
const brandAssetsDir = path.join(repoRoot, 'server', 'assets');
const outDistDir = path.join(workerDir, 'dist');

const skipVite = process.argv.includes('--skip-vite');

if (!skipVite) {
  console.log('Building frontend-website (public site)...');
  execSync('npm --prefix frontend-website run build', { cwd: repoRoot, stdio: 'inherit' });

  console.log('Building client (employee & admin portal at /portal/)...');
  execSync('npm --prefix client run build', { cwd: repoRoot, stdio: 'inherit' });
}

if (!fs.existsSync(webDistDir) || !fs.existsSync(portalDistDir)) {
  throw new Error('Missing built dist directory in frontend-website/dist or client/dist');
}

fs.rmSync(outDistDir, { recursive: true, force: true });
fs.mkdirSync(outDistDir, { recursive: true });

// 1. Copy public corporate site to root /, excluding unused legacy PHP vendor & source SCSS files
fs.cpSync(webDistDir, outDistDir, { recursive: true });
fs.rmSync(path.join(outDistDir, 'vendor'), { recursive: true, force: true });
fs.rmSync(path.join(outDistDir, 'scss'), { recursive: true, force: true });

// 2. Copy Employee & Admin portal to /portal/
const portalTargetDir = path.join(outDistDir, 'portal');
fs.mkdirSync(portalTargetDir, { recursive: true });
fs.cpSync(portalDistDir, portalTargetDir, { recursive: true });

// 3. Copy brand icons & favicons to /brand/ and root favicon paths
if (fs.existsSync(brandAssetsDir)) {
  const brandTargetDir = path.join(outDistDir, 'brand');
  fs.mkdirSync(brandTargetDir, { recursive: true });
  fs.cpSync(brandAssetsDir, brandTargetDir, { recursive: true });

  const favSvg = path.join(brandAssetsDir, 'favicon.svg');
  const logoPng = path.join(brandAssetsDir, 'solvency-logo.png');
  if (fs.existsSync(favSvg)) {
    fs.copyFileSync(favSvg, path.join(outDistDir, 'favicon.svg'));
  }
  if (fs.existsSync(logoPng)) {
    fs.copyFileSync(logoPng, path.join(outDistDir, 'favicon.png'));
    fs.copyFileSync(logoPng, path.join(outDistDir, 'favicon.ico'));
  }
}

// 4. Write Edge static asset cache & security headers
const headersContent = `/assets/*
  Cache-Control: public, max-age=31536000, immutable

/portal/assets/*
  Cache-Control: public, max-age=31536000, immutable

/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
`;
fs.writeFileSync(path.join(outDistDir, '_headers'), headersContent, 'utf8');

console.log(`Prepared unified Workers Static Assets bundle in ${outDistDir}`);
