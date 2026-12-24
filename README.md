# Angular Project - MPM System

A manufacturing monitoring app. A shift supervisor can check production, follow work orders and handle machine alerts.

This is the UI for the MPM(Manufacturing Production Monitoring) System What i designed in the Figma.

## Links

- **Figma Edit Access:** https://www.figma.com/design/HRYLDOSRbwtFjNF82ceqab/Assignment?node-id=6-189&t=FNliXbmo7NBkpI5O-1
- **Figma Prototype:** https://www.figma.com/proto/HRYLDOSRbwtFjNF82ceqab/Assignment?node-id=87-8102&t=RC03hPR9vrYT7thM-1&scaling=min-zoom&content-scaling=fixed&page-id=6%3A189&starting-point-node-id=87%3A8102&show-proto-sidebar=1

## To run

Node version: 22.22.3.

Step 1

```bash
npm install
```

Step 2

```bash
ng serve
```

It runs in `http://localhost:4200`.

## Pages

| Page              | URL                   | What you can do                                                                        |
| ----------------- | --------------------- | -------------------------------------------------------------------------------------- |
| Dashboard         | `/dashboard`          | Production, machines and orders                                                        |
| Work Orders       | `/work-orders`        | Search, sortable work orders, Progress bars                                            |
| Work Order Detail | `/work-orders/WO-102` | Operational Sequence, quality checks and Activity history. Update Status and add Notes |
| Alerts            | `/alerts`             | Acknowledge Alerts, severity, alerts name                                              |

## Built with

- Angular 22 and TypeScript
- Tailwind CSS for styles
- Angular Material for icons, menu and toast
- AG Grid for tables
- ApexCharts for charts

## Folders

```text
src/apis   Mock Data
src/app    Main App Folder
```

## Design ideas

- **Important things needs first:** alarms, machine availability and output are at the top of the dashboard because as a customer first think about the which one is issued one and what is the issue is the machine is available now.
- **Easy to understand the status report:** each status tag also has a word, such as Running, Idle or Fault.
- **Same styles everywhere:** colors are saved in `src/styles.css` and used on every page.
- **Confirm, then tell:** Acknowledge ask first the confirmation then only update.

### Responsive layout

- **Desktop:** the sidebar is always open and the dashboard has three columns.
- **Tablet & Mobile:** the sidebar moves into the ☰ menu and the dashboard has 2 Column in Tablet and 1 Column in Mobile.

## Mock data

- Most of the mock datas are taken from the pdf what will you send and i get some datas like quick check and operation details from the Google.
- Only WO-102 has a full detail page.

## Not finished

- I missed the SVG part.

## AI tools

- **AI Tools (Chat GPT & Claude)** I'm get some helps from Chat GPT and Claude for some bug Fixing and some code fixing in Typescript.
