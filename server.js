const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY || 'DHAKAA-SECRET-KEY-2026';

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const defaultData = {
  settings: {
    companyName: 'شركة الذكاء المحاسبي للتجارة والخدمات',
    currency: 'SAR',
    fiscalStart: '2026-01-01',
    fiscalEnd: '2026-12-31',
    vatRate: 15,
    apiKey: API_KEY
  },
  users: [
    { id: 1, name: 'مدير النظام', username: 'admin', role: 'admin', active: true },
    { id: 2, name: 'أحمد المحاسب', username: 'accountant', role: 'accountant', active: true },
    { id: 3, name: 'سارة المدققة', username: 'auditor', role: 'auditor', active: true }
  ],
  accounts: [
    { code: '1101', name: 'النقدية بالصندوق', group: 'الأصول', type: 'debit', keywords: 'كاش, صندوق, نقدي, عهدة' },
    { code: '1102', name: 'البنك', group: 'الأصول', type: 'debit', keywords: 'بنك, تحويل بنكي, شيك, بطاقة, مدى' },
    { code: '1103', name: 'العملاء (الذمم المدينة)', group: 'الأصول', type: 'debit', keywords: 'عميل, ذمم مدينة, آجل, مبيعات آجلة' },
    { code: '1104', name: 'المخزون السلعي', group: 'الأصول', type: 'debit', keywords: 'بضاعة, مخزون, مستودع' },
    { code: '1201', name: 'الأثاث والمعدات المكتبية', group: 'الأصول', type: 'debit', keywords: 'أثاث, كمبيوتر, لابتوب, طابعة, معدات' },
    { code: '2101', name: 'الموردون (الذمم الدائنة)', group: 'الالتزامات', type: 'credit', keywords: 'مورد, ذمم دائنة, مشتريات آجلة' },
    { code: '2102', name: 'ضريبة القيمة المضافة المستحقة', group: 'الالتزامات', type: 'credit', keywords: 'ضريبة, VAT, قيمة مضافة' },
    { code: '2103', name: 'مصروفات مستحقة', group: 'الالتزامات', type: 'credit', keywords: 'مستحق, رواتب مستحقة, إيجار مستحق' },
    { code: '3101', name: 'رأس المال', group: 'حقوق الملكية', type: 'credit', keywords: 'رأس مال, استثمار, تأسيس' },
    { code: '3102', name: 'الأرباح المبقاة', group: 'حقوق الملكية', type: 'credit', keywords: 'أرباح مبقاة, أرباح محتجزة, إقفال' },
    { code: '4101', name: 'إيرادات المبيعات', group: 'الإيرادات', type: 'credit', keywords: 'مبيعات, فاتورة بيع, إيراد, دخل' },
    { code: '4102', name: 'إيرادات خدمات واستشارات', group: 'الإيرادات', type: 'credit', keywords: 'خدمات, استشارات, عمولة' },
    { code: '5101', name: 'تكلفة البضاعة المباعة', group: 'المصروفات', type: 'debit', keywords: 'تكلفة مبيعات, مشتريات بضاعة' },
    { code: '5201', name: 'الرواتب والأجور', group: 'المصروفات', type: 'debit', keywords: 'راتب, رواتب, أجور, موظفين' },
    { code: '5202', name: 'مصروف الإيجار', group: 'المصروفات', type: 'debit', keywords: 'إيجار, مكتب, مقر' },
    { code: '5203', name: 'مصروف الكهرباء والمياه والإنترنت', group: 'المصروفات', type: 'debit', keywords: 'كهرباء, مياه, إنترنت, اتصالات, فاتورة' },
    { code: '5204', name: 'مصروفات تسويق وإعلان', group: 'المصروفات', type: 'debit', keywords: 'تسويق, إعلان, حملة, سوشيال ميديا' },
    { code: '5205', name: 'مصروفات إدارية وعمومية', group: 'المصروفات', type: 'debit', keywords: 'قرطاسية, ضيافة, صيانة, نظافة, متفرقة' }
  ],
  entries: [
    {
      id: 'JV-0001',
      date: '2026-01-01',
      description: 'إثبات إيداع رأس المال في البنك',
      status: 'posted',
      source: 'manual',
      createdBy: 'مدير النظام',
      createdAt: '2026-01-01T09:00:00.000Z',
      attachment: null,
      lines: [
        { accountCode: '1102', debit: 100000, credit: 0 },
        { accountCode: '3101', debit: 0, credit: 100000 }
      ]
    }
  ],
  auditLog: [
    { time: new Date().toISOString(), user: 'مدير النظام', action: 'تهيئة النظام المحاسبي وإنشاء القيد الافتتاحي JV-0001' }
  ],
  entryCounter: 2
};

