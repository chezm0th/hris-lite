import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronRight,
  Download,
  Filter,
  LayoutDashboard,
  LineChart,
  PieChart,
  RefreshCw,
  RotateCcw,
  Search,
  TableProperties,
  TrendingUp,
  Upload,
} from 'lucide-react';
import './styles.css';

const channels = ['Organic', 'Paid Search', 'Referral', 'Marketplace', 'Direct'];
const regions = ['Jakarta', 'Bandung', 'Surabaya', 'Medan'];
const products = ['Starter', 'Growth', 'Enterprise', 'Add-ons'];

const transactions = Array.from({ length: 92 }, (_, index) => {
  const date = new Date(2026, 2, 20 + index);
  const channel = channels[index % channels.length];
  const region = regions[(index * 2) % regions.length];
  const product = products[(index * 3) % products.length];
  const base = 8600000 + (index % 9) * 920000 + Math.floor(index / 7) * 210000;
  const conversion = 2.4 + (index % 8) * 0.22;
  const visitors = 720 + (index % 13) * 54 + Math.floor(index / 5) * 11;
  const orders = Math.round(visitors * (conversion / 100));
  const revenue = base + orders * 185000 + (channel === 'Marketplace' ? 1100000 : 0);
  const cost = Math.round(revenue * (channel === 'Paid Search' ? 0.41 : 0.27));

  return {
    id: `ORD-${String(index + 1001).padStart(5, '0')}`,
    date: date.toISOString().slice(0, 10),
    channel,
    region,
    product,
    visitors,
    orders,
    revenue,
    cost,
    conversion,
    customer: ['Acme Retail', 'Northwind Studio', 'Bumi Foods', 'Kirana Labs', 'Atlas Group'][index % 5],
  };
});

const presets = [
  { id: '7d', label: '7D', days: 7 },
  { id: '30d', label: '30D', days: 30 },
  { id: 'qtd', label: 'QTD', days: 92 },
];

const navItems = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'trends', label: 'Trends', icon: LineChart },
  { id: 'segments', label: 'Segments', icon: PieChart },
  { id: 'drilldown', label: 'Drilldown', icon: TableProperties },
];

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
}

function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(value);
}

function toDate(value) {
  return new Date(`${value}T00:00:00`);
}

function sum(items, key) {
  return items.reduce((total, item) => total + item[key], 0);
}

function groupBy(items, key, valueKey) {
  return items.reduce((acc, item) => {
    const label = item[key];
    acc[label] = (acc[label] || 0) + item[valueKey];
    return acc;
  }, {});
}

function groupByDate(items) {
  return items.reduce((acc, item) => {
    if (!acc[item.date]) acc[item.date] = { label: item.date.slice(5), revenue: 0, orders: 0, visitors: 0 };
    acc[item.date].revenue += item.revenue;
    acc[item.date].orders += item.orders;
    acc[item.date].visitors += item.visitors;
    return acc;
  }, {});
}

function splitCsvLine(line) {
  const cells = [];
  let cell = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      cells.push(cell.trim());
      cell = '';
    } else {
      cell += char;
    }
  }

  cells.push(cell.trim());
  return cells;
}

