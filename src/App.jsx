import { useState } from 'react';
import {
  Home, Calculator, ShoppingBag, ShoppingCart, Package,
  Users, Landmark, PieChart, Sliders, FileText, Settings,
  Search, Bell, Calendar, Download, Plus, FilePlus, Receipt, CreditCard, BookOpen
} from 'lucide-react';
import './App.css';

function App() {
  const [activePeriod, setActivePeriod] = useState('الشهر');
  const [activeNav, setActiveNav] = useState('الرئيسية');

  const menuItems = [
    { name: 'الرئيسية', icon: <Home size={18} /> },
    { name: 'المحاسبة', icon: <Calculator size={18} />, hasSub: true },
    { name: 'المبيعات', icon: <ShoppingBag size={18} />, badge: 9, hasSub: true },
    { name: 'المشتريات', icon: <ShoppingCart size={18} />, badge: 5, hasSub: true },
    { name: 'إدارة المخزون', icon: <Package size={18} />, badge: 7, hasSub: true },
    { name: 'العملاء والموردون', icon: <Users size={18} />, badge: 14, hasSub: true },
    { name: 'الخزينة والبنوك', icon: <Landmark size={18} />, hasSub: true },
    { name: 'التكاليف والتوزيع', icon: <PieChart size={18} />, hasSub: true },
    { name: 'التخطيط والتحسين', icon: <Sliders size={18} />, hasSub: true },
    { name: 'التقارير ودعم القرار', icon: <FileText size={18} />, hasSub: true },
    { name: 'النظام والإعدادات', icon: <Settings size={18} />, badge: 3, hasSub: true },
  ];

  const cycleSteps = [
    { count: 12, label: 'أوامر شراء مفتوحة' },
    { count: 5, label: 'بضاعة بانتظار الاستلام' },
    { count: 4, label: 'فواتير مورد غير مرحلة' },
    { count: 9, label: 'طلبات بيع جاهزة للفوترة' },
    { count: 31, label: 'فواتير بانتظار التحصيل' },
  ];

  const kpiCards = [
    { title: 'مبيعات الشهر', value: '2,846,300', currency: 'ج.م', sub: '↑ 8.4% عن أكتوبر', subType: 'positive' },
    { title: 'مجمل الربح', value: '612,450', currency: 'ج.م', sub: 'هامش 21.5%', subType: 'neutral' },
    { title: 'النقدية والبنوك', value: '1,184,900', currency: 'ج.م', sub: '4 حسابات', subType: 'neutral' },
    { title: 'قيمة المخزون', value: '3,962,100', currency: 'ج.م', sub: 'راكد: 318,400', subType: 'warning' },
    { title: 'مستحقات العملاء', value: '1,527,800', currency: 'ج.م', sub: 'متأخر +60 يوماً: 280,800', subType: 'danger' },
    { title: 'التزامات الموردين', value: '1,093,500', currency: 'ج.م', sub: 'خلال 7 أيام: 236,000', subType: 'neutral' },
  ];

  return (
    <div className="erp-layout">
      {/* القائمة الجانبية اليمنى */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="logo-box">
            <span className="erp-badge">ERP</span>
            <span className="brand-title">نظام إدارة الأعمال</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <div
              key={item.name}
              className={`nav-item ${activeNav === item.name ? 'active' : ''}`}
              onClick={() => setActiveNav(item.name)}
            >
              <div className="nav-right">
                {item.icon}
                <span>{item.name}</span>
              </div>
              <div className="nav-left">
                {item.badge && <span className="nav-badge">{item.badge}</span>}
                {item.hasSub && <span className="arrow">‹</span>}
              </div>
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="version-badge">م 2</span>
          <span>رقم مرحلة التنفيذ، وبدون علامة = النسخة الأولى</span>
        </div>
      </aside>

      {/* المحتوى الرئيسي */}
      <div className="main-wrapper">
        {/* الشريط العلوي */}
        <header className="topbar">
          <div className="breadcrumb">
            <span>الرئيسية</span> / <strong>لوحة المدير العام</strong>
          </div>

          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input type="text" placeholder="ابحث عن صفحة أو انتقل إليها" />
          </div>

          <div className="topbar-actions">
            <div className="branch-selector">
              <Calendar size={15} />
              <span>القاهرة - 2026 ⌄</span>
            </div>
            <div className="notification-btn">
              <Bell size={18} />
              <span className="notif-count">5</span>
            </div>
            <div className="user-avatar">أح</div>
          </div>
        </header>

        {/* جسم الصفحة */}
        <main className="dashboard-content">
          {/* العنوان وأزرار الإجراءات السريعة */}
          <div className="page-header">
            <div>
              <h1>لوحة المدير العام</h1>
              <p className="subtitle">نوفمبر 2026 • الفرع: القاهرة (الرئيسي) • آخر تحديث اليوم 09:40</p>
            </div>

            <div className="quick-actions">
              <button className="btn-action"><FilePlus size={15} /> فاتورة مبيعات</button>
              <button className="btn-action"><ShoppingCart size={15} /> أمر شراء</button>
              <button className="btn-action"><Receipt size={15} /> سند قبض</button>
              <button className="btn-action"><CreditCard size={15} /> سند صرف</button>
              <button className="btn-action"><BookOpen size={15} /> قيد يومية</button>
            </div>

            <div className="filter-group">
              <div className="period-tabs">
                {['اليوم', 'الأسبوع', 'الشهر', 'السنة'].map((period) => (
                  <button
                    key={period}
                    className={activePeriod === period ? 'active' : ''}
                    onClick={() => setActivePeriod(period)}
                  >
                    {period}
                  </button>
                ))}
              </div>
              <button className="btn-export"><Download size={15} /> تصدير</button>
            </div>
          </div>

          {/* قسم دورة التشغيل الجارية */}
          <section className="cycle-section">
            <div className="section-header">
              <h2>دورة التشغيل الجارية</h2>
              <span className="hint">اضغط على أي مرحلة لفتح مستنداتها</span>
            </div>

            <div className="cycle-grid">
              {cycleSteps.map((step, index) => (
                <div key={index} className="cycle-card">
                  <div className="cycle-count">{step.count}</div>
                  <div className="cycle-label">{step.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* بطاقات المؤشرات المالية (KPIs) */}
          <section className="kpi-grid">
            {kpiCards.map((kpi, index) => (
              <div key={index} className="kpi-card">
                <div className="kpi-title">{kpi.title}</div>
                <div className="kpi-value">
                  {kpi.value} <span className="currency">{kpi.currency}</span>
                </div>
                <div className={`kpi-sub ${kpi.subType}`}>{kpi.sub}</div>
              </div>
            ))}
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;