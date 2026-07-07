/* =========================================
   KALENDER PENDIDIKAN - APPLICATION JS
   ========================================= */

// ---- STATE ----
const state = {
  namaSekolah: 'SMP NEGERI 1',
  tahunAwal: 2025,
  tahunAkhir: 2026,
  namaKepsek: 'Drs. H. AHMAD FAUZI, M.Pd.',
  nipKepsek: '19700515 199703 1 001',
  kotaKepsek: 'Bandung',
  sem1StartMonth: 6, sem1StartYear: 2025,
  sem1EndMonth: 11,  sem1EndYear: 2025,
  sem2StartMonth: 0, sem2StartYear: 2026,
  sem2EndMonth: 5,   sem2EndYear: 2026,
  orientation: 'portrait',
  ukuranKertas: 'F4',
  marginTop: 1.5, marginBottom: 1.5, marginLeft: 2.0, marginRight: 1.5,
  semesterTampil: '1',
  keteranganList: [
    { id: 1, nama: 'Libur Hari Minggu', icon: '🔴', color: '#ff6b6b', type: 'single', tanggal: null, mulai: null, akhir: null, isWeekend: true, hideInList: true },
    { id: 2, nama: 'Libur Hari Sabtu', icon: '🟡', color: '#ffd93d', type: 'single', tanggal: null, mulai: null, akhir: null, isSaturday: true, hideInList: true },
    { id: 3, nama: 'Tahun Baru Islam 1447 H', icon: '🕌', color: '#c77dff', type: 'single', tanggal: '2025-07-27', mulai: null, akhir: null },
    { id: 4, nama: 'HUT Kemerdekaan RI', icon: '🎉', color: '#ff6b6b', type: 'single', tanggal: '2025-08-17', mulai: null, akhir: null },
    { id: 5, nama: 'Penilaian Akhir Semester', icon: '📝', color: '#4d96ff', type: 'range', tanggal: null, mulai: '2025-11-24', akhir: '2025-12-05' },
    { id: 6, nama: 'Libur Semester 1', icon: '🏖️', color: '#6bcb77', type: 'range', tanggal: null, mulai: '2025-12-22', akhir: '2026-01-02' },
  ],
  currentSemesterView: 1,
  zoom: 80,
  selectedIcon: '⭐',
  selectedColor: '#ff6b6b',
  dateInputType: 'single',
  nextId: 10
};

const BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HARI_PENDEK = ['Min','Sen','Sel','Rab','Kam','Jum','Sab'];

// ---- PAPER SIZES (in px at 96 dpi, then converted to cm for display) ----
const PAPER = {
  F4:  { w: 21.5, h: 33 },
  A4:  { w: 21.0, h: 29.7 }
};

/* =========================================
   INIT
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
  bindInputs();
  bindTabs();
  bindSemesterToggle();
  bindIconPicker();
  bindColorPicker();
  bindDateTypeToggle();
  bindAddKeterangan();
  bindOrientationToggle();
  bindSidebarFooter();
  bindZoom();
  bindPreviewToggle();
  renderKeteranganList();
  renderPreview();
  autoSync();
});

/* =========================================
   AUTO SYNC: Listen to all inputs → re-render
   ========================================= */
function autoSync() {
  const inputIds = [
    'namaSekolah','tahunAwal','tahunAkhir','namaKepsek','nipKepsek','kotaKepsek',
    'sem1StartMonth','sem1StartYear','sem1EndMonth','sem1EndYear',
    'sem2StartMonth','sem2StartYear','sem2EndMonth','sem2EndYear',
    'ukuranKertas','marginTop','marginBottom','marginLeft','marginRight','semesterTampil'
  ];
  inputIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      const val = el.tagName === 'SELECT' || el.type === 'text' ? el.value : parseFloat(el.value) || el.value;
      state[id] = isNaN(val) || el.type === 'text' ? val : Number(val);
      // auto-update tahunAkhir when tahunAwal changes
      if (id === 'tahunAwal') {
        state.tahunAkhir = state.tahunAwal + 1;
        document.getElementById('tahunAkhir').value = state.tahunAkhir;
      }
      renderPreview();
    });
  });
}

