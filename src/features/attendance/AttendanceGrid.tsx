'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle2, XCircle, Clock3, Pencil, Check, X,
    Printer, AlertTriangle, Search, Calculator, User as UserIcon
} from 'lucide-react';
import { AttendanceRecord, StatusCode, UserRole } from '@/core/types';
import { AccountingPeriod } from '@/core/types';
import { getAvailableMonths, getAccountingPeriod, formatPeriodRange, getDaysInPeriod, isHoliday } from '@/utils/dateHelpers';
import { useLanguage } from '@/core/LanguageContext';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

interface AttendanceGridProps {
    viewMode: 'department' | 'individual';
    records: AttendanceRecord[];
    role: UserRole;
    departmentName?: string;
    employeeName?: string;
    onUpdate?: (id: string, field: 'status_code' | 'ot_150' | 'ot_200', value: string | number) => void;
    onApproveAll?: () => void;
    onRejectAll?: () => void;
    onPrint?: () => void;
    selectedMonthIdx: number;
    onMonthChange: (idx: number) => void;
    onViewIndividual?: (employeeId: string) => void;
    onBack?: () => void;
}

const STATUS_CODES: StatusCode[] = ['P', 'A', 'V', 'M', 'H'];

function ApprovalBadge({ status }: { status: AttendanceRecord['approval_status'] }) {
    const { t } = useLanguage();
    const map = {
        approved: { icon: CheckCircle2, text: t('approved'), color: '#16a34a', bg: '#dcfce7' },
        pending: { icon: Clock3, text: t('pending'), color: '#d97706', bg: '#fef3c7' },
        rejected: { icon: XCircle, text: t('rejected'), color: '#dc2626', bg: '#fee2e2' },
    };
    const cfg = map[status] || map.pending;
    return (
        <span
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-[11px] font-black uppercase tracking-wider"
            style={{ color: cfg.color, background: cfg.bg }}
        >
            <cfg.icon size={12} />
            {cfg.text}
        </span>
    );
}

