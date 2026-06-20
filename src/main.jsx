import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BarChart3,
  BriefcaseBusiness,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  LogOut,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  UsersRound,
  XCircle,
} from 'lucide-react';
import './styles.css';

const users = [
  { id: 1, name: 'Nadia Putri', email: 'hr@company.test', password: 'password', role: 'HR Admin', employeeId: 'EMP-001' },
  { id: 2, name: 'Raka Mahendra', email: 'manager@company.test', password: 'password', role: 'Manager', employeeId: 'EMP-002' },
  { id: 3, name: 'Sinta Laras', email: 'employee@company.test', password: 'password', role: 'Employee', employeeId: 'EMP-003' },
];

const initialEmployees = [
  { id: 'EMP-001', name: 'Nadia Putri', department: 'People Ops', position: 'HR Lead', manager: 'CEO Office', status: 'Active', joinDate: '2021-04-12', salary: 18500000, leaveBalance: 12 },
  { id: 'EMP-002', name: 'Raka Mahendra', department: 'Engineering', position: 'Engineering Manager', manager: 'Nadia Putri', status: 'Active', joinDate: '2020-09-03', salary: 26000000, leaveBalance: 8 },
  { id: 'EMP-003', name: 'Sinta Laras', department: 'Engineering', position: 'Frontend Engineer', manager: 'Raka Mahendra', status: 'Active', joinDate: '2022-02-18', salary: 14500000, leaveBalance: 10 },
  { id: 'EMP-004', name: 'Bagus Pratama', department: 'Sales', position: 'Account Executive', manager: 'Nadia Putri', status: 'Probation', joinDate: '2024-01-08', salary: 9800000, leaveBalance: 6 },
  { id: 'EMP-005', name: 'Maya Anggraini', department: 'Finance', position: 'Finance Analyst', manager: 'Nadia Putri', status: 'Active', joinDate: '2021-11-22', salary: 12800000, leaveBalance: 9 },
];

const initialLeaves = [
  { id: 'LV-101', employeeId: 'EMP-003', employee: 'Sinta Laras', type: 'Annual Leave', start: '2026-06-24', end: '2026-06-26', days: 3, status: 'Pending', approver: 'Raka Mahendra' },
  { id: 'LV-102', employeeId: 'EMP-004', employee: 'Bagus Pratama', type: 'Sick Leave', start: '2026-06-10', end: '2026-06-10', days: 1, status: 'Approved', approver: 'Nadia Putri' },
  { id: 'LV-103', employeeId: 'EMP-005', employee: 'Maya Anggraini', type: 'Annual Leave', start: '2026-05-30', end: '2026-05-31', days: 2, status: 'Rejected', approver: 'Nadia Putri' },
];

const initialAttendance = [
  { id: 1, employeeId: 'EMP-001', employee: 'Nadia Putri', date: '2026-06-20', clockIn: '08:48', clockOut: '17:35', status: 'Present' },
  { id: 2, employeeId: 'EMP-002', employee: 'Raka Mahendra', date: '2026-06-20', clockIn: '09:04', clockOut: '18:10', status: 'Present' },
  { id: 3, employeeId: 'EMP-003', employee: 'Sinta Laras', date: '2026-06-20', clockIn: '09:20', clockOut: '-', status: 'Late' },
  { id: 4, employeeId: 'EMP-004', employee: 'Bagus Pratama', date: '2026-06-20', clockIn: '-', clockOut: '-', status: 'Absent' },
  { id: 5, employeeId: 'EMP-005', employee: 'Maya Anggraini', date: '2026-06-20', clockIn: '08:55', clockOut: '17:20', status: 'Present' },
];

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'employees', label: 'Employees', icon: UsersRound },
  { id: 'leave', label: 'Leave', icon: CalendarCheck },
  { id: 'attendance', label: 'Attendance', icon: Clock3 },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

function formatCurrency(value) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
}

function canManageEmployees(role) {
  return role === 'HR Admin';
}

function canApprove(role) {
  return role === 'HR Admin' || role === 'Manager';
}