/* =========================================
   TAB SYSTEM
   ========================================= */
function bindTabs() {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });
}

/* =========================================
   SEMESTER TOGGLE (Sidebar)
   ========================================= */
function bindSemesterToggle() {
  document.querySelectorAll('.sem-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sem-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('sem1-config').style.display = btn.dataset.sem === '1' ? 'block' : 'none';
      document.getElementById('sem2-config').style.display = btn.dataset.sem === '2' ? 'block' : 'none';
    });
  });
}

/* =========================================
   ICON & COLOR PICKERS
   ========================================= */
function bindIconPicker() {
  document.querySelectorAll('.icon-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.icon-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedIcon = btn.dataset.icon;
    });
  });
}
function bindColorPicker() {
  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.selectedColor = btn.dataset.color;
    });
  });
}

/* =========================================
   DATE TYPE TOGGLE
   ========================================= */
function bindDateTypeToggle() {
  document.querySelectorAll('.date-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.date-type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.dateInputType = btn.dataset.type;
      document.getElementById('date-single').style.display = state.dateInputType === 'single' ? 'block' : 'none';
      document.getElementById('date-range').style.display  = state.dateInputType === 'range'  ? 'block' : 'none';
    });
  });
}

/* =========================================
   ADD KETERANGAN
   ========================================= */
function bindAddKeterangan() {
  document.getElementById('btnTambahKet').addEventListener('click', () => {
    const nama = document.getElementById('ketNama').value.trim();
    if (!nama) { alert('Nama keterangan tidak boleh kosong!'); return; }

    const ket = {
      id: state.nextId++,
      nama,
      icon: state.selectedIcon,
      color: state.selectedColor,
      type: state.dateInputType
    };

    if (state.dateInputType === 'single') {
      const tgl = document.getElementById('ketTanggal').value;
      if (!tgl) { alert('Pilih tanggal terlebih dahulu!'); return; }
      ket.tanggal = tgl; ket.mulai = null; ket.akhir = null;
    } else {
      const mulai = document.getElementById('ketTanggalMulai').value;
      const akhir = document.getElementById('ketTanggalAkhir').value;
      if (!mulai || !akhir) { alert('Pilih rentang tanggal!'); return; }
      ket.tanggal = null; ket.mulai = mulai; ket.akhir = akhir;
    }

    state.keteranganList.push(ket);
    document.getElementById('ketNama').value = '';
    renderKeteranganList();
    renderPreview();
  });
}

/* =========================================
   RENDER KETERANGAN LIST (Sidebar)
   ========================================= */
function renderKeteranganList() {
  const container = document.getElementById('keteranganList');
  const visible = state.keteranganList.filter(k => !k.hideInList);
  if (!visible.length) { container.innerHTML = '<p style="color:rgba(255,255,255,0.3);font-size:12px;text-align:center;padding:12px 0">Belum ada keterangan</p>'; return; }

  container.innerHTML = visible.map(k => {
    let tglText = '';
    if (k.type === 'single' && k.tanggal) tglText = formatDateID(k.tanggal);
    else if (k.type === 'range' && k.mulai && k.akhir) tglText = `${formatDateID(k.mulai)} – ${formatDateID(k.akhir)}`;
    return `
      <div class="ket-item">
        <div class="ket-color-swatch" style="background:${k.color}"></div>
        <span class="ket-icon">${k.icon}</span>
        <div class="ket-info">
          <div class="ket-nama">${k.nama}</div>
          <div class="ket-tanggal">${tglText}</div>
        </div>
        <button class="ket-delete" data-id="${k.id}" title="Hapus">×</button>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.ket-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      state.keteranganList = state.keteranganList.filter(k => k.id !== parseInt(btn.dataset.id));
      renderKeteranganList();
      renderPreview();
    });
  });
}

function formatDateID(str) {
  if (!str) return '';
  const d = new Date(str + 'T00:00:00');
  return `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

/* =========================================
   ORIENTATION TOGGLE
   ========================================= */
function bindOrientationToggle() {
  document.querySelectorAll('.ori-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.ori-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.orientation = btn.dataset.ori;
      renderPreview();
    });
  });
}

