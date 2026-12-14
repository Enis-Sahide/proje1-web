"use client";

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  FileCheck,
  FileText,
  Loader2,
  Package,
  Plug,
  Receipt,
  RefreshCw,
  Save,
  Smartphone,
} from 'lucide-react';
import { apiFetch } from '@/lib/apiClient';
import AdminPageHeader from '@/components/admin/AdminPageHeader';

/** Hata nesnesinden okunabilir mesaj çıkarır. */
function errText(e: unknown): string {
  return e instanceof Error ? e.message : 'Bilinmeyen hata';
}

/** Form alanlarını güvenle string'e çevirir (state Record<string, unknown>). */
function s(v: unknown): string {
  return v === null || v === undefined ? '' : String(v);
}

type Tab = 'pos' | 'google_play' | 'invoice' | 'invoices' | 'products' | 'transactions';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'pos', label: 'Sanal POS (Treps)', icon: CreditCard },
  { id: 'google_play', label: 'Google Play (Mobil)', icon: Smartphone },
  { id: 'invoice', label: 'Faturalama', icon: Receipt },
  { id: 'invoices', label: 'Faturalar', icon: FileCheck },
  { id: 'products', label: 'Ürün & Fiyat', icon: Package },
  { id: 'transactions', label: 'İşlemler', icon: FileText },
];

const inputCls =
  'w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-white/25 focus:outline-none focus:border-[#D4AF37] transition-colors';
const labelCls =
  'block text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider mb-1.5';

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
      {hint && <p className="text-[10px] text-white/30 mt-1 leading-relaxed">{hint}</p>}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex items-center gap-2.5 text-sm text-white/80 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="rounded border-white/20 accent-[#D4AF37] w-4 h-4"
      />
      {label}
    </label>
  );
}

function Notice({ kind, text }: { kind: 'ok' | 'err'; text: string }) {
  const ok = kind === 'ok';
  return (
    <div
      className={`flex items-start gap-2 text-xs rounded-xl px-3.5 py-2.5 border ${
        ok
          ? 'bg-green-500/5 border-green-500/20 text-green-300'
          : 'bg-red-500/5 border-red-500/20 text-red-300'
      }`}
    >
      {ok ? (
        <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
      ) : (
        <AlertCircle size={14} className="shrink-0 mt-0.5" />
      )}
      <span className="leading-relaxed">{text}</span>
    </div>
  );
}

// ─── Sanal POS sekmesi ───────────────────────────────────────

