import React, { useEffect, useMemo, useState } from "react";
import {
  Search, Bell, Plus, Home, Compass, ClipboardList, UserRound, SlidersHorizontal,
  MapPin, Star, Clock3, ChevronRight, ArrowLeft, X, Check, QrCode, Package,
  CalendarDays, ShieldCheck, Sparkles, Menu, ArrowUpRight, CircleHelp, Heart,
  Handshake, Wallet, CheckCircle2, AlertCircle, Camera, Upload, Filter
} from "lucide-react";
import { initialItems, categories } from "./data";

const money = (n) => n === 0 ? "ฟรี" : `฿${n}`;
const readStore = (key, fallback) => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};

function App() {
  const [items, setItems] = useState(() => readStore("bn-items", initialItems));
  const [requests, setRequests] = useState(() => readStore("bn-requests", [
    { id: "BN-1024", itemId: 1, itemName: "เครื่องคิดเลขวิทยาศาสตร์", owner: "มินท์", date: "วันนี้ · 10:30", due: "20 ธ.ค. 2569", status: "รอรับของ", emoji: "🧮" }
  ]));
  const [page, setPage] = useState("home");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ทั้งหมด");
  const [sort, setSort] = useState("recommended");
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => localStorage.setItem("bn-items", JSON.stringify(items)), [items]);
  useEffect(() => localStorage.setItem("bn-requests", JSON.stringify(requests)), [requests]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    let list = items.filter(i => i.available && (category === "ทั้งหมด" || i.category === category) &&
      `${i.name} ${i.category} ${i.owner}`.toLowerCase().includes(query.toLowerCase()));
    if (sort === "price") list = [...list].sort((a,b) => a.price-b.price);
    if (sort === "rating") list = [...list].sort((a,b) => b.rating-a.rating);
    return list;
  }, [items, category, query, sort]);

  const notify = (message) => setToast(message);
  const go = (next) => { setPage(next); setMobileMenu(false); setSelected(null); };

  const borrow = (item) => {
    const req = {
      id: `BN-${Math.floor(1000 + Math.random()*8999)}`, itemId: item.id,
      itemName: item.name, owner: item.owner, date: "วันนี้ · เพิ่งส่งคำขอ",
      due: "กำหนดวันรับ–คืนกับเจ้าของ", status: "รอเจ้าของยืนยัน", emoji: item.emoji
    };
    setRequests(prev => [req, ...prev]);
    setSelected(null);
    go("activity");
    notify("ส่งคำขอยืมแล้ว — รอเจ้าของยืนยัน");
  };

  const addItem = (form) => {
    const newItem = { ...form, id: Date.now(), available: true, rating: 0, reviews: 0, distance: "ตำแหน่งที่คุณระบุ", color: "mint" };
    setItems(prev => [newItem, ...prev]);
    setShowAdd(false);
    go("browse");
    notify("ลงประกาศสิ่งของเรียบร้อยแล้ว");
  };

  const nav = [
    { id: "home", label: "หน้าหลัก", icon: Home },
    { id: "browse", label: "ค้นหาสิ่งของ", icon: Compass },
    { id: "activity", label: "รายการของฉัน", icon: ClipboardList },
    { id: "profile", label: "โปรไฟล์", icon: UserRound },
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <Brand />
      <div className="side-label">เมนูหลัก</div>
      <nav>{nav.map(n => <button key={n.id} className={`nav-link ${page===n.id?"active":""}`} onClick={()=>go(n.id)}><n.icon size={19}/><span>{n.label}</span>{n.id==="activity" && requests.length>0 && <i className="nav-count">{requests.length}</i>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><b>ต้องการความช่วยเหลือ?</b><p>ดูวิธีใช้งาน BorrowNear ได้ที่นี่</p><button onClick={()=>notify("คู่มือการใช้งาน: ค้นหา → จอง → นัดรับ → ยืนยันคืน")}>ดูคู่มือ <ArrowUpRight size={14}/></button></div>
        <div className="profile-mini"><div className="avatar">P</div><div><b>ผู้ใช้งานทดลอง</b><span>สมาชิก BorrowNear</span></div><button aria-label="เปิดโปรไฟล์" onClick={()=>go("profile")}><ChevronRight size={17}/></button></div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-brand" onClick={()=>go("home")}><Brand compact/></button>
        <div className="breadcrumb">BorrowNear <span>/</span> {nav.find(n=>n.id===page)?.label || "หน้าหลัก"}</div>
        <div className="top-actions"><span className="location-pill"><MapPin size={15}/> ภายในโรงเรียน <ChevronRight size={13}/></span><button className="icon-btn notification-btn" onClick={()=>setShowNotifications(true)} aria-label="การแจ้งเตือน"><Bell size={19}/><i/></button><div className="avatar small">P</div></div>
      </header>
      <div className="content">
        {page==="home" && <HomePage items={filtered} query={query} setQuery={setQuery} category={category} setCategory={setCategory} sort={sort} setSort={setSort} onSelect={setSelected} onBrowse={()=>go("browse")} onAdd={()=>setShowAdd(true)} onActivity={()=>go("activity")} requests={requests}/>}
        {page==="browse" && <BrowsePage items={filtered} query={query} setQuery={setQuery} category={category} setCategory={setCategory} sort={sort} setSort={setSort} onSelect={setSelected} onAdd={()=>setShowAdd(true)}/>}
        {page==="activity" && <ActivityPage requests={requests} setRequests={setRequests} notify={notify}/>}
        {page==="profile" && <ProfilePage requests={requests} items={items} onAdd={()=>setShowAdd(true)} notify={notify}/>}
      </div>
      <footer className="footer-note">BorrowNear <span>·</span> ยืมใกล้ตัว แบ่งปันสิ่งของอย่างคุ้มค่า <span className="demo-tag">ต้นแบบ Version 1.0</span></footer>
    </main>

    <nav className="mobile-nav">{nav.map(n=><button key={n.id} className={page===n.id?"active":""} onClick={()=>go(n.id)}><n.icon size={19}/><span>{n.label}</span></button>)}</nav>

    {selected && <ItemModal item={selected} onClose={()=>setSelected(null)} onBorrow={borrow}/>}
    {showAdd && <AddModal onClose={()=>setShowAdd(false)} onSave={addItem}/>}
    {showNotifications && <Notifications onClose={()=>setShowNotifications(false)} requests={requests}/>}
    {toast && <div className="toast"><CheckCircle2 size={18}/>{toast}</div>}
  </div>;
}

function Brand({compact=false}) {
  return <div className={`brand ${compact?"compact":""}`}><div className="brand-mark"><Handshake size={21}/></div><div><b>Borrow<span>Near</span></b><small>ยืมใกล้ตัว แบ่งปันได้</small></div></div>;
}

function SectionTitle({eyebrow,title,description,action}) {
  return <div className="section-title"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2>{description&&<p>{description}</p>}</div>{action}</div>;
}

function SearchBox({query,setQuery}) {
  return <div className="search-box"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="ค้นหาสิ่งของที่ต้องการ..." aria-label="ค้นหาสิ่งของ"/>{query&&<button onClick={()=>setQuery("")} aria-label="ล้างคำค้น"><X size={16}/></button>}<kbd>ค้นหา</kbd></div>;
}

function CategoryPills({category,setCategory}) {
  return <div className="category-row">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`category-pill ${category===c?"selected":""}`}>{c}</button>)}</div>;
}

