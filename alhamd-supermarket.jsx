
import { useState, useEffect, useCallback } from "react";

// ==================== STORAGE UTILITIES ====================
const STORAGE_KEYS = {
  users: "alhamd_users",
  products: "alhamd_products",
  customers: "alhamd_customers",
  debts: "alhamd_debts",
  suppliers: "alhamd_suppliers",
  purchases: "alhamd_purchases",
  sales: "alhamd_sales",
  currentUser: "alhamd_current_user",
};

const storage = {
  get: (key) => {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : null;
    } catch { return null; }
  },
  set: (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  },
};

const initData = () => {
  if (!storage.get(STORAGE_KEYS.users)) {
    storage.set(STORAGE_KEYS.users, [
      { id: "1", name: "المدير", username: "admin", password: "admin123", role: "admin", active: true, createdAt: new Date().toISOString() }
    ]);
  }
  ["products","customers","debts","suppliers","purchases","sales"].forEach(k => {
    if (!storage.get(STORAGE_KEYS[k])) storage.set(STORAGE_KEYS[k], []);
  });
};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

// ==================== ICONS ====================
const Icon = ({ name, size = 20 }) => {
  const icons = {
    home: "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
    products: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4",
    cart: "M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z M3 6h18 M16 10a4 4 0 01-8 0",
    users: "M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75",
    debt: "M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z",
    supplier: "M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z",
    sale: "M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z",
    logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9",
    plus: "M12 5v14M5 12h14",
    edit: "M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
    trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
    search: "M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0",
    back: "M19 12H5M12 19l-7-7 7-7",
    check: "M20 6L9 17l-5-5",
    x: "M18 6L6 18M6 6l12 12",
    barcode: "M3 5h2M7 5h2M3 9h2M3 13h2M7 13h2M3 17h2M7 17h2M11 5v14M15 5h2M19 5h2M15 9h2M15 13h2M19 13h2M15 17h2M19 17h2",
    eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z",
    eyeoff: "M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24 M1 1l22 22",
    money: "M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
    report: "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
    phone: "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.42 1.19 2 2 0 012.4 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.08 6.08l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z",
    warning: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01",
    store: "M2 3h20M2 3l2 16h16l2-16M2 3l2-1h16l2 1 M9 3v3a3 3 0 006 0V3",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]?.split(" M").map((d, i) => (
        <path key={i} d={i === 0 ? d : "M" + d} />
      ))}
    </svg>
  );
};

