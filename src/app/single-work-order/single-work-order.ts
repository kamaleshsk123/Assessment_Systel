import { DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  CURRENT_USER,
  MACHINES,
  OrderStatus,
  Priority,
  WORK_ORDERS,
} from '../../apis/dashboard.mock';
import {
  OperationState,
  QualityResult,
  WORK_ORDER_DETAILS,
} from '../../apis/single-work-order.mock';

interface Badge {
  label: string;
  style: string;
}

@Component({
  imports: [DatePipe, MatIcon, NgFor, NgIf, ReactiveFormsModule, RouterLink],
  selector: 'app-single-work-order',
  styleUrl: './single-work-order.css',
  templateUrl: './single-work-order.html',
})
export class SingleWorkOrder {
  toast = inject(MatSnackBar);

  protected readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  protected readonly order = WORK_ORDERS.find((order) => order.id === this.id);
  protected readonly details = WORK_ORDER_DETAILS.find((details) => details.id === this.id);
  protected readonly operator = MACHINES.find((machine) => machine.id === this.order?.machine)
    ?.operator;

  protected readonly statuses: Record<OrderStatus, Badge> = {
    delayed: { label: 'Delayed', style: 'bg-fault/15 text-fault' },
    queued: { label: 'Queued', style: 'bg-idle/15 text-idle' },
    running: { label: 'Running', style: 'bg-running/15 text-running' },
    complete: { label: 'Complete', style: 'bg-muted/15 text-muted' },
  };
  protected readonly priorities: Record<Priority, Badge> = {
    urgent: { label: 'Urgent', style: 'bg-fault/15 text-fault' },
    high: { label: 'High', style: 'bg-amber/15 text-amber' },
    normal: { label: 'Normal', style: 'bg-muted/15 text-muted' },
    low: { label: 'Low', style: 'bg-primary/15 text-primary' },
  };
  protected readonly operationStates: Record<OperationState, Badge> = {
    complete: { label: 'Complete', style: 'bg-running/10 text-running' },
    halted: { label: 'Halted', style: 'bg-fault/10 text-fault' },
    pending: { label: 'Pending', style: 'bg-muted/10 text-muted' },
  };
  protected readonly qualityResults: Record<QualityResult, Badge> = {
    pass: { label: 'Pass', style: 'bg-running/10 text-running' },
    hold: { label: 'Hold', style: 'bg-fault/10 text-fault' },
  };
  protected readonly statusOptions = Object.keys(this.statuses) as OrderStatus[];

  protected readonly form = new FormGroup({
    status: new FormControl(this.order?.status),
    reason: new FormControl('', Validators.required),
    note: new FormControl(''),
  });

  submit() {
    if (this.form.valid) {
      const { status, reason, note } = this.form.value;

      // 1. Change the status
      this.order!.status = status!;

      // 2. Save the reason and the note at the top of Activity History
      this.details!.activities.unshift({
        message: `Status changed to ${this.statuses[status!].label} (${reason})`,
        note: note!,
        at: new Date().toISOString(),
        by: CURRENT_USER.name,
      });

      // 3. Show the toast
      this.toast.open('Reason Updated Successfully', '', {
        duration: 3000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
      });
    } else {
      this.form.markAllAsTouched(); // shows "Reason is required"
    }
  }
}
