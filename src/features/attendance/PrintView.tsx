'use client';

import React from 'react';
import { AttendanceRecord } from '@/core/types';
import { AccountingPeriod } from '@/core/types';
import { formatPeriodRange } from '@/utils/dateHelpers';
import { useLanguage } from '@/core/LanguageContext';

interface PrintViewProps {
    records: AttendanceRecord[];
    departmentName: string;
    period: AccountingPeriod;
}

export default function PrintView({ records, departmentName, period }: PrintViewProps) {
    const { t, language } = useLanguage();

    const STATUS_LABELS: Record<string, string> = {
        P: 'حاضر',
        A: 'غائب',
        V: 'إجازة',
        M: 'مأمورية',
    };

    const APPROVAL_LABELS: Record<string, string> = {
        approved: 'معتمد',
        pending: 'قيد الانتظار',
        rejected: 'مرفوض',
    };

    return (
        <div
            id="print-view"
            dir="rtl"
            style={{
                fontFamily: 'Arial, sans-serif',
                padding: '40px',
                maxWidth: '794px',     // A4 width at 96dpi
                margin: '0 auto',
                background: 'white',
                color: '#000',
                direction: 'rtl',
            }}
        >
            {/* Official Header */}
            <div style={{ textAlign: 'center', marginBottom: '24px', borderBottom: '2px solid #231E0F', paddingBottom: '16px' }}>
                <h1 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>{t('attendance_report')}</h1>
                <h2 style={{ fontSize: '14px', fontWeight: 'normal', margin: '4px 0 0' }}>
                    {t('official_report')}
                </h2>
            </div>

            {/* Meta Info Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', fontSize: '12px', textAlign: 'right' }}>
                <div>
                    <strong>القسم:</strong>{' '}
                    <span style={{ borderBottom: '1px solid #999', paddingBottom: '1px', minWidth: '120px', display: 'inline-block' }}>
                        {departmentName}
                    </span>
                </div>
                <div>
                    <strong>الفترة المحاسبية:</strong>{' '}
                    <span style={{ borderBottom: '1px solid #999', paddingBottom: '1px', minWidth: '160px', display: 'inline-block' }}>
                        {formatPeriodRange(period)}
                    </span>
                </div>
                <div>
                    <strong>الشهر:</strong>{' '}
                    <span style={{ borderBottom: '1px solid #999', paddingBottom: '1px', minWidth: '100px', display: 'inline-block' }}>
                        {period.label}
                    </span>
                </div>
            </div>

            {/* Attendance Table */}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', marginBottom: '32px', direction: 'rtl' }}>
                <thead>
                    <tr style={{ backgroundColor: '#231E0F', color: 'white' }}>
                        <th style={{ padding: '8px 10px', textAlign: 'right', border: '1px solid #231E0F' }}>#</th>
                        <th style={{ padding: '8px 10px', textAlign: 'right', border: '1px solid #231E0F' }}>اسم الموظف</th>
                        <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #231E0F' }}>الحالة</th>
                        <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #231E0F' }}>إضافي 150%</th>
                        <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #231E0F' }}>إضافي 200%</th>
                        <th style={{ padding: '8px 10px', textAlign: 'center', border: '1px solid #231E0F' }}>الاعتماد</th>
                    </tr>
                </thead>
                <tbody>
                    {records.map((rec, i) => (
                        <tr
                            key={rec.id}
                            style={{ backgroundColor: i % 2 === 0 ? '#fafafa' : 'white' }}
                        >
                            <td style={{ padding: '7px 10px', border: '1px solid #ddd', color: '#666', textAlign: 'right' }}>{i + 1}</td>
                            <td style={{ padding: '7px 10px', border: '1px solid #ddd', fontWeight: '500', textAlign: 'right' }}>
                                {rec.employee_name}
                            </td>
                            <td style={{ padding: '7px 10px', border: '1px solid #ddd', textAlign: 'center', fontWeight: 'bold' }}>
                                {rec.status_code} – {STATUS_LABELS[rec.status_code]}
                            </td>
                            <td style={{ padding: '7px 10px', border: '1px solid #ddd', textAlign: 'center' }}>
                                {rec.ot_150 > 0 ? `${rec.ot_150} ساعة` : '—'}
                            </td>
                            <td style={{ padding: '7px 10px', border: '1px solid #ddd', textAlign: 'center' }}>
                                {rec.ot_200 > 0 ? `${rec.ot_200} ساعة` : '—'}
                            </td>
                            <td style={{ padding: '7px 10px', border: '1px solid #ddd', textAlign: 'center' }}>
                                {APPROVAL_LABELS[rec.approval_status]}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {/* Signature Slots */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '48px', gap: '24px', direction: 'rtl' }}>
                {[
                    { title: t('prepared_by'), subtitle: t('secretary') },
                    { title: t('reviewed_by'), subtitle: t('dept_manager') },
                    { title: t('approved_by'), subtitle: t('sector_manager') },
                ].map((slot) => (
                    <div key={slot.title} style={{ flex: 1, textAlign: 'center' }}>
                        <div style={{ borderTop: '1px solid #231E0F', paddingTop: '8px', fontSize: '12px' }}>
                            <strong style={{ display: 'block' }}>{slot.title}</strong>
                            <span style={{ color: '#666' }}>{slot.subtitle}</span>
                            <div style={{ marginTop: '6px', fontSize: '11px', color: '#999' }}>
                                التوقيع: _______________
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div style={{ marginTop: '32px', borderTop: '1px solid #ccc', paddingTop: '10px', fontSize: '10px', color: '#999', textAlign: 'center' }}>
                تم الإنشاء بواسطة TimeSheet Pro · {t('confidential')} · {new Date().getFullYear()}
            </div>
        </div>
    );
}