// ==================== STYLES ====================
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Tajawal:wght@400;500;700&display=swap');
  
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  
  :root {
    --green: #1B7A3E;
    --green-dark: #145F30;
    --green-light: #27AE60;
    --green-pale: #E8F5EE;
    --gold: #D4AF37;
    --gold-light: #F0D060;
    --bg: #F4F7F5;
    --white: #FFFFFF;
    --gray-100: #F0F4F2;
    --gray-200: #E2EBE6;
    --gray-400: #9AB0A2;
    --gray-600: #5A7A68;
    --gray-800: #2D4A38;
    --red: #C0392B;
    --red-light: #FADBD8;
    --blue: #2471A3;
    --blue-light: #D6EAF8;
    --orange: #D35400;
    --orange-light: #FDEBD0;
    --shadow-sm: 0 1px 4px rgba(27,122,62,0.08);
    --shadow: 0 4px 16px rgba(27,122,62,0.12);
    --shadow-lg: 0 8px 32px rgba(27,122,62,0.18);
    --radius: 14px;
    --radius-sm: 8px;
    --transition: all 0.2s ease;
  }
  
  body { font-family: 'Cairo', sans-serif; background: var(--bg); color: var(--gray-800); direction: rtl; overflow-x: hidden; }
  
  .app { max-width: 430px; margin: 0 auto; min-height: 100vh; background: var(--white); position: relative; overflow: hidden; }
  
  /* Login */
  .login-screen { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; background: linear-gradient(160deg, var(--green-dark) 0%, var(--green) 50%, var(--green-light) 100%); position: relative; overflow: hidden; }
  .login-screen::before { content: ''; position: absolute; width: 300px; height: 300px; border-radius: 50%; background: rgba(255,255,255,0.05); top: -80px; right: -80px; }
  .login-screen::after { content: ''; position: absolute; width: 200px; height: 200px; border-radius: 50%; background: rgba(255,255,255,0.05); bottom: -50px; left: -50px; }
  .login-card { background: var(--white); border-radius: 24px; padding: 32px 28px; width: 100%; max-width: 380px; box-shadow: var(--shadow-lg); position: relative; z-index: 1; }
  .login-logo { text-align: center; margin-bottom: 28px; }
  .login-logo .logo-icon { width: 72px; height: 72px; background: linear-gradient(135deg, var(--green), var(--green-light)); border-radius: 20px; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; box-shadow: 0 8px 20px rgba(27,122,62,0.3); }
  .login-logo h1 { font-size: 26px; font-weight: 900; color: var(--green-dark); }
  .login-logo p { font-size: 13px; color: var(--gray-600); margin-top: 4px; }
  .form-group { margin-bottom: 16px; }
  .form-label { display: block; font-size: 13px; font-weight: 600; color: var(--gray-800); margin-bottom: 8px; }
  .form-input { width: 100%; padding: 13px 16px; border: 2px solid var(--gray-200); border-radius: var(--radius-sm); font-family: 'Cairo', sans-serif; font-size: 15px; color: var(--gray-800); background: var(--bg); transition: var(--transition); outline: none; }
  .form-input:focus { border-color: var(--green); background: var(--white); }
  .form-input-wrap { position: relative; }
  .form-input-wrap .form-input { padding-left: 44px; }
  .form-input-icon { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--gray-400); cursor: pointer; }
  .btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 13px 20px; border-radius: var(--radius-sm); font-family: 'Cairo', sans-serif; font-size: 15px; font-weight: 700; cursor: pointer; transition: var(--transition); border: none; width: 100%; }
  .btn-primary { background: linear-gradient(135deg, var(--green), var(--green-light)); color: white; box-shadow: 0 4px 14px rgba(27,122,62,0.35); }
  .btn-primary:active { transform: scale(0.98); }
  .btn-danger { background: var(--red); color: white; }
  .btn-ghost { background: transparent; color: var(--green); border: 2px solid var(--green); }
  .btn-sm { padding: 8px 14px; font-size: 13px; width: auto; }
  .btn-icon { width: 38px; height: 38px; padding: 0; border-radius: var(--radius-sm); }
  .error-msg { background: var(--red-light); color: var(--red); padding: 10px 14px; border-radius: var(--radius-sm); font-size: 13px; margin-bottom: 16px; }
  
  /* Header */
  .header { background: linear-gradient(135deg, var(--green-dark), var(--green)); padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 100; box-shadow: var(--shadow); }
  .header-logo { display: flex; align-items: center; gap: 10px; color: white; }
  .header-logo .logo-mini { width: 36px; height: 36px; background: rgba(255,255,255,0.2); border-radius: 10px; display: flex; align-items: center; justify-content: center; }
  .header-logo h2 { font-size: 17px; font-weight: 800; }
  .header-logo p { font-size: 11px; opacity: 0.8; }
  .header-actions { display: flex; gap: 8px; }
  .header-btn { width: 36px; height: 36px; border-radius: 10px; background: rgba(255,255,255,0.15); border: none; color: white; display: flex; align-items: center; justify-content: center; cursor: pointer; }
  
  /* Bottom Nav */
  .bottom-nav { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 430px; background: var(--white); border-top: 1px solid var(--gray-200); display: flex; z-index: 100; box-shadow: 0 -4px 20px rgba(0,0,0,0.08); padding-bottom: env(safe-area-inset-bottom, 0); }
  .nav-item { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 8px 4px 10px; gap: 4px; cursor: pointer; color: var(--gray-400); transition: var(--transition); border: none; background: none; font-family: 'Cairo', sans-serif; position: relative; }
  .nav-item.active { color: var(--green); }
  .nav-item.active::before { content: ''; position: absolute; top: 0; left: 20%; right: 20%; height: 3px; background: var(--green); border-radius: 0 0 4px 4px; }
  .nav-item span { font-size: 10px; font-weight: 600; }
  
  /* Page */
  .page { padding: 16px; padding-bottom: 85px; min-height: calc(100vh - 130px); }
  
  /* Cards */
  .card { background: var(--white); border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow-sm); border: 1px solid var(--gray-200); margin-bottom: 12px; }
  .stat-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px; }
  .stat-card { background: var(--white); border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow-sm); border: 1px solid var(--gray-200); }
  .stat-card.green { background: linear-gradient(135deg, var(--green), var(--green-light)); border-color: transparent; }
  .stat-card.gold { background: linear-gradient(135deg, #B8860B, var(--gold)); border-color: transparent; }
  .stat-card.blue { background: linear-gradient(135deg, #1A5276, var(--blue)); border-color: transparent; }
  .stat-card.red { background: linear-gradient(135deg, #922B21, var(--red)); border-color: transparent; }
  .stat-card .stat-icon { width: 40px; height: 40px; border-radius: 10px; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; margin-bottom: 10px; }
  .stat-card .stat-value { font-size: 22px; font-weight: 900; color: white; }
  .stat-card .stat-label { font-size: 12px; color: rgba(255,255,255,0.85); margin-top: 2px; }
  
  /* Section */
  .section-title { font-size: 16px; font-weight: 800; color: var(--green-dark); margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
  .section-title::before { content: ''; width: 4px; height: 18px; background: var(--green); border-radius: 2px; }
  
  /* List Items */
  .list-item { background: var(--white); border-radius: var(--radius); padding: 14px 16px; box-shadow: var(--shadow-sm); border: 1px solid var(--gray-200); margin-bottom: 10px; display: flex; align-items: center; gap: 12px; }
  .list-item-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .list-item-icon.green { background: var(--green-pale); color: var(--green); }
  .list-item-icon.blue { background: var(--blue-light); color: var(--blue); }
  .list-item-icon.red { background: var(--red-light); color: var(--red); }
  .list-item-icon.gold { background: #FEF9E7; color: #B8860B; }
  .list-item-icon.orange { background: var(--orange-light); color: var(--orange); }
  .list-item-body { flex: 1; min-width: 0; }
  .list-item-title { font-size: 15px; font-weight: 700; color: var(--gray-800); }
  .list-item-sub { font-size: 12px; color: var(--gray-600); margin-top: 2px; }
  .list-item-actions { display: flex; gap: 6px; flex-shrink: 0; }
  
  /* Badges */
  .badge { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; }
  .badge-green { background: var(--green-pale); color: var(--green-dark); }
  .badge-red { background: var(--red-light); color: var(--red); }
  .badge-blue { background: var(--blue-light); color: var(--blue); }
  .badge-gold { background: #FEF9E7; color: #B8860B; }
  .badge-orange { background: var(--orange-light); color: var(--orange); }
  
  /* Modal */
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; display: flex; align-items: flex-end; backdrop-filter: blur(2px); }
  .modal-overlay.center { align-items: center; justify-content: center; padding: 20px; }
  .modal { background: var(--white); border-radius: 24px 24px 0 0; padding: 24px; width: 100%; max-height: 90vh; overflow-y: auto; }
  .modal.center { border-radius: 20px; max-width: 420px; }
  .modal-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
  .modal-title { font-size: 18px; font-weight: 800; color: var(--green-dark); }
  .modal-close { width: 32px; height: 32px; border-radius: 50%; background: var(--gray-100); border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--gray-600); }
  
  /* Search */
  .search-box { display: flex; align-items: center; gap: 10px; background: var(--gray-100); border-radius: var(--radius-sm); padding: 10px 14px; margin-bottom: 16px; }
  .search-box input { flex: 1; background: none; border: none; outline: none; font-family: 'Cairo', sans-serif; font-size: 14px; color: var(--gray-800); }
  .search-box input::placeholder { color: var(--gray-400); }
  
  /* POS */
  .pos-product { background: var(--white); border-radius: var(--radius-sm); padding: 10px; border: 2px solid var(--gray-200); cursor: pointer; transition: var(--transition); text-align: center; }
  .pos-product:active { transform: scale(0.96); border-color: var(--green); background: var(--green-pale); }
  .pos-product .product-code { font-size: 10px; color: var(--gray-400); font-weight: 700; }
  .pos-product .product-name { font-size: 12px; font-weight: 700; color: var(--gray-800); margin: 4px 0; line-height: 1.3; }
  .pos-product .product-price { font-size: 14px; font-weight: 900; color: var(--green); }
  .cart-item { display: flex; align-items: center; gap: 8px; padding: 10px 0; border-bottom: 1px solid var(--gray-200); }
  .cart-item-name { flex: 1; font-size: 13px; font-weight: 600; color: var(--gray-800); }
  .qty-btn { width: 28px; height: 28px; border-radius: 8px; border: none; cursor: pointer; font-size: 16px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .qty-btn.minus { background: var(--red-light); color: var(--red); }
  .qty-btn.plus { background: var(--green-pale); color: var(--green); }
  .qty-display { min-width: 28px; text-align: center; font-weight: 700; font-size: 14px; }
  
  /* Debt card */
  .debt-amount { font-size: 20px; font-weight: 900; color: var(--red); }
  .debt-paid { color: var(--green); }
  
  /* Select */
  .form-select { width: 100%; padding: 13px 16px; border: 2px solid var(--gray-200); border-radius: var(--radius-sm); font-family: 'Cairo', sans-serif; font-size: 15px; color: var(--gray-800); background: var(--bg); outline: none; }
  .form-select:focus { border-color: var(--green); }
  
  /* Separator */
  .sep { height: 1px; background: var(--gray-200); margin: 14px 0; }
  
  /* Alert */
  .alert { padding: 12px 16px; border-radius: var(--radius-sm); font-size: 13px; font-weight: 600; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
  .alert-warning { background: var(--orange-light); color: var(--orange); }
  .alert-success { background: var(--green-pale); color: var(--green-dark); }
  
  .fab { position: fixed; bottom: 85px; left: 20px; width: 54px; height: 54px; border-radius: 50%; background: linear-gradient(135deg, var(--green), var(--green-light)); border: none; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 6px 20px rgba(27,122,62,0.4); z-index: 50; transition: var(--transition); }
  .fab:active { transform: scale(0.92); }
  
  .empty-state { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px 24px; color: var(--gray-400); gap: 12px; }
  .empty-state p { font-size: 14px; font-weight: 600; }
  
  .total-bar { background: linear-gradient(135deg, var(--green-dark), var(--green)); border-radius: var(--radius); padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; color: white; margin-bottom: 12px; }
  .total-bar .label { font-size: 14px; opacity: 0.9; }
  .total-bar .value { font-size: 22px; font-weight: 900; }
  
  textarea.form-input { min-height: 90px; resize: vertical; }
  
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  
  .role-badge-admin { background: linear-gradient(135deg, #922B21, var(--red)); color: white; }
  .role-badge-cashier { background: linear-gradient(135deg, #1A5276, var(--blue)); color: white; }
  .role-badge-store { background: linear-gradient(135deg, #145F30, var(--green)); color: white; }
  
  .product-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px; }
  
  .sale-receipt { background: var(--white); border: 2px dashed var(--gray-200); border-radius: var(--radius); padding: 20px; }
  .receipt-header { text-align: center; margin-bottom: 16px; }
  .receipt-header h3 { font-size: 18px; font-weight: 900; color: var(--green-dark); }
  .receipt-header p { font-size: 12px; color: var(--gray-600); }
  .receipt-row { display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0; }
  .receipt-total { display: flex; justify-content: space-between; font-size: 17px; font-weight: 900; padding: 10px 0; border-top: 2px solid var(--gray-200); margin-top: 8px; color: var(--green-dark); }
  
  .tab-bar { display: flex; gap: 8px; margin-bottom: 16px; overflow-x: auto; }
  .tab { padding: 8px 16px; border-radius: 20px; border: 2px solid var(--gray-200); background: var(--white); font-family: 'Cairo', sans-serif; font-size: 13px; font-weight: 700; color: var(--gray-600); cursor: pointer; white-space: nowrap; flex-shrink: 0; }
  .tab.active { background: var(--green); border-color: var(--green); color: white; }
  
  .page-title-row { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
  .page-title-row h3 { font-size: 18px; font-weight: 800; color: var(--green-dark); }
`;

// ==================== MAIN APP ====================
export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("home");
  const [subPage, setSubPage] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    initData();
    const saved = storage.get(STORAGE_KEYS.currentUser);
    if (saved) setCurrentUser(saved);
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
    storage.set(STORAGE_KEYS.currentUser, user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    storage.set(STORAGE_KEYS.currentUser, null);
    setActiveTab("home");
  };

  const navigate = (tab, page = null, item = null) => {
    setActiveTab(tab);
    setSubPage(page);
    setSelectedItem(item);
  };

  const navItems = [
    { id: "home", icon: "home", label: "الرئيسية" },
    { id: "pos", icon: "cart", label: "البيع" },
    { id: "products", icon: "products", label: "المنتجات" },
    { id: "debts", icon: "debt", label: "الديون" },
    { id: "more", icon: "settings", label: "المزيد" },
  ];

  if (!currentUser) return (
    <>
      <style>{styles}</style>
      <LoginScreen onLogin={handleLogin} />
    </>
  );

  const canAccess = (perm) => {
    if (currentUser.role === "admin") return true;
    const perms = { cashier: ["home","pos","products"], store: ["home","products","suppliers","purchases"] };
    return perms[currentUser.role]?.includes(perm);
  };

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <Header user={currentUser} onLogout={handleLogout} />
        <main>
          {activeTab === "home" && <HomePage user={currentUser} navigate={navigate} />}
          {activeTab === "pos" && canAccess("pos") && <POSPage user={currentUser} />}
          {activeTab === "products" && canAccess("products") && <ProductsPage user={currentUser} />}
          {activeTab === "debts" && canAccess("debts") && <DebtsPage user={currentUser} />}
          {activeTab === "more" && <MorePage user={currentUser} navigate={navigate} canAccess={canAccess} />}
          {activeTab === "users" && currentUser.role === "admin" && <UsersPage />}
          {activeTab === "suppliers" && canAccess("suppliers") && <SuppliersPage />}
          {activeTab === "purchases" && canAccess("purchases") && <PurchasesPage />}
          {activeTab === "sales" && <SalesHistoryPage />}
        </main>
        <nav className="bottom-nav">
          {navItems.map(n => (
            <button key={n.id} className={`nav-item${activeTab === n.id ? " active" : ""}`} onClick={() => navigate(n.id)}>
              <Icon name={n.icon} size={22} />
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}

// ==================== LOGIN ====================
function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = () => {
    const users = storage.get(STORAGE_KEYS.users) || [];
    const user = users.find(u => u.username === username && u.password === password && u.active);
    if (user) { setError(""); onLogin(user); }
    else setError("اسم المستخدم أو كلمة المرور غير صحيحة");
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-icon"><Icon name="store" size={32} /></div>
          <h1>الحمد</h1>
          <p>سوبر ماركت | شارع العشرين - فيصل</p>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <div className="form-group">
          <label className="form-label">اسم المستخدم</label>
          <input className="form-input" value={username} onChange={e => setUsername(e.target.value)} placeholder="أدخل اسم المستخدم" />
        </div>
        <div className="form-group">
          <label className="form-label">كلمة المرور</label>
          <div className="form-input-wrap">
            <input className="form-input" type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="أدخل كلمة المرور" onKeyDown={e => e.key === "Enter" && handleSubmit()} />
            <button className="form-input-icon" onClick={() => setShowPass(!showPass)} style={{background:"none",border:"none"}}>
              <Icon name={showPass ? "eyeoff" : "eye"} size={18} />
            </button>
          </div>
        </div>
        <button className="btn btn-primary" onClick={handleSubmit}>
          <Icon name="check" size={18} /> تسجيل الدخول
        </button>
      </div>
    </div>
  );
}

// ==================== HEADER ====================
function Header({ user, onLogout }) {
  const roleLabel = { admin: "مدير", cashier: "كاشير", store: "مخزن" };
  return (
    <div className="header">
      <div className="header-logo">
        <div className="logo-mini"><Icon name="store" size={18} /></div>
        <div>
          <h2>الحمد ماركت</h2>
          <p>{user.name} • {roleLabel[user.role]}</p>
        </div>
      </div>
      <div className="header-actions">
        <button className="header-btn" onClick={onLogout}><Icon name="logout" size={18} /></button>
      </div>
    </div>
  );
}

// ==================== HOME ====================
function HomePage({ user, navigate }) {
  const products = storage.get(STORAGE_KEYS.products) || [];
  const customers = storage.get(STORAGE_KEYS.customers) || [];
  const debts = storage.get(STORAGE_KEYS.debts) || [];
  const sales = storage.get(STORAGE_KEYS.sales) || [];
  const suppliers = storage.get(STORAGE_KEYS.suppliers) || [];

  const totalDebt = debts.filter(d => !d.paid).reduce((a, d) => a + (d.amount - (d.paidAmount || 0)), 0);
  const todaySales = sales.filter(s => s.date?.startsWith(new Date().toISOString().slice(0, 10))).reduce((a, s) => a + s.total, 0);
  const lowStock = products.filter(p => p.stock !== undefined && p.stock <= (p.minStock || 5)).length;

  return (
    <div className="page">
      <div className="section-title" style={{marginBottom:16}}>لوحة التحكم</div>
      <div className="stat-grid">
        <div className="stat-card green">
          <div className="stat-icon"><Icon name="sale" size={20} /></div>
          <div className="stat-value">{todaySales.toFixed(0)} ج</div>
          <div className="stat-label">مبيعات اليوم</div>
        </div>
        <div className="stat-card red">
          <div className="stat-icon"><Icon name="debt" size={20} /></div>
          <div className="stat-value">{totalDebt.toFixed(0)} ج</div>
          <div className="stat-label">إجمالي الديون</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-icon"><Icon name="products" size={20} /></div>
          <div className="stat-value">{products.length}</div>
          <div className="stat-label">المنتجات</div>
        </div>
        <div className="stat-card gold">
          <div className="stat-icon"><Icon name="users" size={20} /></div>
          <div className="stat-value">{customers.length}</div>
          <div className="stat-label">العملاء</div>
        </div>
      </div>

      {lowStock > 0 && (
        <div className="alert alert-warning">
          <Icon name="warning" size={16} />
          {lowStock} منتج وصل للحد الأدنى
        </div>
      )}

      <div className="section-title">الوصول السريع</div>
      <div className="grid-2">
        {[
          { icon: "cart", label: "نقطة البيع", tab: "pos", color: "green" },
          { icon: "debt", label: "الديون", tab: "debts", color: "red" },
          { icon: "products", label: "المنتجات", tab: "products", color: "blue" },
          { icon: "supplier", label: "الموردون", tab: "suppliers", color: "gold" },
          { icon: "report", label: "المشتريات", tab: "purchases", color: "orange" },
          { icon: "sale", label: "سجل المبيعات", tab: "sales", color: "green" },
        ].map(item => (
          <button key={item.tab} onClick={() => navigate(item.tab)} style={{
            background: "var(--white)", border: "2px solid var(--gray-200)", borderRadius: "var(--radius)",
            padding: "16px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px",
            cursor: "pointer", transition: "var(--transition)", boxShadow: "var(--shadow-sm)"
          }}>
            <div className={`list-item-icon ${item.color}`} style={{width:44,height:44}}>
              <Icon name={item.icon} size={22} />
            </div>
            <span style={{fontSize:"13px", fontWeight:"700", color:"var(--gray-800)", fontFamily:"Cairo"}}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ==================== POS ====================
function POSPage({ user }) {
  const [products] = useState(storage.get(STORAGE_KEYS.products) || []);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const [discount, setDiscount] = useState(0);

  const filtered = products.filter(p =>
    p.name.includes(search) || p.code?.includes(search)
  );

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => {
      const updated = prev.map(i => i.id === id ? { ...i, qty: i.qty + delta } : i).filter(i => i.qty > 0);
      return updated;
    });
  };

  const subtotal = cart.reduce((a, i) => a + i.price * i.qty, 0);
  const total = Math.max(0, subtotal - discount);

  const handleSell = () => {
    if (!cart.length) return;
    const sale = {
      id: uid(), date: new Date().toISOString(), items: cart,
      customerName, customerPhone, subtotal, discount, total,
      cashier: user.name,
    };
    const sales = storage.get(STORAGE_KEYS.sales) || [];
    storage.set(STORAGE_KEYS.sales, [sale, ...sales]);
    setLastSale(sale);
    setShowReceipt(true);
    setCart([]); setCustomerName(""); setCustomerPhone(""); setDiscount(0);
  };

  if (showReceipt && lastSale) return (
    <div className="page">
      <div className="page-title-row">
        <button onClick={() => setShowReceipt(false)} style={{background:"none",border:"none",cursor:"pointer",color:"var(--green)"}}><Icon name="back" size={22}/></button>
        <h3>الفاتورة</h3>
      </div>
      <div className="sale-receipt">
        <div className="receipt-header">
          <h3>🛒 الحمد سوبر ماركت</h3>
          <p>شارع العشرين - فيصل</p>
          <p style={{marginTop:4,fontSize:11}}>{new Date(lastSale.date).toLocaleString("ar-EG")}</p>
          {lastSale.customerName && <p style={{marginTop:4,fontWeight:700}}>العميل: {lastSale.customerName}</p>}
        </div>
        <div className="sep" />
        {lastSale.items.map(item => (
          <div key={item.id} className="receipt-row">
            <span>{item.name} × {item.qty}</span>
            <span>{(item.price * item.qty).toFixed(2)} ج</span>
          </div>
        ))}
        <div className="sep" />
        {lastSale.discount > 0 && (
          <div className="receipt-row">
            <span>خصم</span>
            <span style={{color:"var(--red)"}}>- {lastSale.discount.toFixed(2)} ج</span>
          </div>
        )}
        <div className="receipt-total">
          <span>الإجمالي</span>
          <span>{lastSale.total.toFixed(2)} ج</span>
        </div>
        <p style={{textAlign:"center",fontSize:11,color:"var(--gray-400)",marginTop:12}}>شكراً لتعاملكم معنا</p>
      </div>
      <button className="btn btn-primary" style={{marginTop:16}} onClick={() => setShowReceipt(false)}>بيع جديد</button>
    </div>
  );

  return (
    <div className="page">
      <div className="section-title">نقطة البيع</div>
      <div className="search-box">
        <Icon name="search" size={18} />
        <input placeholder="ابحث بالاسم أو الكود..." value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button onClick={() => setSearch("")} style={{background:"none",border:"none",cursor:"pointer",color:"var(--gray-400)"}}><Icon name="x" size={16}/></button>}
      </div>
      <div className="product-grid">
        {filtered.slice(0, 30).map(p => (
          <div key={p.id} className="pos-product" onClick={() => addToCart(p)}>
            <div className="product-code">{p.code || "---"}</div>
            <div className="product-name">{p.name}</div>
            <div className="product-price">{p.price} ج</div>
          </div>
        ))}
        {!filtered.length && <div style={{gridColumn:"1/-1",textAlign:"center",color:"var(--gray-400)",padding:"20px",fontSize:13}}>لا توجد منتجات</div>}
      </div>

      {cart.length > 0 && (
        <>
          <div className="section-title">السلة</div>
          {cart.map(item => (
            <div key={item.id} className="cart-item">
              <div className="cart-item-name">{item.name}</div>
              <button className="qty-btn minus" onClick={() => updateQty(item.id, -1)}>−</button>
              <span className="qty-display">{item.qty}</span>
              <button className="qty-btn plus" onClick={() => updateQty(item.id, 1)}>+</button>
              <span style={{minWidth:60,textAlign:"left",fontSize:13,fontWeight:700,color:"var(--green)"}}>{(item.price * item.qty).toFixed(2)} ج</span>
            </div>
          ))}
          <div className="sep" />
          <div className="grid-2" style={{marginBottom:10}}>
            <div>
              <div className="form-label">اسم العميل (اختياري)</div>
              <input className="form-input" value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="اسم العميل" style={{padding:"10px 12px"}} />
            </div>
            <div>
              <div className="form-label">خصم (ج)</div>
              <input className="form-input" type="number" value={discount} onChange={e => setDiscount(Number(e.target.value))} min={0} style={{padding:"10px 12px"}} />
            </div>
          </div>
          <div className="total-bar">
            <span className="label">الإجمالي</span>
            <span className="value">{total.toFixed(2)} ج</span>
          </div>
          <button className="btn btn-primary" onClick={handleSell}>
            <Icon name="check" size={18} /> إتمام البيع
          </button>
        </>
      )}
    </div>
  );
}

// ==================== PRODUCTS ====================
function ProductsPage({ user }) {
  const [products, setProducts] = useState(storage.get(STORAGE_KEYS.products) || []);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({ name: "", code: "", price: "", cost: "", stock: "", minStock: "", category: "", barcode: "" });

  const save = () => {
    if (!form.name || !form.price) return;
    const updated = editProduct
      ? products.map(p => p.id === editProduct.id ? { ...p, ...form, price: Number(form.price), cost: Number(form.cost), stock: Number(form.stock), minStock: Number(form.minStock) } : p)
      : [...products, { id: uid(), ...form, price: Number(form.price), cost: Number(form.cost), stock: Number(form.stock), minStock: Number(form.minStock), createdAt: new Date().toISOString() }];
    setProducts(updated);
    storage.set(STORAGE_KEYS.products, updated);
    setShowModal(false); setEditProduct(null); setForm({ name: "", code: "", price: "", cost: "", stock: "", minStock: "", category: "", barcode: "" });
  };

  const del = (id) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated); storage.set(STORAGE_KEYS.products, updated);
  };

  const openEdit = (p) => {
    setEditProduct(p);
    setForm({ name: p.name, code: p.code || "", price: p.price, cost: p.cost || "", stock: p.stock || "", minStock: p.minStock || "", category: p.category || "", barcode: p.barcode || "" });
    setShowModal(true);
  };

  const filtered = products.filter(p => p.name.includes(search) || p.code?.includes(search));

  return (
    <div className="page">
      <div className="section-title">المنتجات ({products.length})</div>
      <div className="search-box">
        <Icon name="search" size={18} />
        <input placeholder="ابحث بالاسم أو الكود..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {filtered.map(p => (
        <div key={p.id} className="list-item">
          <div className="list-item-icon blue"><Icon name="products" size={20} /></div>
          <div className="list-item-body">
            <div className="list-item-title">{p.name}</div>
            <div className="list-item-sub">
              {p.code && <span className="badge badge-blue" style={{marginLeft:6}}>#{p.code}</span>}
              {p.category && <span style={{fontSize:11,color:"var(--gray-600)"}}>{p.category}</span>}
            </div>
            <div style={{display:"flex",gap:8,marginTop:4,alignItems:"center"}}>
              <span style={{fontSize:14,fontWeight:900,color:"var(--green)"}}>{p.price} ج</span>
              {p.stock !== undefined && p.stock !== "" && (
                <span className={`badge ${p.stock <= (p.minStock || 5) ? "badge-red" : "badge-green"}`}>
                  مخزون: {p.stock}
                </span>
              )}
            </div>
          </div>
          <div className="list-item-actions">
            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => openEdit(p)}><Icon name="edit" size={16} /></button>
            <button className="btn btn-danger btn-sm btn-icon" onClick={() => del(p.id)}><Icon name="trash" size={16} /></button>
          </div>
        </div>
      ))}
      {!filtered.length && (
        <div className="empty-state"><Icon name="products" size={48} /><p>لا توجد منتجات</p></div>
      )}
      <button className="fab" onClick={() => { setEditProduct(null); setForm({ name: "", code: "", price: "", cost: "", stock: "", minStock: "", category: "", barcode: "" }); setShowModal(true); }}>
        <Icon name="plus" size={24} />
      </button>
      {showModal && (
        <div className="modal-overlay center">
          <div className="modal center">
            <div className="modal-header">
              <div className="modal-title">{editProduct ? "تعديل المنتج" : "إضافة منتج جديد"}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}><Icon name="x" size={16} /></button>
            </div>
            {[
              { key: "name", label: "اسم المنتج *", placeholder: "أدخل اسم المنتج" },
              { key: "code", label: "كود المنتج", placeholder: "مثال: P001" },
              { key: "barcode", label: "الباركود", placeholder: "رقم الباركود" },
              { key: "category", label: "الفئة", placeholder: "مثال: مواد غذائية" },
              { key: "price", label: "سعر البيع (ج) *", placeholder: "0.00", type: "number" },
              { key: "cost", label: "سعر الشراء (ج)", placeholder: "0.00", type: "number" },
              { key: "stock", label: "الكمية في المخزون", placeholder: "0", type: "number" },
              { key: "minStock", label: "الحد الأدنى للمخزون", placeholder: "5", type: "number" },
            ].map(field => (
              <div className="form-group" key={field.key}>
                <label className="form-label">{field.label}</label>
                <input className="form-input" type={field.type || "text"} value={form[field.key]} onChange={e => setForm({ ...form, [field.key]: e.target.value })} placeholder={field.placeholder} />
              </div>
            ))}
            <button className="btn btn-primary" onClick={save}>
              <Icon name="check" size={18} /> {editProduct ? "تحديث" : "إضافة"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== DEBTS ====================
function DebtsPage({ user }) {
  const [debts, setDebts] = useState(storage.get(STORAGE_KEYS.debts) || []);
  const [tab, setTab] = useState("active");
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [showPayModal, setShowPayModal] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [form, setForm] = useState({ customerName: "", customerPhone: "", amount: "", notes: "", date: new Date().toISOString().slice(0, 10) });

  const save = () => {
    if (!form.customerName || !form.amount) return;
    const newDebt = { id: uid(), ...form, amount: Number(form.amount), paidAmount: 0, paid: false, createdAt: new Date().toISOString(), payments: [] };
    const updated = [newDebt, ...debts];
    setDebts(updated); storage.set(STORAGE_KEYS.debts, updated); setShowModal(false);
    setForm({ customerName: "", customerPhone: "", amount: "", notes: "", date: new Date().toISOString().slice(0, 10) });
  };

  const makePayment = () => {
    const amt = Number(payAmount);
    if (!amt || !showPayModal) return;
    const updated = debts.map(d => {
      if (d.id !== showPayModal.id) return d;
      const newPaid = (d.paidAmount || 0) + amt;
      return { ...d, paidAmount: newPaid, paid: newPaid >= d.amount, payments: [...(d.payments || []), { amount: amt, date: new Date().toISOString() }] };
    });
    setDebts(updated); storage.set(STORAGE_KEYS.debts, updated); setShowPayModal(null); setPayAmount("");
  };

  const del = (id) => {
    const updated = debts.filter(d => d.id !== id);
    setDebts(updated); storage.set(STORAGE_KEYS.debts, updated); setShowDetail(null);
  };

  const filtered = debts.filter(d => tab === "active" ? !d.paid : d.paid);
  const totalActive = debts.filter(d => !d.paid).reduce((a, d) => a + (d.amount - (d.paidAmount || 0)), 0);

  if (showDetail) {
    const d = showDetail;
    const remaining = d.amount - (d.paidAmount || 0);
    return (
      <div className="page">
        <div className="page-title-row">
          <button onClick={() => setShowDetail(null)} style={{background:"none",border:"none",cursor:"pointer",color:"var(--green)"}}><Icon name="back" size={22}/></button>
          <h3>ملف الدين</h3>
        </div>
        <div className="card" style={{borderRight: "4px solid var(--red)"}}>
          <div style={{fontSize:20,fontWeight:900,color:"var(--gray-800)",marginBottom:4}}>{d.customerName}</div>
          {d.customerPhone && <div style={{fontSize:13,color:"var(--gray-600)",display:"flex",alignItems:"center",gap:6}}><Icon name="phone" size={14}/>{d.customerPhone}</div>}
          <div style={{marginTop:12,display:"flex",justifyContent:"space-between"}}>
            <div><div style={{fontSize:11,color:"var(--gray-400)"}}>إجمالي الدين</div><div style={{fontSize:22,fontWeight:900,color:"var(--red)"}}>{d.amount} ج</div></div>
            <div><div style={{fontSize:11,color:"var(--gray-400)"}}>المدفوع</div><div style={{fontSize:22,fontWeight:900,color:"var(--green)"}}>{d.paidAmount || 0} ج</div></div>
            <div><div style={{fontSize:11,color:"var(--gray-400)"}}>المتبقي</div><div style={{fontSize:22,fontWeight:900,color:remaining > 0 ? "var(--red)" : "var(--green)"}}>{remaining} ج</div></div>
          </div>
          {d.notes && <div style={{marginTop:10,padding:"8px 12px",background:"var(--gray-100)",borderRadius:8,fontSize:13,color:"var(--gray-600)"}}>{d.notes}</div>}
          <div style={{marginTop:8,fontSize:11,color:"var(--gray-400)"}}>تاريخ الإضافة: {new Date(d.createdAt).toLocaleDateString("ar-EG")}</div>
        </div>
        {d.payments?.length > 0 && (
          <>
            <div className="section-title">سجل المدفوعات</div>
            {d.payments.map((p, i) => (
              <div key={i} className="list-item">
                <div className="list-item-icon green"><Icon name="money" size={18}/></div>
                <div className="list-item-body">
                  <div className="list-item-title">{p.amount} ج</div>
                  <div className="list-item-sub">{new Date(p.date).toLocaleDateString("ar-EG")}</div>
                </div>
                <span className="badge badge-green">مدفوع</span>
              </div>
            ))}
          </>
        )}
        {!d.paid && (
          <button className="btn btn-primary" style={{marginTop:8}} onClick={() => setShowPayModal(d)}>
            <Icon name="money" size={18}/> تسجيل دفعة
          </button>
        )}
        <button className="btn btn-danger" style={{marginTop:8}} onClick={() => del(d.id)}>
          <Icon name="trash" size={16}/> حذف
        </button>
        {showPayModal && (
          <div className="modal-overlay center">
            <div className="modal center">
              <div className="modal-header">
                <div className="modal-title">تسجيل دفعة</div>
                <button className="modal-close" onClick={() => setShowPayModal(null)}><Icon name="x" size={16}/></button>
              </div>
              <div className="form-group">
                <label className="form-label">المبلغ المدفوع (ج)</label>
                <input className="form-input" type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} placeholder="0.00" />
              </div>
              <button className="btn btn-primary" onClick={makePayment}><Icon name="check" size={18}/> تأكيد</button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="page">
      <div className="total-bar">
        <span className="label">إجمالي الديون المستحقة</span>
        <span className="value">{totalActive.toFixed(2)} ج</span>
      </div>
      <div className="tab-bar">
        <button className={`tab${tab === "active" ? " active" : ""}`} onClick={() => setTab("active")}>ديون قائمة ({debts.filter(d => !d.paid).length})</button>
        <button className={`tab${tab === "paid" ? " active" : ""}`} onClick={() => setTab("paid")}>مسددة ({debts.filter(d => d.paid).length})</button>
      </div>
      {filtered.map(d => (
        <div key={d.id} className="list-item" onClick={() => setShowDetail(d)} style={{cursor:"pointer"}}>
          <div className={`list-item-icon ${d.paid ? "green" : "red"}`}>
            <Icon name="debt" size={20} />
          </div>
          <div className="list-item-body">
            <div className="list-item-title">{d.customerName}</div>
            <div className="list-item-sub">{d.customerPhone || "لا يوجد رقم"}</div>
            {d.paid ? (
              <span className="badge badge-green">مسدد بالكامل</span>
            ) : (
              <div style={{fontSize:14,fontWeight:900,color:"var(--red)",marginTop:2}}>
                متبقي: {(d.amount - (d.paidAmount || 0)).toFixed(2)} ج
              </div>
            )}
          </div>
          <Icon name="back" size={18} style={{transform:"rotate(180deg)",color:"var(--gray-400)"}} />
        </div>
      ))}
      {!filtered.length && <div className="empty-state"><Icon name="debt" size={48}/><p>لا توجد ديون {tab === "active" ? "قائمة" : "مسددة"}</p></div>}
      <button className="fab" onClick={() => setShowModal(true)}><Icon name="plus" size={24}/></button>
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">إضافة دين جديد</div>
              <button className="modal-close" onClick={() => setShowModal(false)}><Icon name="x" size={16}/></button>
            </div>
            {[
              { key: "customerName", label: "اسم العميل *", placeholder: "اسم العميل" },
              { key: "customerPhone", label: "رقم الهاتف", placeholder: "01xxxxxxxxx" },
              { key: "amount", label: "مبلغ الدين (ج) *", placeholder: "0.00", type: "number" },
              { key: "date", label: "تاريخ الدين", placeholder: "", type: "date" },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input className="form-input" type={f.type || "text"} value={form[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})} placeholder={f.placeholder} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">ملاحظات</label>
              <textarea className="form-input" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} placeholder="تفاصيل إضافية..." />
            </div>
            <button className="btn btn-primary" onClick={save}><Icon name="check" size={18}/> إضافة</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== MORE PAGE ====================
function MorePage({ user, navigate, canAccess }) {
  const items = [
    { icon: "users", label: "إدارة المستخدمين", tab: "users", admin: true, color: "blue" },
    { icon: "supplier", label: "الموردون", tab: "suppliers", color: "gold" },
    { icon: "report", label: "المشتريات", tab: "purchases", color: "orange" },
    { icon: "sale", label: "سجل المبيعات", tab: "sales", color: "green" },
  ];
  return (
    <div className="page">
      <div className="section-title">قائمة إضافية</div>
      {items.filter(i => !i.admin || user.role === "admin").map(item => (
        <div key={item.tab} className="list-item" onClick={() => navigate(item.tab)} style={{cursor:"pointer"}}>
          <div className={`list-item-icon ${item.color}`}><Icon name={item.icon} size={22}/></div>
          <div className="list-item-body"><div className="list-item-title">{item.label}</div></div>
          <Icon name="back" size={18} style={{transform:"rotate(180deg)",color:"var(--gray-400)"}} />
        </div>
      ))}
      <div className="card" style={{marginTop:16,borderRight:"4px solid var(--green)"}}>
        <div style={{fontSize:13,fontWeight:700,color:"var(--gray-800)",marginBottom:4}}>معلومات المتجر</div>
        <div style={{fontSize:12,color:"var(--gray-600)"}}>الحمد سوبر ماركت</div>
        <div style={{fontSize:12,color:"var(--gray-600)"}}>شارع العشرين - فيصل - القاهرة</div>
        <div style={{marginTop:8,fontSize:11,color:"var(--gray-400)"}}>نظام إدارة المتجر v1.0</div>
      </div>
    </div>
  );
}

// ==================== USERS ====================
function UsersPage() {
  const [users, setUsers] = useState(storage.get(STORAGE_KEYS.users) || []);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [form, setForm] = useState({ name: "", username: "", password: "", role: "cashier", active: true });

  const roleLabels = { admin: "مدير", cashier: "كاشير", store: "أمين مخزن" };
  const roleColors = { admin: "red", cashier: "blue", store: "green" };

  const save = () => {
    if (!form.name || !form.username || (!editUser && !form.password)) return;
    const updated = editUser
      ? users.map(u => u.id === editUser.id ? { ...u, ...form } : u)
      : [...users, { id: uid(), ...form, createdAt: new Date().toISOString() }];
    setUsers(updated); storage.set(STORAGE_KEYS.users, updated); setShowModal(false); setEditUser(null);
    setForm({ name: "", username: "", password: "", role: "cashier", active: true });
  };

  const toggleActive = (id) => {
    const updated = users.map(u => u.id === id && u.role !== "admin" ? { ...u, active: !u.active } : u);
    setUsers(updated); storage.set(STORAGE_KEYS.users, updated);
  };

  return (
    <div className="page">
      <div className="section-title">إدارة المستخدمين ({users.length})</div>
      {users.map(u => (
        <div key={u.id} className="list-item">
          <div className={`list-item-icon ${roleColors[u.role]}`}><Icon name="users" size={20}/></div>
          <div className="list-item-body">
            <div className="list-item-title">{u.name}</div>
            <div className="list-item-sub">@{u.username}</div>
            <div style={{display:"flex",gap:6,marginTop:4}}>
              <span className={`badge badge-${roleColors[u.role]}`}>{roleLabels[u.role]}</span>
              <span className={`badge ${u.active ? "badge-green" : "badge-red"}`}>{u.active ? "نشط" : "موقوف"}</span>
            </div>
          </div>
          <div className="list-item-actions">
            {u.role !== "admin" && (
              <button className={`btn ${u.active ? "btn-danger" : "btn-ghost"} btn-sm`} onClick={() => toggleActive(u.id)} style={{fontSize:11}}>
                {u.active ? "إيقاف" : "تفعيل"}
              </button>
            )}
            <button className="btn btn-ghost btn-sm btn-icon" onClick={() => { setEditUser(u); setForm({ name: u.name, username: u.username, password: "", role: u.role, active: u.active }); setShowModal(true); }}>
              <Icon name="edit" size={16}/>
            </button>
          </div>
        </div>
      ))}
      <button className="fab" onClick={() => { setEditUser(null); setShowModal(true); }}><Icon name="plus" size={24}/></button>
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editUser ? "تعديل المستخدم" : "إضافة مستخدم"}</div>
              <button className="modal-close" onClick={() => setShowModal(false)}><Icon name="x" size={16}/></button>
            </div>
            {[
              { key: "name", label: "الاسم الكامل *", placeholder: "اسم المستخدم" },
              { key: "username", label: "اسم الدخول *", placeholder: "username" },
              { key: "password", label: editUser ? "كلمة مرور جديدة (اتركها فارغة للإبقاء)" : "كلمة المرور *", placeholder: "••••••••", type: "password" },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input className="form-input" type={f.type || "text"} value={form[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})} placeholder={f.placeholder} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">الصلاحية</label>
              <select className="form-select" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                <option value="admin">مدير (وصول كامل)</option>
                <option value="cashier">كاشير (بيع وعرض المنتجات)</option>
                <option value="store">أمين مخزن (المنتجات والموردين)</option>
              </select>
            </div>
            <button className="btn btn-primary" onClick={save}><Icon name="check" size={18}/> {editUser ? "تحديث" : "إضافة"}</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== SUPPLIERS ====================
function SuppliersPage() {
  const [suppliers, setSuppliers] = useState(storage.get(STORAGE_KEYS.suppliers) || []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", company: "", address: "", notes: "" });

  const save = () => {
    if (!form.name) return;
    const updated = [...suppliers, { id: uid(), ...form, createdAt: new Date().toISOString() }];
    setSuppliers(updated); storage.set(STORAGE_KEYS.suppliers, updated); setShowModal(false);
    setForm({ name: "", phone: "", company: "", address: "", notes: "" });
  };

  const del = (id) => {
    const updated = suppliers.filter(s => s.id !== id);
    setSuppliers(updated); storage.set(STORAGE_KEYS.suppliers, updated);
  };

  return (
    <div className="page">
      <div className="section-title">الموردون ({suppliers.length})</div>
      {suppliers.map(s => (
        <div key={s.id} className="list-item">
          <div className="list-item-icon gold"><Icon name="supplier" size={20}/></div>
          <div className="list-item-body">
            <div className="list-item-title">{s.name}</div>
            {s.company && <div className="list-item-sub">{s.company}</div>}
            {s.phone && <div style={{fontSize:12,color:"var(--blue)",display:"flex",alignItems:"center",gap:4,marginTop:2}}><Icon name="phone" size={12}/>{s.phone}</div>}
          </div>
          <button className="btn btn-danger btn-sm btn-icon" onClick={() => del(s.id)}><Icon name="trash" size={16}/></button>
        </div>
      ))}
      {!suppliers.length && <div className="empty-state"><Icon name="supplier" size={48}/><p>لا يوجد موردون</p></div>}
      <button className="fab" onClick={() => setShowModal(true)}><Icon name="plus" size={24}/></button>
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">إضافة مورد جديد</div>
              <button className="modal-close" onClick={() => setShowModal(false)}><Icon name="x" size={16}/></button>
            </div>
            {[
              { key: "name", label: "اسم المورد *" },
              { key: "company", label: "اسم الشركة" },
              { key: "phone", label: "رقم الهاتف" },
              { key: "address", label: "العنوان" },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input className="form-input" value={form[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})} placeholder={f.label} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">ملاحظات</label>
              <textarea className="form-input" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
            </div>
            <button className="btn btn-primary" onClick={save}><Icon name="check" size={18}/> إضافة</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== PURCHASES ====================
function PurchasesPage() {
  const [purchases, setPurchases] = useState(storage.get(STORAGE_KEYS.purchases) || []);
  const [suppliers] = useState(storage.get(STORAGE_KEYS.suppliers) || []);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ supplierId: "", invoiceNo: "", total: "", date: new Date().toISOString().slice(0,10), notes: "" });

  const save = () => {
    if (!form.total) return;
    const supplier = suppliers.find(s => s.id === form.supplierId);
    const updated = [{ id: uid(), ...form, supplierName: supplier?.name || "غير محدد", total: Number(form.total), createdAt: new Date().toISOString() }, ...purchases];
    setPurchases(updated); storage.set(STORAGE_KEYS.purchases, updated); setShowModal(false);
    setForm({ supplierId: "", invoiceNo: "", total: "", date: new Date().toISOString().slice(0,10), notes: "" });
  };

  const totalMonth = purchases.filter(p => p.date?.startsWith(new Date().toISOString().slice(0,7))).reduce((a,p) => a + p.total, 0);

  return (
    <div className="page">
      <div className="total-bar">
        <span className="label">مشتريات هذا الشهر</span>
        <span className="value">{totalMonth.toFixed(2)} ج</span>
      </div>
      <div className="section-title">قائمة المشتريات ({purchases.length})</div>
      {purchases.map(p => (
        <div key={p.id} className="list-item">
          <div className="list-item-icon orange"><Icon name="report" size={20}/></div>
          <div className="list-item-body">
            <div className="list-item-title">{p.supplierName}</div>
            <div className="list-item-sub">{p.invoiceNo ? `فاتورة: ${p.invoiceNo}` : "بدون رقم فاتورة"} • {p.date}</div>
            <div style={{fontSize:15,fontWeight:900,color:"var(--orange)",marginTop:2}}>{p.total} ج</div>
          </div>
        </div>
      ))}
      {!purchases.length && <div className="empty-state"><Icon name="report" size={48}/><p>لا توجد مشتريات</p></div>}
      <button className="fab" onClick={() => setShowModal(true)}><Icon name="plus" size={24}/></button>
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">إضافة مشتريات</div>
              <button className="modal-close" onClick={() => setShowModal(false)}><Icon name="x" size={16}/></button>
            </div>
            <div className="form-group">
              <label className="form-label">المورد</label>
              <select className="form-select" value={form.supplierId} onChange={e => setForm({...form, supplierId: e.target.value})}>
                <option value="">اختر موردًا</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            {[
              { key: "invoiceNo", label: "رقم الفاتورة" },
              { key: "total", label: "الإجمالي (ج) *", type: "number" },
              { key: "date", label: "التاريخ", type: "date" },
            ].map(f => (
              <div className="form-group" key={f.key}>
                <label className="form-label">{f.label}</label>
                <input className="form-input" type={f.type || "text"} value={form[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})} />
              </div>
            ))}
            <div className="form-group">
              <label className="form-label">ملاحظات</label>
              <textarea className="form-input" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
            </div>
            <button className="btn btn-primary" onClick={save}><Icon name="check" size={18}/> إضافة</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== SALES HISTORY ====================
function SalesHistoryPage() {
  const [sales] = useState(storage.get(STORAGE_KEYS.sales) || []);
  const [search, setSearch] = useState("");

  const filtered = sales.filter(s =>
    !search || s.customerName?.includes(search) || s.id.includes(search)
  );

  const totalToday = sales.filter(s => s.date?.startsWith(new Date().toISOString().slice(0,10))).reduce((a,s) => a + s.total, 0);

  return (
    <div className="page">
      <div className="total-bar">
        <span className="label">مبيعات اليوم</span>
        <span className="value">{totalToday.toFixed(2)} ج</span>
      </div>
      <div className="search-box">
        <Icon name="search" size={18}/>
        <input placeholder="ابحث باسم العميل..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {filtered.map(s => (
        <div key={s.id} className="list-item">
          <div className="list-item-icon green"><Icon name="sale" size={20}/></div>
          <div className="list-item-body">
            <div className="list-item-title">{s.customerName || "عميل نقدي"}</div>
            <div className="list-item-sub">{new Date(s.date).toLocaleString("ar-EG")} • {s.items.length} منتج</div>
            {s.cashier && <div style={{fontSize:11,color:"var(--gray-400)"}}>كاشير: {s.cashier}</div>}
          </div>
          <span style={{fontSize:16,fontWeight:900,color:"var(--green)"}}>{s.total} ج</span>
        </div>
      ))}
      {!filtered.length && <div className="empty-state"><Icon name="sale" size={48}/><p>لا توجد مبيعات</p></div>}
    </div>
  );
}
