import { formatDate } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AgGridAngular } from 'ag-grid-angular';
import { AllCommunityModule, ColDef, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import { ACTIVE_ALERTS } from '../../apis/dashboard.mock';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  imports: [AgGridAngular, FormsModule, MatIcon],
  selector: 'app-alerts',
  styleUrl: './alerts.css',
  templateUrl: './alerts.html',
})
export class Alerts {
  toast = inject(MatSnackBar);

  // Table rows
  alerts = ACTIVE_ALERTS;
  total = ACTIVE_ALERTS.length;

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
      cellRenderer: () => `
        <div class="row-icons">
          <button class="cursor-pointer" aria-label="Acknowledge"><span class="material-symbols-outlined">done_all</span></button>

          <a href="/work-orders/WO-102"><span class="material-symbols-outlined">visibility</span></a>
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

  // Show the toast when the tick icon is clicked
  showToast(cell: any) {
    if (cell.event.target.innerText === 'done_all') {
      this.toast.open('Alert acknowledged successfully', '', {
        duration: 3000,
        horizontalPosition: 'right',
        verticalPosition: 'top',
      });
    }
  }
}