function HomePage({items,query,setQuery,category,setCategory,sort,setSort,onSelect,onBrowse,onAdd,onActivity,requests}) {
  return <>
    <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> แบ่งปันสิ่งของใกล้ตัว</div><h1>วันนี้อยากยืมอะไร<span>?</span></h1><p>ของที่ต้องการอาจอยู่ใกล้กว่าที่คิด ลองค้นหาจากเพื่อน ๆ ในโรงเรียนได้เลย</p></div><button className="primary-btn" onClick={onAdd}><Plus size={18}/> ลงประกาศสิ่งของ</button></section>
    <section className="hero-panel"><div className="hero-copy"><span className="hero-label">BORROW SMARTER, SHARE MORE</span><h2>มีของไม่ได้ใช้?<br/><em>ส่งต่อให้คนที่ต้องการ</em></h2><p>เปลี่ยนสิ่งของที่วางไว้เฉย ๆ ให้เกิดประโยชน์ จะยืมฟรีหรือกำหนดค่าเช่าก็ได้</p><button className="hero-btn" onClick={onBrowse}>ค้นหาสิ่งของ <ArrowUpRight size={16}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-object object-book">📚</div><div className="hero-object object-calc">🧮</div><div className="hero-object object-umbrella">☂️</div><div className="hero-object object-pencil">✏️</div><div className="hero-bubble"><Heart size={15} fill="currentColor"/> Share & care</div></div></section>
    <div className="stats-row"><div className="stat-card"><div className="stat-icon mint-bg"><Package size={18}/></div><div><b>{items.length+2}</b><span>สิ่งของในชุมชนตัวอย่าง</span></div></div><div className="stat-card"><div className="stat-icon peach-bg"><Handshake size={18}/></div><div><b>{requests.length}</b><span>รายการของคุณ</span></div></div><div className="stat-card"><div className="stat-icon lilac-bg"><ShieldCheck size={18}/></div><div><b>ใกล้ตัว</b><span>เริ่มแบ่งปันในโรงเรียน</span></div></div></div>
    <section className="listing-section"><div className="section-title"><div><div className="eyebrow">DISCOVER NEAR YOU</div><h2>สิ่งของที่น่าสนใจ</h2><p>เลือกดูสิ่งของที่พร้อมให้ยืมหรือเช่า</p></div><button className="text-btn" onClick={onBrowse}>ดูทั้งหมด <ChevronRight size={16}/></button></div>
      <SearchBox query={query} setQuery={setQuery}/><CategoryPills category={category} setCategory={setCategory}/>
      <div className="item-grid">{items.slice(0,4).map(item=><ItemCard key={item.id} item={item} onClick={()=>onSelect(item)}/> )}</div>
      {items.length===0&&<EmptyState title="ยังไม่พบสิ่งของที่ค้นหา" text="ลองเปลี่ยนคำค้นหรือเลือกหมวดหมู่อื่นดูนะ"/>}
    </section>
    <section className="bottom-banner"><div className="banner-symbol">♧</div><div><b>มีสิ่งของที่ไม่ได้ใช้หรือเปล่า?</b><p>ลงประกาศง่าย ๆ ให้คนใกล้ตัวได้ใช้ประโยชน์ต่อ</p></div><button onClick={onAdd}>เริ่มแบ่งปัน <Plus size={16}/></button></section>
  </>;
}

