import { User, Department, AttendanceRecord } from './types';

export const MOCK_DEPARTMENTS: Department[] = [
    { id: 'dept-001', name: 'الهندسة', sector_id: 'sector-001' },
    { id: 'dept-002', name: 'المالية', sector_id: 'sector-001' },
    { id: 'dept-003', name: 'الموارد البشرية', sector_id: 'sector-002' },
    { id: 'dept-004', name: 'العمليات', sector_id: 'sector-002' },
];

export const MOCK_USERS: User[] = [
    {
        id: 'user-001',
        name: 'سارة أحمد',
        role: 'secretary',
        department_id: 'dept-001',
    },
    {
        id: 'user-002',
        name: 'خالد حسن',
        role: 'dept_manager',
        department_id: 'dept-001',
    },
    {
        id: 'user-003',
        name: 'عمر ناصر',
        role: 'sector_manager',
        sector_id: 'sector-001',
        departments: [MOCK_DEPARTMENTS[0], MOCK_DEPARTMENTS[1]],
    },
];

export const MOCK_EMPLOYEES = [
    { id: 'emp-001', name: 'علي محمد', department_id: 'dept-001' },
    { id: 'emp-002', name: 'فاطمة الرشيد', department_id: 'dept-001' },
    { id: 'emp-003', name: 'يوسف إبراهيم', department_id: 'dept-001' },
    { id: 'emp-004', name: 'نورا خالد', department_id: 'dept-001' },
    { id: 'emp-005', name: 'حسن سعيد', department_id: 'dept-001' },
    { id: 'emp-006', name: 'منى عبد الله', department_id: 'dept-002' },
    { id: 'emp-007', name: 'طارق المنصوري', department_id: 'dept-002' },
];

// Generate mock attendance records for a set of employees
export function generateMockAttendance(department_id: string): AttendanceRecord[] {
    const employees = MOCK_EMPLOYEES.filter(e => e.department_id === department_id);
    const records: AttendanceRecord[] = [];

    employees.forEach((emp) => {
        const statusOptions: Array<'P' | 'A' | 'V' | 'M'> = ['P', 'P', 'P', 'P', 'A', 'V', 'M'];
        const status = statusOptions[Math.floor(Math.random() * statusOptions.length)];
        // Start all as pending for a cleaner demo of the "Approve All" feature
        const approval = 'pending';

        records.push({
            id: `rec-${emp.id}`,
            employee_id: emp.id,
            employee_name: emp.name,
            date: '2026-03',
            status_code: status,
            ot_150: Math.floor(Math.random() * 20),
            ot_200: Math.floor(Math.random() * 10),
            approval_status: approval,
            department_id,
        });
    });

    return records;
}
