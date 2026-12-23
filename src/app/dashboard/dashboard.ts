import { formatDate, NgFor, NgIf } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import {
  CellClickedEvent,
  CellKeyDownEvent,
  CellStyleModule,
  ClientSideRowModelModule,
  ColDef,
  FullWidthCellKeyDownEvent,
  GetRowIdParams,
  ICellRendererParams,
  ModuleRegistry,
  RowClassRules,
  RowStyleModule,
  themeQuartz,
} from 'ag-grid-community';
import ApexCharts, { ApexOptions } from 'apexcharts';
import {
  ACTIVE_ALERTS,
  ActiveAlert,
  DAILY_OUTPUT,
  DEFAULT_FILTERS,
  Machine,
  MACHINES,
  MachineStatus,
  NOW,
  PLANTS,
  PlantId,
  PRODUCTION,
  ProductionRecord,
  SHIFTS,
  ShiftId,
  WORK_ORDERS,
} from '../../apis/dashboard.mock';
import { DashboardCard } from './dashboard-card/dashboard-card';

ModuleRegistry.registerModules([CellStyleModule, ClientSideRowModelModule, RowStyleModule]);

type PlantFilter = PlantId | 'all';

const HOUR_IN_MS = 60 * 60 * 1000;

@Component({
  imports: [
    NgFor,
    NgIf,
    AgGridAngular,
    DashboardCard,
    MatIcon,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    RouterLink,
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  // Filters
  protected readonly plant = signal<PlantFilter>(DEFAULT_FILTERS.plant);
  protected readonly shift = signal<ShiftId>(DEFAULT_FILTERS.shift);
  protected readonly date = signal(DEFAULT_FILTERS.date);

  protected readonly today = NOW.slice(0, 10);
  protected readonly plantOptions: { id: PlantFilter; name: string }[] = [
    { id: 'all', name: 'All Plants' },
    ...PLANTS,
  ];
  protected readonly shiftOptions = SHIFTS;
  protected readonly dateOptions = [...new Set(PRODUCTION.map((record) => record.date))]
    .sort()
    .reverse();

  protected readonly statusStyles: Record<
    MachineStatus,
    { name: string; badge: string; color: string; badgeColor: string }
  > = {
    running: {
      name: 'Running Machines',
      badge: 'Running',
      color: 'bg-running',
      badgeColor: 'bg-running/10 text-running',
    },
    idle: {
      name: 'Queued',
      badge: 'Queued',
      color: 'bg-idle',
      badgeColor: 'bg-idle/10 text-idle',
    },
    maintenance: {
      name: 'Maintenance',
      badge: 'Maint.',
      color: 'bg-maintenance',
      badgeColor: 'bg-amber/10 text-amber',
    },
    fault: {
      name: 'Delayed',
      badge: 'Delayed',
      color: 'bg-fault',
      badgeColor: 'bg-fault/10 text-fault',
    },
    complete: {
      name: 'Completed',
      badge: 'Complete',
      color: 'bg-primary',
      badgeColor: 'bg-primary/10 text-primary',
    },
  };

  // Live data: follows the plant filter only
  protected readonly alarms = computed(() =>
    this.filterByPlant(ACTIVE_ALERTS)
      .filter((alert) => !alert.acknowledged)
      .map((alert) => ({
        id: alert.id,
        label: this.alarmLabel(alert),
        raised: this.timeAgo(alert.raisedAt),
      })),
  );

  protected readonly machines = computed(() => this.filterByPlant(MACHINES));

  protected readonly machineCounts = computed(() =>
    (Object.keys(this.statusStyles) as MachineStatus[]).map((status) => ({
      status,
      count: this.machines().filter((machine) => machine.status === status).length,
    })),
  );

  protected readonly machineHeading = computed(() => {
    const plant = this.plant();
    const range =
      plant === 'all'
        ? `${MACHINES[0].id} - ${MACHINES[MACHINES.length - 1].id}`
        : `Plant ${plant}`;
    return `Machine Status (${range})`;
  });

  protected readonly workOrders = computed(() => {
    const orders = this.filterByPlant(WORK_ORDERS);
    const active = orders.filter((order) => order.status !== 'complete');
    return {
      active: active.length,
      activeIds: active.map((order) => order.id).join(', '),
      complete: orders.length - active.length,
    };
  });

  protected readonly overdue = computed(() => {
    const orders = this.filterByPlant(WORK_ORDERS).filter(
      (order) =>
        order.status === 'delayed' ||
        (order.status !== 'complete' && Date.parse(order.dueAt) < Date.parse(NOW)),
    );
    return {
      count: orders.length,
      faults: MACHINES.filter(
        (machine) =>
          machine.status === 'fault' && orders.some((order) => order.machine === machine.id),
      )
        .map((machine) => `${machine.id} Fault`)
        .join(', '),
      details: orders
        .map((order) => `${order.id} (${order.completed}/${order.quantity} units)`)
        .join(', '),
    };
  });

  // Production data: follows the plant, shift and date filters
  protected readonly output = computed(() => {
    const records = this.filterByPlant(PRODUCTION).filter(
      (record) => record.date === this.date() && record.shift === this.shift(),
    );
    const total = this.sum(records);
    return {
      ...total,
      hasData: records.length > 0,
      actualPercent: total.planned ? ((total.actual / total.planned) * 100).toFixed(1) : '0.0',
      rejectionRate: total.actual ? ((total.rejected / total.actual) * 100).toFixed(2) : '0.00',
      rejectedByPlant: records.map((record) => `${record.plant}:${record.rejected}`).join(' · '),
      plants: records,
    };
  });

  // Chart: all plants and shifts together, so it does not follow the filters
  private getChartOptions(): ApexOptions {
    const days = DAILY_OUTPUT;
    return {
      chart: {
        type: 'bar',
        height: 300,
        stacked: true,
        fontFamily: 'inherit',
        toolbar: { show: false },
        zoom: { enabled: false },
      },
      // Rejected is stacked under the good units, so both together make the actual output
      series: [
        { name: 'Planned', group: 'planned', data: days.map((day) => day.planned) },
        { name: 'Rejected', group: 'actual', data: days.map((day) => day.rejected) },
        { name: 'Actual', group: 'actual', data: days.map((day) => day.actual - day.rejected) },
      ],
      colors: ['#e0e0e0', 'var(--color-fault)', 'var(--color-nav-bg)'],
      plotOptions: {
        bar: {
          columnWidth: '35%',
          borderRadius: 3,
          borderRadiusApplication: 'end',
          borderRadiusWhenStacked: 'last',
        },
      },
      fill: { opacity: 1 },
      dataLabels: { enabled: false },
      grid: { borderColor: 'var(--color-border)' },
      xaxis: {
        categories: days.map((day) =>
          day.date === this.today ? 'Today' : formatDate(day.date, 'd MMM', 'en-US'),
        ),
        title: { text: 'Days', style: { fontWeight: 400 } },
        labels: {
          style: {
            colors: days.map((day) => (day.date === this.today ? 'var(--color-primary)' : '#000')),
          },
        },
        axisBorder: { show: false },
        axisTicks: { show: false },
        crosshairs: {
          show: true,
          width: 1,
          position: 'back',
          stroke: { color: '#aaaaaa', width: 1, dashArray: 3 },
        },
      },
      yaxis: {
        min: 0,
        max: 1000,
        tickAmount: 4,
        title: { text: 'Units', style: { fontWeight: 400 } },
        labels: { style: { colors: 'var(--color-muted)' } },
      },
      legend: {
        clusterGroupedSeries: false,
        customLegendItems: ['Planned', 'Actual', 'Rejected'],
        markers: { fillColors: ['#e0e0e0', 'var(--color-nav-bg)', 'var(--color-fault)'] },
        onItemClick: { toggleDataSeries: false },
        onItemHover: { highlightDataSeries: false },
      },
      tooltip: {
        shared: true,
        intersect: false,
        followCursor: true,
        arrow: false,
        x: {
          formatter: (_value, options) =>
            formatDate(days[options?.dataPointIndex ?? 0].date, 'MM/dd/yyyy', 'en-US'),
        },
        y: {
          // The Actual bar excludes rejected units, so show the real total here
          formatter: (value, options) =>
            `${options?.seriesIndex === 2 ? days[options.dataPointIndex].actual : value} units`,
        },
      },
    };
  }

  // Machine status grid
  protected readonly gridTheme = themeQuartz.withParams({
    fontFamily: 'inherit',
    fontSize: 14,
    foregroundColor: '#64748b',
    headerTextColor: '#000000',
    headerBackgroundColor: '#f5f7fa',
    headerHeight: 38,
    rowHeight: 45,
    rowBorder: false,
    wrapperBorder: false,
    cellHorizontalPadding: 10,
  });
  protected readonly defaultColumn: ColDef<Machine> = {
    flex: 1,
    minWidth: 70,
    resizable: false,
    suppressMovable: true,
  };
  protected readonly machineColumns: ColDef<Machine>[] = [
    {
      colId: 'action',
      headerName: 'Action',
      sortable: false,
      cellRenderer: (params: ICellRendererParams<Machine>) =>
        `<button type="button" tabindex="-1" class="cursor-pointer px-1 font-bold" aria-label="Actions for ${params.data?.id}">&middot;&middot;&middot;</button>`,
    },
    { field: 'id', headerName: 'Name' },
    {
      field: 'status',
      headerName: 'Status',
      flex: 1.4,
      minWidth: 95,
      cellRenderer: (params: ICellRendererParams<Machine, MachineStatus>) => {
        const style = this.statusStyles[params.value!];
        return `<span class="inline-flex h-[25px] w-[75px] items-center justify-center rounded-full text-xs font-medium ${style.badgeColor}">${style.badge}</span>`;
      },
    },
    { field: 'plant', headerName: 'Plant' },
  ];
  protected readonly machineRowClasses: RowClassRules<Machine> = {
    'bg-fault/5!': (params) => params.data?.status === 'fault',
  };
  protected readonly getMachineId = (params: GetRowIdParams<Machine>) => params.data.id;

  // The chart and grid need a real browser, so they are skipped during prerendering
  protected readonly isBrowser = signal(false);
  private readonly chartElement = viewChild.required<ElementRef<HTMLElement>>('chart');
  private readonly menuAnchor = viewChild.required<ElementRef<HTMLElement>>('menuAnchor');
  private readonly menuTrigger = viewChild.required(MatMenuTrigger);
  private chart?: ApexCharts;

  constructor() {
    afterNextRender(() => {
      this.isBrowser.set(true);
      this.chart = new ApexCharts(this.chartElement().nativeElement, this.getChartOptions());
      this.chart.render();
    });

    inject(DestroyRef).onDestroy(() => this.chart?.destroy());
  }

  protected openMachineMenu(
    event:
      CellClickedEvent<Machine> | CellKeyDownEvent<Machine> | FullWidthCellKeyDownEvent<Machine>,
  ): void {
    const isOtherKey = event.event instanceof KeyboardEvent && event.event.key !== 'Enter';
    if (!('column' in event) || event.column.getColId() !== 'action' || isOtherKey) {
      return;
    }
    const cell = (event.event?.target as HTMLElement).closest('.ag-cell');
    if (!cell) {
      return;
    }
    const { left, bottom } = cell.getBoundingClientRect();
    const anchor = this.menuAnchor().nativeElement;
    anchor.style.left = `${left}px`;
    anchor.style.top = `${bottom}px`;
    this.menuTrigger().openMenu();
  }

  protected selectShift(event: Event): void {
    this.shift.set((event.target as HTMLSelectElement).value as ShiftId);
  }

  protected selectDate(event: Event): void {
    this.date.set((event.target as HTMLSelectElement).value);
  }

  private filterByPlant<T extends { plant: PlantId }>(items: T[]): T[] {
    const plant = this.plant();
    return plant === 'all' ? items : items.filter((item) => item.plant === plant);
  }

  private sum(records: ProductionRecord[]) {
    return records.reduce(
      (total, record) => ({
        planned: total.planned + record.planned,
        actual: total.actual + record.completed,
        rejected: total.rejected + record.rejected,
      }),
      { planned: 0, actual: 0, rejected: 0 },
    );
  }

  private alarmLabel(alert: ActiveAlert): string {
    return alert.severity === 'critical'
      ? `${alert.machine} Fault`
      : (alert.workOrder ?? alert.machine);
  }

  private timeAgo(raisedAt: string): string {
    const hours = Math.floor((Date.parse(NOW) - Date.parse(raisedAt)) / HOUR_IN_MS);
    if (hours < 1) {
      return 'Less than 1 hour ago';
    }
    return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  }
}
