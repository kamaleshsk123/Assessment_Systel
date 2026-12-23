export type PlantId = 'A' | 'B';
export type ShiftId = 'A' | 'B' | 'C';
export type MachineStatus = 'running' | 'idle' | 'maintenance' | 'fault' | 'complete';
export type OrderStatus = 'running' | 'delayed' | 'queued' | 'complete';
export type Priority = 'urgent' | 'high' | 'normal' | 'low';
export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface Shift {
  id: ShiftId;
  label: string;
}

export interface ProductionRecord {
  date: string;
  shift: ShiftId;
  plant: PlantId;
  planned: number;
  completed: number; // includes rejected units
  rejected: number;
}

export interface DailyOutput {
  date: string;
  planned: number;
  actual: number; // includes rejected units
  rejected: number;
}

export interface Machine {
  id: string;
  plant: PlantId;
  status: MachineStatus;
  operator: string | null;
}

export interface WorkOrderSummary {
  id: string;
  product: string;
  plant: PlantId;
  machine: string;
  completed: number;
  quantity: number;
  priority: Priority;
  status: OrderStatus;
  dueAt: string;
}

export interface ActiveAlert {
  title: string;
  severity: AlertSeverity;
  machine: string;
  workOrder: string | null;
  plant: PlantId;
  raisedAt: string;
  timeAgo: string;
  acknowledged: boolean;
}

export const CURRENT_USER = {
  name: 'Shift Supervisor',
  initials: 'S',
  shift: 'B' as ShiftId,
};

export const SHIFTS: Shift[] = [
  { id: 'A', label: 'Shift A (06:00 AM - 02:00 PM)' },
  { id: 'B', label: 'Shift B (02:00 PM - 10:00 PM)' },
  { id: 'C', label: 'Shift C (10:00 PM - 06:00 AM)' },
];

// Shift B on 22 Dec is the brief's sample data: A 500/380/12, B 300/240/5.
// Shift C on 22 Dec has not started yet, so it has no records (empty state).
export const PRODUCTION: ProductionRecord[] = [
  { date: '2026-12-15', shift: 'A', plant: 'A', planned: 500, completed: 438, rejected: 6 },
  { date: '2026-12-15', shift: 'A', plant: 'B', planned: 300, completed: 279, rejected: 3 },
  { date: '2026-12-15', shift: 'B', plant: 'A', planned: 500, completed: 456, rejected: 9 },
  { date: '2026-12-15', shift: 'B', plant: 'B', planned: 300, completed: 249, rejected: 6 },
  { date: '2026-12-15', shift: 'C', plant: 'A', planned: 500, completed: 413, rejected: 9 },
  { date: '2026-12-15', shift: 'C', plant: 'B', planned: 300, completed: 250, rejected: 3 },
  { date: '2026-12-16', shift: 'A', plant: 'A', planned: 500, completed: 446, rejected: 14 },
  { date: '2026-12-16', shift: 'A', plant: 'B', planned: 300, completed: 252, rejected: 4 },
  { date: '2026-12-16', shift: 'B', plant: 'A', planned: 500, completed: 463, rejected: 16 },
  { date: '2026-12-16', shift: 'B', plant: 'B', planned: 300, completed: 275, rejected: 5 },
  { date: '2026-12-16', shift: 'C', plant: 'A', planned: 500, completed: 493, rejected: 6 },
  { date: '2026-12-16', shift: 'C', plant: 'B', planned: 300, completed: 290, rejected: 5 },
  { date: '2026-12-17', shift: 'A', plant: 'A', planned: 500, completed: 422, rejected: 5 },
  { date: '2026-12-17', shift: 'A', plant: 'B', planned: 300, completed: 262, rejected: 8 },
  { date: '2026-12-17', shift: 'B', plant: 'A', planned: 500, completed: 425, rejected: 10 },
  { date: '2026-12-17', shift: 'B', plant: 'B', planned: 300, completed: 279, rejected: 5 },
  { date: '2026-12-17', shift: 'C', plant: 'A', planned: 500, completed: 457, rejected: 5 },
  { date: '2026-12-17', shift: 'C', plant: 'B', planned: 300, completed: 249, rejected: 4 },
  { date: '2026-12-18', shift: 'A', plant: 'A', planned: 500, completed: 468, rejected: 10 },
  { date: '2026-12-18', shift: 'A', plant: 'B', planned: 300, completed: 262, rejected: 6 },
  { date: '2026-12-18', shift: 'B', plant: 'A', planned: 500, completed: 449, rejected: 8 },
  { date: '2026-12-18', shift: 'B', plant: 'B', planned: 300, completed: 287, rejected: 8 },
  { date: '2026-12-18', shift: 'C', plant: 'A', planned: 500, completed: 431, rejected: 10 },
  { date: '2026-12-18', shift: 'C', plant: 'B', planned: 300, completed: 273, rejected: 9 },
  { date: '2026-12-19', shift: 'A', plant: 'A', planned: 500, completed: 472, rejected: 8 },
  { date: '2026-12-19', shift: 'A', plant: 'B', planned: 300, completed: 296, rejected: 4 },
  { date: '2026-12-19', shift: 'B', plant: 'A', planned: 500, completed: 446, rejected: 13 },
  { date: '2026-12-19', shift: 'B', plant: 'B', planned: 300, completed: 254, rejected: 6 },
  { date: '2026-12-19', shift: 'C', plant: 'A', planned: 500, completed: 413, rejected: 11 },
  { date: '2026-12-19', shift: 'C', plant: 'B', planned: 300, completed: 285, rejected: 7 },
  { date: '2026-12-20', shift: 'A', plant: 'A', planned: 500, completed: 484, rejected: 9 },
  { date: '2026-12-20', shift: 'A', plant: 'B', planned: 300, completed: 281, rejected: 7 },
  { date: '2026-12-20', shift: 'B', plant: 'A', planned: 500, completed: 459, rejected: 10 },
  { date: '2026-12-20', shift: 'B', plant: 'B', planned: 300, completed: 289, rejected: 10 },
  { date: '2026-12-20', shift: 'C', plant: 'A', planned: 500, completed: 450, rejected: 12 },
  { date: '2026-12-20', shift: 'C', plant: 'B', planned: 300, completed: 249, rejected: 7 },
  { date: '2026-12-21', shift: 'A', plant: 'A', planned: 500, completed: 465, rejected: 16 },
  { date: '2026-12-21', shift: 'A', plant: 'B', planned: 300, completed: 288, rejected: 5 },
  { date: '2026-12-21', shift: 'B', plant: 'A', planned: 500, completed: 443, rejected: 12 },
  { date: '2026-12-21', shift: 'B', plant: 'B', planned: 300, completed: 247, rejected: 5 },
  { date: '2026-12-21', shift: 'C', plant: 'A', planned: 500, completed: 424, rejected: 5 },
  { date: '2026-12-21', shift: 'C', plant: 'B', planned: 300, completed: 249, rejected: 7 },
  { date: '2026-12-22', shift: 'A', plant: 'A', planned: 500, completed: 421, rejected: 7 },
  { date: '2026-12-22', shift: 'A', plant: 'B', planned: 300, completed: 266, rejected: 8 },
  { date: '2026-12-22', shift: 'B', plant: 'A', planned: 500, completed: 380, rejected: 12 },
  { date: '2026-12-22', shift: 'B', plant: 'B', planned: 300, completed: 240, rejected: 5 },
];

