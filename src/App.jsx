import { useState, useEffect } from 'react'
import './App.css'

// 請在此貼上您的 Google Apps Script 網頁應用程式 URL
const GAS_URL = 'YOUR_GOOGLE_APP_SCRIPT_URL_HERE';

// --- 四季佈景主題設定 ---
const getTheme = (month) => {
  // 春季: 3, 4, 5月 (對應 month index: 2, 3, 4)
  if (month >= 2 && month <= 4) {
    return {
      name: '春', icon: '🌸',
      gradient: 'linear-gradient(135deg, #fdfbfb 0%, #f1f8f5 100%)',
      primaryText: '#065f46', btnBg: '#a7f3d0', btnText: '#065f46',
      dayBg: '#fce7f3', dayText: '#be185d',
      categoryColors: { '工作': '#7dd3fc', '生活': '#6ee7b7', '重要': '#fca5a5', '會議': '#fde047' },
      fallbackColors: ['#c4b5fd', '#f9a8d4', '#5eead4', '#93c5fd', '#fcd34d', '#fda4af']
    };
  } 
  // 夏季: 6, 7, 8月 (對應 month index: 5, 6, 7)
  else if (month >= 5 && month <= 7) {
    return {
      name: '夏', icon: '🏖️',
      gradient: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
      primaryText: '#075985', btnBg: '#bae6fd', btnText: '#0c4a6e',
      dayBg: '#fef08a', dayText: '#854d0e',
      categoryColors: { '工作': '#38bdf8', '生活': '#a3e635', '重要': '#fb923c', '會議': '#facc15' },
      fallbackColors: ['#818cf8', '#34d399', '#f472b6', '#fbbf24', '#c084fc', '#2dd4bf']
    };
  } 
  // 秋季: 9, 10, 11月 (對應 month index: 8, 9, 10)
  else if (month >= 8 && month <= 10) {
    return {
      name: '秋', icon: '🍁',
      gradient: 'linear-gradient(135deg, #fffbeb 0%, #ffedd5 100%)',
      primaryText: '#78350f', btnBg: '#fde047', btnText: '#713f12',
      dayBg: '#ffedd5', dayText: '#9a3412',
      categoryColors: { '工作': '#9ca3af', '生活': '#d97706', '重要': '#ef4444', '會議': '#f59e0b' },
      fallbackColors: ['#a78bfa', '#fb7185', '#fcd34d', '#fdba74', '#d97706', '#b45309']
    };
  } 
  // 冬季: 12, 1, 2月 (對應 month index: 11, 0, 1)
  else {
    return {
      name: '冬', icon: '❄️',
      gradient: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      primaryText: '#1e293b', btnBg: '#cbd5e1', btnText: '#0f172a',
      dayBg: '#e2e8f0', dayText: '#1e293b',
      categoryColors: { '工作': '#60a5fa', '生活': '#94a3b8', '重要': '#f87171', '會議': '#c084fc' },
      fallbackColors: ['#818cf8', '#94a3b8', '#a78bfa', '#38bdf8', '#fb7185', '#2dd4bf']
    };
  }
};

// 取得分類對應的背景顏色 (動態根據季節)
const getCategoryColor = (category, theme) => {
  if (!category) return '#d1d5db';
  if (theme.categoryColors[category]) return theme.categoryColors[category];
  
  const colors = theme.fallbackColors;
  let hash = 0;
  for (let i = 0; i < category.length; i++) hash = category.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
};