function PosTab() {
  const [form, setForm] = useState<Record<string, unknown>>({
    isActive: false,
    apiBaseUrl: 'https://poapi.treps.tr',
    apiUsername: '',
    apiPassword: '',
    merchantId: '',
    commissionPlanCode: '',
    maxInstallment: 1,
    minAmount: '1',
    secure3dKey: '',
    webhookSecret: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [lastTest, setLastTest] = useState<{ at: string | null; ok: boolean | null }>({
    at: null,
    ok: null,
  });

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    apiFetch('/api/admin/pos-settings')
      .then((res) => {
        if (res?.data) {
          setForm((f) => ({ ...f, ...res.data, merchantId: res.data.merchantId ?? '' }));
          setLastTest({ at: res.data.lastTestedAt, ok: res.data.lastTestResult });
        }
      })
      .catch((e) => setMsg({ kind: 'err', text: errText(e) }))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await apiFetch('/api/admin/pos-settings', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      if (res?.data) setForm((f) => ({ ...f, ...res.data, merchantId: res.data.merchantId ?? '' }));
      setMsg({ kind: 'ok', text: 'POS ayarları kaydedildi.' });
    } catch (e: unknown) {
      setMsg({ kind: 'err', text: errText(e) });
    } finally {
      setSaving(false);
    }
  };

  const test = async () => {
    setTesting(true);
    setMsg(null);
    try {
      const res = await apiFetch('/api/admin/pos-settings/test', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setMsg({ kind: res.success ? 'ok' : 'err', text: res.message });
      setLastTest({ at: new Date().toISOString(), ok: res.success });
    } catch (e: unknown) {
      setMsg({ kind: 'err', text: errText(e) });
    } finally {
      setTesting(false);
    }
  };

  if (loading) return <Loader2 className="animate-spin text-[#D4AF37]" />;

  const webhookUrl =
    typeof window !== 'undefined' ? `${window.location.origin}/api/payment/treps/webhook` : '';

  return (
    <div className="space-y-5">
      {msg && <Notice kind={msg.kind} text={msg.text} />}

      <Toggle
        checked={Boolean(form.isActive)}
        onChange={(v) => set('isActive', v)}
        label="Sanal POS aktif (kapalıyken ödeme alınamaz)"
      />

      <div className="grid md:grid-cols-2 gap-4">
        <Field label="API Adresi">
          <input
            className={inputCls}
            value={s(form.apiBaseUrl)}
            onChange={(e) => set('apiBaseUrl', e.target.value)}
            placeholder="https://poapi.treps.tr"
          />
        </Field>
        <Field label="Merchant ID">
          <input
            className={inputCls}
            value={s(form.merchantId)}
            onChange={(e) => set('merchantId', e.target.value)}
            placeholder="Örn. 2"
          />
        </Field>
        <Field label="API Kullanıcı Adı">
          <input
            className={inputCls}
            value={s(form.apiUsername)}
            onChange={(e) => set('apiUsername', e.target.value)}
          />
        </Field>
        <Field label="API Şifresi" hint="Kayıtlı şifre maskeli gösterilir; boş bırakırsanız değişmez.">
          <input
            type="password"
            className={inputCls}
            value={s(form.apiPassword)}
            onChange={(e) => set('apiPassword', e.target.value)}
          />
        </Field>
        <Field label="3D Secure Anahtarı" hint="Treps panelinden alınan güvenlik anahtarı.">
          <input
            type="password"
            className={inputCls}
            value={s(form.secure3dKey)}
            onChange={(e) => set('secure3dKey', e.target.value)}
          />
        </Field>
        <Field
          label="Webhook Gizli Anahtarı"
          hint="Treps'e tanımladığınız anahtarla aynı olmalı; boşsa bildirimler doğrulanamaz."
        >
          <input
            type="password"
            className={inputCls}
            value={s(form.webhookSecret)}
            onChange={(e) => set('webhookSecret', e.target.value)}
          />
        </Field>
        <Field label="Komisyon Plan Kodu" hint="Taksit sorgusu için gerekli (opsiyonel).">
          <input
            className={inputCls}
            value={s(form.commissionPlanCode)}
            onChange={(e) => set('commissionPlanCode', e.target.value)}
          />
        </Field>
        <Field label="Azami Taksit">
          <input
            type="number"
            min={1}
            max={12}
            className={inputCls}
            value={s(form.maxInstallment) || '1'}
            onChange={(e) => set('maxInstallment', e.target.value)}
          />
        </Field>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1.5">
        <p className="text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider">
          Treps paneline tanımlanacak bildirim adresi
        </p>
        <code className="text-xs text-white/70 break-all">{webhookUrl}</code>
      </div>

      {lastTest.at && (
        <p className="text-[11px] text-white/40">
          Son bağlantı testi: {new Date(lastTest.at).toLocaleString('tr-TR')} —{' '}
          <span className={lastTest.ok ? 'text-green-400' : 'text-red-400'}>
            {lastTest.ok ? 'başarılı' : 'başarısız'}
          </span>
        </p>
      )}

      <div className="flex gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-bold text-sm px-6 py-2.5 rounded-xl hover:brightness-110 transition-all disabled:opacity-50"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Kaydet
        </button>
        <button
          onClick={test}
          disabled={testing}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
        >
          {testing ? <Loader2 size={16} className="animate-spin" /> : <Plug size={16} />}
          Bağlantıyı Test Et
        </button>
      </div>
    </div>
  );
}

// ─── Faturalama sekmesi ──────────────────────────────────────

function InvoiceTab() {
  const [form, setForm] = useState<Record<string, unknown>>({
    isActive: false,
    testMode: true,
    autoIssue: true,
    apiKey: '',
    secretKey: '',
    integrationKey: '',
    sellerTitle: '',
    sellerTaxNumber: '',
    sellerTaxOffice: '',
    sellerAddress: '',
    sellerDistrict: '',
    sellerCity: '',
    sellerEmail: '',
    sellerPhone: '',
    invoiceSeries: 'EAR',
    defaultTaxRate: '20',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    apiFetch('/api/admin/invoice-settings')
      .then((res) => {
        if (res?.data) setForm((f) => ({ ...f, ...res.data }));
      })
      .catch((e) => setMsg({ kind: 'err', text: errText(e) }))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await apiFetch('/api/admin/invoice-settings', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      if (res?.data) setForm((f) => ({ ...f, ...res.data }));
      setMsg({ kind: 'ok', text: 'Faturalama ayarları kaydedildi.' });
    } catch (e: unknown) {
      setMsg({ kind: 'err', text: errText(e) });
    } finally {
      setSaving(false);
    }
  };

  const test = async () => {
    setTesting(true);
    setMsg(null);
    try {
      const res = await apiFetch('/api/admin/invoice-settings/test', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setMsg({ kind: res.success ? 'ok' : 'err', text: res.message });
    } catch (e: unknown) {
      setMsg({ kind: 'err', text: errText(e) });
    } finally {
      setTesting(false);
    }
  };

  if (loading) return <Loader2 className="animate-spin text-[#D4AF37]" />;

  return (
    <div className="space-y-5">
      {msg && <Notice kind={msg.kind} text={msg.text} />}

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Toggle
          checked={Boolean(form.isActive)}
          onChange={(v) => set('isActive', v)}
          label="Entegratör aktif"
        />
        <Toggle
          checked={Boolean(form.testMode)}
          onChange={(v) => set('testMode', v)}
          label="Test ortamı"
        />
        <Toggle
          checked={Boolean(form.autoIssue)}
          onChange={(v) => set('autoIssue', v)}
          label="Ödeme sonrası otomatik fatura kes"
        />
      </div>

      <p className="text-[11px] text-white/40 leading-relaxed">
        Entegratör anahtarları girilmediğinde faturalar yalnızca sistem içinde taslak olarak
        tutulur; anahtarlar girildikten sonra İşlemler sekmesinden yeniden gönderilebilir.
      </p>

      <div className="grid md:grid-cols-3 gap-4">
        <Field label="API Key">
          <input
            type="password"
            className={inputCls}
            value={s(form.apiKey)}
            onChange={(e) => set('apiKey', e.target.value)}
          />
        </Field>
        <Field label="Secret Key">
          <input
            type="password"
            className={inputCls}
            value={s(form.secretKey)}
            onChange={(e) => set('secretKey', e.target.value)}
          />
        </Field>
        <Field label="Integration Key">
          <input
            type="password"
            className={inputCls}
            value={s(form.integrationKey)}
            onChange={(e) => set('integrationKey', e.target.value)}
          />
        </Field>
      </div>

      <div className="pt-2 border-t border-white/10">
        <p className="text-xs font-bold text-white/70 mb-3 mt-3">Satıcı Künyesi (faturada görünür)</p>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Ünvan">
            <input
              className={inputCls}
              value={s(form.sellerTitle)}
              onChange={(e) => set('sellerTitle', e.target.value)}
            />
          </Field>
          <Field label="VKN / TCKN">
            <input
              className={inputCls}
              value={s(form.sellerTaxNumber)}
              onChange={(e) => set('sellerTaxNumber', e.target.value)}
            />
          </Field>
          <Field label="Vergi Dairesi">
            <input
              className={inputCls}
              value={s(form.sellerTaxOffice)}
              onChange={(e) => set('sellerTaxOffice', e.target.value)}
            />
          </Field>
          <Field label="Adres">
            <input
              className={inputCls}
              value={s(form.sellerAddress)}
              onChange={(e) => set('sellerAddress', e.target.value)}
            />
          </Field>
          <Field label="İlçe">
            <input
              className={inputCls}
              value={s(form.sellerDistrict)}
              onChange={(e) => set('sellerDistrict', e.target.value)}
            />
          </Field>
          <Field label="İl">
            <input
              className={inputCls}
              value={s(form.sellerCity)}
              onChange={(e) => set('sellerCity', e.target.value)}
            />
          </Field>
          <Field label="E-Posta">
            <input
              className={inputCls}
              value={s(form.sellerEmail)}
              onChange={(e) => set('sellerEmail', e.target.value)}
            />
          </Field>
          <Field label="Telefon">
            <input
              className={inputCls}
              value={s(form.sellerPhone)}
              onChange={(e) => set('sellerPhone', e.target.value)}
            />
          </Field>
          <Field label="Fatura Serisi">
            <input
              className={inputCls}
              value={s(form.invoiceSeries) || 'EAR'}
              onChange={(e) => set('invoiceSeries', e.target.value)}
            />
          </Field>
          <Field label="Varsayılan KDV (%)">
            <input
              type="number"
              className={inputCls}
              value={s(form.defaultTaxRate) || '20'}
              onChange={(e) => set('defaultTaxRate', e.target.value)}
            />
          </Field>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-bold text-sm px-6 py-2.5 rounded-xl hover:brightness-110 transition-all disabled:opacity-50"
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Kaydet
        </button>
        <button
          onClick={test}
          disabled={testing}
          className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white text-sm px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50"
        >
          {testing ? <Loader2 size={16} className="animate-spin" /> : <Plug size={16} />}
          Bağlantıyı Test Et
        </button>
      </div>
    </div>
  );
}

// ─── Ürün & fiyat sekmesi ────────────────────────────────────

interface ProductRow {
  id: string;
  name: string;
  description: string | null;
  price: string;
  taxRate: string;
  isActive: boolean;
  sort: number;
}

function ProductsTab() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Not: setLoading burada çağrılmaz — effect gövdesinde senkron setState
  // cascading render'a yol açar. Yenile butonu spinner'ı kendisi açar.
  const load = useCallback(() => {
    apiFetch('/api/admin/report-products')
      .then((res) => setRows(res?.data ?? []))
      .catch((e) => setMsg({ kind: 'err', text: errText(e) }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const update = (id: string, patch: Partial<ProductRow>) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const save = async (row: ProductRow) => {
    setSavingId(row.id);
    setMsg(null);
    try {
      await apiFetch('/api/admin/report-products', {
        method: 'POST',
        body: JSON.stringify(row),
      });
      setMsg({ kind: 'ok', text: `${row.name} kaydedildi.` });
    } catch (e: unknown) {
      setMsg({ kind: 'err', text: errText(e) });
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <Loader2 className="animate-spin text-[#D4AF37]" />;

  return (
    <div className="space-y-4">
      {msg && <Notice kind={msg.kind} text={msg.text} />}
      {rows.length === 0 && (
        <p className="text-sm text-white/40">
          Henüz ürün tanımlı değil. Migration ile birlikte üç rapor türü otomatik eklenir.
        </p>
      )}
      {rows.map((row) => {
        const accessBadge = row.id.startsWith('membership-')
          ? '30 Gün Akademi Üyeliği'
          : row.id === 'daily-guide-12m'
          ? '365 Gün Süreli Erişim'
          : row.id === 'daily-guide-3m'
          ? '90 Gün Süreli Erişim'
          : row.id.startsWith('daily-guide')
          ? '30 Gün Süreli Erişim'
          : '24 Saat Sınırsız Analiz & PDF Erişimi';
        return (
        <div key={row.id} className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-bold text-white">{row.name}</p>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-[#FDE68A]">
                  {accessBadge}
                </span>
              </div>
              <code className="text-[10px] text-white/30">{row.id}</code>
            </div>
            <Toggle
              checked={row.isActive}
              onChange={(v) => update(row.id, { isActive: v })}
              label="Satışta"
            />
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            <Field label="Görünen Ad">
              <input
                className={inputCls}
                value={row.name}
                onChange={(e) => update(row.id, { name: e.target.value })}
              />
            </Field>
            <Field label="Fiyat (KDV dahil, TL)">
              <input
                type="number"
                step="0.01"
                className={inputCls}
                value={row.price}
                onChange={(e) => update(row.id, { price: e.target.value })}
              />
            </Field>
            <Field label="KDV Oranı (%)">
              <input
                type="number"
                className={inputCls}
                value={row.taxRate}
                onChange={(e) => update(row.id, { taxRate: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Ödeme Ekranı & Fatura Açıklaması">
            <input
              className={inputCls}
              value={row.description ?? ''}
              onChange={(e) => update(row.id, { description: e.target.value })}
              placeholder="Örn: 24 saat boyunca sınırsız sorgulama ve analiz içi PDF indirme erişimi"
            />
          </Field>
          <button
            onClick={() => save(row)}
            disabled={savingId === row.id}
            className="flex items-center gap-2 bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-bold text-xs px-5 py-2 rounded-lg hover:brightness-110 transition-all disabled:opacity-50"
          >
            {savingId === row.id ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Save size={14} />
            )}
            Kaydet
          </button>
        </div>
        );
      })}
    </div>
  );
}

// ─── İşlemler sekmesi ────────────────────────────────────────

interface TxRow {
  id: string;
  externalOrderId: string;
  productType: string;
  amount: string;
  status: string;
  payerEmail: string | null;
  cardLastFour: string | null;
  errorMessage: string | null;
  createdAt: string;
}

const STATUS_STYLE: Record<string, string> = {
  completed: 'text-green-400 bg-green-500/10 border-green-500/30',
  pending: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  failed: 'text-red-400 bg-red-500/10 border-red-500/30',
  expired: 'text-white/40 bg-white/5 border-white/10',
  refunded: 'text-blue-400 bg-blue-500/10 border-blue-500/30',
};

function TransactionsTab() {
  const [rows, setRows] = useState<TxRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Not: setLoading burada çağrılmaz — effect gövdesinde senkron setState
  // cascading render'a yol açar. Yenile butonu spinner'ı kendisi açar.
  const load = useCallback(() => {
    apiFetch('/api/admin/transactions?limit=100')
      .then((res) => setRows(res?.data ?? []))
      .catch((e) => setMsg({ kind: 'err', text: errText(e) }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const act = async (id: string, action: 'verify' | 'refund') => {
    if (action === 'refund' && !window.confirm('Bu işlem iade edilsin mi? Geri alınamaz.')) return;
    setBusyId(id);
    setMsg(null);
    try {
      await apiFetch('/api/admin/transactions', {
        method: 'POST',
        body: JSON.stringify({ id, action }),
      });
      setMsg({ kind: 'ok', text: action === 'refund' ? 'İade yapıldı.' : 'Durum güncellendi.' });
      load();
    } catch (e: unknown) {
      setMsg({ kind: 'err', text: errText(e) });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Loader2 className="animate-spin text-[#D4AF37]" />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-white/40">{rows.length} işlem</p>
        <button
          onClick={() => {
            setLoading(true);
            load();
          }}
          className="flex items-center gap-1.5 text-xs text-[#D4AF37] hover:underline"
        >
          <RefreshCw size={13} /> Yenile
        </button>
      </div>

      {msg && <Notice kind={msg.kind} text={msg.text} />}

      {rows.length === 0 ? (
        <p className="text-sm text-white/40">Henüz işlem yok.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-xs">
            <thead className="bg-white/5 text-white/50">
              <tr>
                <th className="text-left font-medium px-3 py-2.5">Tarih</th>
                <th className="text-left font-medium px-3 py-2.5">Sipariş</th>
                <th className="text-left font-medium px-3 py-2.5">Ürün</th>
                <th className="text-left font-medium px-3 py-2.5">Müşteri</th>
                <th className="text-right font-medium px-3 py-2.5">Tutar</th>
                <th className="text-left font-medium px-3 py-2.5">Durum</th>
                <th className="text-right font-medium px-3 py-2.5">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-t border-white/5 text-white/80">
                  <td className="px-3 py-2.5 whitespace-nowrap text-white/50">
                    {new Date(r.createdAt).toLocaleString('tr-TR')}
                  </td>
                  <td className="px-3 py-2.5 font-mono text-[10px] text-white/50">
                    {r.externalOrderId}
                  </td>
                  <td className="px-3 py-2.5">{r.productType}</td>
                  <td className="px-3 py-2.5">{r.payerEmail || '—'}</td>
                  <td className="px-3 py-2.5 text-right font-medium">
                    {Number(r.amount).toLocaleString('tr-TR')} TL
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-medium ${
                        STATUS_STYLE[r.status] || STATUS_STYLE.expired
                      }`}
                    >
                      {r.status}
                    </span>
                    {r.errorMessage && (
                      <p className="text-[10px] text-red-300/60 mt-1 max-w-[220px]">
                        {r.errorMessage}
                      </p>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-right whitespace-nowrap">
                    <button
                      onClick={() => act(r.id, 'verify')}
                      disabled={busyId === r.id}
                      className="text-[#D4AF37] hover:underline disabled:opacity-40"
                    >
                      Sorgula
                    </button>
                    {r.status === 'completed' && (
                      <>
                        <span className="text-white/20 mx-2">|</span>
                        <button
                          onClick={() => act(r.id, 'refund')}
                          disabled={busyId === r.id}
                          className="text-red-400 hover:underline disabled:opacity-40"
                        >
                          İade
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Faturalar sekmesi ───────────────────────────────────────

type InvoiceRow = {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  buyerName: string;
  buyerEmail: string | null;
  buyerTaxNumber: string | null;
  buyerTaxOffice: string | null;
  buyerAddress: string | null;
  buyerCity: string | null;
  buyerDistrict: string | null;
  total: string;
  currency: string;
  status: string; // draft | sent | error | cancelled
  documentType: string;
  providerDocumentNo: string | null;
  pdfUrl: string | null;
  errorMessage: string | null;
  attemptCount: number;
};

const INVOICE_STATUS_STYLE: Record<string, string> = {
  sent: 'bg-green-500/10 text-green-400 border-green-500/20',
  draft: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/20',
  error: 'bg-red-500/10 text-red-400 border-red-500/20',
  cancelled: 'bg-white/5 text-white/40 border-white/10',
};

const BUYER_FIELDS: { key: keyof InvoiceRow; label: string }[] = [
  { key: 'buyerName', label: 'Alıcı adı / ünvan' },
  { key: 'buyerEmail', label: 'E-posta' },
  { key: 'buyerTaxNumber', label: 'TCKN / VKN' },
  { key: 'buyerTaxOffice', label: 'Vergi dairesi' },
  { key: 'buyerCity', label: 'İl' },
  { key: 'buyerDistrict', label: 'İlçe' },
  { key: 'buyerAddress', label: 'Adres' },
];

/** Eksik alıcı bilgisi var mı — entegratöre göndermeden önce uyarı için. */
function missingBuyerInfo(r: InvoiceRow): string[] {
  const out: string[] = [];
  if (!r.buyerCity) out.push('il');
  if (!r.buyerDistrict) out.push('ilçe');
  if (!r.buyerAddress) out.push('adres');
  if (r.buyerTaxNumber && r.buyerTaxNumber.length === 10 && !r.buyerTaxOffice) out.push('vergi dairesi');
  return out;
}

function InvoicesTab() {
  const [rows, setRows] = useState<InvoiceRow[]>([]);
  const [filter, setFilter] = useState<'' | 'draft' | 'error' | 'sent'>('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<InvoiceRow | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(() => {
    const q = filter ? `?status=${filter}&limit=200` : '?limit=200';
    apiFetch(`/api/admin/invoices${q}`)
      .then((res) => setRows(res?.data ?? []))
      .catch((e) => setMsg({ kind: 'err', text: errText(e) }))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(load, [load]);

  const send = async (id: string) => {
    setBusyId(id);
    setMsg(null);
    try {
      await apiFetch('/api/admin/invoices', {
        method: 'POST',
        body: JSON.stringify({ action: 'send', invoiceId: id }),
      });
      setMsg({ kind: 'ok', text: 'Fatura entegratöre gönderildi.' });
    } catch (e: unknown) {
      setMsg({ kind: 'err', text: errText(e) });
    } finally {
      setBusyId(null);
      load();
    }
  };

  const saveBuyer = async () => {
    if (!editing) return;
    setBusyId(editing.id);
    setMsg(null);
    try {
      await apiFetch('/api/admin/invoices', {
        method: 'PATCH',
        body: JSON.stringify({
          invoiceId: editing.id,
          buyerName: editing.buyerName,
          buyerEmail: editing.buyerEmail,
          buyerTaxNumber: editing.buyerTaxNumber,
          buyerTaxOffice: editing.buyerTaxOffice,
          buyerAddress: editing.buyerAddress,
          buyerCity: editing.buyerCity,
          buyerDistrict: editing.buyerDistrict,
        }),
      });
      setMsg({ kind: 'ok', text: 'Alıcı bilgileri güncellendi.' });
      setEditing(null);
      load();
    } catch (e: unknown) {
      setMsg({ kind: 'err', text: errText(e) });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Loader2 className="animate-spin text-[#D4AF37]" />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5">
          {(['', 'draft', 'error', 'sent'] as const).map((f) => (
            <button
              key={f}
              onClick={() => {
                setLoading(true);
                setFilter(f);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] border transition-colors ${
                filter === f
                  ? 'bg-[#D4AF37]/15 border-[#D4AF37]/40 text-[#D4AF37]'
                  : 'border-white/10 text-white/50 hover:text-white'
              }`}
            >
              {f === '' ? 'Tümü' : f}
            </button>
          ))}
          <span className="text-[11px] text-white/30 ml-2">{rows.length} fatura</span>
        </div>
        <button
          onClick={() => {
            setLoading(true);
            load();
          }}
          className="flex items-center gap-1.5 text-xs text-[#D4AF37] hover:underline"
        >
          <RefreshCw size={13} /> Yenile
        </button>
      </div>

      {msg && <Notice kind={msg.kind} text={msg.text} />}

      {editing && (
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-white">
              Alıcı bilgilerini düzenle —{' '}
              <span className="font-mono text-[#D4AF37]">{editing.invoiceNumber}</span>
            </p>
            <button onClick={() => setEditing(null)} className="text-xs text-white/50 hover:text-white">
              Kapat
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BUYER_FIELDS.map((f) => (
              <Field key={f.key} label={f.label}>
                <input
                  className={inputCls}
                  value={s(editing[f.key])}
                  onChange={(e) => setEditing({ ...editing, [f.key]: e.target.value })}
                />
              </Field>
            ))}
          </div>
          <div className="flex gap-2 justify-end">
            <button
              onClick={saveBuyer}
              disabled={busyId === editing.id}
              className="flex items-center gap-1.5 bg-[#D4AF37] text-black text-xs font-semibold px-4 py-2 rounded-xl disabled:opacity-50"
            >
              <Save size={13} /> Kaydet
            </button>
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <p className="text-sm text-white/40">Fatura yok.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-xs">
            <thead className="bg-white/5 text-white/50">
              <tr>
                <th className="text-left font-medium px-3 py-2.5">Tarih</th>
                <th className="text-left font-medium px-3 py-2.5">Fatura No</th>
                <th className="text-left font-medium px-3 py-2.5">Alıcı</th>
                <th className="text-right font-medium px-3 py-2.5">Tutar</th>
                <th className="text-left font-medium px-3 py-2.5">Tür</th>
                <th className="text-left font-medium px-3 py-2.5">Durum</th>
                <th className="text-right font-medium px-3 py-2.5">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const missing = missingBuyerInfo(r);
                return (
                  <tr key={r.id} className="border-t border-white/5 text-white/80 align-top">
                    <td className="px-3 py-2.5 whitespace-nowrap text-white/50">
                      {new Date(r.invoiceDate).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="px-3 py-2.5 font-mono text-[10px]">
                      {r.invoiceNumber}
                      {r.providerDocumentNo && <p className="text-white/40">{r.providerDocumentNo}</p>}
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="text-white">{r.buyerName}</p>
                      <p className="text-white/40">{r.buyerEmail || '—'}</p>
                      {r.buyerTaxNumber && (
                        <p className="font-mono text-[10px] text-white/50">
                          {r.buyerTaxNumber}
                          {r.buyerTaxOffice ? ` · ${r.buyerTaxOffice}` : ''}
                        </p>
                      )}
                      {missing.length > 0 && r.status !== 'sent' && (
                        <p className="text-[10px] text-yellow-300/70 mt-0.5">Eksik: {missing.join(', ')}</p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium whitespace-nowrap">
                      {Number(r.total).toLocaleString('tr-TR', { minimumFractionDigits: 2 })} {r.currency}
                    </td>
                    <td className="px-3 py-2.5 text-white/60">{r.documentType}</td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-medium ${
                          INVOICE_STATUS_STYLE[r.status] || INVOICE_STATUS_STYLE.cancelled
                        }`}
                      >
                        {r.status}
                      </span>
                      {r.errorMessage && (
                        <p className="text-[10px] text-red-300/60 mt-1 max-w-[220px]">{r.errorMessage}</p>
                      )}
                      {r.attemptCount > 0 && (
                        <p className="text-[10px] text-white/30 mt-0.5">{r.attemptCount} deneme</p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">
                      {r.status === 'sent' ? (
                        r.pdfUrl ? (
                          <a href={r.pdfUrl} target="_blank" rel="noreferrer" className="text-[#D4AF37] hover:underline">
                            PDF
                          </a>
                        ) : (
                          <span className="text-white/30">—</span>
                        )
                      ) : (
                        <>
                          <button
                            onClick={() => setEditing(r)}
                            disabled={busyId === r.id}
                            className="text-white/70 hover:text-white hover:underline disabled:opacity-40"
                          >
                            Düzenle
                          </button>
                          <span className="text-white/20 mx-2">|</span>
                          <button
                            onClick={() => send(r.id)}
                            disabled={busyId === r.id}
                            className="text-[#D4AF37] hover:underline disabled:opacity-40"
                          >
                            {busyId === r.id ? 'Gönderiliyor...' : 'Gönder'}
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Google Play (Mobil) Sekmesi ─────────────────────────────

interface GooglePlaySkuRow {
  sku: string;
  kind: 'inapp' | 'subs';
  basePlanId?: string;
  title: string;
  subtitle: string;
  defaultPriceTry: number;
  durationLabel: string;
}

function GooglePlayTab() {
  const [form, setForm] = useState<Record<string, unknown>>({
    isActive: true,
    packageName: 'com.enissahide.esk7layers',
    serviceAccountJson: '',
    rtdnSharedSecret: '',
  });
  const [catalog, setCatalog] = useState<GooglePlaySkuRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copiedSku, setCopiedSku] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ data: Record<string, unknown>; catalog: GooglePlaySkuRow[] }>(
        '/api/admin/google-play-settings'
      );
      if (res?.data) setForm(res.data);
      if (Array.isArray(res?.catalog)) setCatalog(res.catalog);
    } catch (e) {
      setNotice({ kind: 'err', text: errText(e) });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const res = await apiFetch<{ data: Record<string, unknown> }>(
        '/api/admin/google-play-settings',
        {
          method: 'PUT',
          body: JSON.stringify({
            isActive: Boolean(form.isActive),
            packageName: s(form.packageName),
            serviceAccountJson: s(form.serviceAccountJson),
            rtdnSharedSecret: s(form.rtdnSharedSecret),
          }),
        }
      );
      if (res?.data) setForm(res.data);
      setNotice({ kind: 'ok', text: 'Google Play ayarları kaydedildi.' });
    } catch (e) {
      setNotice({ kind: 'err', text: errText(e) });
    } finally {
      setSaving(false);
    }
  };

  const testConn = async () => {
    setTesting(true);
    setNotice(null);
    try {
      const res = await apiFetch<{ data: { message: string; serviceAccountEmail: string } }>(
        '/api/admin/google-play-settings',
        { method: 'POST' }
      );
      setNotice({
        kind: 'ok',
        text: `${res?.data?.message || 'Bağlantı başarılı.'} (${res?.data?.serviceAccountEmail || ''})`,
      });
      await load();
    } catch (e) {
      setNotice({ kind: 'err', text: errText(e) });
    } finally {
      setTesting(false);
    }
  };

  const syncCatalog = async () => {
    setSyncing(true);
    setNotice(null);
    try {
      const res = await apiFetch<{
        data: {
          syncedCount: number;
          failedCount: number;
          results: Array<{ sku: string; status: string; detail?: string }>;
        };
      }>('/api/admin/google-play-settings', { method: 'PATCH' });
      const d = res?.data;
      if (d && d.failedCount === 0) {
        setNotice({
          kind: 'ok',
          text: `${d.syncedCount} ürün ve abonelik Google Play Console'a otomatik oluşturuldu ve ETKİN (ACTIVE) duruma getirildi!`,
        });
      } else {
        const errs = (d?.results || [])
          .filter((r) => r.status === 'error')
          .map((r) => `${r.sku}: ${r.detail}`)
          .join(' | ');
        setNotice({
          kind: 'err',
          text: `Senkron tamamlanan: ${d?.syncedCount ?? 0}, hatalı: ${d?.failedCount ?? 0}. ${errs}`,
        });
      }
    } catch (e) {
      setNotice({ kind: 'err', text: errText(e) });
    } finally {
      setSyncing(false);
    }
  };

  const copyText = (val: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(val);
      setCopiedSku(val);
      setTimeout(() => setCopiedSku(null), 1600);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-white/60 text-sm py-8">
        <Loader2 className="animate-spin" size={16} /> Google Play ayarları yükleniyor...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <h2 className="text-lg font-bold text-white">Google Play Billing & Abonelik Doğrulama</h2>
          <p className="text-xs text-white/50 mt-0.5">
            Android uygulamasından yapılan tek seferlik analiz/rehber satışlarını ve otomatik yenilenen Çırak/Kalfa/Usta aboneliklerini doğrular.
          </p>
        </div>
        <Toggle
          checked={Boolean(form.isActive)}
          onChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
          label="Google Play Doğrulaması Aktif"
        />
      </div>

      {notice && <Notice kind={notice.kind} text={notice.text} />}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field
          label="Android Paket Adı (Package Name)"
          hint="Play Console'daki uygulama paket kimliği"
        >
          <input
            value={s(form.packageName)}
            onChange={(e) => setForm((f) => ({ ...f, packageName: e.target.value }))}
            className={inputCls}
            placeholder="com.enissahide.esk7layers"
          />
        </Field>

        <Field
          label="RTDN Webhook Gizli Anahtarı (İsteğe Bağlı)"
          hint="Pub/Sub bildirim URL'si: https://www.7layers.tr/api/payment/google-play/rtdn?secret=..."
        >
          <input
            type="password"
            value={s(form.rtdnSharedSecret)}
            onChange={(e) => setForm((f) => ({ ...f, rtdnSharedSecret: e.target.value }))}
            className={inputCls}
            placeholder="İsteğe bağlı webhook şifresi"
          />
        </Field>
      </div>

      <Field
        label={`Google Cloud Service Account JSON Anahtarı ${
          form.serviceAccountEmail ? `• Aktif: ${s(form.serviceAccountEmail)}` : ''
        }`}
        hint="Google Cloud Console → IAM & Admin → Service Accounts üzerinden oluşturduğunuz JSON dosyasının tamamını buraya yapıştırın ve Play Console → Kullanıcılar ve izinler kısmından bu e-postaya 'Finansal verileri ve siparişleri görüntüleme / yönetme' izni verin."
      >
        <textarea
          rows={5}
          value={s(form.serviceAccountJson)}
          onChange={(e) => setForm((f) => ({ ...f, serviceAccountJson: e.target.value }))}
          className={`${inputCls} font-mono text-xs`}
          placeholder='{"type":"service_account","project_id":"...","private_key":"-----BEGIN PRIVATE KEY-----\n...","client_email":"...@....iam.gserviceaccount.com"}'
        />
      </Field>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={save}
          disabled={saving}
          className="flex items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-black hover:bg-[#e3be42] disabled:opacity-50"
        >
          {saving ? <Loader2 className="animate-spin" size={14} /> : <Save size={14} />}
          Ayarları Kaydet
        </button>
        <button
          onClick={testConn}
          disabled={testing}
          className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-50"
        >
          {testing ? <Loader2 className="animate-spin" size={14} /> : <Plug size={14} />}
          Play API Bağlantısını Test Et
        </button>
        <button
          onClick={syncCatalog}
          disabled={syncing}
          className="flex items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-4 py-2.5 text-xs font-bold text-[#FDE68A] hover:bg-[#D4AF37]/25 disabled:opacity-50"
        >
          {syncing ? <Loader2 className="animate-spin" size={14} /> : <RefreshCw size={14} />}
          13 Ürünü Play Store&apos;a Otomatik Oluştur &amp; Güncelle
        </button>
      </div>

      <div className="border-t border-white/10 pt-6">
        <h3 className="text-sm font-bold text-[#D4AF37] mb-1">
          Play Console&apos;da Tanımlanacak Ürün &amp; Abonelik Kodları (SKU Listesi)
        </h3>
        <p className="text-xs text-white/50 mb-4">
          Play Console → <strong>Google Play ile para kazanma → Ürünler</strong> menüsünde aşağıdaki ürün kimliklerini birebir aynı kodla oluşturun:
        </p>

        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-xs text-white/80">
            <thead className="bg-white/5 text-[10px] uppercase tracking-wider text-white/50">
              <tr>
                <th className="px-4 py-3">Play Console Bölümü</th>
                <th className="px-4 py-3">Ürün Kimliği (SKU)</th>
                <th className="px-4 py-3">Ürün Adı</th>
                <th className="px-4 py-3">Çalışma Şekli</th>
                <th className="px-4 py-3 text-right">Önerilen Fiyat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {catalog.map((item) => (
                <tr key={item.sku} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-2.5">
                    {item.kind === 'subs' ? (
                      <span className="rounded-full bg-purple-500/20 border border-purple-400/30 px-2.5 py-0.5 text-[10px] font-bold text-purple-300">
                        Abonelikler (Base Plan: {item.basePlanId || 'monthly'})
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        Uygulama İçi Ürünler
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[#FDE68A]">
                    <button
                      type="button"
                      onClick={() => copyText(item.sku)}
                      className="hover:underline text-left"
                      title="Kopyalamak için tıklayın"
                    >
                      {item.sku} {copiedSku === item.sku ? '✓ Kopyalandı' : '📋'}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 font-medium text-white">{item.title}</td>
                  <td className="px-4 py-2.5 text-white/60">{item.durationLabel}</td>
                  <td className="px-4 py-2.5 text-right font-bold text-white">
                    {item.defaultPriceTry} TL{item.kind === 'subs' ? ' / Ay' : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Sayfa ───────────────────────────────────────────────────

export default function AdminPaymentPage() {
  const [tab, setTab] = useState<Tab>('pos');

  return (
    <>
      <AdminPageHeader
        title="Ödeme & Faturalama"
        description="Treps sanal POS ve e-belge entegratör anahtarlarını buradan yönetin"
        icon={CreditCard}
      />

      <div className="mb-6 flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
              tab === id
                ? 'border-[#D4AF37]/40 bg-[#D4AF37]/15 text-[#D4AF37]'
                : 'border-white/10 bg-white/5 text-white/60 hover:text-white'
            }`}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-3xl border border-white/10 bg-black/50 p-6 md:p-8">
        {tab === 'pos' && <PosTab />}
        {tab === 'google_play' && <GooglePlayTab />}
        {tab === 'invoice' && <InvoiceTab />}
        {tab === 'products' && <ProductsTab />}
        {tab === 'invoices' && <InvoicesTab />}
        {tab === 'transactions' && <TransactionsTab />}
      </div>
    </>
  );
}