function BrowsePage({items,query,setQuery,category,setCategory,sort,setSort,onSelect,onAdd}) {
  return <><SectionTitle eyebrow="EXPLORE" title="ค้นหาสิ่งของ" description="ค้นหาของที่ต้องการจากผู้ใช้งานในบริเวณโรงเรียน" action={<button className="primary-btn" onClick={onAdd}><Plus size={18}/> ลงประกาศ</button>}/><div className="browse-tools"><SearchBox query={query} setQuery={setQuery}/><label className="sort-select"><SlidersHorizontal size={16}/><select value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">แนะนำ</option><option value="price">ราคาต่ำไปสูง</option><option value="rating">คะแนนรีวิว</option></select></label></div><CategoryPills category={category} setCategory={setCategory}/><div className="results-line">พบ {items.length} รายการ <span>· แสดงเฉพาะสิ่งของที่พร้อมให้ยืม</span></div><div className="item-grid browse-grid">{items.map(item=><ItemCard key={item.id} item={item} onClick={()=>onSelect(item)}/>)}</div>{items.length===0&&<EmptyState title="ไม่พบสิ่งของที่ตรงกับการค้นหา" text="ลองค้นหาด้วยคำอื่น หรือกลับมาดูใหม่ภายหลัง"/>}</>;
}

