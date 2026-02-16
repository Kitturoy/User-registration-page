import { useState, useRef, useEffect } from "react";

const initialForm = {
  name: "", email: "", mobile: "", address: "",
  userId: "", password: "", photoPreview: null,
};

const generateId = () => Math.random().toString(36).substr(2, 9);

const useWindowWidth = () => {
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 768);
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return width;
};

const Avatar = ({ photo, name, size = 40 }) => {
  const initials = name ? name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : "?";
  return photo ? (
    <img src={photo} alt={name} style={{
      width: size, height: size, borderRadius: "50%",
      objectFit: "cover", border: "2.5px solid #e0e7ff", flexShrink: 0,
    }} />
  ) : (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "#fff", fontWeight: 700, fontSize: size * 0.36,
      flexShrink: 0, letterSpacing: 0.5, userSelect: "none",
    }}>{initials}</div>
  );
};

const Backdrop = ({ onClose }) => (
  <div onClick={onClose} style={{
    position: "fixed", inset: 0, background: "rgba(15,15,30,0.5)",
    zIndex: 98, backdropFilter: "blur(6px)",
  }} />
);

const InputField = ({ label, type = "text", value, onChange, placeholder, required, error }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{
      display: "block", fontSize: 11, fontWeight: 700,
      color: "#6366f1", marginBottom: 5, letterSpacing: 0.8, textTransform: "uppercase",
    }}>
      {label}{required && <span style={{ color: "#ef4444", marginLeft: 2 }}>*</span>}
    </label>
    <input
      type={type} value={value} onChange={onChange} placeholder={placeholder}
      autoComplete="off"
      style={{
        width: "100%", padding: "10px 13px",
        border: error ? "1.5px solid #ef4444" : "1.5px solid #e5e7eb",
        borderRadius: 10, fontSize: 14, color: "#111827", outline: "none",
        background: "#fafafa", transition: "all 0.2s", boxSizing: "border-box",
        WebkitAppearance: "none",
      }}
      onFocus={e => { e.target.style.border = "1.5px solid #6366f1"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.12)"; e.target.style.background = "#fff"; }}
      onBlur={e => { e.target.style.border = error ? "1.5px solid #ef4444" : "1.5px solid #e5e7eb"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
    />
    {error && <p style={{ color: "#ef4444", fontSize: 11, margin: "4px 0 0", fontWeight: 500 }}>{error}</p>}
  </div>
);

const TextareaField = ({ label, value, onChange, placeholder }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{
      display: "block", fontSize: 11, fontWeight: 700,
      color: "#6366f1", marginBottom: 5, letterSpacing: 0.8, textTransform: "uppercase",
    }}>{label}</label>
    <textarea
      value={value} onChange={onChange} placeholder={placeholder} rows={2}
      style={{
        width: "100%", padding: "10px 13px", border: "1.5px solid #e5e7eb",
        borderRadius: 10, fontSize: 14, color: "#111827", outline: "none",
        background: "#fafafa", resize: "none", fontFamily: "inherit",
        transition: "all 0.2s", boxSizing: "border-box",
      }}
      onFocus={e => { e.target.style.border = "1.5px solid #6366f1"; e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.12)"; e.target.style.background = "#fff"; }}
      onBlur={e => { e.target.style.border = "1.5px solid #e5e7eb"; e.target.style.boxShadow = "none"; e.target.style.background = "#fafafa"; }}
    />
  </div>
);

export default function App() {
  const width = useWindowWidth();
  const isMobile = width < 640;
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const fileRef = useRef();

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2600);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email address";
    if (!form.mobile.trim()) e.mobile = "Mobile is required";
    else if (!/^\d{10}$/.test(form.mobile.replace(/\s/g, ""))) e.mobile = "Enter valid 10-digit number";
    if (!form.userId.trim()) e.userId = "User ID is required";
    if (!editId && !form.password.trim()) e.password = "Password is required";
    else if (!editId && form.password.length < 6) e.password = "Minimum 6 characters";
    const dup = users.find(u => u.userId === form.userId && u.id !== editId);
    if (dup) e.userId = "User ID already taken";
    return e;
  };

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm(f => ({ ...f, photoPreview: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const openAdd = () => {
    setForm(initialForm);
    setEditId(null);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (user) => {
    setForm({ name: user.name, email: user.email, mobile: user.mobile, address: user.address, userId: user.userId, password: "", photoPreview: user.photoPreview || null });
    setEditId(user.id);
    setErrors({});
    setShowForm(true);
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    if (editId) {
      setUsers(us => us.map(u => u.id === editId ? {
        ...u, name: form.name, email: form.email, mobile: form.mobile,
        address: form.address, userId: form.userId,
        ...(form.password ? { password: form.password } : {}),
        ...(form.photoPreview ? { photoPreview: form.photoPreview } : {}),
      } : u));
      showToast("User updated!");
    } else {
      setUsers(us => [...us, {
        id: generateId(), name: form.name, email: form.email,
        mobile: form.mobile, address: form.address, userId: form.userId,
        password: form.password, photoPreview: form.photoPreview,
        createdAt: new Date().toLocaleDateString("en-IN"),
      }]);
      showToast("User registered!");
    }
    setShowForm(false);
    setEditId(null);
  };

  const handleDelete = () => {
    setUsers(us => us.filter(u => u.id !== deleteId));
    setDeleteId(null);
    showToast("User deleted.", "delete");
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.userId.toLowerCase().includes(search.toLowerCase())
  );

  const fld = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const modalStyle = {
    position: "fixed",
    zIndex: 99,
    background: "#fff",
    boxShadow: "0 24px 80px rgba(0,0,0,0.2)",
    overflowY: "auto",
    ...(isMobile ? {
      bottom: 0, left: 0, right: 0,
      borderRadius: "22px 22px 0 0",
      padding: "20px 16px 36px",
      maxHeight: "92vh",
      animation: "slideUp 0.28s cubic-bezier(.22,1,.36,1)",
    } : {
      top: "50%", left: "50%",
      transform: "translate(-50%, -50%)",
      borderRadius: 20,
      padding: "36px 32px",
      width: "calc(100% - 48px)", maxWidth: 520,
      maxHeight: "90vh",
      animation: "fadeUp 0.22s cubic-bezier(.22,1,.36,1)",
    }),
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f5f7", fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&display=swap');
        *, *::before, *::after { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        html, body { margin: 0; padding: 0; overflow-x: hidden; }
        @keyframes fadeUp { from { opacity:0; transform:translate(-50%,-46%); } to { opacity:1; transform:translate(-50%,-50%); } }
        @keyframes slideUp { from { opacity:0; transform:translateY(100%); } to { opacity:1; transform:translateY(0); } }
        @keyframes toastIn { from { opacity:0; transform:translateY(-10px) scale(0.96); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes cardIn { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        .ucard { transition: transform 0.2s, box-shadow 0.2s; }
        @media (hover: hover) { .ucard:hover { transform: translateY(-2px); box-shadow: 0 10px 32px rgba(99,102,241,0.12) !important; } .ib:hover { background: #eef2ff !important; } .db:hover { background: #fef2f2 !important; } }
        input, textarea, button, select { font-family: inherit; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 4px; }
      `}</style>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 16,
          right: isMobile ? "auto" : 16,
          left: isMobile ? 16 : "auto",
          right: isMobile ? 16 : 16,
          zIndex: 200, background: "#111827", color: "#fff",
          padding: "11px 16px", borderRadius: 12, fontSize: 13, fontWeight: 500,
          display: "flex", alignItems: "center", gap: 8,
          animation: "toastIn 0.25s ease",
          boxShadow: "0 8px 28px rgba(0,0,0,0.25)",
        }}>
          <span>{toast.type === "delete" ? "🗑️" : "✅"}</span>
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{
        background: "#fff", borderBottom: "1px solid #ebebeb",
        padding: isMobile ? "0 14px" : "0 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: isMobile ? 54 : 64, position: "sticky", top: 0, zIndex: 50,
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{
            width: isMobile ? 30 : 36, height: isMobile ? 30 : 36, borderRadius: 9,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: isMobile ? 15 : 17, color: "#111827", letterSpacing: -0.3 }}>UserHub</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {!isMobile && users.length > 0 && (
            <div style={{ position: "relative" }}>
              <svg style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}
                width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users..."
                style={{
                  padding: "8px 12px 8px 30px", border: "1.5px solid #e5e7eb",
                  borderRadius: 9, fontSize: 13, outline: "none", width: 210,
                  color: "#111827", background: "#fafafa",
                }}
                onFocus={e => e.target.style.border = "1.5px solid #6366f1"}
                onBlur={e => e.target.style.border = "1.5px solid #e5e7eb"}
              />
            </div>
          )}

          {isMobile && users.length > 0 && (
            <button onClick={() => setShowSearch(s => !s)} style={{
              width: 34, height: 34, borderRadius: 9,
              border: showSearch ? "1.5px solid #6366f1" : "1.5px solid #e5e7eb",
              background: showSearch ? "#eef2ff" : "#fff", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={showSearch ? "#6366f1" : "#6b7280"} strokeWidth="2.2">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
          )}

          <button onClick={openAdd} style={{
            display: "flex", alignItems: "center", gap: 5,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            color: "#fff", border: "none", borderRadius: 10,
            padding: isMobile ? "8px 13px" : "9px 18px",
            fontSize: isMobile ? 13 : 14, fontWeight: 600, cursor: "pointer",
            boxShadow: "0 3px 12px rgba(99,102,241,0.28)",
            whiteSpace: "nowrap",
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            {isMobile ? "Add" : "Add User"}
          </button>
        </div>
      </div>

      {/* Mobile search bar */}
      {isMobile && showSearch && users.length > 0 && (
        <div style={{ background: "#fff", padding: "10px 14px", borderBottom: "1px solid #ebebeb" }}>
          <div style={{ position: "relative" }}>
            <svg style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)" }}
              width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, user ID..."
              autoFocus
              style={{
                width: "100%", padding: "9px 12px 9px 30px",
                border: "1.5px solid #6366f1", borderRadius: 9, fontSize: 14,
                outline: "none", color: "#111827", background: "#fafafa",
                boxShadow: "0 0 0 3px rgba(99,102,241,0.1)",
              }}
            />
          </div>
        </div>
      )}

      {/* Main */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: isMobile ? "18px 12px 80px" : "30px 24px" }}>
        <div style={{ marginBottom: 22 }}>
          <h1 style={{ fontSize: isMobile ? 20 : 25, fontWeight: 700, color: "#111827", margin: 0, letterSpacing: -0.5 }}>Users</h1>
          <p style={{ color: "#9ca3af", fontSize: 13, margin: "3px 0 0" }}>
            {users.length} registered user{users.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Empty state */}
        {users.length === 0 && (
          <div style={{
            textAlign: "center", padding: isMobile ? "48px 20px" : "72px 24px",
            background: "#fff", borderRadius: 18, border: "1.5px dashed #e5e7eb",
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: 16,
              background: "linear-gradient(135deg, #eef2ff, #ede9fe)",
              display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
            }}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
              </svg>
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 600, color: "#374151", margin: "0 0 6px" }}>No users yet</h3>
            <p style={{ color: "#9ca3af", fontSize: 13, marginBottom: 20 }}>Register your first user to get started</p>
            <button onClick={openAdd} style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)", color: "#fff",
              border: "none", borderRadius: 10, padding: "10px 22px",
              fontSize: 14, fontWeight: 600, cursor: "pointer",
              boxShadow: "0 4px 14px rgba(99,102,241,0.28)",
            }}>Register First User</button>
          </div>
        )}

        {/* Cards */}
        {filtered.length > 0 && (
          <div style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : width < 860 ? "repeat(2,1fr)" : "repeat(3,1fr)",
            gap: isMobile ? 10 : 14,
          }}>
            {filtered.map((user, i) => (
              <div key={user.id} className="ucard" onClick={() => setViewUser(user)}
                style={{
                  background: "#fff", borderRadius: 14,
                  padding: isMobile ? "14px 14px 12px" : "16px 16px 12px",
                  border: "1px solid #f0f0f0",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                  cursor: "pointer",
                  animation: `cardIn 0.35s ${Math.min(i * 0.04, 0.3)}s both`,
                }}>
                <div style={{ display: "flex", alignItems: "center", gap: 11, marginBottom: 10 }}>
                  <Avatar photo={user.photoPreview} name={user.name} size={isMobile ? 42 : 44} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: "#a5b4fc", fontWeight: 600 }}>@{user.userId}</div>
                  </div>
                  <div style={{ display: "flex", gap: 3, flexShrink: 0 }}>
                    <button className="ib" onClick={e => { e.stopPropagation(); openEdit(user); }} style={{
                      width: 28, height: 28, borderRadius: 7, border: "none",
                      background: "transparent", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "background 0.15s",
                    }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button className="db" onClick={e => { e.stopPropagation(); setDeleteId(user.id); }} style={{
                      width: 28, height: 28, borderRadius: 7, border: "none",
                      background: "transparent", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "background 0.15s",
                    }}>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                    <span style={{ fontSize: 12, color: "#6b7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.07 13 19.79 19.79 0 0 1 1 4.18 2 2 0 0 1 2.96 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                    <span style={{ fontSize: 12, color: "#6b7280" }}>{user.mobile}</span>
                  </div>
                  {user.address && (
                    <div style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" style={{ marginTop: 1, flexShrink: 0 }}><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg>
                      <span style={{ fontSize: 12, color: "#6b7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.address}</span>
                    </div>
                  )}
                </div>
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #f5f5f7", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 10, color: "#d1d5db" }}>Joined {user.createdAt}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e" }} />
                    <span style={{ fontSize: 10, color: "#9ca3af", fontWeight: 500 }}>Active</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {filtered.length === 0 && users.length > 0 && (
          <div style={{ textAlign: "center", padding: "50px 20px" }}>
            <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" style={{ marginBottom: 10 }}>
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p style={{ fontSize: 14, color: "#9ca3af", margin: 0 }}>No results for "<strong style={{ color: "#6b7280" }}>{search}</strong>"</p>
          </div>
        )}
      </div>

      {/* ---- Add / Edit Modal ---- */}
      {showForm && (
        <>
          <Backdrop onClose={() => setShowForm(false)} />
          <div style={modalStyle}>
            {isMobile && <div style={{ width: 36, height: 4, borderRadius: 2, background: "#e5e7eb", margin: "0 auto 18px" }} />}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: isMobile ? 17 : 19, fontWeight: 700, color: "#111827", margin: 0, letterSpacing: -0.3 }}>
                  {editId ? "Edit User" : "Register User"}
                </h2>
                <p style={{ fontSize: 12, color: "#9ca3af", margin: "3px 0 0" }}>
                  {editId ? "Update user details" : "Fill in the details below"}
                </p>
              </div>
              {!isMobile && (
                <button onClick={() => setShowForm(false)} style={{
                  width: 30, height: 30, borderRadius: 8, border: "1.5px solid #e5e7eb",
                  background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>

            {/* Photo upload */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18, padding: 12, background: "#fafafa", borderRadius: 12, border: "1.5px dashed #e5e7eb" }}>
              <Avatar photo={form.photoPreview} name={form.name} size={52} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: "#374151", margin: "0 0 5px" }}>Profile Photo</p>
                <button onClick={() => fileRef.current.click()} style={{
                  padding: "6px 12px", border: "1.5px solid #6366f1", borderRadius: 8,
                  background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer", color: "#6366f1",
                }}>
                  {form.photoPreview ? "Change" : "Upload"}
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
                <p style={{ fontSize: 10, color: "#9ca3af", margin: "3px 0 0" }}>JPG or PNG, max 5MB</p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: "0 14px" }}>
              <InputField label="Full Name" value={form.name} onChange={fld("name")} placeholder="John Doe" required error={errors.name} />
              <InputField label="User ID" value={form.userId} onChange={fld("userId")} placeholder="johndoe_01" required error={errors.userId} />
              <InputField label="Email" type="email" value={form.email} onChange={fld("email")} placeholder="john@email.com" required error={errors.email} />
              <InputField label="Mobile" value={form.mobile} onChange={fld("mobile")} placeholder="9876543210" required error={errors.mobile} />
            </div>
            <InputField
              label={editId ? "Password (leave blank to keep)" : "Password"}
              type="password" value={form.password} onChange={fld("password")}
              placeholder="••••••••" required={!editId} error={errors.password}
            />
            <TextareaField label="Address" value={form.address} onChange={fld("address")} placeholder="123 Main Street, City, State" />

            <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
              <button onClick={() => setShowForm(false)} style={{
                flex: 1, padding: "12px", border: "1.5px solid #e5e7eb", borderRadius: 10,
                background: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", color: "#374151",
              }}>Cancel</button>
              <button onClick={handleSubmit} style={{
                flex: 2, padding: "12px",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                border: "none", borderRadius: 10, color: "#fff",
                fontSize: 14, fontWeight: 600, cursor: "pointer",
                boxShadow: "0 4px 14px rgba(99,102,241,0.28)",
              }}>{editId ? "Save Changes" : "Register User"}</button>
            </div>
          </div>
        </>
      )}

      {/* ---- View User Modal ---- */}
      {viewUser && (
        <>
          <Backdrop onClose={() => setViewUser(null)} />
          <div style={modalStyle}>
            {isMobile && <div style={{ width: 36, height: 4, borderRadius: 2, background: "#e5e7eb", margin: "0 auto 18px" }} />}
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <Avatar photo={viewUser.photoPreview} name={viewUser.name} size={isMobile ? 68 : 76} />
              <h3 style={{ fontSize: isMobile ? 17 : 19, fontWeight: 700, color: "#111827", margin: "12px 0 2px" }}>{viewUser.name}</h3>
              <span style={{ fontSize: 12, color: "#a5b4fc", fontWeight: 600 }}>@{viewUser.userId}</span>
            </div>
            <div>
              {[
                { label: "Email", value: viewUser.email },
                { label: "Mobile", value: viewUser.mobile },
                { label: "Address", value: viewUser.address || "—" },
                { label: "Joined", value: viewUser.createdAt },
              ].map(row => (
                <div key={row.label} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "10px 0", borderBottom: "1px solid #f3f4f6", gap: 12,
                }}>
                  <span style={{ fontSize: 12, color: "#9ca3af", fontWeight: 700, flexShrink: 0, textTransform: "uppercase", letterSpacing: 0.5 }}>{row.label}</span>
                  <span style={{ fontSize: 13, color: "#374151", fontWeight: 500, textAlign: "right", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "65%" }}>{row.value}</span>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              <button onClick={() => { setViewUser(null); openEdit(viewUser); }} style={{
                flex: 1, padding: "11px", border: "1.5px solid #6366f1", borderRadius: 10,
                background: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", color: "#6366f1",
              }}>Edit</button>
              <button onClick={() => { setViewUser(null); setDeleteId(viewUser.id); }} style={{
                flex: 1, padding: "11px", border: "1.5px solid #fca5a5", borderRadius: 10,
                background: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", color: "#ef4444",
              }}>Delete</button>
            </div>
            {isMobile && (
              <button onClick={() => setViewUser(null)} style={{
                width: "100%", marginTop: 10, padding: "11px",
                border: "1.5px solid #e5e7eb", borderRadius: 10,
                background: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", color: "#6b7280",
              }}>Close</button>
            )}
          </div>
        </>
      )}

      {/* ---- Delete Confirm Modal ---- */}
      {deleteId && (
        <>
          <Backdrop onClose={() => setDeleteId(null)} />
          <div style={{ ...modalStyle, ...(isMobile ? {} : { maxWidth: 370 }) }}>
            {isMobile && <div style={{ width: 36, height: 4, borderRadius: 2, background: "#e5e7eb", margin: "0 auto 18px" }} />}
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: 54, height: 54, borderRadius: 14, background: "#fef2f2",
                display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px",
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
                </svg>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#111827", margin: "0 0 6px" }}>Delete User?</h3>
              <p style={{ fontSize: 13, color: "#9ca3af", margin: "0 0 22px" }}>This action is permanent and cannot be undone.</p>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setDeleteId(null)} style={{
                  flex: 1, padding: "11px", border: "1.5px solid #e5e7eb", borderRadius: 10,
                  background: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer", color: "#374151",
                }}>Cancel</button>
                <button onClick={handleDelete} style={{
                  flex: 1, padding: "11px", border: "none",
                  borderRadius: 10, background: "#ef4444", fontSize: 14, fontWeight: 600, cursor: "pointer", color: "#fff",
                }}>Delete</button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}