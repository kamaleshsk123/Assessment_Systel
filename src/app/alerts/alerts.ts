import { A11yModule } from '@angular/cdk/a11y';
import { formatDate, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { AllCommunityModule, ColDef, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import { ACTIVE_ALERTS } from '../../apis/dashboard.mock';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  imports: [A11yModule, AgGridAngular, FormsModule, MatIcon, NgIf],
  selector: 'app-alerts',
  styleUrl: './alerts.css',
  templateUrl: './alerts.html',
})
export class Alerts {
  toast = inject(MatSnackBar);
  router = inject(Router);

  // Table rows
  alerts = ACTIVE_ALERTS;
  total = ACTIVE_ALERTS.filter((alert) => !alert.acknowledged).length;

  // The alert in the confirmation box. When it is null, the box is closed
  selectedAlert: any = null;

  // Filters
  severity = '';
  status = '';
  plant = '';

  // Table columns
  columns: ColDef[] = [
    {
      field: 'workOrder',
      headerName: 'Order',
      cellClass: 'text-primary! font-semibold',
      pinned: 'left',
      width: 110,
    },
    { field: 'machine', headerName: 'Machine' },
    { field: 'title', headerName: 'Name', minWidth: 260 },
    {
      field: 'severity',
      headerName: 'Severity',
      cellRenderer: (row: any) => `<span class="tag ${row.value}">${row.value}</span>`,
    },
    {
      field: 'raisedAt',
      headerName: 'Time',
      minWidth: 200,
      valueFormatter: (row) => formatDate(row.value, 'yyyy-MM-dd hh:mm a', 'en-US', '+0530'),
    },
    {
      headerName: 'Plant / Machine',
      minWidth: 150,
      valueGetter: (row) => `Plant ${row.data.plant} (${row.data.machine})`,
      getQuickFilterText: (row) => `Plant${row.data.plant}`,
    },
    {
      headerName: '',
      sortable: false,
      cellRenderer: (row: any) => `
        <div class="row-icons ${row.data.acknowledged ? 'acknowledged' : ''}">
          <button aria-label="Acknowledge"><span class="material-symbols-outlined">done_all</span></button>
          <button aria-label="View work order"><span class="material-symbols-outlined">visibility</span></button>
        </div>`,
      getQuickFilterText: (row) => (row.data.acknowledged ? 'acknowledged' : 'active'),
    },
  ];

  // Column width
  defaultColumn: ColDef = { flex: 1, minWidth: 100, resizable: false, suppressMovable: true };

  // Table text
  gridText = {
    pageSizeSelectorLabel: 'Records per page:',
    noMatchingRows: 'No alerts in this filter',
  };

  // Table design
  gridTheme = themeQuartz.withParams({
    fontFamily: 'inherit',
    fontSize: 15,
    foregroundColor: '#000000',
    headerBackgroundColor: '#f5f7fa',
    headerFontWeight: 600,
    headerHeight: 57,
    rowHeight: 57,
    rowBorder: { width: 2, color: '#e2e8f0' },
    rowHoverColor: '#d9edf8',
    wrapperBorder: { width: 1, color: '#e2e8f0' },
    wrapperBorderRadius: 0,
    paginationPanelHeight: 57,
  });

  // Runs when an icon in the table is clicked
  clickIcon(cell: any) {
    const icon = cell.event.target.innerText;

    if (icon === 'done_all' && !cell.data.acknowledged) {
      this.selectedAlert = cell.data; // open the confirmation box
    }
    if (icon === 'visibility') {
      this.router.navigate(['/work-orders', cell.data.workOrder]);
    }
  }

  // Runs when "Yes, Acknowledge" is clicked
  acknowledge() {
    this.selectedAlert.acknowledged = true;
    this.selectedAlert = null; // close the confirmation box
    this.alerts = [...ACTIVE_ALERTS]; // refresh the table
    this.total = this.total - 1;

    this.toast.open('Alert acknowledged successfully', '', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });
  }
}