function parseCsv(text) {
  const lines = text.replace(/\r/g, '').split('\n').filter((line) => line.trim());
  if (lines.length < 2) throw new Error('CSV needs a header row and at least one data row.');

  const headers = splitCsvLine(lines[0]).map((item) => item.toLowerCase());
  const required = ['date', 'id', 'customer', 'channel', 'region', 'product', 'visitors', 'orders', 'revenue', 'cost', 'conversion'];
  const missing = required.filter((key) => !headers.includes(key));
  if (missing.length) throw new Error(`Missing columns: ${missing.join(', ')}`);

  return lines.slice(1).map((line, index) => {
    const values = splitCsvLine(line);
    const row = Object.fromEntries(headers.map((header, cellIndex) => [header, values[cellIndex] || '']));
    const numeric = ['visitors', 'orders', 'revenue', 'cost', 'conversion'].reduce((acc, key) => {
      const value = Number(String(row[key]).replace(/[%\s]/g, ''));
      if (!Number.isFinite(value)) throw new Error(`Invalid number in row ${index + 2}: ${key}`);
      acc[key] = value;
      return acc;
    }, {});

    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.date)) throw new Error(`Invalid date in row ${index + 2}. Use YYYY-MM-DD.`);
    if (!row.id || !row.customer) throw new Error(`Missing id or customer in row ${index + 2}.`);

    return {
      date: row.date,
      id: row.id,
      customer: row.customer,
      channel: row.channel || 'Unknown',
      region: row.region || 'Unknown',
      product: row.product || 'Unknown',
      ...numeric,
    };
  });
}

function getDateRange(rows) {
  if (!rows.length) return { start: '2026-05-21', end: '2026-06-19' };
  const dates = rows.map((row) => row.date).sort();
  return { start: dates[0], end: dates[dates.length - 1] };
}

function uniqueValues(rows, key) {
  return [...new Set(rows.map((row) => row[key]).filter(Boolean))].sort();
}