// --- 季節特效元件 ---
const SeasonalEffects = ({ season }) => {
  // 夏季：陽光灑落特效
  if (season === '夏') {
    return (
      <div className="effect-container">
        <div className="sun-ray"></div>
      </div>
    );
  }

  // 春、秋、冬：隨機落下的物件
  const items = Array.from({ length: 25 }); // 產出 25 個落下的元素
  const icon = season === '春' ? '🌸' : season === '秋' ? '🍁' : '❄️';

  return (
    <div className="effect-container">
      {items.map((_, i) => (
        <div
          key={`${season}-${i}`}
          className="falling-item"
          style={{
            left: `${Math.random() * 100}vw`,
            animationDuration: `${Math.random() * 5 + 5}s`, // 落下的持續時間 5~10 秒
            animationDelay: `${Math.random() * 5}s`,        // 落下的起始延遲 0~5 秒
            fontSize: `${Math.random() * 10 + 15}px`,       // 隨機大小
            opacity: Math.random() * 0.5 + 0.4              // 隨機不透明度
          }}
        >
          {icon}
        </div>
      ))}
    </div>
  );
};

function App() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState(['工作', '生活', '重要', '會議']);
  const [newCategory, setNewCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('calendar'); // 'list' 或 'calendar'
  const [currentDate, setCurrentDate] = useState(new Date());

  // 表單狀態
  const [form, setForm] = useState({
    title: '', startDate: '', endDate: '', category: categories[0], description: ''
  });
  const [editingEventId, setEditingEventId] = useState(null);

  // 取得目前畫面上的月份，並載入對應季節的主題
  const currentMonth = currentDate.getMonth();
  const theme = getTheme(currentMonth);

  // --- 樣式設定 (根據四季變化) ---
  const colors = { text: '#374151', border: '#e5e7eb', bgCard: 'rgba(255, 255, 255, 0.9)' };
  const btnStyle = { background: theme.btnBg, color: theme.btnText, border: 'none', padding: '10px 20px', borderRadius: '24px', cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', transition: 'background 0.3s, color 0.3s', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' };
  const btnDangerStyle = { ...btnStyle, background: '#fecdd3', color: '#881337', boxShadow: '0 2px 10px rgba(254, 205, 211, 0.4)' };
  const btnWarningStyle = { ...btnStyle, background: '#fef08a', color: '#713f12', boxShadow: '0 2px 10px rgba(254, 240, 138, 0.4)' };
  const inputStyle = { padding: '12px 16px', borderRadius: '16px', border: `2px solid ${colors.border}`, outline: 'none', fontSize: '14px', background: 'white' };
  const cardStyle = { background: colors.bgCard, padding: '24px', borderRadius: '32px', boxShadow: '0 8px 32px rgba(0,0,0,0.04)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.5)' };

  // 當元件掛載時自動從 Google Sheets 載入
  useEffect(() => {
    if (GAS_URL !== 'YOUR_GOOGLE_APP_SCRIPT_URL_HERE') {
      loadFromGoogleSheets();
    }
  }, []);

  // --- ICS 解析與產生邏輯 ---
  const formatICSDateToInput = (icsDate) => {
    if (!icsDate || icsDate.length < 8) return '';
    const yyyy = icsDate.substring(0, 4);
    const mm = icsDate.substring(4, 6);
    const dd = icsDate.substring(6, 8);
    if (icsDate.length === 8) return `${yyyy}-${mm}-${dd}`; 
    const hh = icsDate.substring(9, 11);
    const min = icsDate.substring(11, 13);
    return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
  };

  const formatInputToICSDate = (inputDate) => {
    if (!inputDate) return '';
    const date = new Date(inputDate);
    const pad = (n) => n < 10 ? '0' + n : n;
    return `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`;
  };

  const handleImportICS = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const lines = text.split(/\r\n|\n|\r/);
      const importedEvents = [];
      let currentEvent = null;

      for (let line of lines) {
        if (line.startsWith('BEGIN:VEVENT')) {
          currentEvent = { id: crypto.randomUUID(), category: categories[0] };
        } else if (line.startsWith('END:VEVENT') && currentEvent) {
          importedEvents.push(currentEvent);
          currentEvent = null;
        } else if (currentEvent) {
          if (line.startsWith('SUMMARY:')) currentEvent.title = line.substring(8);
          else if (line.startsWith('DESCRIPTION:')) currentEvent.description = line.substring(12);
          else if (line.startsWith('DTSTART:')) currentEvent.startDate = formatICSDateToInput(line.substring(8));
          else if (line.startsWith('DTEND:')) currentEvent.endDate = formatICSDateToInput(line.substring(6));
        }
      }
      setEvents((prev) => [...prev, ...importedEvents]);
      alert(`成功匯入 ${importedEvents.length} 筆行事曆！`);
    };
    reader.readAsText(file);
  };

  const handleExportICS = () => {
    let ics = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//My React Calendar//EN\n";
    events.forEach(ev => {
      ics += "BEGIN:VEVENT\n";
      if (ev.title) ics += `SUMMARY:${ev.title}\n`;
      if (ev.startDate) ics += `DTSTART:${formatInputToICSDate(ev.startDate)}\n`;
      if (ev.endDate) ics += `DTEND:${formatInputToICSDate(ev.endDate)}\n`;
      if (ev.description) ics += `DESCRIPTION:${ev.description}\n`;
      ics += "END:VEVENT\n";
    });
    ics += "END:VCALENDAR";
    
    const blob = new Blob([ics], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calendar-events.ics';
    a.click();
  };

  // --- Google Sheets 串接邏輯 ---
  const loadFromGoogleSheets = async () => {
    setLoading(true);
    try {
      const res = await fetch(GAS_URL);
      const data = await res.json();
      setEvents(data);
    } catch (error) {
      console.error('載入失敗:', error);
      alert('從 Google Sheets 載入失敗，請確認網址是否正確。');
    }
    setLoading(false);
  };

  const syncToGoogleSheets = async () => {
    setLoading(true);
    try {
      await fetch(GAS_URL, {
        method: 'POST',
        // 使用 text/plain 避免 CORS Preflight 限制
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(events)
      });
      alert('成功同步到 Google Sheets！');
    } catch (error) {
      console.error('同步失敗:', error);
      alert('同步至 Google Sheets 發生錯誤。');
    }
    setLoading(false);
  };

  // --- 介面操作 ---
  const addCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setForm({ ...form, category: newCategory.trim() });
      setNewCategory('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.startDate) return alert('請至少輸入標題與開始時間');
    
    if (editingEventId) {
      setEvents(events.map(ev => ev.id === editingEventId ? { ...form, id: editingEventId } : ev));
      setEditingEventId(null);
    } else {
      const newEvent = { ...form, id: crypto.randomUUID() };
      setEvents([...events, newEvent]);
    }
    setForm({ title: '', startDate: '', endDate: '', category: categories[0], description: '' });
  };

  const handleEdit = (ev) => {
    setForm({
      title: ev.title || '',
      startDate: ev.startDate || '',
      endDate: ev.endDate || '',
      category: ev.category || categories[0],
      description: ev.description || ''
    });
    setEditingEventId(ev.id);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // 自動捲動回上方表單
  };

  const cancelEdit = () => {
    setForm({ title: '', startDate: '', endDate: '', category: categories[0], description: '' });
    setEditingEventId(null);
  };

  const removeEvent = (id) => {
    setEvents(events.filter(ev => ev.id !== id));
    if (editingEventId === id) cancelEdit(); // 如果正在編輯該事件時刪除，則清空表單
  };

  // --- 月曆視圖渲染邏輯 ---
  const renderCalendar = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startDay = new Date(year, month, 1).getDay(); // 當月第一天是星期幾

    const cells = [];
    // 補齊前面的空白格子
    for (let i = 0; i < startDay; i++) cells.push(null);
    // 填入當月的天數
    for (let i = 1; i <= daysInMonth; i++) cells.push(new Date(year, month, i));

    // 取得該日期的所有事件
    const getEventsForDay = (date) => {
      if (!date) return [];
      // 將日期轉為 YYYY-MM-DD 格式與事件比對
      const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      return events.filter(ev => ev.startDate && ev.startDate.startsWith(dateString));
    };

    const daysOfWeek = ['日', '一', '二', '三', '四', '五', '六'];

    return (
      <div style={{ ...cardStyle, marginTop: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <button style={{...btnStyle, padding: '8px 16px'}} onClick={() => setCurrentDate(new Date(year, month - 1, 1))}>◀ 上個月</button>
          <h2 style={{ margin: 0, color: theme.primaryText, transition: 'color 0.5s' }}>{year} 年 {month + 1} 月</h2>
          <button style={{...btnStyle, padding: '8px 16px'}} onClick={() => setCurrentDate(new Date(year, month + 1, 1))}>下個月 ▶</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
          {daysOfWeek.map(day => (
            <div key={day} style={{ textAlign: 'center', fontWeight: 'bold', padding: '12px 0', background: theme.dayBg, color: theme.dayText, borderRadius: '16px', transition: '0.5s' }}>{day}</div>
          ))}
          {cells.map((date, index) => {
            const dayEvents = getEventsForDay(date);
            return (
              <div key={index} style={{ border: '2px solid #f1f5f9', minHeight: '120px', padding: '8px', borderRadius: '20px', background: date ? 'white' : '#f8fafc', transition: '0.2s', cursor: date ? 'default' : 'auto' }}>
                {date && (
                  <>
                    <div style={{ textAlign: 'center', fontWeight: 'bold', color: '#4b5563', fontSize: '14px', marginBottom: '8px', width: '28px', height: '28px', lineHeight: '28px', borderRadius: '50%', background: '#f3f4f6', margin: '0 auto 8px auto' }}>{date.getDate()}</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {dayEvents.map(ev => (
                        <div 
                          key={ev.id} 
                          title={`${ev.title}\n${ev.description || ''}`} 
                          onClick={() => handleEdit(ev)}
                          style={{ background: getCategoryColor(ev.category, theme), color: '#1f2937', fontSize: '12px', padding: '6px 8px', borderRadius: '12px', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', cursor: 'pointer', fontWeight: '500', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', transition: 'background 0.5s' }}
                        >
                          {ev.startDate.includes('T') ? ev.startDate.split('T')[1].substring(0, 5) : ''} {ev.title}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ position: 'relative', minHeight: '100vh', background: theme.gradient, transition: 'background 0.5s ease', padding: '40px 20px', color: '#374151', fontFamily: '"Nunito", "Segoe UI", sans-serif' }}>
      <SeasonalEffects season={theme.name} />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: '850px', margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', color: theme.primaryText, marginBottom: '30px', fontSize: '2.5rem', textShadow: '0 2px 4px rgba(0,0,0,0.05)', transition: 'color 0.5s' }}>{theme.icon} {theme.name}季行事曆</h1>
        
        <div style={{ display: 'flex', gap: '12px', marginBottom: '30px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <label style={btnStyle}>
            🌿 匯入 ICS
            <input type="file" accept=".ics" style={{ display: 'none' }} onChange={handleImportICS} />
          </label>
          <button style={btnStyle} onClick={handleExportICS}>🌷 匯出 ICS</button>
          <button style={{...btnStyle, opacity: loading ? 0.7 : 1}} onClick={syncToGoogleSheets} disabled={loading}>
            {loading ? '同步中...' : '☁️ 儲存至 Google Sheets'}
          </button>
          <button style={{...btnStyle, opacity: loading ? 0.7 : 1}} onClick={loadFromGoogleSheets} disabled={loading}>
            🌱 從 Google Sheets 載入
          </button>
        </div>

        <div style={{ ...cardStyle, marginBottom: '30px' }}>
          <h3 style={{ marginTop: 0, color: theme.primaryText, transition: 'color 0.5s' }}>✨ 新增分類</h3>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
            <input 
              style={{...inputStyle, flex: 1}}
              value={newCategory} 
              onChange={(e) => setNewCategory(e.target.value)} 
              placeholder="輸入新分類名稱..." 
            />
            <button style={btnStyle} onClick={addCategory}>新增</button>
          </div>

          <h3 style={{ color: theme.primaryText, transition: 'color 0.5s' }}>{editingEventId ? '✏️ 編輯事件' : '📝 新增事件'}</h3>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input 
              style={inputStyle}
              required 
              placeholder="事件標題" 
              value={form.title} 
              onChange={e => setForm({...form, title: e.target.value})} 
            />
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input 
                style={{...inputStyle, flex: 1, minWidth: '200px'}}
                type="datetime-local" 
                required 
                value={form.startDate} 
                onChange={e => setForm({...form, startDate: e.target.value})} 
              />
              <input 
                style={{...inputStyle, flex: 1, minWidth: '200px'}}
                type="datetime-local" 
                value={form.endDate} 
                onChange={e => setForm({...form, endDate: e.target.value})} 
              />
              <select 
                style={{...inputStyle, minWidth: '120px'}}
                value={form.category} 
                onChange={e => setForm({...form, category: e.target.value})}
              >
                {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
            <textarea 
              style={{...inputStyle, minHeight: '80px', resize: 'vertical'}}
              placeholder="事件說明 (選填)" 
              value={form.description} 
              onChange={e => setForm({...form, description: e.target.value})} 
            />
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <button type="submit" style={btnStyle}>{editingEventId ? '儲存修改' : '建立事件'}</button>
              {editingEventId && (
                <>
                  <button type="button" onClick={cancelEdit} style={{...btnStyle, background: '#e5e7eb', color: '#4b5563'}}>取消</button>
                  <button type="button" onClick={() => { if(window.confirm('確定要刪除嗎？')) removeEvent(editingEventId); }} style={btnDangerStyle}>刪除</button>
                </>
              )}
            </div>
          </form>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', justifyContent: 'center' }}>
          <button onClick={() => setViewMode('calendar')} style={{ ...btnStyle, background: viewMode === 'calendar' ? theme.btnBg : '#f3f4f6', color: viewMode === 'calendar' ? theme.btnText : '#4b5563' }}>📅 月曆視圖</button>
          <button onClick={() => setViewMode('list')} style={{ ...btnStyle, background: viewMode === 'list' ? theme.btnBg : '#f3f4f6', color: viewMode === 'list' ? theme.btnText : '#4b5563' }}>📋 列表視圖</button>
        </div>

        {viewMode === 'calendar' ? renderCalendar() : (
          <div style={{ ...cardStyle }}>
            <h2 style={{ marginTop: 0, color: theme.primaryText, transition: 'color 0.5s' }}>事件列表 ({events.length})</h2>
            {events.length === 0 && <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px' }}>目前沒有事件，快新增一筆吧！</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {events.map((ev) => (
                <div key={ev.id} style={{ position: 'relative', border: '2px solid #f1f5f9', padding: '20px', borderRadius: '24px', background: 'white' }}>
                  <span style={{ position: 'absolute', top: '20px', right: '20px', background: getCategoryColor(ev.category, theme), color: '#1f2937', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', transition: 'background 0.5s' }}>
                    {ev.category}
                  </span>
                  <h3 style={{ margin: '0 0 12px 0', color: theme.primaryText, paddingRight: '60px', transition: 'color 0.5s' }}>{ev.title}</h3>
                  <p style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#4b5563' }}>
                    🕒 時間: {ev.startDate ? ev.startDate.replace('T', ' ') : '未設定'} 
                    {ev.endDate ? ` ~ ${ev.endDate.replace('T', ' ')}` : ''}
                  </p>
                  <p style={{ margin: '0 0 16px 0', color: '#6b7280', lineHeight: '1.5' }}>{ev.description}</p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleEdit(ev)} style={{...btnWarningStyle, padding: '6px 12px', fontSize: '14px'}}>✏️ 編輯</button>
                    <button onClick={() => { if(window.confirm('確定要刪除嗎？')) removeEvent(ev.id); }} style={{...btnDangerStyle, padding: '6px 12px', fontSize: '14px'}}>🗑️ 刪除</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