// Daily chart values, read from the bars in the dashboard design (nearest 10 units).
// They cover all plants together and are not calculated from PRODUCTION.
export const DAILY_OUTPUT: DailyOutput[] = [
  { date: '2026-12-15', planned: 850, actual: 770, rejected: 30 },
  { date: '2026-12-16', planned: 850, actual: 830, rejected: 30 },
  { date: '2026-12-17', planned: 850, actual: 670, rejected: 40 },
  { date: '2026-12-18', planned: 850, actual: 670, rejected: 30 },
  { date: '2026-12-19', planned: 850, actual: 480, rejected: 40 },
  { date: '2026-12-20', planned: 850, actual: 620, rejected: 20 },
  { date: '2026-12-21', planned: 850, actual: 670, rejected: 20 },
  { date: '2026-12-22', planned: 850, actual: 640, rejected: 40 },
];

export const MACHINES: Machine[] = [
  {
    id: 'M01',
    plant: 'A',
    status: 'running',
    operator: 'R.Karthik',
  },
  {
    id: 'M02',
    plant: 'A',
    status: 'complete',
    operator: 'M.Priya',
  },
  {
    id: 'M03',
    plant: 'B',
    status: 'idle',
    operator: 'K.Arun',
  },
  {
    id: 'M04',
    plant: 'A',
    status: 'fault',
    operator: 'S.Saravanan',
  },
  {
    id: 'M05',
    plant: 'B',
    status: 'maintenance',
    operator: null,
  },
  {
    id: 'M06',
    plant: 'B',
    status: 'running',
    operator: 'S.Vadivelu',
  },
];

export const WORK_ORDERS: WorkOrderSummary[] = [
  {
    id: 'WO-101',
    product: 'Control Panel',
    plant: 'A',
    machine: 'M01',
    completed: 80,
    quantity: 100,
    priority: 'high',
    status: 'running',
    dueAt: '2026-12-23T06:00:00+05:30',
  },
  {
    id: 'WO-102',
    product: 'Chassis',
    plant: 'A',
    machine: 'M04',
    completed: 20,
    quantity: 80,
    priority: 'urgent',
    status: 'delayed',
    dueAt: '2026-12-22T16:00:00+05:30',
  },
  {
    id: 'WO-103',
    product: 'Power Module',
    plant: 'B',
    machine: 'M03',
    completed: 0,
    quantity: 60,
    priority: 'normal',
    status: 'queued',
    dueAt: '2026-12-23T20:00:00+05:30',
  },
  {
    id: 'WO-104',
    product: 'Rack Assembly',
    plant: 'A',
    machine: 'M02',
    completed: 50,
    quantity: 50,
    priority: 'normal',
    status: 'complete',
    dueAt: '2026-12-22T19:00:00+05:30',
  },
];

export const ACTIVE_ALERTS: ActiveAlert[] = [
  {
    title: 'Machine Fault Detected',
    severity: 'critical',
    machine: 'M04',
    workOrder: 'WO-102',
    plant: 'A',
    raisedAt: '2026-12-22T16:40:00+05:30',
    timeAgo: '3 hours ago',
    acknowledged: false,
  },
  {
    title: 'Issue found in operational test',
    severity: 'warning',
    machine: 'M04',
    workOrder: 'WO-102',
    plant: 'A',
    raisedAt: '2026-12-22T14:38:00+05:30',
    timeAgo: '5 hours ago',
    acknowledged: false,
  },
];