function exportExcel(rows, summary) {
  const detailRows = rows.map((row) => `
    <tr>
      <td>${row.date}</td>
      <td>${row.id}</td>
      <td>${row.customer}</td>
      <td>${row.channel}</td>
      <td>${row.region}</td>
      <td>${row.product}</td>
      <td>${row.visitors}</td>
      <td>${row.orders}</td>
      <td>${row.revenue}</td>
      <td>${row.cost}</td>
      <td>${row.conversion.toFixed(2)}%</td>
    </tr>
  `).join('');

  const html = `
    <html>
      <head><meta charset="UTF-8" /></head>
      <body>
        <table>
          <tr><th colspan="2">Dashboard Analytics Export</th></tr>
          <tr><td>Revenue</td><td>${summary.revenue}</td></tr>
          <tr><td>Orders</td><td>${summary.orders}</td></tr>
          <tr><td>Visitors</td><td>${summary.visitors}</td></tr>
          <tr><td>Conversion</td><td>${summary.conversion.toFixed(2)}%</td></tr>
        </table>
        <br />
        <table border="1">
          <thead>
            <tr>
              <th>Date</th><th>Order ID</th><th>Customer</th><th>Channel</th><th>Region</th><th>Product</th>
              <th>Visitors</th><th>Orders</th><th>Revenue</th><th>Cost</th><th>Conversion</th>
            </tr>
          </thead>
          <tbody>${detailRows}</tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `analytics-export-${new Date().toISOString().slice(0, 10)}.xls`;
  link.click();
  URL.revokeObjectURL(url);
}

function App() {
  const fileInputRef = useRef(null);
  const [activeView, setActiveView] = useState('overview');
  const [startDate, setStartDate] = useState('2026-05-21');
  const [endDate, setEndDate] = useState('2026-06-19');
  const [channel, setChannel] = useState('All');
  const [region, setRegion] = useState('All');
  const [query, setQuery] = useState('');
  const [drilldown, setDrilldown] = useState({ type: 'channel', value: 'Organic' });
  const [dataset, setDataset] = useState(transactions);
  const [dataMessage, setDataMessage] = useState({ type: 'info', text: 'Using sample dataset.' });
  const channelOptions = useMemo(() => uniqueValues(dataset, 'channel'), [dataset]);
  const regionOptions = useMemo(() => uniqueValues(dataset, 'region'), [dataset]);
  const productOptions = useMemo(() => uniqueValues(dataset, 'product'), [dataset]);

  const filtered = useMemo(() => {
    const start = toDate(startDate);
    const end = toDate(endDate);
    return dataset.filter((item) => {
      const date = toDate(item.date);
      const matchesDate = date >= start && date <= end;
      const matchesChannel = channel === 'All' || item.channel === channel;
      const matchesRegion = region === 'All' || item.region === region;
      const matchesQuery = `${item.customer} ${item.id} ${item.product}`.toLowerCase().includes(query.toLowerCase());
      return matchesDate && matchesChannel && matchesRegion && matchesQuery;
    });
  }, [dataset, startDate, endDate, channel, region, query]);

  const previous = useMemo(() => {
    const start = toDate(startDate);
    const end = toDate(endDate);
    const span = Math.max(1, Math.round((end - start) / 86400000) + 1);
    const prevEnd = new Date(start);
    prevEnd.setDate(prevEnd.getDate() - 1);
    const prevStart = new Date(prevEnd);
    prevStart.setDate(prevStart.getDate() - span + 1);
    return dataset.filter((item) => {
      const date = toDate(item.date);
      return date >= prevStart && date <= prevEnd;
    });
  }, [dataset, startDate, endDate]);

  const summary = useMemo(() => {
    const revenue = sum(filtered, 'revenue');
    const orders = sum(filtered, 'orders');
    const visitors = sum(filtered, 'visitors');
    const cost = sum(filtered, 'cost');
    const conversion = visitors ? (orders / visitors) * 100 : 0;
    const margin = revenue ? ((revenue - cost) / revenue) * 100 : 0;
    const prevRevenue = sum(previous, 'revenue') || 1;

    return {
      revenue,
      orders,
      visitors,
      cost,
      conversion,
      margin,
      growth: ((revenue - prevRevenue) / prevRevenue) * 100,
    };
  }, [filtered, previous]);

  const dailySeries = useMemo(() => Object.values(groupByDate(filtered)), [filtered]);
  const channelRows = useMemo(() => Object.entries(groupBy(filtered, 'channel', 'revenue')).map(([label, value]) => ({ label, value })), [filtered]);
  const productRows = useMemo(() => Object.entries(groupBy(filtered, 'product', 'orders')).map(([label, value]) => ({ label, value })), [filtered]);
  const regionRows = useMemo(() => Object.entries(groupBy(filtered, 'region', 'revenue')).map(([label, value]) => ({ label, value })), [filtered]);
  const drilldownRows = filtered.filter((item) => {
    if (drilldown.type === 'channel') return item.channel === drilldown.value;
    if (drilldown.type === 'product') return item.product === drilldown.value;
    return item.region === drilldown.value;
  });

  function applyPreset(days) {
    const { end } = getDateRange(dataset);
    const maxDate = toDate(end);
    const minDate = new Date(maxDate);
    minDate.setDate(minDate.getDate() - days + 1);
    setStartDate(minDate.toISOString().slice(0, 10));
    setEndDate(end);
  }

  function resetDataset() {
    const range = getDateRange(transactions);
    setDataset(transactions);
    setStartDate(range.start);
    setEndDate(range.end);
    setChannel('All');
    setRegion('All');
    setQuery('');
    setDrilldown({ type: 'channel', value: 'Organic' });
    setDataMessage({ type: 'info', text: 'Sample dataset restored.' });
  }

  async function importCsv(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const rows = parseCsv(await file.text());
      const range = getDateRange(rows);
      setDataset(rows);
      setStartDate(range.start);
      setEndDate(range.end);
      setChannel('All');
      setRegion('All');
      setQuery('');
      setDrilldown({ type: 'channel', value: rows[0]?.channel || 'Unknown' });
      setDataMessage({ type: 'success', text: `${rows.length} rows imported from ${file.name}.` });
    } catch (error) {
      setDataMessage({ type: 'error', text: error.message });
    } finally {
      event.target.value = '';
    }
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><LayoutDashboard size={22} /></div>
          <div>
            <strong>Analytics Template</strong>
            <span>Reusable dashboard kit</span>
          </div>
        </div>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} className={activeView === item.id ? 'active' : ''} onClick={() => setActiveView(item.id)}>
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-note">
          <span>Data window</span>
          <strong>{startDate} to {endDate}</strong>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">Business intelligence</span>
            <h1>Dashboard Analytics Template</h1>
          </div>
          <button className="primary-button" onClick={() => exportExcel(filtered, summary)}>
            <Download size={17} />
            Export Excel
          </button>
        </header>

        <section className="filter-bar">
          <div className="date-presets" aria-label="Date presets">
            {presets.map((preset) => (
              <button key={preset.id} onClick={() => applyPreset(preset.days)}>{preset.label}</button>
            ))}
          </div>
          <label>
            <CalendarDays size={16} />
            <input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          </label>
          <label>
            <CalendarDays size={16} />
            <input type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
          </label>
          <label>
            <Filter size={16} />
            <select value={channel} onChange={(event) => setChannel(event.target.value)}>
              <option>All</option>
              {channelOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <Filter size={16} />
            <select value={region} onChange={(event) => setRegion(event.target.value)}>
              <option>All</option>
              {regionOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <div className="search-box">
            <Search size={17} />
            <input placeholder="Search customer, order, product" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </section>

        <DataSourcePanel
          dataMessage={dataMessage}
          fileInputRef={fileInputRef}
          onImport={importCsv}
          onOpenFile={() => fileInputRef.current?.click()}
          onReset={resetDataset}
          rowCount={dataset.length}
        />

        <section className="kpi-grid">
          <KpiCard title="Revenue" value={formatCurrency(summary.revenue)} change={summary.growth} icon={TrendingUp} />
          <KpiCard title="Orders" value={formatNumber(summary.orders)} change={8.3} icon={BarChart3} />
          <KpiCard title="Visitors" value={formatNumber(summary.visitors)} change={5.1} icon={LineChart} />
          <KpiCard title="Conversion" value={`${summary.conversion.toFixed(2)}%`} change={-1.4} icon={PieChart} />
        </section>

        {activeView === 'overview' && (
          <OverviewView
            channelRows={channelRows}
            dailySeries={dailySeries}
            drilldown={drilldown}
            drilldownRows={drilldownRows}
            productRows={productRows}
            setDrilldown={setDrilldown}
          />
        )}
        {activeView === 'trends' && <TrendsView dailySeries={dailySeries} summary={summary} />}
        {activeView === 'segments' && (
          <SegmentsView
            channelRows={channelRows}
            productRows={productRows}
            regionRows={regionRows}
            setActiveView={setActiveView}
            setDrilldown={setDrilldown}
          />
        )}
        {activeView === 'drilldown' && (
          <DrilldownView
            channelOptions={channelOptions}
            drilldown={drilldown}
            productOptions={productOptions}
            regionOptions={regionOptions}
            rows={drilldownRows}
            setDrilldown={setDrilldown}
          />
        )}
      </section>
    </main>
  );
}

function DataSourcePanel({ dataMessage, fileInputRef, onImport, onOpenFile, onReset, rowCount }) {
  return (
    <section className="data-source-panel">
      <div>
        <span className="eyebrow">Data source</span>
        <strong>{formatNumber(rowCount)} rows loaded</strong>
        <p className={dataMessage.type}>{dataMessage.text}</p>
      </div>
      <div className="data-source-actions">
        <input ref={fileInputRef} type="file" accept=".csv,text/csv" onChange={onImport} />
        <button type="button" onClick={onOpenFile}>
          <Upload size={16} />
          Import CSV
        </button>
        <button type="button" onClick={onReset}>
          <RotateCcw size={16} />
          Reset sample
        </button>
      </div>
    </section>
  );
}

function OverviewView({ channelRows, dailySeries, drilldown, drilldownRows, productRows, setDrilldown }) {
  return (
    <section className="dashboard-grid">
      <Panel title="Revenue trend" action={<RefreshCw size={16} />}>
        <AreaChart data={dailySeries} dataKey="revenue" />
      </Panel>
      <Panel title="Revenue by channel">
        <HorizontalBars rows={channelRows} onSelect={(row) => setDrilldown({ type: 'channel', value: row.label })} />
      </Panel>
      <Panel title="Orders by product">
        <DonutChart rows={productRows} onSelect={(row) => setDrilldown({ type: 'product', value: row.label })} />
      </Panel>
      <Panel title={`${drilldown.value} drilldown`} className="wide">
        <DrilldownTable rows={drilldownRows} />
      </Panel>
    </section>
  );
}

function TrendsView({ dailySeries, summary }) {
  const bestDay = dailySeries.reduce((best, item) => item.revenue > best.revenue ? item : best, { label: '-', revenue: 0 });
  const avgOrders = dailySeries.length ? Math.round(dailySeries.reduce((total, item) => total + item.orders, 0) / dailySeries.length) : 0;

  return (
    <section className="dashboard-grid">
      <Panel title="Revenue trend" className="wide">
        <AreaChart data={dailySeries} dataKey="revenue" />
      </Panel>
      <Panel title="Orders trend">
        <AreaChart data={dailySeries} dataKey="orders" />
      </Panel>
      <Panel title="Trend notes">
        <div className="insight-list">
          <Insight label="Best revenue day" value={bestDay.label} detail={formatCurrency(bestDay.revenue)} />
          <Insight label="Average daily orders" value={formatNumber(avgOrders)} detail={`${summary.conversion.toFixed(2)}% conversion`} />
          <Insight label="Gross margin" value={`${summary.margin.toFixed(1)}%`} detail={`${formatCurrency(summary.cost)} estimated cost`} />
        </div>
      </Panel>
    </section>
  );
}

function SegmentsView({ channelRows, productRows, regionRows, setActiveView, setDrilldown }) {
  function drill(type, value) {
    setDrilldown({ type, value });
    setActiveView('drilldown');
  }

  return (
    <section className="dashboard-grid">
      <Panel title="Revenue by channel">
        <HorizontalBars rows={channelRows} onSelect={(row) => drill('channel', row.label)} />
      </Panel>
      <Panel title="Revenue by region">
        <HorizontalBars rows={regionRows} onSelect={(row) => drill('region', row.label)} />
      </Panel>
      <Panel title="Orders by product" className="wide">
        <DonutChart rows={productRows} onSelect={(row) => drill('product', row.label)} />
      </Panel>
    </section>
  );
}

function DrilldownView({ channelOptions, drilldown, productOptions, regionOptions, rows, setDrilldown }) {
  return (
    <section className="content-stack">
      <Panel title="Select drilldown segment">
        <div className="segment-toolbar">
          {channelOptions.map((item) => (
            <button key={item} className={drilldown.value === item ? 'active' : ''} onClick={() => setDrilldown({ type: 'channel', value: item })}>
              {item}
            </button>
          ))}
          {productOptions.map((item) => (
            <button key={item} className={drilldown.value === item ? 'active' : ''} onClick={() => setDrilldown({ type: 'product', value: item })}>
              {item}
            </button>
          ))}
          {regionOptions.map((item) => (
            <button key={item} className={drilldown.value === item ? 'active' : ''} onClick={() => setDrilldown({ type: 'region', value: item })}>
              {item}
            </button>
          ))}
        </div>
      </Panel>
      <Panel title={`${drilldown.value} detail`}>
        <DrilldownTable rows={rows} />
      </Panel>
    </section>
  );
}

function KpiCard({ title, value, change, icon: Icon }) {
  const positive = change >= 0;
  return (
    <button className="kpi-card" type="button">
      <span className="kpi-icon"><Icon size={19} /></span>
      <span>{title}</span>
      <strong>{value}</strong>
      <em className={positive ? 'positive' : 'negative'}>
        {positive ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
        {Math.abs(change).toFixed(1)}%
      </em>
    </button>
  );
}

function Panel({ title, action, className = '', children }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-header">
        <h2>{title}</h2>
        {action && <button>{action}</button>}
      </div>
      {children}
    </section>
  );
}

function Insight({ label, value, detail }) {
  return (
    <div className="insight-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

function AreaChart({ data, dataKey }) {
  const width = 680;
  const height = 260;
  const padding = 28;
  const values = data.map((item) => item[dataKey]);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);
  const points = data.map((item, index) => {
    const x = padding + (index / Math.max(data.length - 1, 1)) * (width - padding * 2);
    const y = height - padding - ((item[dataKey] - min) / range) * (height - padding * 2);
    return { ...item, x, y };
  });
  const line = points.map((point) => `${point.x},${point.y}`).join(' ');
  const area = `${padding},${height - padding} ${line} ${width - padding},${height - padding}`;

  if (!data.length) return <EmptyState />;

  return (
    <div className="chart-shell">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Revenue trend chart">
        <defs>
          <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2f80ed" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#2f80ed" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((lineIndex) => (
          <line key={lineIndex} x1={padding} x2={width - padding} y1={padding + lineIndex * 58} y2={padding + lineIndex * 58} />
        ))}
        <polygon points={area} fill="url(#areaFill)" />
        <polyline points={line} fill="none" stroke="#2f80ed" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        {points.filter((_, index) => index % 5 === 0).map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="4" />
            <text x={point.x} y={height - 6}>{point.label}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function HorizontalBars({ rows, onSelect }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  if (!rows.length) return <EmptyState />;

  return (
    <div className="bar-list">
      {rows.sort((a, b) => b.value - a.value).map((row) => (
        <button key={row.label} onClick={() => onSelect(row)}>
          <span>{row.label}</span>
          <strong>{formatCurrency(row.value)}</strong>
          <i style={{ width: `${Math.max(6, (row.value / max) * 100)}%` }} />
          <ChevronRight size={16} />
        </button>
      ))}
    </div>
  );
}

function DonutChart({ rows, onSelect }) {
  const total = rows.reduce((acc, row) => acc + row.value, 0) || 1;
  let offset = 25;
  const colors = ['#2f80ed', '#10a37f', '#f2994a', '#9b51e0'];

  if (!rows.length) return <EmptyState />;

  return (
    <div className="donut-layout">
      <svg viewBox="0 0 42 42" className="donut" role="img" aria-label="Orders by product chart">
        <circle cx="21" cy="21" r="15.915" />
        {rows.map((row, index) => {
          const value = (row.value / total) * 100;
          const dash = `${value} ${100 - value}`;
          const segment = (
            <circle
              key={row.label}
              cx="21"
              cy="21"
              r="15.915"
              stroke={colors[index % colors.length]}
              strokeDasharray={dash}
              strokeDashoffset={offset}
            />
          );
          offset -= value;
          return segment;
        })}
      </svg>
      <div className="legend-list">
        {rows.map((row, index) => (
          <button key={row.label} onClick={() => onSelect(row)}>
            <span style={{ background: colors[index % colors.length] }} />
            {row.label}
            <strong>{formatNumber(row.value)}</strong>
          </button>
        ))}
      </div>
    </div>
  );
}

function DrilldownTable({ rows }) {
  if (!rows.length) return <EmptyState />;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Customer</th>
            <th>Channel</th>
            <th>Region</th>
            <th>Product</th>
            <th>Orders</th>
            <th>Revenue</th>
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 12).map((row) => (
            <tr key={row.id}>
              <td>{row.date}<span>{row.id}</span></td>
              <td><strong>{row.customer}</strong></td>
              <td>{row.channel}</td>
              <td>{row.region}</td>
              <td>{row.product}</td>
              <td>{formatNumber(row.orders)}</td>
              <td>{formatCurrency(row.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="empty-state">
      <TableProperties size={24} />
      <strong>No data for this filter</strong>
      <span>Adjust the date range or segment filters.</span>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
