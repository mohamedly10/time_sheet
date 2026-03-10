'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'ar';

interface LanguageContextType {
    language: Language;
    isRtl: boolean;
    t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
    ar: {
        // Auth
        login_title: 'تسجيل الدخول إلى حسابك',
        email_label: 'البريد الإلكتروني',
        password_label: 'كلمة المرور',
        sign_in: 'تسجيل الدخول',
        quick_demo: 'وصول تجريبي سريع',
        secretary: 'سكرتيرة',
        dept_manager: 'مدير قسم',
        sector_manager: 'مدير قطاع',
        enterprise_edition: 'نسخة المؤسسات',
        // Sidebar
        dashboard: 'لوحة القيادة',
        attendance: 'الحضور',
        employees: 'الموظفين',
        approvals: 'الاعتمادات',
        sign_out: 'تسجيل الخروج',
        attendance_description: 'نظام إدارة الوقت والحضور الذكي للمؤسسات',
        sector_overview: 'نظرة عامة على القطاع',
        // Header/Stats
        total_employees: 'إجمالي الموظفين',
        approved: 'معتمد',
        pending: 'قيد الانتظار',
        rejected: 'مرفوض',
        accounting_period: 'الفترة المحاسبية',
        // Grid
        employee: 'الموظف',
        status: 'الحالة',
        ot_150: 'إضافي 150%',
        ot_200: 'إضافي 200%',
        approval_status: 'حالة الاعتماد',
        actions: 'إجراءات',
        approve_all: 'اعتماد القسم بالكامل',
        reject_all: 'رفض القسم بالكامل',
        print: 'طباعة',
        no_records: 'لم يتم العثور على سجلات حضور.',
        search_placeholder: 'بحث عن موظف...',
        total_summary: 'ملخص القسم',
        total_ot_150: 'إجمالي إضافي 150%',
        total_ot_200: 'إجمالي إضافي 200%',
        hours: 'ساعة',
        // Status Codes
        Present: 'حاضر',
        Absent: 'غائب',
        Vacation: 'إجازة',
        Mission: 'مأمورية',
        Holiday: 'عطلة',
        // Date Helpers
        period: 'الفترة',
        department: 'القسم',
        day: 'اليوم',
        select_employee: 'اختر موظفاً',
        active_profile: 'الملف الشخصي النشط',
        find_employee_label: 'ابحث عن موظف لبدء عرض السجل الفردي',
        // Print
        attendance_report: 'كشف الحضور والانصراف',
        official_report: 'تقرير القسم الرسمي',
        prepared_by: 'أعد بواسطة',
        reviewed_by: 'راجع بواسطة',
        approved_by: 'اعتمد بواسطة',
        date: 'التاريخ',
        confidential: 'سري',
        signature: 'التوقيع',
    },
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
    const language: Language = 'ar';
    const isRtl = true;

    useEffect(() => {
        document.documentElement.dir = 'rtl';
        document.documentElement.lang = 'ar';
        // Anti-Gravity Global Scrollbar & Font Optimization
        const style = document.createElement('style');
        style.innerHTML = `
      ::-webkit-scrollbar { width: 6px; height: 6px; }
      ::-webkit-scrollbar-track { background: transparent; }
      ::-webkit-scrollbar-thumb { background: rgba(35, 30, 15, 0.1); border-radius: 20px; }
      ::-webkit-scrollbar-thumb:hover { background: rgba(35, 30, 15, 0.2); }
      * { scroll-behavior: smooth; }
      body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
    `;
        document.head.appendChild(style);
    }, []);

    const t = (key: string) => {
        return translations[language][key] || key;
    };

    return (
        <LanguageContext.Provider value={{ language, isRtl, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) throw new Error('useLanguage must be used within LanguageProvider');
    return context;
}
