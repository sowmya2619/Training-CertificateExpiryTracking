import React, { useEffect, useMemo, useState } from "react";

const API_BASE = "http://localhost:8080/api/certifications";
const emptyForm = {
  employeeName: "", employeeCode: "", department: "",
  certificationName: "", issuingOrganization: "", issueDate: "", expiryDate: ""
};

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(data?.message || data?.error || text || `HTTP ${response.status}`);
  return data;
}

function statusOf(date) {
  if (!date) return "UNKNOWN";
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const expiry = new Date(`${date}T00:00:00`);
  const days = Math.ceil((expiry - today) / 86400000);
  return days < 0 ? "EXPIRED" : days <= 30 ? "EXPIRING_SOON" : "ACTIVE";
}
function daysLeft(date) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.ceil((new Date(`${date}T00:00:00`) - today) / 86400000);
}
function prettyDate(date) {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

export default function App() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState({ employeeName: "", certificationName: "", department: "" });
  const [modal, setModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState("");

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2800);
  };

  async function load() {
    setLoading(true); setError("");
    try {
      const data = await request(API_BASE);
      setRecords(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(`${e.message}. Check that Spring Boot is running and API_BASE uses the correct port.`);
      setRecords([]);
    } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const counts = { ACTIVE: 0, EXPIRING_SOON: 0, EXPIRED: 0 };
    records.forEach(r => { const s = statusOf(r.expiryDate); if (counts[s] !== undefined) counts[s]++; });
    return counts;
  }, [records]);

  const visible = useMemo(() => records.filter(r => {
    const text = [r.employeeName, r.employeeCode, r.department, r.certificationName, r.issuingOrganization].join(" ").toLowerCase();
    return (!query || text.includes(query.toLowerCase())) &&
      (statusFilter === "ALL" || statusOf(r.expiryDate) === statusFilter);
  }), [records, query, statusFilter]);

  function openAdd() {
    setEditingId(null); setForm(emptyForm); setFormError(""); setModal(true);
  }
  function openEdit(record) {
    setEditingId(record.id);
    setForm(Object.fromEntries(Object.keys(emptyForm).map(k => [k, record[k] ?? ""])));
    setFormError(""); setModal(true);
  }
  function updateField(e) { setForm(f => ({ ...f, [e.target.name]: e.target.value })); }

  async function submit(e) {
    e.preventDefault(); setFormError("");
    if (form.expiryDate <= form.issueDate) {
      setFormError("Expiry date must be later than issue date."); return;
    }
    try {
      await request(editingId ? `${API_BASE}/${editingId}` : API_BASE, {
        method: editingId ? "PUT" : "POST", body: JSON.stringify(form)
      });
      setModal(false); notify(editingId ? "Certificate updated" : "Certificate added"); await load();
    } catch (e) { setFormError(e.message); }
  }

  async function remove(record) {
    if (!window.confirm(`Delete the certificate for ${record.employeeName}?`)) return;
    try {
      await request(`${API_BASE}/${record.id}`, { method: "DELETE" });
      notify("Certificate deleted"); await load();
    } catch (e) { notify(`Delete failed: ${e.message}`); }
  }

  async function exactSearch(e) {
    e.preventDefault();
    if (Object.values(search).some(v => !v.trim())) {
      notify("Enter all three search fields"); return;
    }
    const params = new URLSearchParams(search);
    try {
      const found = await request(`${API_BASE}/search?${params}`);
      setQuery("");
      setStatusFilter("ALL");
      setRecords(Array.isArray(found) ? found : []);
      notify(`${Array.isArray(found) ? found.length : 0} matching record(s)`);
    } catch (e) { notify(`Search failed: ${e.message}`); }
  }

  return <div className="layout">
    <aside className="sidebar">
      <div className="brand"><div className="brand-icon">CT</div><div><b>CertTrack</b><small>PEOPLE OPERATIONS</small></div></div>
      <div className="nav-caption">WORKSPACE</div>
      <div className="nav active">▦　 Dashboard</div>
      <div className="nav">▤　 Certificates</div>
      <div className="side-tip"><span>✦</span><b>Stay certification-ready</b><p>Keep employee credentials organized and renewals on schedule.</p></div>
      <div className="connection"><i /> API integration</div>
    </aside>

    <main className="main">
      <header className="header">
        <div><div className="eyebrow">PEOPLE OPERATIONS / OVERVIEW</div><h1>Training & Certification Tracker</h1><p>Monitor credentials, validity and upcoming renewals.</p></div>
        <div className="header-actions"><span>{new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"})}</span><button className="primary" onClick={openAdd}>＋ Add certificate</button></div>
      </header>

      <section className="stats">
        <Stat title="Total certificates" value={records.length} note="All registered credentials" icon="▤" tone="purple"/>
        <Stat title="Active" value={stats.ACTIVE} note="More than 30 days remaining" icon="✓" tone="green"/>
        <Stat title="Expiring soon" value={stats.EXPIRING_SOON} note="Within the next 30 days" icon="◷" tone="amber"/>
        <Stat title="Expired" value={stats.EXPIRED} note="Renewal action required" icon="!" tone="red"/>
      </section>

      <section className="panel">
        <div className="panel-head"><div><h2>Certificate records</h2><p>Search, review and manage employee certifications.</p></div><button className="outline" onClick={load}>↻ Refresh</button></div>
        <div className="toolbar">
          <input className="quick-search" placeholder="⌕  Search employee, certificate or department..." value={query} onChange={e=>setQuery(e.target.value)}/>
          <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
            <option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="EXPIRING_SOON">Expiring soon</option><option value="EXPIRED">Expired</option>
          </select>
          <button className="outline" onClick={()=>{setQuery("");setStatusFilter("ALL");}}>Clear</button>
        </div>
        <form className="advanced" onSubmit={exactSearch}>
          <b>⌕　Exact search by 3 fields</b>
          <div className="advanced-row">
            <input placeholder="Employee name" value={search.employeeName} onChange={e=>setSearch(s=>({...s,employeeName:e.target.value}))}/>
            <input placeholder="Certification name" value={search.certificationName} onChange={e=>setSearch(s=>({...s,certificationName:e.target.value}))}/>
            <input placeholder="Department" value={search.department} onChange={e=>setSearch(s=>({...s,department:e.target.value}))}/>
            <button className="dark">Search</button>
          </div>
          <small>Searches employee name + certification name + department through your Spring Boot API.</small>
        </form>

        {error && <div className="error-box">{error} <button onClick={load}>Retry</button></div>}
        <div className="table-wrap"><table>
          <thead><tr><th>EMPLOYEE</th><th>CERTIFICATION</th><th>ISSUING ORGANIZATION</th><th>ISSUED ON</th><th>EXPIRES ON</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan="7" className="empty">Loading records...</td></tr> :
             visible.length === 0 ? <tr><td colSpan="7" className="empty">No certificate records found.</td></tr> :
             visible.map(r => {
               const status = statusOf(r.expiryDate);
               const label = status === "EXPIRING_SOON" ? "Expiring soon" : status.replace("_"," ");
               const remaining = daysLeft(r.expiryDate);
               return <tr key={r.id}>
                 <td><b>{r.employeeName}</b><small>{r.employeeCode} · {r.department}</small></td>
                 <td><b>{r.certificationName}</b><small>{remaining < 0 ? `${Math.abs(remaining)} days overdue` : `${remaining} days left`}</small></td>
                 <td>{r.issuingOrganization}</td><td>{prettyDate(r.issueDate)}</td><td>{prettyDate(r.expiryDate)}</td>
                 <td><span className={`pill ${status.toLowerCase()}`}>{label}</span></td>
                 <td><div className="actions"><button onClick={()=>openEdit(r)}>Edit</button><button className="delete" onClick={()=>remove(r)}>Delete</button></div></td>
               </tr>;
             })}
          </tbody>
        </table></div>
        <div className="table-foot">Showing {visible.length} of {records.length} records <span>Single-table certificate registry</span></div>
      </section>
      <footer>CertTrack · Training & Certification Expiry Tracker</footer>
    </main>

    {modal && <div className="backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false);}}>
      <section className="modal">
        <div className="modal-head"><div><div className="eyebrow">CERTIFICATE REGISTRY</div><h2>{editingId ? "Edit certificate" : "Add certificate"}</h2><p>Enter employee and certification information.</p></div><button className="close" onClick={()=>setModal(false)}>×</button></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <Field label="Employee name" name="employeeName" value={form.employeeName} onChange={updateField} required/>
            <Field label="Employee code" name="employeeCode" value={form.employeeCode} onChange={updateField} required/>
            <Field label="Department" name="department" value={form.department} onChange={updateField} required/>
            <Field label="Certification name" name="certificationName" value={form.certificationName} onChange={updateField} required/>
            <Field label="Issuing organization" name="issuingOrganization" value={form.issuingOrganization} onChange={updateField} required wide/>
            <Field label="Issue date" name="issueDate" type="date" value={form.issueDate} onChange={updateField} required/>
            <Field label="Expiry date" name="expiryDate" type="date" value={form.expiryDate} onChange={updateField} required/>
          </div>
          {formError && <div className="form-error">{formError}</div>}
          <div className="modal-actions"><button type="button" className="outline" onClick={()=>setModal(false)}>Cancel</button><button className="primary">{editingId ? "Update certificate" : "Save certificate"}</button></div>
        </form>
      </section>
    </div>}
    {toast && <div className="toast">{toast}</div>}
  </div>;
}

function Stat({title,value,note,icon,tone}) {
  return <article className="stat-card"><div className="stat-top">{title}<span className={`stat-icon ${tone}`}>{icon}</span></div><div className="stat-value">{value}</div><small>{note}</small></article>;
}
function Field({label,wide,...props}) {
  return <label className={wide ? "wide" : ""}>{label}<input {...props}/></label>;
}
