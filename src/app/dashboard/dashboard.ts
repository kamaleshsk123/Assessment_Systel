import { DatePipe, DecimalPipe, formatDate, NgFor, NgIf } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIcon } from '@angular/material/icon';
import { MatMenu, MatMenuItem, MatMenuTrigger } from '@angular/material/menu';
import { RouterLink } from '@angular/router';
import { AgGridAngular } from 'ag-grid-angular';
import {
  AllCommunityModule,
  ColDef,
  ModuleRegistry,
  RowClassRules,
  themeQuartz,
} from 'ag-grid-community';
import ApexCharts, { ApexOptions } from 'apexcharts';
import {
  ACTIVE_ALERTS,
  DAILY_OUTPUT,
  MACHINES,
  PRODUCTION,
  SHIFTS,
  WORK_ORDERS,
} from '../../apis/dashboard.mock';
import { DashboardCard } from './dashboard-card/dashboard-card';

ModuleRegistry.registerModules([AllCommunityModule]);

@Component({
  imports: [
    AgGridAngular,
    DashboardCard,
    DatePipe,
    DecimalPipe,
    FormsModule,
    MatIcon,
    MatMenu,
    MatMenuItem,
    MatMenuTrigger,
    NgFor,
    NgIf,
    RouterLink,
  ],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard implements AfterViewInit, OnDestroy {
  today = '2026-12-22';
  plant = '';
  shift = 'B';
  date = this.today;
  shifts = SHIFTS;
  dates = DAILY_OUTPUT.map((day) => day.date).reverse();
  alerts = ACTIVE_ALERTS;
  machines = MACHINES;
  production = PRODUCTION;
  activeOrders = WORK_ORDERS;
  completeOrders = WORK_ORDERS;
  delayedOrders = WORK_ORDERS;
  planned = 0;
  actual = 0;
  rejected = 0;

  // Tablet and mobile show short text in the filters
  smallScreen = window.innerWidth < 1024;

  // Machine Availability card
  availability = [
    { status: 'running', name: 'Running Machines', color: 'bg-running', count: 0 },
    { status: 'idle', name: 'Idle / Standby', color: 'bg-idle', count: 0 },
    { status: 'maintenance', name: 'Maintenance', color: 'bg-maintenance', count: 0 },
    { status: 'fault', name: 'Faulted', color: 'bg-fault', count: 0 },
  ];

  constructor() {
    this.showData();
  }

  checkScreen() {
    this.smallScreen = window.innerWidth < 1024;
  }

  showData() {
    this.alerts = ACTIVE_ALERTS.filter((alert) => alert.plant.includes(this.plant));
    this.machines = MACHINES.filter((machine) => machine.plant.includes(this.plant));
    const orders = WORK_ORDERS.filter((order) => order.plant.includes(this.plant));
    // console.log('Orders:', orders);
    this.activeOrders = orders.filter((order) => order.status !== 'complete');
    this.completeOrders = orders.filter((order) => order.status === 'complete');
    this.delayedOrders = orders.filter((order) => order.status === 'delayed');

    for (const item of this.availability) {
      // console.log('this.availability :', this.availability);
      item.count = this.machines.filter((machine) => machine.status === item.status).length;
    }

    this.production = PRODUCTION.filter(
      (item) =>
        item.plant.includes(this.plant) && item.shift === this.shift && item.date === this.date,
    );

    this.planned = 0;
    this.actual = 0;
    this.rejected = 0;
    for (const item of this.production) {
      this.planned += item.planned;
      this.actual += item.completed;
      this.rejected += item.rejected;
    }
  }

  // ---------- Machine Status table ----------

  tagNames: any = {
    running: 'Running',
    idle: 'Idle',
    maintenance: 'Maint.',
    fault: 'Fault',
  };

  columns: ColDef[] = [
    {
      headerName: 'Action',
      sortable: false,
      cellClass: 'cursor-pointer font-bold',
      valueGetter: () => '···',
    },
    { field: 'id', headerName: 'Name' },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 95,
      cellRenderer: (row: any) =>
        `<span class="tag ${row.value}">${this.tagNames[row.value]}</span>`,
    },
    { field: 'plant', headerName: 'Plant' },
  ];
  defaultColumn: ColDef = { flex: 1, minWidth: 70, resizable: false, suppressMovable: true };

  rowColor: RowClassRules = { 'bg-fault/5!': (row) => row.data.status === 'fault' };

  gridTheme = themeQuartz.withParams({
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

  openMenu(cell: any, menu: MatMenuTrigger, place: HTMLElement) {
    if (cell.colDef.headerName === 'Action') {
      place.style.left = cell.event.clientX + 'px';
      place.style.top = cell.event.clientY + 'px';
      menu.openMenu();
    }
  }

  // ---------- Daily Planned vs Actual Output chart ----------

  @ViewChild('chartBox') chartBox!: ElementRef;
  chart!: ApexCharts;

  chartOptions: ApexOptions = {
    chart: {
      type: 'bar',
      height: 300,
      stacked: true,
      fontFamily: 'inherit',
      toolbar: { show: false },
      zoom: { enabled: false },
    },

    series: [
      { name: 'Planned', group: 'planned', data: DAILY_OUTPUT.map((day) => day.planned) },
      { name: 'Rejected', group: 'actual', data: DAILY_OUTPUT.map((day) => day.rejected) },
      {
        name: 'Actual',
        group: 'actual',
        data: DAILY_OUTPUT.map((day) => day.actual - day.rejected),
      },
    ],
    colors: ['#e0e0e0', '#e0393e', '#083b6a'],
    fill: { opacity: 1 },
    dataLabels: { enabled: false },
    plotOptions: {
      bar: {
        columnWidth: '35%',
        borderRadius: 3,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
      },
    },

    xaxis: {
      categories: DAILY_OUTPUT.map((day) =>
        day.date === this.today ? 'Today' : formatDate(day.date, 'd MMM', 'en-US'),
      ),
      title: { text: 'Days', style: { fontWeight: 400 } },
      labels: {
        style: {
          colors: DAILY_OUTPUT.map((day) => (day.date === this.today ? '#0088cc' : '#000000')),
        },
      },
      axisBorder: { show: false },
      axisTicks: { show: false },
      crosshairs: { width: 1, stroke: { color: '#aaaaaa', width: 1, dashArray: 3 } },
    },

    yaxis: {
      min: 0,
      max: 1000,
      tickAmount: 4,
      title: { text: 'Units', style: { fontWeight: 400 } },
      labels: { style: { colors: '#64748b' } },
    },
    grid: { borderColor: '#e2e8f0' },

    legend: {
      clusterGroupedSeries: false,
      customLegendItems: ['Planned', 'Actual', 'Rejected'],
      markers: { fillColors: ['#e0e0e0', '#083b6a', '#e0393e'] },
      onItemClick: { toggleDataSeries: false },
      onItemHover: { highlightDataSeries: false },
    },

    // Mobile: show only the day number (15, 16, 17)
    responsive: [
      {
        breakpoint: 640,
        options: {
          plotOptions: { bar: { columnWidth: '55%' } },
          xaxis: { labels: { rotate: 0, formatter: (day: string) => String(day).split(' ')[0] } },
        },
      },
    ],

    tooltip: {
      shared: true,
      intersect: false,
      followCursor: true,
      arrow: false,
      x: {
        formatter: (value, bar: any) =>
          formatDate(DAILY_OUTPUT[bar.dataPointIndex].date, 'MM/dd/yyyy', 'en-US'),
      },
      y: [
        { formatter: (value) => `${value} units` },
        { formatter: (value) => `${value} units` },
        { formatter: (value, bar: any) => `${DAILY_OUTPUT[bar.dataPointIndex].actual} units` },
      ],
    },
  };

  ngAfterViewInit() {
    this.chart = new ApexCharts(this.chartBox.nativeElement, this.chartOptions);
    this.chart.render();
  }

  ngOnDestroy() {
    this.chart.destroy();
  }
}