function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    return JSON.parse(JSON.stringify(defaultData));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
}

function saveDB(db) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function addAudit(db, user, action) {
  db.auditLog.unshift({ time: new Date().toISOString(), user: user || 'النظام', action });
  if (db.auditLog.length > 500) db.auditLog = db.auditLog.slice(0, 500);
}

function verifyApiKey(req, res, next) {
  const db = loadDB();
  const activeKey = process.env.API_KEY || db.settings.apiKey || API_KEY;
  const clientKey = req.headers['x-api-key'];
  if (!clientKey || clientKey !== activeKey) {
    return res.status(401).json({ error: 'غير مصرح: مفتاح الأمان (x-api-key) غير صحيح أو مفقود.' });
  }
  next();
}

// --- واجهة مزامنة التطبيق الأمامي ---
app.get('/api/v1/state', (req, res) => {
  const db = loadDB();
  res.json(db);
});

app.post('/api/v1/state', (req, res) => {
  const incoming = req.body;
  if (!incoming || !incoming.accounts || !incoming.entries) {
    return res.status(400).json({ error: 'بيانات غير صالحة' });
  }
  saveDB(incoming);
  res.json({ success: true });
});

// --- 1. رابط سحب شجرة الحسابات والكلمات المفتاحية لـ n8n ---
app.get('/api/v1/accounts', verifyApiKey, (req, res) => {
  const db = loadDB();
  res.json({
    success: true,
    company: db.settings.companyName,
    currency: db.settings.currency,
    count: db.accounts.length,
    accounts: db.accounts
  });
});

// --- 2. رابط استقبال القيود والمرفقات من n8n / وكيل الذكاء الاصطناعي ---
app.post('/api/v1/entries', verifyApiKey, (req, res) => {
  const db = loadDB();
  const { date, description, lines, attachment, uncertain_account } = req.body;

  if (!lines || !Array.isArray(lines) || lines.length < 2) {
    return res.status(400).json({ error: 'يجب أن يحتوي القيد على سطرين على الأقل.' });
  }

  const totalDebit = lines.reduce((s, l) => s + Number(l.debit || 0), 0);
  const totalCredit = lines.reduce((s, l) => s + Number(l.credit || 0), 0);

  if (Math.abs(totalDebit - totalCredit) > 0.001 || totalDebit <= 0) {
    return res.status(400).json({
      error: 'القيد غير متوازن! يجب أن يتساوى إجمالي المدين مع إجمالي الدائن.',
      totalDebit,
      totalCredit
    });
  }

  const id = `JV-${String(db.entryCounter++).padStart(4, '0')}`;
  const newEntry = {
    id,
    date: date || new Date().toISOString().split('T')[0],
    description: description || 'قيد وارد من وكيل الذكاء الاصطناعي (n8n)',
    status: uncertain_account ? 'draft' : 'pending',
    source: 'n8n_ai',
    createdBy: 'وكيل الذكاء الاصطناعي (n8n)',
    createdAt: new Date().toISOString(),
    attachment: attachment || null,
    lines: lines.map(l => ({
      accountCode: String(l.accountCode),
      debit: Number(l.debit || 0),
      credit: Number(l.credit || 0)
    }))
  };

  db.entries.unshift(newEntry);
  addAudit(db, 'وكيل الذكاء الاصطناعي (n8n)', `إدخال قيد ذكي جديد ${id} بحالة (${newEntry.status})`);
  saveDB(db);

  res.status(201).json({
    success: true,
    message: 'تم استلام القيد وحفظه بنجاح بانتظار موافقة مدير النظام.',
    entry: newEntry
  });
});

// --- 3. رابط عرض القيود عبر API ---
app.get('/api/v1/entries', verifyApiKey, (req, res) => {
  const db = loadDB();
  res.json({ success: true, count: db.entries.length, entries: db.entries });
});

app.listen(PORT, () => {
  console.log(`Al-Dhakaa Al-Muhasabi running on http://localhost:${PORT}`);
});
