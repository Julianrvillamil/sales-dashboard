# Apex Commerce - Sales Dashboard

A clean, responsive sales analytics dashboard built with Node.js, Express, and Chart.js.

## Features

- **KPI Cards** - Total Revenue, Expenses, Net Profit, Units Sold
- **Interactive Charts** - Revenue vs Expenses (line), Units Sold (bar), Top Products (doughnut)
- **PDF Reports** - Download a formatted annual sales report
- **REST API** - `/api/data` endpoint returns raw JSON data
- **Responsive** - Works on desktop, tablet, and mobile

## Quick Start

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000)

## Endpoints

| Route       | Description                        |
|-------------|------------------------------------|
| `/`         | Dashboard UI                       |
| `/api/data` | JSON sales data                    |
| `/report`   | Download PDF report                |

## Project Structure

```
├── server.js              # Express server + PDF generation
├── data/sales.json        # Sample sales data (12 months)
├── public/
│   ├── index.html         # Dashboard page
│   ├── css/dashboard.css  # Styles
│   └── js/dashboard.js    # Charts + KPI logic
├── package.json
└── README.md
```
