import { useMemo, useState } from "react";
import {
  LayoutDashboard, BookOpen, Users, BookMarked, Search,
  Plus, Bell, Settings, Library, Clock, CheckCircle,
  ArrowUpLeft, Pencil, Trash2, RotateCcw, X, Menu,
  TrendingUp, CalendarDays, UserRound, ChevronLeft
} from "lucide-react";
import "./App.css";

const initialBooks = [
  { id: 1, title: "ملت عشق", author: "الیف شافاک", category: "رمان", isbn: "978-600-1001", status: "موجود" },
  { id: 2, title: "اثر مرکب", author: "دارن هاردی", category: "موفقیت", isbn: "978-600-1002", status: "امانت داده شده" },
  { id: 3, title: "انسان در جستجوی معنا", author: "ویکتور فرانکل", category: "روانشناسی", isbn: "978-600-1003", status: "موجود" },
  { id: 4, title: "قلعه حیوانات", author: "جورج اورول", category: "رمان", isbn: "978-600-1004", status: "موجود" },
  { id: 5, title: "تفکر سریع و کند", author: "دنیل کانمن", category: "روانشناسی", isbn: "978-600-1005", status: "امانت داده شده" },
  { id: 6, title: "عادت‌های اتمی", author: "جیمز کلیر", category: "موفقیت", isbn: "978-600-1006", status: "موجود" },
  { id: 7, title: "شازده کوچولو", author: "آنتوان دوسنت اگزوپری", category: "داستان", isbn: "978-600-1007", status: "موجود" },
  { id: 8, title: "بیگانه", author: "آلبر کامو", category: "فلسفه", isbn: "978-600-1008", status: "موجود" },
];

const initialLoans = [
  { id: 1, member: "سارا محمدی", book: "اثر مرکب", date: "۱۴۰۵/۰۹/۰۲", due: "۱۴۰۵/۰۹/۱۲", status: "فعال" },
  { id: 2, member: "علی رضایی", book: "تفکر سریع و کند", date: "۱۴۰۵/۰۹/۰۱", due: "۱۴۰۵/۰۹/۱۰", status: "فعال" },
  { id: 3, member: "نگار احمدی", book: "ملت عشق", date: "۱۴۰۵/۰۸/۲۰", due: "۱۴۰۵/۰۸/۳۰", status: "بازگشت داده شده" },
];

const initialMembers = [
  { id: 1001, name: "سارا محمدی", phone: "09121234567", joined: "۱۴۰۵/۰۷/۱۲" },
  { id: 1002, name: "علی رضایی", phone: "09129876543", joined: "۱۴۰۵/۰۷/۱۸" },
  { id: 1003, name: "نگار احمدی", phone: "09351234567", joined: "۱۴۰۵/۰۸/۰۲" },
  { id: 1004, name: "محمد کریمی", phone: "09191112233", joined: "۱۴۰۵/۰۸/۱۵" },
  { id: 1005, name: "نیلوفر حسینی", phone: "09361112233", joined: "۱۴۰۵/۰۸/۲۲" },
];

const formatNumber = (number) =>
  new Intl.NumberFormat("fa-IR").format(number);

function StatCard({ icon: Icon, label, value, change, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}><Icon size={22} /></div>
      <div className="stat-info">
        <span>{label}</span>
        <strong>{formatNumber(value)}</strong>
        <small><TrendingUp size={13} /> {change}</small>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  const className =
    status === "موجود" || status === "بازگشت داده شده"
      ? "success"
      : status === "فعال"
      ? "warning"
      : "neutral";

  return <span className={`status-badge ${className}`}>{status}</span>;
}