/* =========================================
   BIND INPUTS (general)
   ========================================= */
function bindInputs() {
  // Sync initial values from DOM
  ['namaSekolah','namaKepsek','nipKepsek','kotaKepsek'].forEach(id => {
    const el = document.getElementById(id);
    if (el) state[id] = el.value;
  });
}

/* =========================================
   ZOOM CONTROL
   ========================================= */
function bindZoom() {
  document.getElementById('btnZoomIn').addEventListener('click', () => {
    state.zoom = Math.min(state.zoom + 10, 150);
    applyZoom();
  });
  document.getElementById('btnZoomOut').addEventListener('click', () => {
    state.zoom = Math.max(state.zoom - 10, 30);
    applyZoom();
  });
}
function applyZoom() {
  document.getElementById('preview-scale-wrapper').style.transform = `scale(${state.zoom/100})`;
  document.getElementById('zoomLevel').textContent = state.zoom + '%';
}

/* =========================================
   PREVIEW SEMESTER TOGGLE
   ========================================= */
function bindPreviewToggle() {
  document.getElementById('btnSem1').addEventListener('click', () => {
    state.currentSemesterView = 1;
    document.getElementById('btnSem1').classList.add('active');
    document.getElementById('btnSem2').classList.remove('active');
    renderPreview();
  });
  document.getElementById('btnSem2').addEventListener('click', () => {
    state.currentSemesterView = 2;
    document.getElementById('btnSem2').classList.add('active');
    document.getElementById('btnSem1').classList.remove('active');
    renderPreview();
  });
}

/* =========================================
   SIDEBAR FOOTER (Print / Preview)
   ========================================= */
function bindSidebarFooter() {
  document.getElementById('btnPrint').addEventListener('click', () => doPrint());
  document.getElementById('btnPreview').addEventListener('click', () => {
    const p = document.getElementById('kalender-page');
    p.style.transform = 'scale(1)';
    window.scrollTo(0,0);
  });
}

function doPrint() {
  const printArea = document.getElementById('print-area');
  printArea.innerHTML = '';

  const sems = state.semesterTampil === 'both' ? [1, 2] : [parseInt(state.semesterTampil)];

  sems.forEach(sem => {
    const { months } = getSemesterMonths(sem);
    const html = buildPageHTML(months, sem, true);
    printArea.insertAdjacentHTML('beforeend', html);
  });

  // Inject print CSS
  injectPrintCSS();
  setTimeout(() => window.print(), 300);
}

function injectPrintCSS() {
  let style = document.getElementById('dynamic-print-css');
  if (!style) { style = document.createElement('style'); style.id = 'dynamic-print-css'; document.head.appendChild(style); }

  const paper = PAPER[state.ukuranKertas];
  const ori = state.orientation;
  const pw = ori === 'portrait' ? paper.w : paper.h;
  const ph = ori === 'portrait' ? paper.h : paper.w;
  const ml = state.marginLeft, mr = state.marginRight, mt = state.marginTop, mb = state.marginBottom;

  style.textContent = `
    @page { size: ${pw}cm ${ph}cm; margin: ${mt}cm ${mr}cm ${mb}cm ${ml}cm; }
    @media print {
      body * { visibility: hidden !important; }
      #print-area, #print-area * { visibility: visible !important; }
      #print-area {
        display: block !important;
        position: absolute; top: 0; left: 0; width: 100%;
      }
      .kalender-page {
        width: ${pw - ml - mr}cm !important;
        height: ${ph - mt - mb}cm !important;
        page-break-after: always;
        box-shadow: none !important;
      }
    }
  `;
}

