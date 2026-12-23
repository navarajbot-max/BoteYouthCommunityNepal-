/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  HeartHandshake,
  CreditCard,
  ListChecks,
  PlusCircle,
  CheckCircle2,
  XCircle,
  Trash2,
  Download,
  RefreshCw,
  Save,
  ExternalLink,
  Search,
  Lock,
  Landmark,
  QrCode,
  Wallet,
  Loader2,
  AlertCircle
} from 'lucide-react';
import {
  DonationGatewaySettings,
  DonationGatewayStatus,
  DonationPaymentMethod,
  DonationRecord,
  DonationStatus,
  TabType
} from '../../types';
import { useCommunityData } from '../../context/CommunityDataContext';
import DirectImageUploader from '../DirectImageUploader';

interface AdminDonationsManagerProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  setCurrentTab: (tab: TabType) => void;
}

interface DonationSummary {
  verifiedTotalAmount: number;
  verifiedCount: number;
  pendingCount: number;
  currency: 'NPR' | 'USD';
}

type SubView = 'ledger' | 'gateways' | 'record';

const FUND_LABELS: Record<string, string> = {
  scholarship: 'Youth Scholarship Fund',
  language: 'Tarahi Bote Language Revival',
  heritage: 'River Heritage & Canoe Craft',
  relief: 'Community Emergency Relief',
  general: 'General Community Fund'
};

const METHOD_LABELS: Record<DonationPaymentMethod, string> = {
  esewa: 'eSewa',
  khalti: 'Khalti',
  fonepay: 'FonePay QR',
  bank: 'Bank Transfer',
  cash: 'Cash / In-Person',
  pledge: 'Pledge Request'
};

const EMPTY_SETTINGS: DonationGatewaySettings = {
  enabled: true,
  currency: 'NPR',
  presetAmounts: [500, 1500, 5000, 10000],
  headlineEn: 'Invest in Bote Youth Education & River Heritage',
  headlineNe: 'बोटे युवा शिक्षा र सम्पदा संरक्षणमा साथ दिनुहोस्',
  instructionsEn: '',
  instructionsNe: '',
  requireTransactionRef: false,
  esewa: { enabled: false, merchantId: '', accountName: '', qrImageUrl: '', mode: 'live' },
  khalti: { enabled: false, merchantId: '', accountName: '', qrImageUrl: '', mode: 'live' },
  fonepay: { enabled: false, merchantLabel: '', qrImageUrl: '' },
  bank: { enabled: false, bankName: '', accountName: '', accountNumber: '', branch: '', swiftCode: '', qrImageUrl: '' }
};

