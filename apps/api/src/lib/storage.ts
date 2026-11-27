import fs from 'node:fs';
import path from 'node:path';
import { UPLOAD_ROOT } from '../config';

export function ensureDir(sub: string) {
  const dir = path.join(UPLOAD_ROOT, sub);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

/** Save a buffer under uploads/<sub>/<name> and return the relative stored path. */
export function saveBuffer(sub: string, name: string, data: Uint8Array) {
  const dir = ensureDir(sub);
  fs.writeFileSync(path.join(dir, name), data);
  return `${sub}/${name}`;
}

/** Resolve a stored relative path to an absolute one, refusing anything outside the upload root. */
export function resolveStored(rel: string) {
  const abs = path.resolve(UPLOAD_ROOT, rel);
  if (!abs.startsWith(UPLOAD_ROOT + path.sep)) throw new Error('Invalid file path');
  return abs;
}