/* =========================================
   GET SEMESTER MONTHS
   ========================================= */
function getSemesterMonths(sem) {
  let startM, startY, endM, endY;
  if (sem === 1) {
    startM = state.sem1StartMonth; startY = state.sem1StartYear;
    endM = state.sem1EndMonth;   endY = state.sem1EndYear;
  } else {
    startM = state.sem2StartMonth; startY = state.sem2StartYear;
    endM = state.sem2EndMonth;   endY = state.sem2EndYear;
  }
  const months = [];
  let m = startM, y = startY;
  while (y < endY || (y === endY && m <= endM)) {
    months.push({ month: m, year: y });
    m++;
    if (m > 11) { m = 0; y++; }
  }
  return { months };
}

/* =========================================
   GET MARKED DATES MAP
   Returns: { 'YYYY-MM-DD': { color, icon, names[] } }
   ========================================= */
function getMarkedDatesMap() {
  const map = {};
  state.keteranganList.forEach(k => {
    if (k.isWeekend || k.isSaturday) return;
    let dates = [];
    if (k.type === 'single' && k.tanggal) {
      dates = [k.tanggal];
    } else if (k.type === 'range' && k.mulai && k.akhir) {
      let cur = new Date(k.mulai + 'T00:00:00');
      const end = new Date(k.akhir + 'T00:00:00');
      while (cur <= end) {
        dates.push(dateToStr(cur));
        cur.setDate(cur.getDate() + 1);
      }
    }
    dates.forEach(d => {
      if (!map[d]) map[d] = { color: k.color, icon: k.icon, names: [], opacity: 0.85 };
      else map[d].color = k.color;
      map[d].icon = k.icon;
    });
  });
  return map;
}

function dateToStr(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

/* =========================================
   COUNT EFFECTIVE DAYS IN MONTH
   ========================================= */
function countEfektif(month, year) {
  const markedMap = getMarkedDatesMap();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let efektif = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month, d);
    const dayOfWeek = dt.getDay();
    if (dayOfWeek === 0) continue; // Minggu
    const key = dateToStr(dt);
    if (markedMap[key]) continue; // Hari libur ditandai
    efektif++;
  }
  return efektif;
}

/* =========================================
   BUILD MONTH GRID HTML
   ========================================= */
function buildMonthHTML(month, year, fontSize) {
  const markedMap = getMarkedDatesMap();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const efektif = countEfektif(month, year);
  const fs = fontSize || 9;

  // Build weeks array
  const weeks = [];
  let week = new Array(7).fill(null);
  let dayNum = 1;
  let startPos = firstDay;

  // Pre-fill first week
  for (let i = startPos; i < 7 && dayNum <= daysInMonth; i++) {
    week[i] = dayNum++;
  }
  weeks.push([...week]);

  while (dayNum <= daysInMonth) {
    week = new Array(7).fill(null);
    for (let i = 0; i < 7 && dayNum <= daysInMonth; i++) {
      week[i] = dayNum++;
    }
    weeks.push([...week]);
  }

  // Equalize rows: pad to same count (max 6 weeks)
  while (weeks.length < 6) weeks.push(new Array(7).fill(null));

  const rowH = `calc((100% - ${fs + 4}px) / ${weeks.length})`;

  let tableRows = weeks.map(w => {
    const cells = w.map((d, i) => {
      if (!d) return `<td class="empty"></td>`;
      const dt = new Date(year, month, d);
      const key = dateToStr(dt);
      const dayOfWeek = dt.getDay();
      const isSun = dayOfWeek === 0;
      const isSat = dayOfWeek === 6;
      const marked = markedMap[key];
      let cellStyle = '';
      let cellClass = '';
      let iconHtml = '';

      if (marked) {
        cellStyle = `background:${marked.color}22; outline:1.5px solid ${marked.color}88;`;
        iconHtml = `<span class="date-icon">${marked.icon}</span>`;
      }

      if (isSun) cellClass = 'sunday';
      else if (isSat) cellClass = 'saturday';

      const textColor = isSun ? '#e03535' : isSat ? '#4d96ff' : marked ? marked.color : 'inherit';
      const numStyle = marked ? `color:${marked.color};font-weight:700;` : '';

      return `<td class="${cellClass}" style="${cellStyle}">
        <div class="date-cell">
          <span class="date-num" style="${numStyle}">${d}</span>
          ${iconHtml}
        </div>
      </td>`;
    }).join('');
    return `<tr style="height:${rowH}">${cells}</tr>`;
  }).join('');

  const headerRow = HARI_PENDEK.map((h, i) => {
    const cls = i === 0 ? 'style="color:#e03535"' : i === 6 ? 'style="color:#4d96ff"' : '';
    return `<th ${cls}>${h}</th>`;
  }).join('');

  return `
    <div class="month-block">
      <div class="month-header" style="padding:${Math.max(3, fs*0.5)}px ${Math.max(4, fs*0.6)}px">
        <span class="month-name" style="font-size:${fs+1}px">${BULAN[month]}</span>
        <div class="month-hari-efektif" style="font-size:${Math.max(6,fs-2)}px">
          Hari Efektif<br><strong style="font-size:${fs}px">${efektif} hari</strong>
        </div>
      </div>
      <table class="month-table" style="font-size:${fs}px">
        <thead><tr style="height:${fs+4}px">${headerRow}</tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
  `;
}

