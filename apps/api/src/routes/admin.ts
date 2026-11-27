import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { audit } from '../lib/audit';
import { toCsv } from '../lib/csv';
import { HttpError } from '../lib/errors';
import { requireAdmin } from '../middleware/auth';
import { uploader } from '../middleware/upload';
import { AuditLog, Investment, InvestorDocument, Message, Report, Update, User } from '../models';

const router = Router();
router.use(requireAdmin);

const created = (x: unknown) => (x as { createdAt: Date }).createdAt;
const oid = (v: unknown) => {
  const s = String(v);
  if (!mongoose.isValidObjectId(s)) throw new HttpError(404, 'Not found');
  return s;
};

/* ---------------- Overview ---------------- */
router.get('/stats', async (_req, res) => {
  const [investors, paid, pending, recent, messages] = await Promise.all([
    User.countDocuments({ role: 'investor' }),
    Investment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Investment.countDocuments({ status: 'pending' }),
    Investment.find().sort({ createdAt: -1 }).limit(6),
    Message.find().sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({
    investors,
    totalRaised: paid[0]?.total ?? 0,
    paidCount: paid[0]?.count ?? 0,
    pendingCount: pending,
    recent: recent.map((i) => ({ id: i.id, reference: i.reference, name: i.investor?.fullName, amount: i.amount, status: i.status, createdAt: created(i) })),
    messages: messages.map((m) => ({ id: m.id, name: m.name, email: m.email, subject: m.subject, message: m.message, createdAt: created(m) })),
  });
});

/* ---------------- Manage investors ---------------- */
router.get('/investors', async (req, res) => {
  const q = z.object({ q: z.string().optional() }).parse(req.query).q?.trim();
  const rx = q ? new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') : null;
  const users = await User.find({ role: 'investor', ...(rx ? { $or: [{ name: rx }, { email: rx }] } : {}) })
    .sort({ createdAt: -1 })
    .limit(500);
  const totals = await Investment.aggregate([
    { $match: { status: 'paid', user: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$user', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);
  const byUser = new Map(totals.map((t) => [String(t._id), t]));
  res.json({
    items: users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone ?? null,
      country: u.country ?? null,
      status: u.status,
      hasPassword: Boolean(u.passwordHash),
      lastLoginAt: u.lastLoginAt ?? null,
      createdAt: created(u),
      totalInvested: byUser.get(u.id)?.total ?? 0,
      investmentCount: byUser.get(u.id)?.count ?? 0,
    })),
  });
});

router.patch('/investors/:id', async (req, res) => {
  const { status } = z.object({ status: z.enum(['active', 'suspended']) }).parse(req.body);
  const user = await User.findOneAndUpdate({ _id: oid(req.params.id), role: 'investor' }, { status }, { new: true });
  if (!user) throw new HttpError(404, 'Investor not found');
  await audit(req, 'investor_status_changed', { investor: user.email, status });
  res.json({ ok: true, status: user.status });
});

/* ---------------- Reports ---------------- */
router.post('/reports', uploader('reports').single('file'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose a file to upload');
  const body = z.object({ title: z.string().trim().min(2), period: z.string().trim().optional() }).parse(req.body);
  const report = await Report.create({
    ...body,
    filePath: `reports/${req.file.filename}`,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: req.auth!.id,
  });
  await audit(req, 'report_uploaded', { title: body.title });
  res.status(201).json({ id: report.id });
});

router.delete('/reports/:id', async (req, res) => {
  const r = await Report.findByIdAndDelete(oid(req.params.id));
  if (r) await audit(req, 'report_deleted', { title: r.title });
  res.json({ ok: true });
});

/* ---------------- Updates ---------------- */
router.post('/updates', async (req, res) => {
  const body = z.object({ title: z.string().trim().min(3).max(150), body: z.string().trim().min(5).max(10000) }).parse(req.body);
  const u = await Update.create({ ...body, author: req.auth!.id });
  await audit(req, 'update_posted', { title: body.title });
  res.status(201).json({ id: u.id });
});

router.delete('/updates/:id', async (req, res) => {
  const u = await Update.findByIdAndDelete(oid(req.params.id));
  if (u) await audit(req, 'update_deleted', { title: u.title });
  res.json({ ok: true });
});

/* ---------------- Documents (shared or for one investor) ---------------- */
router.post('/documents', uploader('documents').single('file'), async (req, res) => {
  if (!req.file) throw new HttpError(400, 'Choose a file to upload');
  const body = z.object({ title: z.string().trim().min(2), category: z.string().trim().optional(), userId: z.string().optional() }).parse(req.body);
  const doc = await InvestorDocument.create({
    title: body.title,
    category: body.category || 'General',
    user: body.userId ? oid(body.userId) : undefined,
    filePath: `documents/${req.file.filename}`,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
  await audit(req, 'document_uploaded', { title: body.title, userId: body.userId ?? 'all' });
  res.status(201).json({ id: doc.id });
});

/* ---------------- Transactions ---------------- */
router.get('/transactions', async (req, res) => {
  const { status } = z.object({ status: z.enum(['pending', 'paid', 'failed', 'refunded']).optional() }).parse(req.query);
  const list = await Investment.find(status ? { status } : {}).sort({ createdAt: -1 }).limit(500);
  res.json({
    items: list.map((i) => ({
      id: i.id,
      reference: i.reference,
      name: i.investor?.fullName,
      email: i.investor?.email,
      amount: i.amount,
      currency: i.currency,
      status: i.status,
      method: i.method ?? null,
      createdAt: created(i),
      paidAt: i.paidAt ?? null,
    })),
  });
});

/* ---------------- Export data (CSV) ---------------- */
router.get('/export/:type', async (req, res) => {
  const type = String(req.params.type).replace(/\.csv$/, '');
  let csv: string;
  if (type === 'investors') {
    const users = await User.find({ role: 'investor' }).sort({ createdAt: 1 });
    const totals = await Investment.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: '$user', total: { $sum: '$amount' }, count: { $sum: 1 } } }]);
    const m = new Map(totals.map((t) => [String(t._id), t]));
    csv = toCsv(
      ['Name', 'Email', 'Phone', 'Country', 'Status', 'Investments', 'Total invested', 'Joined'],
      users.map((u) => [u.name, u.email, u.phone, u.country, u.status, m.get(u.id)?.count ?? 0, m.get(u.id)?.total ?? 0, created(u).toISOString()]),
    );
  } else if (type === 'transactions') {
    const list = await Investment.find().sort({ createdAt: 1 });
    csv = toCsv(
      ['Reference', 'Investor', 'Email', 'Amount', 'Currency', 'Status', 'Method', 'Created', 'Paid at'],
      list.map((i) => [i.reference, i.investor?.fullName, i.investor?.email, i.amount, i.currency, i.status, i.method, created(i).toISOString(), i.paidAt?.toISOString()]),
    );
  } else throw new HttpError(404, 'Unknown export');
  await audit(req, 'data_exported', { type });
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="solara-${type}-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send('﻿' + csv);
});

/* ---------------- Security monitoring ---------------- */
router.get('/security', async (_req, res) => {
  const since = new Date(Date.now() - 24 * 3600 * 1000);
  const [logs, failed24h, success24h, locked, suspended] = await Promise.all([
    AuditLog.find().sort({ createdAt: -1 }).limit(100),
    AuditLog.countDocuments({ action: 'login_failed', createdAt: { $gte: since } }),
    AuditLog.countDocuments({ action: 'login_success', createdAt: { $gte: since } }),
    User.countDocuments({ lockUntil: { $gt: new Date() } }),
    User.countDocuments({ status: 'suspended' }),
  ]);
  res.json({
    stats: { failed24h, success24h, locked, suspended },
    logs: logs.map((l) => ({ id: l.id, action: l.action, actorEmail: l.actorEmail ?? null, ip: l.ip ?? null, meta: l.meta ?? null, createdAt: created(l) })),
  });
});

export default router;
