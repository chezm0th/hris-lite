# Dashboard Analytics Template

Reusable analytics dashboard template untuk showcase portfolio: KPI widgets, interactive charts, date filtering, Excel export, segment filters, dan drilldown table.

## Fitur

- KPI widgets untuk revenue, orders, visitors, dan conversion.
- Date range filter dengan preset 7D, 30D, dan QTD.
- Segment filter by channel dan region.
- Grafik trend revenue, revenue by channel, dan orders by product.
- Drilldown table dari chart segment.
- Import CSV untuk mengganti sample data.
- Reset sample data.
- Export Excel-compatible `.xls` dari data yang sedang difilter.
- Responsive layout untuk desktop dan mobile.

## Format CSV

Import data memakai kolom berikut:

```csv
date,id,customer,channel,region,product,visitors,orders,revenue,cost,conversion
2026-06-01,ORD-1001,Acme Retail,Organic,Jakarta,Growth,1200,42,18500000,5100000,3.5
```

Catatan:

- `date` wajib format `YYYY-MM-DD`.
- `visitors`, `orders`, `revenue`, `cost`, dan `conversion` wajib angka.
- Filter tanggal otomatis mengikuti range data yang baru di-import.

## Jalankan Lokal

```bash
npm install
npm run dev
```

## Skill Yang Dipamerkan

- Dashboard bisnis dengan state filter yang saling terhubung.
- CSV import dengan validasi kolom dan reset sample data.
- SVG chart custom tanpa library chart tambahan.
- Export report ke format yang bisa dibuka di Excel.
- UI aplikasi internal yang padat, rapi, dan gampang discan.