function ItemCard({item,onClick}) {
  return <div className="item-card" role="button" tabIndex={0} onClick={onClick} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onClick();}}}><div className={`item-visual ${item.color}`}><span className="item-emoji">{item.emoji}</span><span className="availability"><i/> พร้อมให้ยืม</span><button className="save-heart" onClick={e=>{e.stopPropagation();e.currentTarget.classList.toggle("saved");}} aria-label="บันทึกรายการ"><Heart size={17}/></button></div><div className="item-info"><div className="item-category">{item.category}</div><h3>{item.name}</h3><div className="item-meta"><span><MapPin size={13}/>{item.distance}</span><span><Star size={13} fill="currentColor"/>{item.rating?item.rating.toFixed(1):"ใหม่"}</span></div><div className="item-card-bottom"><div className="owner"><div className="avatar tiny">{item.owner[0]}</div><span>{item.owner}</span></div><div className="price">{money(item.price)}{item.price>0&&<small> / วัน</small>}</div></div></div></div>;
}

function ItemModal({item,onClose,onBorrow}) {
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal item-modal"><button className="modal-close" onClick={onClose}><X size={20}/></button><div className={`modal-item-visual ${item.color}`}><span>{item.emoji}</span><div className="availability"><i/> พร้อมให้ยืม</div></div><div className="modal-body"><div className="item-category">{item.category}</div><h2>{item.name}</h2><div className="modal-owner"><div className="avatar">{item.owner[0]}</div><div><b>{item.owner}</b><span>เจ้าของสิ่งของ · <Star size={12} fill="currentColor"/> {item.rating?item.rating.toFixed(1):"ผู้ใช้ใหม่"}</span></div><span className="verified"><ShieldCheck size={14}/> โปรไฟล์</span></div><p className="item-description">{item.description}</p><div className="detail-lines"><div><MapPin size={16}/><span>จุดนัดรับ</span><b>{item.distance}</b></div><div><Wallet size={16}/><span>ค่าเช่า</span><b>{money(item.price)}{item.price>0?" / วัน":""}</b></div><div><ShieldCheck size={16}/><span>เงินประกัน</span><b>{money(item.deposit||0)}</b></div></div><div className="modal-hint"><AlertCircle size={16}/> นัดหมายสถานที่และวันรับ–คืนกับเจ้าของก่อนยืนยันการยืม</div><button className="primary-btn full-btn" onClick={()=>onBorrow(item)}>ส่งคำขอยืม <ArrowUpRight size={17}/></button><p className="fine-print">การส่งคำขอนี้เป็นการจำลองในต้นแบบ ยังไม่มีการชำระเงินจริง</p></div></div></div>;
}

