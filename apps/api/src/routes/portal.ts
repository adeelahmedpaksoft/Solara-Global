import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { Investment, InvestorDocument, Report, Update } from '../models';

const router = Router();
router.use(requireAuth);

const investmentView = (i: InstanceType<typeof Investment>) => ({
  id: i.id as string,
  reference: i.reference,
  amount: i.amount,
  currency: i.currency,
  status: i.status,
  method: i.method ?? null,
  paidAt: i.paidAt ?? null,
  createdAt: (i as unknown as { createdAt: Date }).createdAt,
  agreementId: i.agreement ? String(i.agreement) : null,
});

/** Dashboard overview */
router.get('/summary', async (req, res) => {
  const mine = await Investment.find({ user: req.auth!.id }).sort({ createdAt: -1 });
  const paid = mine.filter((i) => i.status === 'paid');
  const [updates, report] = await Promise.all([Update.find().sort({ createdAt: -1 }).limit(3), Report.findOne().sort({ createdAt: -1 })]);
  res.json({
    totalInvested: paid.reduce((sum, i) => sum + i.amount, 0),
    investmentCount: paid.length,
    pendingCount: mine.filter((i) => i.status === 'pending').length,
    lastPaymentAt: paid[0]?.paidAt ?? null,
    currency: mine[0]?.currency ?? 'usd',
    latestUpdates: updates.map((u) => ({ id: u.id, title: u.title, body: u.body, createdAt: (u as unknown as { createdAt: Date }).createdAt })),
    latestReport: report ? { id: report.id, title: report.title, period: report.period } : null,
  });
});

/** Investment summary + payment history both read this list */
router.get('/investments', async (req, res) => {
  const list = await Investment.find({ user: req.auth!.id }).sort({ createdAt: -1 });
  res.json({ items: list.map(investmentView) });
});

/** Private project updates (any signed-in user) */
router.get('/updates', async (_req, res) => {
  const list = await Update.find().sort({ createdAt: -1 }).limit(100);
  res.json({ items: list.map((u) => ({ id: u.id, title: u.title, body: u.body, createdAt: (u as unknown as { createdAt: Date }).createdAt })) });
});

router.get('/reports', async (_req, res) => {
  const list = await Report.find().sort({ createdAt: -1 });
  res.json({ items: list.map((r) => ({ id: r.id, title: r.title, period: r.period ?? null, size: r.size ?? 0, fileName: r.originalName, createdAt: (r as unknown as { createdAt: Date }).createdAt })) });
});

/** Document center: shared documents + documents addressed to this investor (agreements excluded) */
router.get('/documents', async (req, res) => {
  const list = await InvestorDocument.find({ kind: 'general', $or: [{ user: null }, { user: req.auth!.id }] }).sort({ createdAt: -1 });
  res.json({ items: list.map((d) => ({ id: d.id, title: d.title, category: d.category, size: d.size ?? 0, fileName: d.originalName, createdAt: (d as unknown as { createdAt: Date }).createdAt })) });
});

/** Signed agreements storage */
router.get('/agreements', async (req, res) => {
  const list = await InvestorDocument.find({ kind: 'agreement', user: req.auth!.id }).sort({ createdAt: -1 });
  res.json({ items: list.map((d) => ({ id: d.id, title: d.title, category: d.category, size: d.size ?? 0, fileName: d.originalName, createdAt: (d as unknown as { createdAt: Date }).createdAt })) });
});

export default router;