function visibleEmployees(role, employees, user) {
  if (role === 'Employee') return employees.filter((employee) => employee.id === user.employeeId);
  if (role === 'Manager') return employees.filter((employee) => employee.manager === user.name || employee.id === user.employeeId);
  return employees;
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('hr@company.test');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    const found = users.find((user) => user.email === email && user.password === password);
    if (!found) {
      setError('Email atau password belum cocok.');
      return;
    }
    onLogin(found);
  }

  return (
    <main className="login-shell">
      <section className="login-panel">
        <div>
          <div className="brand-mark"><BriefcaseBusiness size={24} /></div>
          <h1>HRIS Lite</h1>
          <p>Employee management system ringan untuk portfolio web app internal.</p>
        </div>
        <form onSubmit={submit} className="login-form">
          <label>
            Email
            <input value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="primary-button" type="submit">Sign in</button>
        </form>
        <div className="demo-accounts">
          {users.map((user) => (
            <button key={user.id} type="button" onClick={() => { setEmail(user.email); setPassword('password'); }}>
              <ShieldCheck size={16} />
              {user.role}
            </button>
          ))}
        </div>
      </section>
      <section className="login-aside">
        <div>
          <span>Showcase scope</span>
          <h2>CRUD, role permission, cuti, absensi, reporting.</h2>
        </div>
        <div className="aside-grid">
          <Metric label="Active employees" value="5" />
          <Metric label="Attendance rate" value="80%" />
          <Metric label="Pending leave" value="1" />
          <Metric label="Roles" value="3" />
        </div>
      </section>
    </main>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [employees, setEmployees] = useState(initialEmployees);
  const [leaves, setLeaves] = useState(initialLeaves);
  const [attendance, setAttendance] = useState(initialAttendance);

  const scopedEmployees = useMemo(() => visibleEmployees(user?.role, employees, user || {}), [employees, user]);

  if (!user) return <Login onLogin={setUser} />;

  const pageProps = { user, employees, setEmployees, scopedEmployees, leaves, setLeaves, attendance, setAttendance };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark"><BriefcaseBusiness size={22} /></div>
          <div>
            <strong>HRIS Lite</strong>
            <span>People dashboard</span>
          </div>
        </div>
        <nav>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} className={activeTab === tab.id ? 'active' : ''} onClick={() => setActiveTab(tab.id)}>
                <Icon size={18} />
                {tab.label}
              </button>
            );
          })}
        </nav>
        <button className="logout-button" onClick={() => setUser(null)}>
          <LogOut size={18} />
          Logout
        </button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <span className="eyebrow">Signed in as {user.role}</span>
            <h2>{tabs.find((tab) => tab.id === activeTab)?.label}</h2>
          </div>
          <div className="profile-chip">
            <UserRound size={18} />
            <span>{user.name}</span>
          </div>
        </header>
        {activeTab === 'dashboard' && <Dashboard {...pageProps} />}
        {activeTab === 'employees' && <Employees {...pageProps} />}
        {activeTab === 'leave' && <Leave {...pageProps} />}
        {activeTab === 'attendance' && <Attendance {...pageProps} />}
        {activeTab === 'reports' && <Reports {...pageProps} />}
      </section>
    </main>
  );
}

