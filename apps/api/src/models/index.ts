import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const ObjectId = Schema.Types.ObjectId;

/* ---------- Users (investors + admins) ---------- */
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    role: { type: String, enum: ['investor', 'admin'], default: 'investor' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    phone: String,
    country: String,
    address: String,
    // set-password / reset flow (token is stored hashed)
    setupTokenHash: String,
    setupTokenExpires: Date,
    // brute-force protection
    failedLogins: { type: Number, default: 0 },
    lockUntil: Date,
    lastLoginAt: Date,
  },
  { timestamps: true },
);
export type UserType = InferSchemaType<typeof userSchema>;
export const User = mongoose.model('User', userSchema);

/* ---------- Investments (one per checkout) ---------- */
const investmentSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    user: { type: ObjectId, ref: 'User', index: true },
    amount: { type: Number, required: true }, // whole currency units (e.g. dollars)
    currency: { type: String, default: 'usd' },
    status: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending', index: true },
    method: String, // card | us_bank_account | demo
    stripeSessionId: { type: String, index: true },
    stripePaymentIntentId: String,
    investor: {
      fullName: String,
      email: String,
      phone: String,
      country: String,
      address: String,
    },
    legal: {
      terms: Boolean,
      risk: Boolean,
      accuracy: Boolean,
      signatureName: String,
      acceptedAt: Date,
      ip: String,
    },
    agreement: { type: ObjectId, ref: 'InvestorDocument' },
    paidAt: Date,
  },
  { timestamps: true },
);
export type InvestmentType = InferSchemaType<typeof investmentSchema>;
export const Investment = mongoose.model('Investment', investmentSchema);

/* ---------- Private project updates ---------- */
const updateSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    author: { type: ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
export const Update = mongoose.model('Update', updateSchema);

/* ---------- Quarterly reports ---------- */
const reportSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    period: { type: String, trim: true }, // e.g. "Q1 2026"
    filePath: { type: String, required: true },
    originalName: String,
    mimeType: String,
    size: Number,
    uploadedBy: { type: ObjectId, ref: 'User' },
  },
  { timestamps: true },
);
export const Report = mongoose.model('Report', reportSchema);

/* ---------- Document center + signed agreements ---------- */
const documentSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'General' },
    kind: { type: String, enum: ['general', 'agreement'], default: 'general', index: true },
    user: { type: ObjectId, ref: 'User', index: true }, // empty = visible to every investor
    filePath: { type: String, required: true },
    originalName: String,
    mimeType: String,
    size: Number,
  },
  { timestamps: true },
);
export const InvestorDocument = mongoose.model('InvestorDocument', documentSchema);

/* ---------- Contact form messages ---------- */
const messageSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    subject: String,
    message: { type: String, required: true },
  },
  { timestamps: true },
);
export const Message = mongoose.model('Message', messageSchema);

/* ---------- Security audit log ---------- */
const auditSchema = new Schema(
  {
    action: { type: String, required: true, index: true },
    actorId: { type: ObjectId, ref: 'User' },
    actorEmail: String,
    ip: String,
    userAgent: String,
    meta: Schema.Types.Mixed,
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
export const AuditLog = mongoose.model('AuditLog', auditSchema);
