import { formatDate, NgFor, NgIf } from '@angular/common';
import { afterNextRender, Component, computed, inject, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import {
  CellStyleModule,
  ClientSideRowModelModule,
  ColDef,
  GetRowIdParams,
  ICellRendererParams,
  LocaleModule,
  ModelUpdatedEvent,
  ModuleRegistry,
  PaginationModule,
  QuickFilterModule,
  RowApiModule,
  themeQuartz,
} from 'ag-grid-community';
import { OrderStatus, Priority, WORK_ORDERS, WorkOrderSummary } from '../../apis/dashboard.mock';

ModuleRegistry.registerModules([
  CellStyleModule,
  ClientSideRowModelModule,
  LocaleModule,
  PaginationModule,
  QuickFilterModule,
  RowApiModule,
]);

@Component({
  imports: [NgFor, NgIf, AgGridAngular, MatIcon],
  selector: 'app-work-order',
  styleUrl: './work-order.css',
  templateUrl: './work-order.html',
  host: { class: 'block h-full' },
})
export class WorkOrder {
  private readonly router = inject(Router);

  // Listed in the order they should appear in the table: most urgent first
  private readonly statusStyles: Record<
    OrderStatus,
    { label: string; badge: string; progress: string }
  > = {
    delayed: { label: 'Delayed', badge: 'bg-fault/10 text-fault', progress: 'bg-fault' },
    queued: { label: 'Queued', badge: 'bg-idle/10 text-idle', progress: 'bg-idle' },
    running: { label: 'Running', badge: 'bg-running/10 text-running', progress: 'bg-running' },
    complete: { label: 'Complete', badge: 'bg-primary/10 text-primary', progress: 'bg-primary' },
  };
  private readonly priorityStyles: Record<Priority, { label: string; badge: string }> = {
    urgent: { label: 'Urgent', badge: 'bg-fault/10 text-fault' },
    high: { label: 'High', badge: 'bg-amber/10 text-amber' },
    normal: { label: 'Normal', badge: 'bg-muted/10 text-muted' },
    low: { label: 'Low', badge: 'bg-primary/10 text-primary' },
  };
  private readonly statusOrder = Object.keys(this.statusStyles) as OrderStatus[];
  private readonly priorityOrder = Object.keys(this.priorityStyles) as Priority[];

  // Filters
  protected readonly status = signal<OrderStatus | 'all'>('all');
  protected readonly priority = signal<Priority | 'all'>('all');
  protected readonly search = signal('');

  protected readonly statusOptions = this.statusOrder.map((id) => ({
    id,
    label: this.statusStyles[id].label,
  }));
  protected readonly priorityOptions = this.priorityOrder.map((id) => ({
    id,
    label: this.priorityStyles[id].label,
  }));

  protected readonly orders = computed(() => {
    const status = this.status();
    const priority = this.priority();

    return WORK_ORDERS.filter(
      (order) =>
        (status === 'all' || order.status === status) &&
        (priority === 'all' || order.priority === priority),
    ).sort((a, b) => this.compareStatus(a.status, b.status));
  });

  // Orders left after the filters above and the grid's quick filter (search)
  protected readonly totalOrders = signal(WORK_ORDERS.length);

  // Grid
  protected readonly gridTheme = themeQuartz.withParams({
    fontFamily: 'inherit',
    fontSize: 15,
    foregroundColor: '#000000',
    headerBackgroundColor: '#f5f7fa',
    headerFontWeight: 600,
    headerHeight: 57,
    headerRowBorder: { width: 2, color: '#e2e8f0' },
    rowHeight: 57,
    rowBorder: { width: 2, color: '#e2e8f0' },
    wrapperBorder: { width: 1, color: '#e2e8f0' },
    footerRowBorder: { width: 2, color: '#e2e8f0' },
    wrapperBorderRadius: 0,
    paginationPanelHeight: 57,
    cellHorizontalPadding: 12,
  });
  protected readonly gridText = {
    pageSizeSelectorLabel: 'Records per page:',
    noRowsToShow: 'No work orders in this filter',
    noMatchingRows: 'No work orders in this filter',
  };
  protected readonly defaultColumn: ColDef<WorkOrderSummary> = {
    resizable: false,
    suppressMovable: true,
  };
  protected readonly columns: ColDef<WorkOrderSummary>[] = [
    {
      field: 'id',
      headerName: 'Order',
      flex: 1.2,
      minWidth: 115,
      headerClass: 'pl-6!',
      cellClass: 'pl-6!',
      cellRenderer: (params: ICellRendererParams<WorkOrderSummary>) =>
        this.orderLink(params.data!, params.data!.id, 'font-semibold'),
    },
    { field: 'product', headerName: 'Product', flex: 1.45, minWidth: 140 },
    {
      colId: 'progress',
      headerName: 'Progress',
      flex: 1.6,
      minWidth: 140,
      valueGetter: ({ data }) => (data?.quantity ? data.completed / data.quantity : 0),
      getQuickFilterText: ({ data }) => `${data.completed} / ${data.quantity}`,
      cellRenderer: (params: ICellRendererParams<WorkOrderSummary, number>) => {
        const order = params.data!;
        const percent = Math.min(100, params.value! * 100);
        return `
          <div class="flex h-full w-[113px] flex-col justify-center gap-0.5 leading-[18px] text-muted">
            <span>${order.completed} / ${order.quantity}</span>
            <span class="h-[5px] overflow-hidden rounded-full bg-border">
              <span class="block h-full rounded-full ${this.statusStyles[order.status].progress}" style="width: ${percent}%"></span>
            </span>
          </div>`;
      },
    },
    {
      field: 'priority',
      headerName: 'Priority',
      flex: 1.25,
      minWidth: 105,
      comparator: (a: Priority, b: Priority) =>
        this.priorityOrder.indexOf(a) - this.priorityOrder.indexOf(b),
      cellRenderer: (params: ICellRendererParams<WorkOrderSummary, Priority>) =>
        this.badge(this.priorityStyles[params.value!]),
    },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1.25,
      minWidth: 105,
      comparator: (a: OrderStatus, b: OrderStatus) => this.compareStatus(a, b),
      cellRenderer: (params: ICellRendererParams<WorkOrderSummary, OrderStatus>) =>
        this.badge(this.statusStyles[params.value!]),
    },
    {
      field: 'dueAt',
      headerName: 'Due Date',
      flex: 2.1,
      minWidth: 195,
      valueFormatter: ({ value }) => this.dueDate(value),
      getQuickFilterText: ({ value }) => this.dueDate(value),
    },
    {
      colId: 'location',
      headerName: 'Plant / Machine',
      flex: 1.55,
      minWidth: 150,
      valueGetter: ({ data }) => (data ? this.location(data) : ''),
    },
    {
      colId: 'action',
      headerName: 'Action',
      flex: 1,
      minWidth: 90,
      sortable: false,
      cellRenderer: (params: ICellRendererParams<WorkOrderSummary>) =>
        this.orderLink(params.data!, params.data!.status === 'delayed' ? 'Update' : 'View'),
    },
  ];
  protected readonly getOrderId = (params: GetRowIdParams<WorkOrderSummary>) => params.data.id;

  // The grid needs a real browser, so it is skipped during prerendering
  protected readonly isBrowser = signal(false);

  constructor() {
    afterNextRender(() => this.isBrowser.set(true));
  }

  protected selectStatus(event: Event): void {
    this.status.set((event.target as HTMLSelectElement).value as OrderStatus | 'all');
  }

  protected selectPriority(event: Event): void {
    this.priority.set((event.target as HTMLSelectElement).value as Priority | 'all');
  }

  protected updateSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected updateTotal(event: ModelUpdatedEvent<WorkOrderSummary>): void {
    this.totalOrders.set(event.api.getDisplayedRowCount());
  }

  // Opens a work order link (click, or Enter on its cell) without reloading the app
  protected openOrder(event: MouseEvent | KeyboardEvent): void {
    const target = event.target as HTMLElement;
    const link =
      event.type === 'click'
        ? target.closest('a')
        : target.matches('.ag-cell') && target.querySelector('a');
    const opensNewTab = event.ctrlKey || event.metaKey || event.shiftKey;

    if (link && !opensNewTab) {
      event.preventDefault();
      this.router.navigateByUrl(link.getAttribute('href')!);
    }
  }

  // Always shown in plant time (IST), whatever the viewer's time zone is
  private dueDate(dueAt: string): string {
    return formatDate(dueAt, 'yyyy-MM-dd hh:mm a', 'en-US', '+0530');
  }

  private location(order: WorkOrderSummary): string {
    return `Plant ${order.plant} (${order.machine})`;
  }

  private compareStatus(a: OrderStatus, b: OrderStatus): number {
    return this.statusOrder.indexOf(a) - this.statusOrder.indexOf(b);
  }

  private badge(style: { label: string; badge: string }): string {
    return `<span class="inline-flex h-[25px] w-[75px] items-center justify-center rounded-full text-xs font-medium ${style.badge}">${style.label}</span>`;
  }

  private orderLink(order: WorkOrderSummary, text: string, extraClass = ''): string {
    return `<a href="/work-orders/${order.id}" tabindex="-1" class="text-primary hover:underline ${extraClass}">${text}</a>`;
  }
}