function Dashboard({ employees, leaves, attendance }) {
  const activeCount = employees.filter((employee) => employee.status === 'Active').length;
  const presentCount = attendance.filter((entry) => entry.status === 'Present').length;
  const pendingCount = leaves.filter((leave) => leave.status === 'Pending').length;
  const payroll = employees.reduce((sum, employee) => sum + employee.salary, 0);

  return (
    <div className="content-stack">
      <section className="metric-grid">
        <Metric label="Active employees" value={activeCount} />
        <Metric label="Today present" value={`${presentCount}/${attendance.length}`} />
        <Metric label="Pending leave" value={pendingCount} />
        <Metric label="Payroll estimate" value={formatCurrency(payroll)} />
      </section>
      <section className="two-column">
        <Panel title="Department split">
          <div className="bars">
            {['Engineering', 'People Ops', 'Sales', 'Finance'].map((dept) => {
              const count = employees.filter((employee) => employee.department === dept).length;
              return <Bar key={dept} label={dept} value={count} max={employees.length} />;
            })}
          </div>
        </Panel>
        <Panel title="Leave queue">
          <div className="compact-list">
            {leaves.map((leave) => (
              <div key={leave.id} className="list-row">
                <div>
                  <strong>{leave.employee}</strong>
                  <span>{leave.type} • {leave.days} day(s)</span>
                </div>
                <StatusBadge status={leave.status} />
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </div>
  );
}

function Employees({ user, employees, setEmployees, scopedEmployees }) {
  const blank = { name: '', department: 'Engineering', position: '', manager: user.name, status: 'Active', joinDate: '2026-06-20', salary: 8000000, leaveBalance: 12 };
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const manageable = canManageEmployees(user.role);
  const filtered = scopedEmployees.filter((employee) => `${employee.name} ${employee.department} ${employee.position}`.toLowerCase().includes(query.toLowerCase()));

  function submit(event) {
    event.preventDefault();
    if (!manageable) return;
    if (editingId) {
      setEmployees((current) => current.map((employee) => employee.id === editingId ? { ...employee, ...form, salary: Number(form.salary), leaveBalance: Number(form.leaveBalance) } : employee));
    } else {
      const nextId = `EMP-${String(employees.length + 1).padStart(3, '0')}`;
      setEmployees((current) => [...current, { id: nextId, ...form, salary: Number(form.salary), leaveBalance: Number(form.leaveBalance) }]);
    }
    setForm(blank);
    setEditingId(null);
  }

  function edit(employee) {
    setEditingId(employee.id);
    setForm({ ...employee });
  }

  function remove(id) {
    setEmployees((current) => current.filter((employee) => employee.id !== id));
  }

  return (
    <div className="content-stack">
      <div className="toolbar">
        <div className="search-box"><Search size={18} /><input placeholder="Search employee" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <span className="permission-note">{manageable ? 'Full HR access' : 'Limited by your role'}</span>
      </div>
      <section className="data-layout">
        <Panel title="Employee directory">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Department</th><th>Status</th><th>Leave</th><th>Salary</th><th></th></tr></thead>
              <tbody>
                {filtered.map((employee) => (
                  <tr key={employee.id}>
                    <td><strong>{employee.name}</strong><span>{employee.position}</span></td>
                    <td>{employee.department}</td>
                    <td><StatusBadge status={employee.status} /></td>
                    <td>{employee.leaveBalance} days</td>
                    <td>{user.role === 'HR Admin' ? formatCurrency(employee.salary) : 'Restricted'}</td>
                    <td className="table-actions">
                      {manageable && <button onClick={() => edit(employee)}>Edit</button>}
                      {manageable && <button className="icon-danger" onClick={() => remove(employee.id)}><Trash2 size={16} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        {manageable && (
          <Panel title={editingId ? 'Edit employee' : 'Add employee'}>
            <form className="stacked-form" onSubmit={submit}>
              <input required placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              <input required placeholder="Position" value={form.position} onChange={(event) => setForm({ ...form, position: event.target.value })} />
              <select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>
                <option>Engineering</option><option>People Ops</option><option>Sales</option><option>Finance</option>
              </select>
              <input placeholder="Manager" value={form.manager} onChange={(event) => setForm({ ...form, manager: event.target.value })} />
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                <option>Active</option><option>Probation</option><option>Inactive</option>
              </select>
              <input type="date" value={form.joinDate} onChange={(event) => setForm({ ...form, joinDate: event.target.value })} />
              <input type="number" value={form.salary} onChange={(event) => setForm({ ...form, salary: event.target.value })} />
              <input type="number" value={form.leaveBalance} onChange={(event) => setForm({ ...form, leaveBalance: event.target.value })} />
              <button className="primary-button" type="submit"><Plus size={16} /> Save employee</button>
            </form>
          </Panel>
        )}
      </section>
    </div>
  );
}

function Leave({ user, employees, leaves, setLeaves }) {
  const ownEmployee = employees.find((employee) => employee.id === user.employeeId) || employees[0];
  const [form, setForm] = useState({ employeeId: ownEmployee.id, type: 'Annual Leave', start: '2026-06-21', end: '2026-06-21', days: 1 });
  const visibleLeaves = user.role === 'Employee' ? leaves.filter((leave) => leave.employeeId === user.employeeId) : leaves;

  function submit(event) {
    event.preventDefault();
    const employee = employees.find((item) => item.id === form.employeeId);
    setLeaves((current) => [{
      id: `LV-${100 + current.length + 1}`,
      employeeId: employee.id,
      employee: employee.name,
      type: form.type,
      start: form.start,
      end: form.end,
      days: Number(form.days),
      status: 'Pending',
      approver: employee.manager,
    }, ...current]);
  }

  function updateStatus(id, status) {
    setLeaves((current) => current.map((leave) => leave.id === id ? { ...leave, status } : leave));
  }

  return (
    <section className="data-layout">
      <Panel title="Leave requests">
        <div className="compact-list">
          {visibleLeaves.map((leave) => (
            <div key={leave.id} className="approval-row">
              <div>
                <strong>{leave.employee}</strong>
                <span>{leave.type} • {leave.start} to {leave.end} • {leave.days} day(s)</span>
              </div>
              <div className="approval-actions">
                <StatusBadge status={leave.status} />
                {canApprove(user.role) && leave.status === 'Pending' && (
                  <>
                    <button className="icon-ok" onClick={() => updateStatus(leave.id, 'Approved')}><CheckCircle2 size={17} /></button>
                    <button className="icon-danger" onClick={() => updateStatus(leave.id, 'Rejected')}><XCircle size={17} /></button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="Request leave">
        <form className="stacked-form" onSubmit={submit}>
          <select value={form.employeeId} disabled={user.role === 'Employee'} onChange={(event) => setForm({ ...form, employeeId: event.target.value })}>
            {employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}
          </select>
          <select value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
            <option>Annual Leave</option><option>Sick Leave</option><option>Unpaid Leave</option>
          </select>
          <input type="date" value={form.start} onChange={(event) => setForm({ ...form, start: event.target.value })} />
          <input type="date" value={form.end} onChange={(event) => setForm({ ...form, end: event.target.value })} />
          <input type="number" min="1" value={form.days} onChange={(event) => setForm({ ...form, days: event.target.value })} />
          <button className="primary-button" type="submit"><Plus size={16} /> Submit request</button>
        </form>
      </Panel>
    </section>
  );
}

function Attendance({ user, employees, attendance, setAttendance }) {
  const visibleRows = user.role === 'Employee' ? attendance.filter((row) => row.employeeId === user.employeeId) : attendance;

  function markPresent(employee) {
    setAttendance((current) => [{
      id: Date.now(),
      employeeId: employee.id,
      employee: employee.name,
      date: '2026-06-20',
      clockIn: '09:00',
      clockOut: '-',
      status: 'Present',
    }, ...current]);
  }

  return (
    <div className="content-stack">
      <Panel title="Today attendance">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Employee</th><th>Date</th><th>Clock in</th><th>Clock out</th><th>Status</th></tr></thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.employee}</strong><span>{row.employeeId}</span></td>
                  <td>{row.date}</td>
                  <td>{row.clockIn}</td>
                  <td>{row.clockOut}</td>
                  <td><StatusBadge status={row.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {canApprove(user.role) && (
        <Panel title="Quick check-in">
          <div className="quick-grid">
            {employees.map((employee) => <button key={employee.id} onClick={() => markPresent(employee)}><Clock3 size={16} /> {employee.name}</button>)}
          </div>
        </Panel>
      )}
    </div>
  );
}

function Reports({ employees, leaves, attendance }) {
  const approvedLeave = leaves.filter((leave) => leave.status === 'Approved').reduce((sum, leave) => sum + leave.days, 0);
  const attendanceRate = Math.round((attendance.filter((row) => row.status === 'Present').length / attendance.length) * 100);
  const avgLeave = Math.round(employees.reduce((sum, employee) => sum + employee.leaveBalance, 0) / employees.length);

  return (
    <div className="content-stack">
      <section className="metric-grid">
        <Metric label="Headcount" value={employees.length} />
        <Metric label="Attendance rate" value={`${attendanceRate}%`} />
        <Metric label="Approved leave days" value={approvedLeave} />
        <Metric label="Avg leave balance" value={`${avgLeave} days`} />
      </section>
      <Panel title="Operational report">
        <div className="report-grid">
          {employees.map((employee) => (
            <div key={employee.id} className="report-card">
              <strong>{employee.name}</strong>
              <span>{employee.department} • {employee.position}</span>
              <Bar label="Leave balance" value={employee.leaveBalance} max={12} />
              <small>Payroll estimate: {formatCurrency(employee.salary)}</small>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Panel({ title, children }) {
  return (
    <section className="panel">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function StatusBadge({ status }) {
  return <span className={`status ${status.toLowerCase().replace(' ', '-')}`}>{status}</span>;
}

function Bar({ label, value, max }) {
  return (
    <div className="bar-row">
      <div><span>{label}</span><strong>{value}</strong></div>
      <div className="bar-track"><span style={{ width: `${Math.max(6, (value / max) * 100)}%` }} /></div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