/* =========================================
   BUILD FOOTER KETERANGAN HTML
   ========================================= */
function buildFooterHTML(isPrint, orientation) {
  const paper = PAPER[state.ukuranKertas];
  const ori = orientation || state.orientation;
  const pw = ori === 'portrait' ? paper.w : paper.h;
  const ph = ori === 'portrait' ? paper.h : paper.w;
  const ml = state.marginLeft, mr = state.marginRight, mt = state.marginTop, mb = state.marginBottom;
  const usableW = pw - ml - mr;

  const isPortrait = ori === 'portrait';
  const visibleKet = state.keteranganList.filter(k => !k.hideInList);

  // Format ket items
  const ketItems = visibleKet.map(k => {
    let tglText = '';
    if (k.type === 'single' && k.tanggal) tglText = ` (${formatDateID(k.tanggal)})`;
    else if (k.type === 'range' && k.mulai && k.akhir) tglText = ` (${formatDateID(k.mulai)} – ${formatDateID(k.akhir)})`;
    return `
      <div class="ket-print-item">
        <span class="ket-print-swatch" style="background:${k.color}">${k.icon}</span>
        <span class="ket-print-text"><b>${k.nama}</b><span class="ket-print-date">${tglText}</span></span>
      </div>
    `;
  }).join('');

  // Signature block
  const today = new Date();
  const dateStr = `${state.kotaKepsek}, ${today.getDate()} ${BULAN[today.getMonth()]} ${today.getFullYear()}`;
  const ttdBlock = `
    <div class="footer-ttd" style="${isPortrait ? 'min-width:160px;padding-left:12px;' : 'padding-top:8px;'}">
      <div class="ttd-inner">
        <div class="ttd-city-date">${dateStr}</div>
        <div class="ttd-jabatan">Kepala Sekolah,</div>
        <div class="ttd-space" style="height:40px;width:120px;margin:4px auto 0"></div>
        <div class="ttd-name">${state.namaKepsek}</div>
        <div class="ttd-nip">NIP. ${state.nipKepsek}</div>
      </div>
    </div>
  `;

  if (isPortrait) {
    return `
      <div class="page-footer" style="padding:6px 14px;gap:10px;min-height:80px;align-items:flex-end">
        <div class="footer-keterangan" style="padding-top:6px">
          <h4>Keterangan</h4>
          <div class="ket-list-print">${ketItems}</div>
        </div>
        ${ttdBlock}
      </div>
    `;
  } else {
    return `
      <div class="page-footer" style="flex-direction:column;padding:6px 14px">
        <div class="footer-keterangan" style="padding-top:4px;width:100%">
          <h4>Keterangan</h4>
          <div class="ket-list-print">${ketItems}</div>
        </div>
        ${ttdBlock}
      </div>
    `;
  }
}