export default function App() {
  const [books, setBooks] = useState(initialBooks);
  const [loans, setLoans] = useState(initialLoans);
  const [members, setMembers] = useState(initialMembers);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("همه");
  const [bookModal, setBookModal] = useState(false);
  const [loanModal, setLoanModal] = useState(false);
  const [memberModal, setMemberModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const emptyBook = { title: "", author: "", category: "رمان", isbn: "" };
  const [bookForm, setBookForm] = useState(emptyBook);
  const [loanForm, setLoanForm] = useState({ member: "", bookId: "" });
  const [memberForm, setMemberForm] = useState({ name: "", phone: "" });

  const availableBooks = books.filter(book => book.status === "موجود").length;
  const borrowedBooks = books.filter(book => book.status === "امانت داده شده").length;
  const activeLoans = loans.filter(loan => loan.status === "فعال").length;

  const filteredBooks = useMemo(() => {
    return books.filter(book => {
      const matchesSearch =
        `${book.title} ${book.author} ${book.category} ${book.isbn}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "همه" || book.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [books, search, categoryFilter]);

  const pageTitles = {
    dashboard: "داشبورد",
    books: "مدیریت کتاب‌ها",
    loans: "مدیریت امانت‌ها",
    members: "اعضای کتابخانه",
  };

  const categories = ["همه", ...new Set(books.map(book => book.category))];

  function openBookModal(book = null) {
    setEditingBook(book);
    setBookForm(book ? {
      title: book.title,
      author: book.author,
      category: book.category,
      isbn: book.isbn,
    } : emptyBook);
    setBookModal(true);
  }

  function saveBook(event) {
    event.preventDefault();

    if (!bookForm.title.trim() || !bookForm.author.trim()) return;

    if (editingBook) {
      setBooks(prev => prev.map(book =>
        book.id === editingBook.id ? { ...book, ...bookForm } : book
      ));
    } else {
      setBooks(prev => [{
        ...bookForm,
        id: Date.now(),
        status: "موجود",
      }, ...prev]);
    }

    setBookModal(false);
  }

  function deleteBook(id) {
    const book = books.find(item => item.id === id);
    const hasActiveLoan = loans.some(
      loan => loan.book === book?.title && loan.status === "فعال"
    );

    if (hasActiveLoan) {
      alert("این کتاب امانت داده شده و فعلاً قابل حذف نیست.");
      return;
    }

    if (window.confirm("آیا از حذف این کتاب مطمئن هستید؟")) {
      setBooks(prev => prev.filter(book => book.id !== id));
    }
  }

  function saveLoan(event) {
    event.preventDefault();

    const selectedBook = books.find(
      book => book.id === Number(loanForm.bookId)
    );

    if (!selectedBook || selectedBook.status !== "موجود") return;

    const member = members.find(
      item => item.id === Number(loanForm.member)
    );

    setLoans(prev => [{
      id: Date.now(),
      member: member.name,
      book: selectedBook.title,
      date: "۱۴۰۵/۰۹/۱۳",
      due: "۱۴۰۵/۰۹/۲۳",
      status: "فعال",
    }, ...prev]);

    setBooks(prev => prev.map(book =>
      book.id === selectedBook.id
        ? { ...book, status: "امانت داده شده" }
        : book
    ));

    setLoanForm({ member: "", bookId: "" });
    setLoanModal(false);
  }

  function returnLoan(loan) {
    if (!window.confirm("بازگشت این کتاب را ثبت می‌کنید؟")) return;

    setLoans(prev => prev.map(item =>
      item.id === loan.id
        ? { ...item, status: "بازگشت داده شده" }
        : item
    ));

    setBooks(prev => prev.map(book =>
      book.title === loan.book
        ? { ...book, status: "موجود" }
        : book
    ));
  }

  function saveMember(event) {
    event.preventDefault();

    if (!memberForm.name.trim() || !memberForm.phone.trim()) return;

    setMembers(prev => [{
      id: Date.now(),
      ...memberForm,
      joined: "۱۴۰۵/۰۹/۱۳",
    }, ...prev]);

    setMemberForm({ name: "", phone: "" });
    setMemberModal(false);
  }

  const menuItems = [
    { id: "dashboard", label: "داشبورد", icon: LayoutDashboard },
    { id: "books", label: "مدیریت کتاب‌ها", icon: BookOpen },
    { id: "loans", label: "امانت‌ها", icon: BookMarked },
    { id: "members", label: "اعضای کتابخانه", icon: Users },
  ];

  function navigate(tab) {
    setActiveTab(tab);
    setMobileMenu(false);
    setSearch("");
    setCategoryFilter("همه");
  }

  return (
    <div className="app-shell" dir="rtl">
      {mobileMenu && (
        <button className="mobile-overlay" onClick={() => setMobileMenu(false)} />
      )}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo"><Library size={25} /></div>
          <div>
            <h2>کتاب‌یار</h2>
            <span>مدیریت هوشمند کتابخانه</span>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-caption">منوی اصلی</div>
        <nav className="side-nav">
          {menuItems.map(item => (
            <button
              key={item.id}
              className={`nav-link ${activeTab === item.id ? "selected" : ""}`}
              onClick={() => navigate(item.id)}
            >
              <item.icon size={19} />
              <span>{item.label}</span>
              {activeTab === item.id && <span className="active-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="quote-card">
            <BookOpen size={25} />
            <strong>یک کتاب، هزاران جهان</strong>
            <p>هر صفحه، قدمی به سوی دانایی است.</p>
          </div>

          <button className="nav-link">
            <Settings size={19} />
            <span>تنظیمات</span>
          </button>

          <div className="profile-card">
            <div className="profile-avatar">م</div>
            <div>
              <strong>مدیر کتابخانه</strong>
              <span>مدیر سیستم</span>
            </div>
            <ChevronLeft size={18} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            <button className="mobile-menu-button" onClick={() => setMobileMenu(true)}>
              <Menu size={22} />
            </button>
            <div>
              <h1>{pageTitles[activeTab]}</h1>
              <p>به پنل مدیریت کتابخانه خوش آمدید.</p>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="date-display">
              <CalendarDays size={17} />
              جمعه، ۱۳ آذر ۱۴۰۵
            </div>
            <button className="notification-button" aria-label="اعلان‌ها">
              <Bell size={19} />
              <span />
            </button>
            <div className="top-avatar">م</div>
          </div>
        </header>

        {activeTab === "dashboard" && (
          <>
            <section className="hero-banner">
              <div className="hero-copy">
                <span className="hero-eyebrow">کتابخانه دیجیتال شما</span>
                <h2>کتابخانه‌ات را هوشمندانه مدیریت کن!</h2>
                <p>همه کتاب‌ها، اعضا و امانت‌ها را در یک محیط یکپارچه مدیریت کن.</p>
                <button className="hero-button" onClick={() => navigate("books")}>
                  مشاهده کتاب‌ها <ArrowUpLeft size={17} />
                </button>
              </div>
              <div className="hero-illustration">
                <div className="hero-circle">
                  <BookOpen size={95} strokeWidth={1.2} />
                </div>
                <div className="floating-book book-one"><BookMarked /></div>
                <div className="floating-book book-two"><Library /></div>
              </div>
            </section>

            <section className="stats-grid">
              <StatCard icon={BookOpen} label="کل کتاب‌ها" value={books.length} change="مجموع کتاب‌های ثبت‌شده" color="purple" />
              <StatCard icon={CheckCircle} label="کتاب‌های موجود" value={availableBooks} change="آماده برای امانت" color="green" />
              <StatCard icon={Clock} label="کتاب‌های امانت" value={borrowedBooks} change="در اختیار اعضا" color="orange" />
              <StatCard icon={Users} label="اعضای کتابخانه" value={members.length} change="اعضای ثبت‌شده" color="blue" />
            </section>

            <section className="dashboard-grid">
              <div className="panel">
                <div className="panel-header">
                  <div>
                    <h3>کتاب‌های اخیر</h3>
                    <p>آخرین کتاب‌های ثبت‌شده در سیستم</p>
                  </div>
                  <button className="view-all" onClick={() => navigate("books")}>
                    مشاهده همه <ArrowUpLeft size={15} />
                  </button>
                </div>
                <BookTable
                  books={books.slice(0, 5)}
                  onEdit={openBookModal}
                  onDelete={deleteBook}
                />
              </div>

              <div className="panel activity-panel">
                <div className="panel-header">
                  <div>
                    <h3>آخرین امانت‌ها</h3>
                    <p>وضعیت امانت کتاب‌ها</p>
                  </div>
                  <BookMarked size={21} className="header-icon" />
                </div>

                {loans.slice(0, 5).map(loan => (
                  <div className="activity-row" key={loan.id}>
                    <div className="activity-icon"><BookMarked size={18} /></div>
                    <div className="activity-details">
                      <strong>{loan.member}</strong>
                      <span>{loan.book}</span>
                    </div>
                    <StatusBadge status={loan.status} />
                  </div>
                ))}

                <button className="activity-footer" onClick={() => navigate("loans")}>
                  مشاهده همه امانت‌ها <ArrowUpLeft size={15} />
                </button>
              </div>
            </section>
          </>
        )}

        {activeTab === "books" && (
          <section className="panel page-panel">
            <div className="panel-header">
              <div>
                <h3>فهرست کتاب‌ها</h3>
                <p>جست‌وجو، ویرایش و مدیریت مجموعه کتابخانه</p>
              </div>
              <button className="primary-button" onClick={() => openBookModal()}>
                <Plus size={18} /> افزودن کتاب
              </button>
            </div>

            <div className="table-toolbar">
              <div className="search-input">
                <Search size={18} />
                <input
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                  placeholder="جست‌وجوی نام کتاب، نویسنده یا کد..."
                />
                {search && <button onClick={() => setSearch("")}><X size={16} /></button>}
              </div>
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                {categories.map(category => <option key={category}>{category}</option>)}
              </select>
              <span className="result-number">{formatNumber(filteredBooks.length)} کتاب</span>
            </div>

            <BookTable
              books={filteredBooks}
              onEdit={openBookModal}
              onDelete={deleteBook}
            />
          </section>
        )}

        {activeTab === "loans" && (
          <section className="panel page-panel">
            <div className="panel-header">
              <div>
                <h3>مدیریت امانت‌ها</h3>
                <p>ثبت امانت جدید و پیگیری بازگشت کتاب‌ها</p>
              </div>
              <button className="primary-button" onClick={() => setLoanModal(true)}>
                <Plus size={18} /> ثبت امانت جدید
              </button>
            </div>

            <div className="loan-summary">
              <div><Clock size={20} /><span>امانت‌های فعال</span><strong>{formatNumber(activeLoans)}</strong></div>
              <div><CheckCircle size={20} /><span>بازگشت داده شده</span><strong>{formatNumber(loans.filter(l => l.status === "بازگشت داده شده").length)}</strong></div>
            </div>

            <div className="loan-list">
              {loans.map(loan => (
                <div className="loan-row" key={loan.id}>
                  <div className="loan-icon"><BookOpen size={22} /></div>
                  <div className="loan-info">
                    <strong>{loan.book}</strong>
                    <span>{loan.member} · تاریخ امانت: {loan.date}</span>
                  </div>
                  <div className="loan-date">موعد بازگشت: {loan.due}</div>
                  <StatusBadge status={loan.status} />
                  {loan.status === "فعال" && (
                    <button className="return-button" onClick={() => returnLoan(loan)}>
                      <RotateCcw size={15} /> ثبت بازگشت
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "members" && (
          <section className="panel page-panel">
            <div className="panel-header">
              <div>
                <h3>اعضای کتابخانه</h3>
                <p>مدیریت اطلاعات اعضای ثبت‌شده</p>
              </div>
              <button className="primary-button" onClick={() => setMemberModal(true)}>
                <Plus size={18} /> افزودن عضو
              </button>
            </div>

            <div className="members-grid">
              {members.map(member => (
                <div className="member-card" key={member.id}>
                  <div className="member-avatar"><UserRound size={24} /></div>
                  <strong>{member.name}</strong>
                  <span>{member.phone}</span>
                  <small>عضویت: {member.joined}</small>
                  <span className="member-id">شناسه: {formatNumber(member.id)}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {bookModal && (
        <Modal title={editingBook ? "ویرایش اطلاعات کتاب" : "افزودن کتاب جدید"} onClose={() => setBookModal(false)}>
          <form onSubmit={saveBook} className="form-content">
            <FormField label="نام کتاب">
              <input required value={bookForm.title} onChange={e => setBookForm({ ...bookForm, title: e.target.value })} placeholder="نام کتاب را وارد کنید" />
            </FormField>
            <FormField label="نام نویسنده">
              <input required value={bookForm.author} onChange={e => setBookForm({ ...bookForm, author: e.target.value })} placeholder="نام نویسنده را وارد کنید" />
            </FormField>
            <FormField label="دسته‌بندی">
              <select value={bookForm.category} onChange={e => setBookForm({ ...bookForm, category: e.target.value })}>
                {["رمان", "موفقیت", "روانشناسی", "داستان", "فلسفه", "علمی", "تاریخی"].map(cat => <option key={cat}>{cat}</option>)}
              </select>
            </FormField>
            <FormField label="شابک / کد کتاب">
              <input value={bookForm.isbn} onChange={e => setBookForm({ ...bookForm, isbn: e.target.value })} placeholder="کد کتاب (اختیاری)" />
            </FormField>
            <div className="modal-actions">
              <button type="button" className="cancel-button" onClick={() => setBookModal(false)}>انصراف</button>
              <button className="primary-button" type="submit">ذخیره کتاب</button>
            </div>
          </form>
        </Modal>
      )}

      {loanModal && (
        <Modal title="ثبت امانت جدید" onClose={() => setLoanModal(false)}>
          <form onSubmit={saveLoan} className="form-content">
            <FormField label="انتخاب عضو">
              <select required value={loanForm.member} onChange={e => setLoanForm({ ...loanForm, member: e.target.value })}>
                <option value="">یک عضو انتخاب کنید</option>
                {members.map(member => <option key={member.id} value={member.id}>{member.name}</option>)}
              </select>
            </FormField>
            <FormField label="انتخاب کتاب">
              <select required value={loanForm.bookId} onChange={e => setLoanForm({ ...loanForm, bookId: e.target.value })}>
                <option value="">یک کتاب انتخاب کنید</option>
                {books.filter(book => book.status === "موجود").map(book => <option key={book.id} value={book.id}>{book.title}</option>)}
              </select>
            </FormField>
            <div className="modal-actions">
              <button type="button" className="cancel-button" onClick={() => setLoanModal(false)}>انصراف</button>
              <button className="primary-button" type="submit">ثبت امانت</button>
            </div>
          </form>
        </Modal>
      )}

      {memberModal && (
        <Modal title="افزودن عضو جدید" onClose={() => setMemberModal(false)}>
          <form onSubmit={saveMember} className="form-content">
            <FormField label="نام و نام خانوادگی">
              <input required value={memberForm.name} onChange={e => setMemberForm({ ...memberForm, name: e.target.value })} placeholder="نام عضو" />
            </FormField>
            <FormField label="شماره تماس">
              <input required value={memberForm.phone} onChange={e => setMemberForm({ ...memberForm, phone: e.target.value })} placeholder="شماره تماس" />
            </FormField>
            <div className="modal-actions">
              <button type="button" className="cancel-button" onClick={() => setMemberModal(false)}>انصراف</button>
              <button className="primary-button" type="submit">ثبت عضو</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function BookTable({ books, onEdit, onDelete }) {
  if (!books.length) {
    return <div className="empty-state"><BookOpen size={35} /><strong>کتابی پیدا نشد</strong><span>عبارت جست‌وجو یا فیلتر را تغییر دهید.</span></div>;
  }

  return (
    <div className="table-wrap">
      <table className="books-table">
        <thead>
          <tr>
            <th>عنوان کتاب</th>
            <th>نویسنده</th>
            <th>دسته‌بندی</th>
            <th>وضعیت</th>
            <th>عملیات</th>
          </tr>
        </thead>
        <tbody>
          {books.map(book => (
            <tr key={book.id}>
              <td>
                <div className="book-title-cell">
                  <div className="mini-book-icon"><BookOpen size={17} /></div>
                  <div><strong>{book.title}</strong><small>{book.isbn || "بدون کد"}</small></div>
                </div>
              </td>
              <td>{book.author}</td>
              <td><span className="category-label">{book.category}</span></td>
              <td><StatusBadge status={book.status} /></td>
              <td>
                <div className="row-actions">
                  <button className="edit-action" onClick={() => onEdit(book)} title="ویرایش"><Pencil size={16} /></button>
                  <button className="delete-action" onClick={() => onDelete(book.id)} title="حذف"><Trash2 size={16} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal-box" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button onClick={onClose} aria-label="بستن"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return <label className="form-field"><span>{label}</span>{children}</label>;
} 