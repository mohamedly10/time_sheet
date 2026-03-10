'use client';

import React from 'react';
import Sidebar from '@/features/dashboard/Sidebar';
import { useLanguage } from '@/core/LanguageContext';

interface MainLayoutProps {
    children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
    const { isRtl } = useLanguage();

    return (
        <div className={`min-h-screen bg-[#F9F9F9] flex ${isRtl ? 'flex-row-reverse' : 'flex-row'}`}>
            <Sidebar />
            {/* Main content offset for sidebar width (72 -> 18rem) */}
            <main className={`flex-1 ${isRtl ? 'mr-72' : 'ml-72'} min-h-screen overflow-x-hidden transition-all duration-500`}>
                <div className="p-6 md:p-8 lg:p-12 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
