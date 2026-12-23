import { formatDate } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import { AllCommunityModule, ColDef, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import { WORK_ORDERS } from '../../apis/dashboard.mock';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  imports: [AgGridAngular, FormsModule, MatIcon],
  selector: 'app-work-order',
  styleUrl: './work-order.css',
  templateUrl: './work-order.html',
})
export class WorkOrder {
  router = inject(Router);

  // Table rows
  orders = WORK_ORDERS;
  total = WORK_ORDERS.length;

  // Filters
  status = '';
  priority = '';
  search = '';

  // Table columns
  columns: ColDef[] = [
    {
      field: 'id',
      headerName: 'Order',
      cellClass: 'text-primary! font-semibold',
      pinned: 'left',
      width: 110,
    },
    { field: 'product', headerName: 'Product', minWidth: 150 },
    {
      field: 'completed',
      headerName: 'Progress',
      cellRenderer: (row: any) => `
        <div class="progress">
          ${row.data.completed} / ${row.data.quantity}
          <progress class="${row.data.status}" value="${row.data.completed}" max="${row.data.quantity}"></progress>
        </div>`,
    },
    {
      field: 'priority',
      headerName: 'Priority',
      cellRenderer: (row: any) => `<span class="tag ${row.value}">${row.value}</span>`,
    },
    {
      field: 'status',
      headerName: 'Status',
      cellRenderer: (row: any) => `<span class="tag ${row.value}">${row.value}</span>`,
    },
    {
      field: 'dueAt',
      headerName: 'Due Date',
      minWidth: 200,
      valueFormatter: (row) => formatDate(row.value, 'yyyy-MM-dd hh:mm a', 'en-US', '+0530'),
    },
    {
      headerName: 'Plant / Machine',
      minWidth: 150,
      valueGetter: (row) => `Plant ${row.data.plant} (${row.data.machine})`,
    },
    {
      headerName: 'Action',
      cellClass: 'text-primary!',
      valueGetter: (row) => (row.data.status === 'delayed' ? 'Update' : 'View'),
    },
  ];

  // All columns share the width equally
  defaultColumn: ColDef = { flex: 1, minWidth: 120, resizable: false, suppressMovable: true };

  // Table text
  gridText = {
    pageSizeSelectorLabel: 'Records per page:',
    noMatchingRows: 'No work orders in this filter',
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
    wrapperBorder: { width: 1, color: '#e2e8f0' },
    wrapperBorderRadius: 0,
    paginationPanelHeight: 57,
  });
}