/* =========================================
   BUILD FULL PAGE HTML
   ========================================= */
function buildPageHTML(months, sem, isPrint) {
  const paper = PAPER[state.ukuranKertas];
  const ori = state.orientation;
  const pw = ori === 'portrait' ? paper.w : paper.h;
  const ph = ori === 'portrait' ? paper.h : paper.w;
  const ml = state.marginLeft, mr = state.marginRight, mt = state.marginTop, mb = state.marginBottom;
  const usableW = pw - ml - mr;
  const usableH = ph - mt - mb;

  const isPortrait = ori === 'portrait';
  const monthCols = isPortrait ? 3 : 6;
  const monthRows = isPortrait ? 2 : 1;

  // Dynamic font sizes based on page size
  const cellW = (usableW / monthCols) * 37.795; // cm to px approx
  const fs = Math.max(6.5, Math.min(10, cellW / 38));

  const headerPad = isPortrait ? '10px 14px 6px' : '6px 14px 4px';
  const titleFS = isPortrait ? Math.min(18, usableW * 2) : Math.min(16, usableW * 1.2);

  const monthsHTML = months.map(({ month, year }) => buildMonthHTML(month, year, fs)).join('');
  const footerHTML = buildFooterHTML(isPrint, ori);

  const gridClass = isPortrait ? 'portrait' : 'landscape';

  const pageW = isPrint ? `${usableW}cm` : `${usableW * 37.795}px`;
  const pageH = isPrint ? `${usableH}cm` : `${usableH * 37.795}px`;

  return `
    <div class="kalender-page" style="width:${pageW};height:${pageH};">
      <div class="page-inner">

        <div class="page-header" style="padding:${headerPad}">
          <div class="page-header-inner">
            <div class="semester-badge">Semester ${sem}</div>
            <div class="header-ornament">
              <div class="ornament-line"></div>
              <span class="ornament-star">✦</span>
              <div class="ornament-line"></div>
            </div>
            <span class="header-title-main" style="font-size:${titleFS}px">Kalender Pendidikan</span>
            <span class="header-title-sub" style="font-size:${titleFS * 0.72}px">${state.namaSekolah}</span>
            <div class="header-ornament" style="margin-top:2px">
              <div class="ornament-line"></div>
              <span class="ornament-star">✦</span>
              <div class="ornament-line"></div>
            </div>
            <div class="header-ta" style="font-size:${Math.max(8, titleFS * 0.5)}px">Tahun Ajaran ${state.tahunAwal} / ${state.tahunAkhir}</div>
          </div>
          <div class="header-bottom-bar"></div>
        </div>

        <div class="months-container ${gridClass}" style="flex:1;overflow:hidden">
          ${monthsHTML}
        </div>

        ${footerHTML}

      </div>
    </div>
  `;
}

/* =========================================
   RENDER PREVIEW
   ========================================= */
function renderPreview() {
  const sem = state.currentSemesterView;
  const { months } = getSemesterMonths(sem);
  const html = buildPageHTML(months, sem, false);
  document.getElementById('kalender-page').outerHTML = html;

  // Re-apply zoom
  applyZoom();

  // The new element won't have the id because outerHTML replaced it
  // Let's wrap it properly:
  const wrapper = document.getElementById('preview-scale-wrapper');
  if (wrapper) {
    wrapper.innerHTML = html;
    wrapper.style.transform = `scale(${state.zoom/100})`;
    wrapper.style.transformOrigin = 'top center';
  }
}

/* =========================================
   INITIAL RENDER
   ========================================= */
setTimeout(renderPreview, 100);