function AddModal({onClose,onSave}) {
  const [form,setForm]=useState({name:"",category:"อุปกรณ์การเรียน",price:"0",owner:"ผู้ใช้งานทดลอง",emoji:"📦",description:"",deposit:"0"});
  const [error,setError]=useState("");
  const update=(k,v)=>setForm(p=>({...p,[k]:v}));
  const submit=e=>{e.preventDefault();if(!form.name.trim()){setError("กรุณาระบุชื่อสิ่งของ");return;}onSave({...form,price:Math.max(0,Number(form.price)||0),deposit:Math.max(0,Number(form.deposit)||0),unit:"วัน"});};
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal form-modal"><div className="modal-heading"><div><div className="eyebrow">SHARE SOMETHING</div><h2>ลงประกาศสิ่งของ</h2><p>ส่งต่อของที่ไม่ได้ใช้ ให้คนใกล้ตัวได้ใช้ประโยชน์</p></div><button className="modal-close" onClick={onClose}><X size={20}/></button></div><form onSubmit={submit}><label>ชื่อสิ่งของ <span>*</span><input value={form.name} onChange={e=>update("name",e.target.value)} placeholder="เช่น เครื่องคิดเลขวิทยาศาสตร์"/></label><div className="form-two"><label>หมวดหมู่<select value={form.category} onChange={e=>update("category",e.target.value)}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></label><label>อีโมจิแทนรูป<select value={form.emoji} onChange={e=>update("emoji",e.target.value)}>{["📦","🧮","☂️","📐","🔋","📚","🖊️","🎧","✏️"].map(c=><option key={c}>{c}</option>)}</select></label></div><label>รายละเอียด<textarea rows="3" value={form.description} onChange={e=>update("description",e.target.value)} placeholder="บอกสภาพและรายละเอียดของสิ่งของ..."/></label><div className="form-two"><label>ค่าเช่า (บาท/วัน)<input type="number" min="0" value={form.price} onChange={e=>update("price",e.target.value)}/></label><label>เงินประกัน (บาท)<input type="number" min="0" value={form.deposit} onChange={e=>update("deposit",e.target.value)}/></label></div>{error&&<div className="form-error">{error}</div>}<div className="form-note"><ShieldCheck size={16}/> ควรลงข้อมูลตามจริง และนัดรับ–คืนในจุดที่ปลอดภัยภายในโรงเรียน</div><button className="primary-btn full-btn" type="submit">เผยแพร่ประกาศ <ArrowUpRight size={17}/></button></form></div></div>;
}

function ActivityPage({requests,setRequests,notify}) {
  const [tab,setTab]=useState("all");
  const visible=requests.filter(r=>tab==="all"||(tab==="pending"&&r.status.includes("รอ"))||(tab==="active"&&r.status==="กำลังยืม")||(tab==="done"&&r.status==="คืนแล้ว"));
  const changeStatus=(id,status)=>{setRequests(prev=>prev.map(r=>r.id===id?{...r,status}:r));notify(status==="คืนแล้ว"?"บันทึกการคืนสิ่งของแล้ว":"อัปเดตสถานะรายการแล้ว");};
  return <><SectionTitle eyebrow="YOUR ACTIVITY" title="รายการของฉัน" description="ติดตามสถานะการยืมและประวัติการใช้งานของคุณ"/><div className="tabs">{[{id:"all",label:"ทั้งหมด"},{id:"pending",label:"รอดำเนินการ"},{id:"active",label:"กำลังยืม"},{id:"done",label:"คืนแล้ว"}].map(t=><button key={t.id} className={tab===t.id?"active":""} onClick={()=>setTab(t.id)}>{t.label}</button>)}</div><div className="activity-list">{visible.map(r=><div className="activity-card" key={r.id}><div className={`activity-emoji ${r.status==="คืนแล้ว"?"done":""}`}>{r.emoji}</div><div className="activity-main"><div className="activity-top"><b>{r.itemName}</b><span className={`status ${r.status==="คืนแล้ว"?"status-done":r.status.includes("รอ")?"status-pending":"status-active"}`}>{r.status}</span></div><p>เจ้าของ: {r.owner} <span>·</span> เลขที่ {r.id}</p><div className="activity-date"><CalendarDays size={14}/> {r.date} <span>·</span> คืน: {r.due}</div><div className="activity-actions">{r.status==="รอรับของ"&&<button className="outline-btn small-btn" onClick={()=>notify("QR ยืนยันการรับของ: "+r.id)}><QrCode size={15}/> แสดง QR รับของ</button>}{r.status==="กำลังยืม"&&<button className="primary-btn small-btn" onClick={()=>changeStatus(r.id,"คืนแล้ว")}><Check size={15}/> ยืนยันคืนของ</button>}{r.status==="รอเจ้าของยืนยัน"&&<span className="muted-help"><Clock3 size={14}/> รอเจ้าของตอบรับคำขอ</span>}{r.status==="คืนแล้ว"&&<span className="muted-help"><CheckCircle2 size={14}/> ทำรายการเรียบร้อย</span>}</div></div></div>)}{visible.length===0&&<EmptyState title="ยังไม่มีรายการในหมวดนี้" text="เมื่อคุณส่งคำขอยืมหรือทำรายการแล้ว รายการจะแสดงที่นี่"/>}</div><div className="prototype-note"><AlertCircle size={17}/><span>สถานะในต้นแบบนี้เป็นข้อมูลจำลอง การยืนยันรับ–คืนยังไม่ได้เชื่อมต่อกับบัญชีเจ้าของจริง</span></div></>;
}

