'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/features/auth/AuthContext';
import MainLayout from '@/features/dashboard/MainLayout';
import StatsCards from '@/features/dashboard/StatsCards';
import AttendanceGrid from '@/features/attendance/AttendanceGrid';
import EmployeeSearch from '@/features/attendance/EmployeeSearch';
import PrintView from '@/features/attendance/PrintView';
import { AttendanceRecord, UserRole } from '@/core/types';
import { generateMockAttendance, MOCK_DEPARTMENTS } from '@/core/mockData';
import { getAccountingPeriod, getAvailableMonths, formatPeriodRange } from '@/utils/dateHelpers';
import { useLanguage } from '@/core/LanguageContext';
import { format, isWithinInterval } from 'date-fns';

import DepartmentSwitcher from '@/features/dashboard/DepartmentSwitcher';

interface Employee {
    id: string;
    name: string;
    department_id: string;
}

export default function AttendancePage() {
    const { user } = useAuth();
    const { t } = useLanguage();

    // ─── Shared State ────────────────────────────────────────────────────────
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
    const [activeDeptId, setActiveDeptId] = useState(MOCK_DEPARTMENTS[0].id);
    const [selectedMonthIdx, setSelectedMonthIdx] = useState(0);

    // ─── Records State ───────────────────────────────────────────────────────
    const [allRecords, setAllRecords] = useState<AttendanceRecord[]>(() => {
        // Generate records for all departments to support searching
        return MOCK_DEPARTMENTS.flatMap(dept => generateMockAttendance(dept.id));
    });

    const months = useMemo(() => getAvailableMonths(12), []);
    const activeMonth = months[selectedMonthIdx];
    const period = useMemo(() => {
        return getAccountingPeriod(activeMonth.year, activeMonth.month);
    }, [activeMonth]);

    const activeDept = useMemo(() =>
        MOCK_DEPARTMENTS.find(d => d.id === activeDeptId) || MOCK_DEPARTMENTS[0]
        , [activeDeptId]);

    // ─── Filtering Logic ─────────────────────────────────────────────────────
    const viewMode = selectedEmployee ? 'individual' : 'department';

    const activeRecords = useMemo(() => {
        return allRecords.filter(r => {
            const inPeriod = isWithinInterval(new Date(r.date), {
                start: period.start,
                end: period.end
            });
            if (!inPeriod) return false;

            if (selectedEmployee) {
                return r.employee_id === selectedEmployee.id;
            } else {
                return r.department_id === activeDeptId;
            }
        });
    }, [allRecords, selectedEmployee, activeDeptId, period]);

    // ─── Handlers ─────────────────────────────────────────────────────────────
    const handleUpdate = useCallback(
        (idOrDate: string, field: 'status_code' | 'ot_150' | 'ot_200', value: string | number) => {
            setAllRecords((prev) => prev.map(r => {
                if (viewMode === 'individual') {
                    // idOrDate is the date string
                    if (r.employee_id === selectedEmployee?.id && r.date === idOrDate) {
                        return { ...r, [field]: value };
                    }
                } else {
                    // idOrDate is the record id
                    if (r.id === idOrDate) {
                        return { ...r, [field]: value };
                    }
                }
                return r;
            }));
        },
        [viewMode, selectedEmployee]
    );

    const handleApproveAll = () => {
        setAllRecords(prev => prev.map(r =>
            activeRecords.some(ar => ar.id === r.id)
                ? { ...r, approval_status: 'approved' }
                : r
        ));
    };

    const handleRejectAll = () => {
        setAllRecords(prev => prev.map(r =>
            activeRecords.some(ar => ar.id === r.id)
                ? { ...r, approval_status: 'rejected' }
                : r
        ));
    };

    const handlePrint = useCallback(() => {
        window.print();
    }, []);

    if (!user) return null;

    return (
        <>
            {/* ─── Print-Only View ─────────────────────────────────────────────── */}
            <div className="hidden print:block">
                <PrintView
                    records={activeRecords}
                    departmentName={selectedEmployee ? selectedEmployee.name : activeDept.name}
                    period={period}
                />
            </div>

            {/* ─── Screen View ─────────────────────────────────────────────────── */}
            <div className="print:hidden">
                <MainLayout>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-10"
                    >
                        {/* Title & Search */}
                        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-8">
                            <div className="text-start space-y-4">
                                <motion.h1 layout className="text-5xl font-black text-[#231E0F] tracking-tighter uppercase leading-none">
                                    {t('attendance')}
                                </motion.h1>
                                <p className="text-[12px] font-black text-[#231E0F]/30 uppercase tracking-[0.4em] leading-none">
                                    {t('attendance_description')}
                                </p>
                            </div>

                            <div className="w-full xl:w-[450px]">
                                <EmployeeSearch
                                    onSelect={(emp) => {
                                        setSelectedEmployee(emp ? { id: emp.id, name: emp.name, department_id: emp.department_id } : null);
                                    }}
                                    selectedEmployee={selectedEmployee ? { id: selectedEmployee.id, name: selectedEmployee.name, department_id: selectedEmployee.department_id } : null}
                                />
                            </div>
                        </div>

                        {/* Dash Info */}
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                            <div className="lg:col-span-3">
                                <StatsCards records={activeRecords} />
                            </div>
                            <div className="lg:col-span-1">
                                <AnimatePresence mode="wait">
                                    {viewMode === 'department' && (
                                        <motion.div
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 20 }}
                                        >
                                            <DepartmentSwitcher
                                                activeDepartmentId={activeDeptId}
                                                onSwitch={setActiveDeptId}
                                                departments={MOCK_DEPARTMENTS}
                                            />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Main Grid */}
                        <section className="pb-20">
                            <AttendanceGrid
                                viewMode={viewMode}
                                records={activeRecords}
                                role={user.role}
                                departmentName={activeDept.name}
                                employeeName={selectedEmployee?.name}
                                onUpdate={handleUpdate}
                                onApproveAll={handleApproveAll}
                                onRejectAll={handleRejectAll}
                                onPrint={handlePrint}
                                selectedMonthIdx={selectedMonthIdx}
                                onMonthChange={setSelectedMonthIdx}
                                onViewIndividual={(empId) => {
                                    const emp = allRecords.find(r => r.employee_id === empId);
                                    if (emp) setSelectedEmployee({ id: emp.employee_id, name: emp.employee_name, department_id: emp.department_id });
                                }}
                                onBack={() => setSelectedEmployee(null)}
                            />
                        </section>
                    </motion.div>
                </MainLayout>
            </div>
        </>
    );
}
