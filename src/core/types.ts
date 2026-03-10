// ─── User Roles ───────────────────────────────────────────────────────────────
export type UserRole = 'secretary' | 'dept_manager' | 'sector_manager';

// ─── User ────────────────────────────────────────────────────────────────────
export interface User {
    id: string;
    name: string;
    role: UserRole;
    department_id?: string;   // secretary & dept_manager
    sector_id?: string;       // sector_manager
    departments?: Department[]; // sector_manager's list of departments
}

// ─── Department / Sector ─────────────────────────────────────────────────────
export interface Department {
    id: string;
    name: string;
    sector_id: string;
}

export interface Sector {
    id: string;
    name: string;
    departments: Department[];
}

// ─── Attendance ───────────────────────────────────────────────────────────────
export type StatusCode = 'P' | 'A' | 'V' | 'M' | 'H';

export interface AttendanceRecord {
    id: string;
    employee_id: string;
    employee_name: string;
    date: string; // ISO "YYYY-MM-DD"
    status_code: StatusCode;
    ot_150: number; // Normal OT hours
    ot_200: number; // Holiday OT hours
    approval_status: 'pending' | 'approved' | 'rejected';
    department_id: string;
}

// ─── Accounting Period ────────────────────────────────────────────────────────
export interface AccountingPeriod {
    label: string;       // e.g. "February 2026"
    start: Date;         // 15th of previous month
    end: Date;           // 16th of selected month
}