export default function AttendanceGrid({
    viewMode,
    records,
    role,
    departmentName,
    employeeName,
    onUpdate,
    onApproveAll,
    onRejectAll,
    onPrint,
    selectedMonthIdx,
    onMonthChange,
    onViewIndividual,
    onBack,
}: AttendanceGridProps) {
    const { t, isRtl } = useLanguage();
    const [searchQuery, setSearchQuery] = useState('');

    // ─── Month Picker State ───────────────────────────────────────────────────
    const months = useMemo(() => getAvailableMonths(12), []);
    const period: AccountingPeriod = useMemo(() => {
        const target = months[selectedMonthIdx];
        if (!target) return getAccountingPeriod(new Date().getFullYear(), new Date().getMonth() + 1);
        return getAccountingPeriod(target.year, target.month);
    }, [months, selectedMonthIdx]);

    // ─── Generate Days for the Period ─────────────────────────────────────────
    const daysInPeriod = useMemo(() => getDaysInPeriod(period), [period]);

    // ─── Filtered Records (Department Mode) ───────────────────────────────────
    const filteredRecords = useMemo(() => {
        if (viewMode === 'individual') return records;
        return records.filter(r =>
            r.employee_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.employee_id.includes(searchQuery)
        );
    }, [records, searchQuery, viewMode]);

    // ─── Totals Calculation ───────────────────────────────────────────────────
    const totals = useMemo(() => {
        return filteredRecords.reduce((acc, curr) => ({
            ot150: acc.ot150 + (curr.ot_150 || 0),
            ot200: acc.ot200 + (curr.ot_200 || 0),
        }), { ot150: 0, ot200: 0 });
    }, [filteredRecords]);

    // ─── Inline Edit State ────────────────────────────────────────────────────
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editBuf, setEditBuf] = useState<Partial<AttendanceRecord>>({});

    const canEdit = role === 'secretary' || role === 'dept_manager';
    const canApprove = role === 'dept_manager' || role === 'sector_manager';

    const startEdit = (id: string, rec?: AttendanceRecord) => {
        setEditingId(id);
        setEditBuf(rec ? { status_code: rec.status_code, ot_150: rec.ot_150, ot_200: rec.ot_200 } : { status_code: 'P', ot_150: 0, ot_200: 0 });
    };

    const commitEdit = (id: string) => {
        if (editBuf.status_code !== undefined) onUpdate?.(id, 'status_code', editBuf.status_code!);
        if (editBuf.ot_150 !== undefined) onUpdate?.(id, 'ot_150', Number(editBuf.ot_150));
        if (editBuf.ot_200 !== undefined) onUpdate?.(id, 'ot_200', Number(editBuf.ot_200));
        setEditingId(null);
    };

    const cancelEdit = () => setEditingId(null);

    const STATUS_LABELS: Record<StatusCode, { label: string; color: string; bg: string }> = {
        P: { label: t('Present'), color: '#16a34a', bg: '#dcfce7' },
        A: { label: t('Absent'), color: '#dc2626', bg: '#fee2e2' },
        V: { label: t('Vacation'), color: '#2563eb', bg: '#dbeafe' },
        M: { label: t('Mission'), color: '#7c3aed', bg: '#ede9fe' },
        H: { label: t('Holiday'), color: '#4b5563', bg: '#f3f4f6' },
    };

    return (
        <div className="space-y-6">
            {/* ─── Header Bar ─────────────────────────────────────── */}
            <div className="flex flex-col xl:flex-row xl:items-center gap-6 justify-between bg-white p-7 rounded-[32px] border border-[#231E0F]/5 shadow-sm">
                <div className="flex items-center gap-6 text-start">
                    {viewMode === 'individual' && (
                        <motion.button
                            whileHover={{ scale: 1.1, x: isRtl ? 4 : -4 }} whileTap={{ scale: 0.9 }}
                            onClick={onBack}
                            className="w-12 h-12 rounded-2xl bg-[#F9F9F9] border border-[#231E0F]/5 flex items-center justify-center text-[#231E0F] hover:bg-white transition-colors shadow-sm"
                        >
                            <UserIcon size={20} className={isRtl ? 'rotate-0' : 'rotate-180'} />
                        </motion.button>
                    )}
                    <div>
                        <h2 className="text-2xl font-black text-[#231E0F] tracking-tight">
                            {viewMode === 'individual' ? employeeName : departmentName}
                        </h2>
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-[#231E0F]/40 font-bold uppercase tracking-widest leading-none">
                            <span>{t('period')}</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-[#FEC400] blur-[1px]" />
                            <span className="text-[#231E0F]/80">{formatPeriodRange(period)}</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4 flex-wrap">
                    {viewMode === 'department' && (
                        <div className="relative group">
                            <Search className={`absolute ${isRtl ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-[#231E0F]/20 group-focus-within:text-[#FEC400] transition-colors`} size={16} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={t('search_placeholder')}
                                className={`${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-3 rounded-2xl bg-[#F9F9F9] border border-[#231E0F]/5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#FEC400] focus:bg-white transition-all w-64 shadow-inner`}
                            />
                        </div>
                    )}

                    {/* Month Selector */}
                    <div className="relative">
                        <select
                            id="month-selector"
                            value={selectedMonthIdx}
                            onChange={(e) => onMonthChange(Number(e.target.value))}
                            className="ps-5 pe-12 py-3 rounded-2xl text-sm font-black border border-[#231E0F]/10 bg-[#F9F9F9] text-[#231E0F] focus:outline-none focus:ring-2 focus:ring-[#FEC400] appearance-none cursor-pointer transition-all hover:bg-[#F0F0F0] shadow-sm"
                        >
                            {months.map((m, i) => (
                                <option key={i} value={i}>{m.label}</option>
                            ))}
                        </select>
                        <div className={`absolute top-1/2 -translate-y-1/2 ${isRtl ? 'left-5' : 'right-5'} pointer-events-none opacity-40`}>
                            <Clock3 size={14} />
                        </div>
                    </div>

                    {/* Bulk Actions (Department Mode Only) */}
                    {viewMode === 'department' && canApprove && (
                        <div className="flex bg-[#F9F9F9] p-1.5 rounded-[24px] border border-[#231E0F]/5 gap-1.5 shadow-inner">
                            <motion.button
                                whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                                onClick={onApproveAll}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-[20px] bg-green-600 text-white text-[11px] font-black uppercase tracking-wider shadow-xl shadow-green-600/30 hover:bg-green-700 transition-all"
                            >
                                <Check size={14} /> {t('approve_all')}
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                                onClick={onRejectAll}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-[20px] bg-red-100/50 text-red-600 text-[11px] font-black uppercase tracking-wider hover:bg-red-100 transition-all"
                            >
                                <AlertTriangle size={14} /> {t('reject_all')}
                            </motion.button>
                        </div>
                    )}

                    {/* Print Button */}
                    <motion.button
                        whileHover={{ scale: 1.05, rotate: 2 }} whileTap={{ scale: 0.95 }}
                        onClick={onPrint}
                        className="flex items-center gap-2 px-7 py-3 rounded-[20px] bg-[#231E0F] text-white text-[11px] font-black uppercase tracking-[0.2em] hover:shadow-2xl hover:shadow-[#231E0F]/30 transition-all border border-white/5"
                    >
                        <Printer size={16} className="text-[#FEC400]" /> {t('print')}
                    </motion.button>
                </div>
            </div>

            {/* ─── Table ──────────────────────────────────────────── */}
            <div className="bg-white rounded-[40px] border border-[#231E0F]/5 shadow-2xl shadow-[#231E0F]/5 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm border-separate border-spacing-0">
                        <thead>
                            <tr className="bg-[#F9F9F9]">
                                <th className="px-8 py-5 text-start text-[10px] font-black text-[#231E0F]/40 uppercase tracking-[0.2em] border-b border-[#231E0F]/5">
                                    {viewMode === 'individual' ? t('date') : t('employee')}
                                </th>
                                <th className="px-6 py-5 text-center text-[10px] font-black text-[#231E0F]/40 uppercase tracking-[0.2em] border-b border-[#231E0F]/5">{t('status')}</th>
                                <th className="px-6 py-5 text-center text-[10px] font-black text-[#231E0F]/40 uppercase tracking-[0.2em] border-b border-[#231E0F]/5">{t('ot_150')}</th>
                                <th className="px-6 py-5 text-center text-[10px] font-black text-[#231E0F]/40 uppercase tracking-[0.2em] border-b border-[#231E0F]/5">{t('ot_200')}</th>
                                <th className="px-6 py-5 text-center text-[10px] font-black text-[#231E0F]/40 uppercase tracking-[0.2em] border-b border-[#231E0F]/5">{t('approval_status')}</th>
                                <th className="px-8 py-5 text-center text-[10px] font-black text-[#231E0F]/40 uppercase tracking-[0.2em] border-b border-[#231E0F]/5">{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#231E0F]/5">
                            {viewMode === 'department' ? (
                                filteredRecords.map((rec, idx) => {
                                    const isEditing = editingId === rec.id;
                                    const status = isEditing ? (editBuf.status_code ?? rec.status_code) : rec.status_code;
                                    const ot150 = isEditing ? (editBuf.ot_150 ?? rec.ot_150) : rec.ot_150;
                                    const ot200 = isEditing ? (editBuf.ot_200 ?? rec.ot_200) : rec.ot_200;
                                    const st = STATUS_LABELS[status];

                                    return (
                                        <motion.tr
                                            key={rec.id}
                                            initial={{ opacity: 0, y: 15 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.02, duration: 0.4 }}
                                            className={`group transition-all hover:bg-[#FEC400]/5 ${isEditing ? 'bg-[#FEC400]/10' : ''}`}
                                        >
                                            <td className="px-8 py-5 text-start">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-12 h-12 rounded-[22px] bg-[#231E0F] flex items-center justify-center flex-shrink-0 shadow-lg shadow-[#231E0F]/15 group-hover:rotate-6 transition-transform">
                                                        <span className="text-[11px] font-black text-[#FEC400]">
                                                            {rec.employee_name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <span className="block font-black text-[#231E0F] text-base group-hover:translate-x-1 group-hover:text-[#FEC400] transition-all duration-300">{rec.employee_name}</span>
                                                        <span className="block text-[9px] text-[#231E0F]/40 font-black uppercase mt-1 tracking-widest">ID: {rec.employee_id}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                {isEditing ? (
                                                    <select
                                                        value={status}
                                                        onChange={(e) => setEditBuf({ ...editBuf, status_code: e.target.value as StatusCode })}
                                                        className="px-4 py-2 rounded-2xl border border-[#231E0F]/15 text-xs font-black focus:outline-none focus:ring-2 focus:ring-[#FEC400] bg-white shadow-sm"
                                                    >
                                                        {STATUS_CODES.slice(0, 4).map((c) => (
                                                            <option key={c} value={c}>{c} - {STATUS_LABELS[c].label}</option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-1.5 group/st cursor-help">
                                                        <span
                                                            className="inline-flex items-center justify-center w-10 h-10 rounded-[16px] text-[11px] font-black shadow-sm group-hover/st:shadow-xl transition-all duration-300 group-hover/st:scale-110"
                                                            style={{ color: st.color, background: st.bg }}
                                                        >
                                                            {status}
                                                        </span>
                                                        <span className="text-[8px] font-black uppercase text-[#231E0F]/40 opacity-[0.15] group-hover/st:opacity-100 transition-opacity tracking-widest leading-none mt-1">{st.label}</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-[11px] font-black transition-all ${Number(ot150) > 0 ? 'bg-[#FEC400] text-[#231E0F] shadow-lg shadow-[#FEC400]/20' : 'text-[#231E0F]/20'}`}>
                                                    {ot150} <span className="text-[9px] opacity-60">H</span>
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-[11px] font-black transition-all ${Number(ot200) > 0 ? 'bg-[#231E0F] text-white shadow-lg shadow-[#231E0F]/20' : 'text-[#231E0F]/20'}`}>
                                                    {ot200} <span className="text-[9px] opacity-40">H</span>
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 text-center">
                                                <ApprovalBadge status={rec.approval_status} />
                                            </td>
                                            <td className="px-8 py-5 text-center">
                                                <div className="flex items-center justify-center gap-3">
                                                    {canEdit && (
                                                        <motion.button
                                                            whileHover={{ scale: 1.1, backgroundColor: '#FEC400', color: '#231E0F' }}
                                                            whileTap={{ scale: 0.9 }}
                                                            onClick={() => startEdit(rec.id, rec)}
                                                            className="w-10 h-10 rounded-xl bg-[#F9F9F9] text-[#231E0F]/20 flex items-center justify-center transition-all border border-[#231E0F]/5 group-hover:opacity-100 opacity-20"
                                                        >
                                                            <Pencil size={16} />
                                                        </motion.button>
                                                    )}
                                                    <motion.button
                                                        whileHover={{ scale: 1.1, backgroundColor: '#231E0F', color: '#white' }}
                                                        whileTap={{ scale: 0.9 }}
                                                        onClick={() => onViewIndividual?.(rec.employee_id)}
                                                        className="w-10 h-10 rounded-xl bg-[#F9F9F9] text-[#231E0F] flex items-center justify-center transition-all border border-[#231E0F]/5"
                                                    >
                                                        <Calculator size={18} className="text-[#FEC400]" />
                                                    </motion.button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    );
                                })
                            ) : (
                                daysInPeriod.map((date, idx) => {
                                    const dateStr = format(date, 'yyyy-MM-dd');
                                    const rec = records.find(r => r.date === dateStr);
                                    const holiday = isHoliday(date);
                                    const isEditing = editingId === dateStr;

                                    const status = isEditing ? (editBuf.status_code ?? (rec?.status_code || (holiday ? 'H' : 'P'))) : (rec?.status_code || (holiday ? 'H' : 'P'));
                                    const ot150 = isEditing ? (editBuf.ot_150 ?? (rec?.ot_150 || 0)) : (rec?.ot_150 || 0);
                                    const ot200 = isEditing ? (editBuf.ot_200 ?? (rec?.ot_200 || 0)) : (rec?.ot_200 || 0);
                                    const st = STATUS_LABELS[status];

                                    return (
                                        <motion.tr
                                            key={dateStr}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.01, duration: 0.3 }}
                                            className={`group transition-all hover:bg-[#FEC400]/5 ${isEditing ? 'bg-[#FEC400]/10' : ''} ${holiday ? 'bg-[#F9F9F9]/50' : ''}`}
                                        >
                                            <td className="px-8 py-4 text-start">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-[11px] shadow-sm transition-transform group-hover:scale-110 ${holiday ? 'bg-[#231E0F] text-[#FEC400]' : 'bg-[#F9F9F9] text-[#231E0F]/60'}`}>
                                                        {format(date, 'dd')}
                                                    </div>
                                                    <div>
                                                        <span className={`block font-black text-sm transition-colors ${holiday ? 'text-[#231E0F]' : 'text-[#231E0F]/80'}`}>
                                                            {format(date, 'EEEE', { locale: ar })}
                                                        </span>
                                                        <span className="block text-[9px] text-[#231E0F]/30 font-bold uppercase tracking-widest mt-0.5">
                                                            {format(date, 'MMM yyyy', { locale: ar })}
                                                        </span>
                                                    </div>
                                                    {holiday && <div className="ms-2 transform scale-125 opacity-40 group-hover:opacity-100 transition-opacity">🌴</div>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {isEditing ? (
                                                    <select
                                                        value={status}
                                                        onChange={(e) => setEditBuf({ ...editBuf, status_code: e.target.value as StatusCode })}
                                                        className="px-4 py-2 rounded-2xl border border-[#231E0F]/15 text-xs font-black focus:outline-none focus:ring-2 focus:ring-[#FEC400] bg-white shadow-sm"
                                                    >
                                                        {STATUS_CODES.map((c) => (
                                                            <option key={c} value={c}>{c} - {STATUS_LABELS[c].label}</option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-1.5 group/st cursor-help">
                                                        <span
                                                            className="inline-flex items-center justify-center w-9 h-9 rounded-[14px] text-[10px] font-black shadow-sm group-hover/st:shadow-lg transition-all duration-300 group-hover/st:scale-110"
                                                            style={{ color: st.color, background: st.bg }}
                                                        >
                                                            {status}
                                                        </span>
                                                        <span className="text-[7px] font-black uppercase text-[#231E0F]/40 opacity-[0.15] group-hover/st:opacity-100 transition-opacity tracking-widest leading-none mt-1">{st.label}</span>
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {isEditing ? (
                                                    <input type="number" min={0} value={ot150} onChange={(e) => setEditBuf({ ...editBuf, ot_150: Number(e.target.value) })} className="w-16 px-3 py-2 rounded-xl border border-[#231E0F]/15 text-xs font-black text-center focus:outline-none focus:ring-2 focus:ring-[#FEC400] shadow-sm" />
                                                ) : (
                                                    <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-[11px] font-black transition-all ${Number(ot150) > 0 ? 'bg-[#FEC400] text-[#231E0F] shadow-lg shadow-[#FEC400]/20' : 'text-[#231E0F]/15'}`}>
                                                        {ot150} <span className="text-[9px] opacity-60">H</span>
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {isEditing ? (
                                                    <input type="number" min={0} value={ot200} onChange={(e) => setEditBuf({ ...editBuf, ot_200: Number(e.target.value) })} className="w-16 px-3 py-2 rounded-xl border border-[#231E0F]/15 text-xs font-black text-center focus:outline-none focus:ring-2 focus:ring-[#FEC400] shadow-sm" />
                                                ) : (
                                                    <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-[11px] font-black transition-all ${Number(ot200) > 0 ? 'bg-[#231E0F] text-white shadow-lg shadow-[#231E0F]/20' : 'text-[#231E0F]/15'}`}>
                                                        {ot200} <span className="text-[9px] opacity-40">H</span>
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <ApprovalBadge status={rec?.approval_status || 'pending'} />
                                            </td>
                                            <td className="px-8 py-4 text-center">
                                                <div className="flex items-center justify-center min-h-[36px]">
                                                    {isEditing ? (
                                                        <div className="flex items-center justify-center gap-2">
                                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => commitEdit(dateStr)} className="w-9 h-9 rounded-xl bg-green-600 text-white flex items-center justify-center shadow-lg shadow-green-600/30 transition-transform"><Check size={14} /></motion.button>
                                                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={cancelEdit} className="w-9 h-9 rounded-xl bg-white border border-red-100 text-red-600 flex items-center justify-center hover:bg-red-50 transition-colors"><X size={14} /></motion.button>
                                                        </div>
                                                    ) : (
                                                        canEdit && (
                                                            <motion.button
                                                                whileHover={{ scale: 1.1, backgroundColor: '#FEC400', color: '#231E0F', rotate: -5 }}
                                                                whileTap={{ scale: 0.9 }}
                                                                onClick={() => startEdit(dateStr, rec)}
                                                                className="w-10 h-10 rounded-[14px] bg-[#F9F9F9] text-[#231E0F]/20 flex items-center justify-center transition-all mx-auto border border-[#231E0F]/5 opacity-20 group-hover:opacity-100"
                                                            >
                                                                <Pencil size={14} />
                                                            </motion.button>
                                                        )
                                                    )}
                                                </div>
                                            </td>
                                        </motion.tr>
                                    );
                                })
                            )}
                        </tbody>
                        {/* ─── Footer Summary Row ─────────────────────────── */}
                        <tfoot>
                            <tr className="bg-[#231E0F] text-white overflow-hidden">
                                <td className="px-8 py-6 rounded-tr-[40px] text-start">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">
                                            <Calculator size={18} className="text-[#FEC400]" />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">{t('total_summary')}</p>
                                            <p className="text-sm font-black">{viewMode === 'individual' ? employeeName : departmentName}</p>
                                        </div>
                                    </div>
                                </td>
                                <td colSpan={1}></td>
                                <td className="px-6 py-6 text-center">
                                    <p className="text-[9px] font-black uppercase text-[#FEC400] mb-1 tracking-widest">{t('total_ot_150')}</p>
                                    <p className="text-xl font-black">{totals.ot150} <span className="text-xs text-white/40 font-bold">{t('hours')}</span></p>
                                </td>
                                <td className="px-6 py-6 text-center">
                                    <p className="text-[9px] font-black uppercase text-[#FEC400] mb-1 tracking-widest">{t('total_ot_200')}</p>
                                    <p className="text-xl font-black">{totals.ot200} <span className="text-xs text-white/40 font-bold">{t('hours')}</span></p>
                                </td>
                                <td className="px-6 py-6 rounded-tl-[40px]" colSpan={2}></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
}
