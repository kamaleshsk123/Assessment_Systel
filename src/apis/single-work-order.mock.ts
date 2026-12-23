import { PlantId } from './dashboard.mock';

export type OperationState = 'complete' | 'halted' | 'pending';
export type QualityResult = 'pass' | 'hold';

export interface Operation {
  id: string;
  process: string;
  machine: string;
  plant: PlantId;
  state: OperationState;
}

export interface QualityCheck {
  name: string;
  sampled: number;
  sampleSize: number;
  checkedAt: string;
  result: QualityResult;
}

export interface Activity {
  message: string;
  note?: string;
  at: string;
  by: string;
}

export interface WorkOrderDetails {
  id: string;
  supervisorNote: string;
  operations: Operation[];
  qualityChecks: QualityCheck[];
  activities: Activity[]; // newest first
}

// Only WO-102 (Chassis) has a details page.
export const WORK_ORDER_DETAILS: WorkOrderDetails[] = [
  {
    id: 'WO-102',
    supervisorNote: "M04 faulted. Layout & clearances check on hold until it's repaired.",
    operations: [
      { id: 'OP-1', process: 'Frame loading', machine: 'M01', plant: 'A', state: 'complete' },
      { id: 'OP-2', process: 'Axle mounting', machine: 'M04', plant: 'A', state: 'halted' },
      {
        id: 'OP-3',
        process: 'Underbody/exhaust fitment',
        machine: 'M03',
        plant: 'B',
        state: 'pending',
      },
      { id: 'OP-4', process: 'Chassis turnover', machine: 'M02', plant: 'A', state: 'pending' },
    ],
    qualityChecks: [
      {
        name: 'Structure & welds',
        sampled: 20,
        sampleSize: 20,
        checkedAt: '2026-12-22T14:47:00+05:30',
        result: 'pass',
      },
      {
        name: 'Frame Alignment & Dimensions',
        sampled: 10,
        sampleSize: 10,
        checkedAt: '2026-12-22T15:20:00+05:30',
        result: 'pass',
      },
      {
        name: 'Mounting Points & Brackets',
        sampled: 10,
        sampleSize: 10,
        checkedAt: '2026-12-22T15:45:00+05:30',
        result: 'pass',
      },
      {
        name: 'Fasteners & Torque Checks',
        sampled: 10,
        sampleSize: 10,
        checkedAt: '2026-12-22T16:10:00+05:30',
        result: 'pass',
      },
      {
        name: 'Layout & clearances',
        sampled: 2,
        sampleSize: 10,
        checkedAt: '2026-12-22T16:40:00+05:30',
        result: 'hold',
      },
    ],
    activities: [
      {
        message: 'Status changed to Delayed (M04 Fault)',
        at: '2026-12-22T16:42:00+05:30',
        by: 'S.Saravanan',
      },
      {
        message: 'Units sampled test completed',
        at: '2026-12-22T16:12:00+05:30',
        by: 'S.Saravanan',
      },
      {
        message: 'Operational test cases triggered',
        at: '2026-12-22T14:35:00+05:30',
        by: 'S.Vadivelu',
      },
    ],
  },
];
