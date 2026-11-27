import fs from 'node:fs';
import { Router } from 'express';
import mongoose from 'mongoose';
import { HttpError } from '../lib/errors';
import { resolveStored } from '../lib/storage';
import { requireAuth } from '../middleware/auth';
import { InvestorDocument, Report } from '../models';

const router = Router();

/** Private file download. Files are never served statically. GET /api/files/report|document/:id */
router.get('/:kind/:id', requireAuth, async (req, res) => {
  const kind = String(req.params.kind);
  const id = String(req.params.id);
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, 'File not found');

  let filePath: string | undefined;
  let name: string | undefined;
  if (kind === 'report') {
    const r = await Report.findById(id);
    filePath = r?.filePath;
    name = r?.originalName ?? undefined;
  } else if (kind === 'document') {
    const d = await InvestorDocument.findById(id);
    const allowed = d && (req.auth!.role === 'admin' || !d.user || String(d.user) === req.auth!.id);
    if (allowed) {
      filePath = d.filePath;
      name = d.originalName ?? undefined;
    }
  }
  if (!filePath) throw new HttpError(404, 'File not found');
  const abs = resolveStored(filePath);
  if (!fs.existsSync(abs)) throw new HttpError(404, 'File not found');
  res.download(abs, name ?? 'download');
});

export default router;