function ProfilePage({requests,items,onAdd,notify}) {
  return <><SectionTitle eyebrow="YOUR SPACE" title="โปรไฟล์ของฉัน" description="จัดการข้อมูลและดูภาพรวมการใช้งาน BorrowNear"/><div className="profile-hero"><div className="avatar profile-avatar">P</div><div><h2>ผู้ใช้งานทดลอง</h2><p>สมาชิก BorrowNear · โรงเรียน</p><span className="member-badge"><ShieldCheck size={13}/> บัญชีตัวอย่าง</span></div><button className="outline-btn edit-profile" onClick={()=>notify("การแก้ไขโปรไฟล์จะเพิ่มในเวอร์ชันถัดไป")}>แก้ไขโปรไฟล์</button></div><div className="profile-stats"><div><b>{requests.length}</b><span>รายการยืม</span></div><div><b>{items.filter(i=>i.owner==="ผู้ใช้งานทดลอง").length}</b><span>ประกาศของฉัน</span></div><div><b>—</b><span>คะแนนรีวิว</span></div></div><SectionTitle title="การตั้งค่า" description="จัดการบัญชีและความช่วยเหลือ"/><div className="settings-list"><button onClick={()=>notify("การตั้งค่าการแจ้งเตือนจะเพิ่มในเวอร์ชันถัดไป")}><Bell/><span><b>การแจ้งเตือน</b><small>กำหนดการแจ้งเตือนการยืม–คืน</small></span><ChevronRight/></button><button onClick={()=>notify("ศูนย์ช่วยเหลืออยู่ระหว่างพัฒนา")}><CircleHelp/><span><b>ศูนย์ช่วยเหลือ</b><small>คำถามที่พบบ่อยและวิธีใช้งาน</small></span><ChevronRight/></button><button onClick={()=>notify("BorrowNear Version 1.0 · Prototype")}><ShieldCheck/><span><b>เกี่ยวกับ BorrowNear</b><small>เวอร์ชัน 1.0 · ต้นแบบโครงงาน</small></span><ChevronRight/></button></div></>;
}

function Notifications({onClose,requests}) {
  return <div className="modal-backdrop drawer-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><aside className="notification-drawer"><div className="drawer-head"><div><h2>การแจ้งเตือน</h2><p>ติดตามความเคลื่อนไหวของคุณ</p></div><button className="icon-btn" onClick={onClose}><X/></button></div>{requests.length?requests.slice(0,5).map(r=><div className="notification-item" key={r.id}><div className="notif-icon"><Package size={17}/></div><div><b>{r.status}</b><p>รายการ {r.itemName}</p><small>{r.date}</small></div></div>):<EmptyState title="ยังไม่มีการแจ้งเตือน" text="เมื่อมีความเคลื่อนไหวจะแสดงที่นี่"/>}<div className="drawer-foot">การแจ้งเตือนนี้เป็นข้อมูลจำลองในต้นแบบ</div></aside></div>;
}

function EmptyState({title,text}) {
  return <div className="empty-state"><div className="empty-icon"><Search size={22}/></div><b>{title}</b><p>{text}</p></div>;
}

export default App;