function csvEscapeCell(value: unknown): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export default function AdminDonationsManager({ onNotify, setCurrentTab }: AdminDonationsManagerProps) {
  const { adminPasscode, adminEmail } = useCommunityData();

  const [subView, setSubView] = useState<SubView>('ledger');
  const [loading, setLoading] = useState<boolean>(true);
  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [submittingRecord, setSubmittingRecord] = useState<boolean>(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [summary, setSummary] = useState<DonationSummary>({
    verifiedTotalAmount: 0,
    verifiedCount: 0,
    pendingCount: 0,
    currency: 'NPR'
  });
  const [settings, setSettings] = useState<DonationGatewaySettings>(EMPTY_SETTINGS);
  const [presetsText, setPresetsText] = useState<string>('500, 1500, 5000, 10000');
  const [gatewayStatus, setGatewayStatus] = useState<DonationGatewayStatus>({
    esewaConfigured: false,
    khaltiConfigured: false,
    stripeConfigured: false
  });

  // Ledger filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DonationStatus>('all');

  // Embedded Admin donation form
  const [formDonorName, setFormDonorName] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formCurrency, setFormCurrency] = useState<'NPR' | 'USD'>('NPR');
  const [formFund, setFormFund] = useState('scholarship');
  const [formMethod, setFormMethod] = useState<DonationPaymentMethod>('esewa');
  const [formTxnRef, setFormTxnRef] = useState('');
  const [formStatus, setFormStatus] = useState<DonationStatus>('verified');
  const [formMessage, setFormMessage] = useState('');
  const [formNote, setFormNote] = useState('');

  const buildHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (adminPasscode?.trim()) headers['x-admin-passcode'] = adminPasscode.trim();
    if (adminEmail?.trim()) headers['x-admin-email'] = adminEmail.trim();
    return headers;
  }, [adminPasscode, adminEmail]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('/api/admin/donations', {
        method: 'GET',
        headers: buildHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Failed to load donations and gateway settings.');
      }
      setDonations(Array.isArray(data.donations) ? data.donations : []);
      if (data.summary) setSummary(data.summary);
      if (data.settings) {
        setSettings(data.settings);
        setPresetsText((data.settings.presetAmounts || [500, 1500, 5000, 10000]).join(', '));
        setFormCurrency(data.settings.currency || 'NPR');
      }
      if (data.gatewayStatus) setGatewayStatus(data.gatewayStatus);
    } catch (err: any) {
      setLoadError(err?.message || 'Unable to connect to donations server.');
    } finally {
      setLoading(false);
    }
  }, [buildHeaders]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredDonations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return donations.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (!q) return true;
      return (
        d.donorName.toLowerCase().includes(q) ||
        d.refId.toLowerCase().includes(q) ||
        (d.contact || '').toLowerCase().includes(q) ||
        (d.transactionRef || '').toLowerCase().includes(q) ||
        (FUND_LABELS[d.fund] || d.fund).toLowerCase().includes(q)
      );
    });
  }, [donations, searchQuery, statusFilter]);

  const handleStatusChange = async (id: string, nextStatus: DonationStatus) => {
    setActionId(id);
    try {
      const res = await fetch(`/api/admin/donations/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: buildHeaders(),
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) throw new Error(data?.error || 'Failed to update status.');
      setDonations((prev) => prev.map((d) => (d.id === id ? data.donation : d)));
      if (data.summary) setSummary(data.summary);
      onNotify(
        nextStatus === 'verified'
          ? 'Contribution marked as verified.'
          : nextStatus === 'rejected'
          ? 'Contribution marked as rejected.'
          : 'Contribution returned to pending.',
        'success'
      );
    } catch (err: any) {
      onNotify(err?.message || 'Status update failed.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (id: string, refId: string) => {
    setActionId(id);
    try {
      const res = await fetch(`/api/admin/donations/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: buildHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) throw new Error(data?.error || 'Failed to delete record.');
      setDonations((prev) => prev.filter((d) => d.id !== id));
      if (data.summary) setSummary(data.summary);
      onNotify(`Removed ${refId}.`, 'success');
    } catch (err: any) {
      onNotify(err?.message || 'Delete failed.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleExportCsv = () => {
    const header = [
      'Ref ID',
      'Date',
      'Donor Name',
      'Contact',
      'Currency',
      'Amount',
      'Fund',
      'Method',
      'Transaction Ref',
      'Status',
      'Source',
      'Message',
      'Treasurer Note'
    ];
    const rows = filteredDonations.map((d) => [
      d.refId,
      d.createdAt,
      d.donorName,
      d.contact,
      d.currency,
      d.amount,
      FUND_LABELS[d.fund] || d.fund,
      METHOD_LABELS[d.paymentMethod] || d.paymentMethod,
      d.transactionRef || '',
      d.status,
      d.source,
      d.message || '',
      d.treasurerNote || ''
    ]);
    const csv = [header, ...rows].map((row) => row.map(csvEscapeCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bycn-donations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported donation ledger to CSV.', 'success');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const parsedPresets = presetsText
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
      const payload: DonationGatewaySettings = {
        ...settings,
        presetAmounts: parsedPresets.length > 0 ? parsedPresets.slice(0, 8) : [500, 1500, 5000, 10000]
      };
      const res = await fetch('/api/admin/donation-settings', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Could not save payment gateway settings.');
      }
      setSettings(data.settings);
      setPresetsText((data.settings.presetAmounts || []).join(', '));
      if (data.gatewayStatus) setGatewayStatus(data.gatewayStatus);
      window.dispatchEvent(new CustomEvent('bycn_donations_updated', { detail: data.settings }));
      onNotify('Payment gateway, bank transfer & QR settings saved live.', 'success');
    } catch (err: any) {
      onNotify(err?.message || 'Failed to save gateway settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRecordDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmt = Number(formAmount);
    if (!formDonorName.trim()) {
      onNotify('Please enter the donor name.', 'error');
      return;
    }
    if (!Number.isFinite(numericAmt) || numericAmt <= 0) {
      onNotify('Please enter a valid positive contribution amount.', 'error');
      return;
    }

    setSubmittingRecord(true);
    try {
      const res = await fetch('/api/admin/donations', {
        method: 'POST',
        headers: buildHeaders(),
        body: JSON.stringify({
          donorName: formDonorName.trim(),
          contact: formContact.trim(),
          amount: numericAmt,
          currency: formCurrency,
          fund: formFund,
          paymentMethod: formMethod,
          transactionRef: formTxnRef.trim(),
          status: formStatus,
          message: formMessage.trim(),
          treasurerNote: formNote.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Could not record contribution.');
      }
      setDonations((prev) => [data.donation, ...prev]);
      if (data.summary) setSummary(data.summary);
      setFormDonorName('');
      setFormContact('');
      setFormAmount('');
      setFormTxnRef('');
      setFormMessage('');
      setFormNote('');
      onNotify(`Contribution ${data.donation.refId} recorded (${data.donation.status}).`, 'success');
      setSubView('ledger');
    } catch (err: any) {
      onNotify(err?.message || 'Failed to record contribution.', 'error');
    } finally {
      setSubmittingRecord(false);
    }
  };

  const configuredChannels = [
    settings.esewa.enabled && settings.esewa.merchantId ? 'eSewa' : null,
    settings.khalti.enabled && settings.khalti.merchantId ? 'Khalti' : null,
    settings.fonepay.enabled && (settings.fonepay.qrImageUrl || settings.fonepay.merchantLabel) ? 'FonePay QR' : null,
    settings.bank.enabled && (settings.bank.accountNumber || settings.bank.qrImageUrl) ? 'Bank Transfer' : null
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl bg-[#003893] text-white p-5 border-b-4 border-[#DC143C] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-rose-200 text-xs font-bold uppercase tracking-wider">
            <HeartHandshake className="w-4 h-4" />
            <span>Donations &amp; Payment Gateways</span>
          </div>
          <h2 className="font-display font-bold text-xl">
            Contributions Ledger, Direct Gateways &amp; Donation Form
          </h2>
          <p className="text-xs text-blue-100 max-w-2xl">
            Configure official eSewa, Khalti, FonePay QR, and bank transfer details shown on the live Donation page, verify incoming receipts, or record contributions directly.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="min-h-[38px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab('donation')}
            className="min-h-[38px] px-3.5 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Page</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Verified Raised
          </p>
          <p className="mt-1 font-display font-bold text-xl text-emerald-700 dark:text-emerald-400 tabular-nums">
            {summary.currency} {summary.verifiedTotalAmount.toLocaleString()}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {summary.verifiedCount} verified receipt{summary.verifiedCount === 1 ? '' : 's'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Pending Verification
          </p>
          <p className="mt-1 font-display font-bold text-xl text-amber-600 dark:text-amber-400 tabular-nums">
            {summary.pendingCount}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Awaiting treasurer check</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Records
          </p>
          <p className="mt-1 font-display font-bold text-xl text-[#003893] dark:text-sky-400 tabular-nums">
            {donations.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Public + admin entries</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Channels
          </p>
          <p className="mt-1 font-display font-bold text-base text-slate-900 dark:text-white truncate">
            {configuredChannels.length > 0 ? configuredChannels.join(', ') : 'Pledge Only'}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {settings.enabled ? 'Accepting submissions' : 'Submissions paused'}
          </p>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'ledger' as SubView, label: 'Contributions Ledger', icon: <ListChecks className="w-4 h-4" /> },
          { id: 'gateways' as SubView, label: 'Payment Gateway Settings', icon: <CreditCard className="w-4 h-4" /> },
          { id: 'record' as SubView, label: 'Donation Form (Record)', icon: <PlusCircle className="w-4 h-4" /> }
        ].map((tab) => {
          const active = subView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubView(tab.id)}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#003893] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loadError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-xs text-[#DC143C] dark:text-rose-300 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{loadError}</span>
        </div>
      )}

      {/* TAB 1: CONTRIBUTIONS LEDGER */}
      {subView === 'ledger' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2 flex-1">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search donor, ref ID, or txn code..."
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | DonationStatus)}
                className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="all">All Statuses</option>
                <option value="pending_verification">Pending Verification</option>
                <option value="verified">Verified</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredDonations.length === 0}
              className="min-h-[36px] px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
            {loading ? (
              <div className="py-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Loading donations ledger...</span>
              </div>
            ) : filteredDonations.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No contributions found</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Public submissions and manually recorded donations will appear here automatically.
                </p>
                <button
                  type="button"
                  onClick={() => setSubView('record')}
                  className="mt-2 min-h-[36px] px-4 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Record First Contribution</span>
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-3.5 font-bold">Ref / Date</th>
                    <th className="py-3 px-3.5 font-bold">Donor</th>
                    <th className="py-3 px-3.5 font-bold">Amount</th>
                    <th className="py-3 px-3.5 font-bold">Fund &amp; Method</th>
                    <th className="py-3 px-3.5 font-bold">Status</th>
                    <th className="py-3 px-3.5 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredDonations.map((item) => {
                    const isBusy = actionId === item.id;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-3 px-3.5 align-top whitespace-nowrap">
                          <p className="font-mono font-bold text-slate-900 dark:text-white">{item.refId}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {new Date(item.createdAt).toLocaleDateString()} · {item.source}
                          </p>
                        </td>
                        <td className="py-3 px-3.5 align-top">
                          <p className="font-semibold text-slate-900 dark:text-white">{item.donorName}</p>
                          {item.contact && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{item.contact}</p>
                          )}
                          {item.message && (
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 max-w-xs line-clamp-2">
                              {item.message}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-3.5 align-top whitespace-nowrap">
                          <p className="font-display font-bold text-sm text-[#003893] dark:text-sky-400 tabular-nums">
                            {item.currency} {Number(item.amount).toLocaleString()}
                          </p>
                        </td>
                        <td className="py-3 px-3.5 align-top">
                          <p className="font-medium text-slate-800 dark:text-slate-200">
                            {FUND_LABELS[item.fund] || item.fund}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {METHOD_LABELS[item.paymentMethod] || item.paymentMethod}
                            {item.transactionRef ? ` · Ref: ${item.transactionRef}` : ''}
                          </p>
                        </td>
                        <td className="py-3 px-3.5 align-top whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${
                              item.status === 'verified'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : item.status === 'rejected'
                                ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            }`}
                          >
                            {item.status === 'verified'
                              ? 'Verified'
                              : item.status === 'rejected'
                              ? 'Rejected'
                              : 'Pending'}
                          </span>
                          {item.treasurerNote && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-[180px] truncate">
                              {item.treasurerNote}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-3.5 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            {item.status !== 'verified' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                title="Verify contribution"
                                onClick={() => handleStatusChange(item.id, 'verified')}
                                className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50 cursor-pointer disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                            )}
                            {item.status !== 'rejected' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                title="Reject contribution"
                                onClick={() => handleStatusChange(item.id, 'rejected')}
                                className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/50 cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={isBusy}
                              title="Delete record"
                              onClick={() => handleDelete(item.id, item.refId)}
                              className="p-1.5 rounded-lg text-[#DC143C] hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/50 cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PAYMENT GATEWAY SETTINGS */}
      {subView === 'gateways' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          {/* Read-Only Server Secret Status */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#003893] dark:text-sky-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Server Gateway Secret Status (Read-Only)
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Private API keys for automatic online checkout confirmation are kept strictly on the server via the Secrets panel and are never entered or stored in this dashboard. Public receiving IDs, bank account numbers, and QR codes below are safe to manage here.
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                { name: 'ESEWA_SECRET_KEY', ok: gatewayStatus.esewaConfigured },
                { name: 'KHALTI_SECRET_KEY', ok: gatewayStatus.khaltiConfigured },
                { name: 'STRIPE_SECRET_KEY', ok: gatewayStatus.stripeConfigured }
              ].map((entry) => (
                <div
                  key={entry.name}
                  className="flex items-center justify-between px-3 py-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{entry.name}</span>
                  <span
                    className={`font-bold text-[11px] ${
                      entry.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {entry.ok ? 'Configured' : 'Not Set'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* General Controls */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h3 className="font-display font-bold text-sm text-[#003893] dark:text-sky-300">
              General Donation Form Settings
            </h3>
            <div className="flex flex-wrap gap-6 text-xs">
              <label className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enabled}
                  onChange={(e) => setSettings((s) => ({ ...s, enabled: e.target.checked }))}
                  className="w-4 h-4 accent-[#003893]"
                />
                <span>Accept public donations on website</span>
              </label>
              <label className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.requireTransactionRef}
                  onChange={(e) => setSettings((s) => ({ ...s, requireTransactionRef: e.target.checked }))}
                  className="w-4 h-4 accent-[#DC143C]"
                />
                <span>Require Transaction ID / Voucher Reference</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Default Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, currency: e.target.value === 'USD' ? 'USD' : 'NPR' }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  <option value="NPR">NPR (Nepalese Rupee)</option>
                  <option value="USD">USD (US Dollar)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Preset Amounts (comma separated)
                </label>
                <input
                  type="text"
                  value={presetsText}
                  onChange={(e) => setPresetsText(e.target.value)}
                  placeholder="500, 1500, 5000, 10000"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Headline (English)
                </label>
                <input
                  type="text"
                  value={settings.headlineEn}
                  onChange={(e) => setSettings((s) => ({ ...s, headlineEn: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Headline (Nepali / नेपाली)
                </label>
                <input
                  type="text"
                  value={settings.headlineNe}
                  onChange={(e) => setSettings((s) => ({ ...s, headlineNe: e.target.value }))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Payment Instructions (English)
                </label>
                <textarea
                  rows={2}
                  value={settings.instructionsEn}
                  onChange={(e) => setSettings((s) => ({ ...s, instructionsEn: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Payment Instructions (Nepali / नेपाली)
                </label>
                <textarea
                  rows={2}
                  value={settings.instructionsNe}
                  onChange={(e) => setSettings((s) => ({ ...s, instructionsNe: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Wallet Gateways: eSewa & Khalti */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* eSewa */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <Wallet className="w-4 h-4" />
                  <h3 className="font-display font-bold text-sm">eSewa Receiving Details</h3>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.esewa.enabled}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, esewa: { ...s.esewa, enabled: e.target.checked } }))
                    }
                    className="w-4 h-4 accent-emerald-600"
                  />
                  <span>Enable</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    eSewa ID / Merchant Code
                  </label>
                  <input
                    type="text"
                    value={settings.esewa.merchantId}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, esewa: { ...s.esewa, merchantId: e.target.value } }))
                    }
                    placeholder="e.g. 98XXXXXXXX or EPAYTEST"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mode
                  </label>
                  <select
                    value={settings.esewa.mode}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        esewa: { ...s.esewa, mode: e.target.value === 'sandbox' ? 'sandbox' : 'live' }
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  >
                    <option value="live">Live Production</option>
                    <option value="sandbox">Sandbox / Test</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Account / Organization Name
                </label>
                <input
                  type="text"
                  value={settings.esewa.accountName}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, esewa: { ...s.esewa, accountName: e.target.value } }))
                  }
                  placeholder="Bote Youth Community Nepal"
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <DirectImageUploader
                label="eSewa QR Code Image"
                value={settings.esewa.qrImageUrl}
                onChange={(url) => setSettings((s) => ({ ...s, esewa: { ...s.esewa, qrImageUrl: url } }))}
                aspectRatio="square"
                maxDimension={700}
                hint="Upload the official eSewa receiving QR image."
              />
            </div>

            {/* Khalti */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400">
                  <Wallet className="w-4 h-4" />
                  <h3 className="font-display font-bold text-sm">Khalti Receiving Details</h3>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.khalti.enabled}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, khalti: { ...s.khalti, enabled: e.target.checked } }))
                    }
                    className="w-4 h-4 accent-purple-600"
                  />
                  <span>Enable</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Khalti ID / Mobile
                  </label>
                  <input
                    type="text"
                    value={settings.khalti.merchantId}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, khalti: { ...s.khalti, merchantId: e.target.value } }))
                    }
                    placeholder="e.g. 98XXXXXXXX"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Mode
                  </label>
                  <select
                    value={settings.khalti.mode}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        khalti: { ...s.khalti, mode: e.target.value === 'sandbox' ? 'sandbox' : 'live' }
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  >
                    <option value="live">Live Production</option>
                    <option value="sandbox">Sandbox / Test</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Account / Organization Name
                </label>
                <input
                  type="text"
                  value={settings.khalti.accountName}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, khalti: { ...s.khalti, accountName: e.target.value } }))
                  }
                  placeholder="Bote Youth Community Nepal"
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <DirectImageUploader
                label="Khalti QR Code Image"
                value={settings.khalti.qrImageUrl}
                onChange={(url) => setSettings((s) => ({ ...s, khalti: { ...s.khalti, qrImageUrl: url } }))}
                aspectRatio="square"
                maxDimension={700}
                hint="Upload the official Khalti receiving QR image."
              />
            </div>
          </div>

          {/* FonePay QR & Bank Transfer */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* FonePay QR */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#DC143C] dark:text-rose-400">
                  <QrCode className="w-4 h-4" />
                  <h3 className="font-display font-bold text-sm">FonePay / Bank QR</h3>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.fonepay.enabled}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, fonepay: { ...s.fonepay, enabled: e.target.checked } }))
                    }
                    className="w-4 h-4 accent-[#DC143C]"
                  />
                  <span>Enable</span>
                </label>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Merchant Label / Terminal Name
                </label>
                <input
                  type="text"
                  value={settings.fonepay.merchantLabel}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, fonepay: { ...s.fonepay, merchantLabel: e.target.value } }))
                  }
                  placeholder="Bote Youth Community - Karmaiya"
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <DirectImageUploader
                label="FonePay / Interbank QR Image"
                value={settings.fonepay.qrImageUrl}
                onChange={(url) => setSettings((s) => ({ ...s, fonepay: { ...s.fonepay, qrImageUrl: url } }))}
                aspectRatio="square"
                maxDimension={700}
                hint="Works with any mobile banking app supporting FonePay QR."
              />
            </div>

            {/* Direct Bank Transfer */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#003893] dark:text-sky-400">
                  <Landmark className="w-4 h-4" />
                  <h3 className="font-display font-bold text-sm">Direct Bank Transfer</h3>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.bank.enabled}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, bank: { ...s.bank, enabled: e.target.checked } }))
                    }
                    className="w-4 h-4 accent-[#003893]"
                  />
                  <span>Enable</span>
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={settings.bank.bankName}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, bank: { ...s.bank, bankName: e.target.value } }))
                    }
                    placeholder="e.g. Nepal Bank Limited"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Branch
                  </label>
                  <input
                    type="text"
                    value={settings.bank.branch}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, bank: { ...s.bank, branch: e.target.value } }))
                    }
                    placeholder="e.g. Karmaiya, Sarlahi"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={settings.bank.accountName}
                  onChange={(e) =>
                    setSettings((s) => ({ ...s, bank: { ...s.bank, accountName: e.target.value } }))
                  }
                  placeholder="Bote Youth Community Nepal"
                  className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={settings.bank.accountNumber}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, bank: { ...s.bank, accountNumber: e.target.value } }))
                    }
                    placeholder="Enter official account number"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SWIFT Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={settings.bank.swiftCode}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, bank: { ...s.bank, swiftCode: e.target.value } }))
                    }
                    placeholder="For international transfers"
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
                  />
                </div>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <DirectImageUploader
                  label="Bank / Donation QR Code Image"
                  value={settings.bank.qrImageUrl || ''}
                  onChange={(url) =>
                    setSettings((s) => ({ ...s, bank: { ...s.bank, qrImageUrl: url } }))
                  }
                  aspectRatio="square"
                  maxDimension={700}
                  hint="Upload a mobile banking, NepalPay, or ConnectIPS QR image displayed on the public Donation page."
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={savingSettings}
              className="min-h-[42px] px-6 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {savingSettings ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{savingSettings ? 'Saving Settings...' : 'Save Payment Gateway Settings'}</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: EMBEDDED DONATION FORM (RECORD DIRECTLY) */}
      {subView === 'record' && (
        <form
          onSubmit={handleRecordDonation}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 max-w-3xl"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-display font-bold text-base text-[#003893] dark:text-sky-300">
              Record Direct Contribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Connected directly to the live community donation ledger and public verified totals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Donor Full Name *
              </label>
              <input
                type="text"
                required
                value={formDonorName}
                onChange={(e) => setFormDonorName(e.target.value)}
                placeholder="Donor or organization name"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Phone or Email
              </label>
              <input
                type="text"
                value={formContact}
                onChange={(e) => setFormContact(e.target.value)}
                placeholder="+977-98XXXXXXXX / email"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Amount *
              </label>
              <input
                type="number"
                required
                min={1}
                step="any"
                value={formAmount}
                onChange={(e) => setFormAmount(e.target.value)}
                placeholder="1500"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Currency
              </label>
              <select
                value={formCurrency}
                onChange={(e) => setFormCurrency(e.target.value === 'USD' ? 'USD' : 'NPR')}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option value="NPR">NPR</option>
                <option value="USD">USD</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Payment Method
              </label>
              <select
                value={formMethod}
                onChange={(e) => setFormMethod(e.target.value as DonationPaymentMethod)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option value="esewa">eSewa</option>
                <option value="khalti">Khalti</option>
                <option value="fonepay">FonePay QR</option>
                <option value="bank">Bank Transfer</option>
                <option value="cash">Cash / In-Person</option>
                <option value="pledge">Pledge Request</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Allocated Fund
              </label>
              <select
                value={formFund}
                onChange={(e) => setFormFund(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                {Object.entries(FUND_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Transaction Ref / Receipt No.
              </label>
              <input
                type="text"
                value={formTxnRef}
                onChange={(e) => setFormTxnRef(e.target.value)}
                placeholder="e.g. TXN-123456"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Initial Status
              </label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as DonationStatus)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option value="verified">Verified (Received)</option>
                <option value="pending_verification">Pending Verification</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Donor Message (Optional)
              </label>
              <textarea
                rows={2}
                value={formMessage}
                onChange={(e) => setFormMessage(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Treasurer Internal Note (Optional)
              </label>
              <textarea
                rows={2}
                value={formNote}
                onChange={(e) => setFormNote(e.target.value)}
                placeholder="e.g. Confirmed via Karmaiya bank statement"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              disabled={submittingRecord}
              className="min-h-[42px] px-6 rounded-lg bg-[#DC143C] hover:bg-[#B81031] text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              {submittingRecord ? <Loader2 className="w-4 h-4 animate-spin" /> : <HeartHandshake className="w-4 h-4" />}
              <span>{submittingRecord ? 'Recording...' : 'Record Contribution'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
