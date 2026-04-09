// ==========================================
// 1. DEFINISI ELEMEN UI
// ==========================================
const displayTds = document.getElementById("val-tds");
const displaySuhu = document.getElementById("val-suhu");
const pVolt = document.getElementById("val-p-volt");
const pAmp = document.getElementById("val-p-amp");
const pWatt = document.getElementById("val-p-watt");
const bVolt = document.getElementById("val-b-volt");
const bWatt = document.getElementById("val-b-watt");
const bPct = document.getElementById("val-b-pct");
const bFill = document.getElementById("bat-fill");

const statusA = document.getElementById("status-a");
const statusB = document.getElementById("status-b");
const txtA = document.getElementById("txt-a");
const txtB = document.getElementById("txt-b");
const logContainer = document.getElementById("log-container");

const tabOverview = document.getElementById("tab-overview");
const tabAnalytics = document.getElementById("tab-analytics");
const tabReports = document.getElementById("tab-reports");
const pageTitle = document.getElementById("page-title");
const navItems = document.querySelectorAll(".nav-item");

// ==========================================
// 2. SYSTEM LOGS
// ==========================================
function addLog(pesan) {
    const timeString = new Date().toLocaleTimeString('id-ID', { hour12: false, hour: '2-digit', minute: '2-digit' });
    const newLog = document.createElement("div");
    newLog.style.cssText = "border-bottom: 1px dashed #EFEFEF; padding: 6px 0; line-height: 1.4;";
    newLog.innerHTML = `<span style="color: #FF6B35; font-weight: 700;">[${timeString}]</span> ${pesan}`;
    logContainer.prepend(newLog);
    if (logContainer.children.length > 20) logContainer.removeChild(logContainer.lastChild);
}

// ==========================================
// 3. CHART: LIVE OVERVIEW
// ==========================================
const ctxMain = document.getElementById('mainChart').getContext('2d');
const mainChart = new Chart(ctxMain, {
    type: 'line',
    data: {
        labels: [],
        datasets: [{ label: 'TDS (ppm)', data: [], borderColor: '#FF6B35', tension: 0.4, fill: true, backgroundColor: 'rgba(255,107,53,0.08)', pointRadius: 3 }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { min: 350, max: 650 } } }
});

// ==========================================
// 4. CHART: ANALYTICS (DAILY) & REPORTS (WEEKLY)
// ==========================================
let dailyChartInst = null;
let donutChartInst = null;
let weeklyChartInst = null;

function initDailyCharts() {
    if (dailyChartInst) return;
    
    // Line Chart (Trend 24 Jam)
    const ctxDaily = document.getElementById('dailyChart').getContext('2d');
    dailyChartInst = new Chart(ctxDaily, {
        type: 'line',
        data: {
            labels: ['00:00','04:00','08:00','12:00','16:00','20:00'],
            datasets: [{ label: 'TDS (ppm)', data: [420, 430, 480, 560, 510, 450], borderColor: '#3498DB', tension: 0.4, borderWidth: 2 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { min: 300, max: 600 } } }
    });

    // Donut Chart
    const ctxDonut = document.getElementById('donutChart').getContext('2d');
    donutChartInst = new Chart(ctxDonut, {
        type: 'doughnut',
        data: { labels: ['Pompa Nutrisi', 'Pompa Air Baku', 'Sistem ESP32'], datasets: [{ data: [45, 35, 20], backgroundColor: ['#27AE60', '#3498DB', '#F39C12'], borderWidth: 0 }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: '75%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, font: { size: 10 } } } } }
    });
}

function initWeeklyCharts() {
    if (weeklyChartInst) return;
    const ctxWeekly = document.getElementById('weeklyChart').getContext('2d');
    weeklyChartInst = new Chart(ctxWeekly, {
        type: 'bar',
        data: {
            labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
            datasets: [
                { type: 'line', label: 'Rata TDS Harian (ppm)', data: [490, 510, 505, 530, 515, 540, 525], borderColor: '#FF6B35', backgroundColor: '#FF6B35', borderWidth: 2, tension: 0.4, yAxisID: 'y1' },
                { type: 'bar', label: 'Panen Surya (Wh)', data: [420, 450, 390, 480, 510, 440, 460], backgroundColor: '#3498DB', borderRadius: 4, yAxisID: 'y' }
            ]
        },
        options: { 
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, font: { size: 11 } } } },
            scales: { y: { type: 'linear', position: 'left', grid: { borderDash: [5, 5] } }, y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false } } }
        }
    });
}

// ==========================================
// 5. NAVIGASI 3 TAB
// ==========================================
navItems.forEach(item => {
    item.addEventListener("click", () => {
        if(item.innerText !== "Overview" && item.innerText !== "Analytics" && item.innerText !== "Reports") return;

        navItems.forEach(i => i.classList.remove("active"));
        item.classList.add("active");

        // Sembunyikan Semua Dulu
        tabOverview.style.display = "none";
        tabAnalytics.style.display = "none";
        tabReports.style.display = "none";

        // Tampilkan yang dipilih
        if (item.innerText === "Overview") {
            tabOverview.style.display = "flex";
            pageTitle.innerText = "Selamat Pagi, Danda 👋";
        } 
        else if (item.innerText === "Analytics") {
            tabAnalytics.style.display = "flex";
            pageTitle.innerText = "Analisis Harian Sistem";
            initDailyCharts();
        } 
        else if (item.innerText === "Reports") {
            tabReports.style.display = "flex";
            pageTitle.innerText = "Laporan Kinerja Mingguan";
            initWeeklyCharts();
        }
    });
});

// ==========================================
// 6. SIMULATOR SENSOR & POMPA
// ==========================================
function update() {
    const tds = Math.floor(Math.random() * (600 - 400) + 400); 
    const temp = (Math.random() * (30 - 28) + 28).toFixed(1);
    const pv = (Math.random() * (19 - 17) + 17).toFixed(1);
    const pa = (Math.random() * (5 - 3) + 3).toFixed(1);
    const bv = (Math.random() * (12.7 - 12.1) + 12.1).toFixed(2);
    
    const pwrPanel = (pv * pa).toFixed(1);
    const pwrLoad = (bv * 0.25).toFixed(1); 
    let pct = Math.round(((bv - 11.5) / (12.7 - 11.5)) * 100);
    pct = Math.max(0, Math.min(100, pct)); 

    displayTds.innerText = tds; displaySuhu.innerText = temp;
    pVolt.innerText = pv; pAmp.innerText = pa; pWatt.innerText = pwrPanel;
    bVolt.innerText = bv; bWatt.innerText = pwrLoad; bPct.innerText = pct; bFill.style.width = pct + "%";

    if(tds < 450 && txtA.innerText === "STANDBY") {
        statusA.classList.add('active'); txtA.innerText = "RUNNING"; addLog(`Pompa Nutrisi Aktif (TDS Drop: ${tds} ppm)`);
    } else if(tds > 550 && txtB.innerText === "STANDBY") {
        statusB.classList.add('active'); txtB.innerText = "RUNNING"; addLog(`Pompa Air Baku Aktif (TDS Over: ${tds} ppm)`);
    } else if(tds >= 450 && tds <= 550) {
        if(txtA.innerText === "RUNNING" || txtB.innerText === "RUNNING") addLog(`Target Tercapai (${tds} ppm). Pompa Standby.`);
        statusA.classList.remove('active'); statusB.classList.remove('active'); txtA.innerText = "STANDBY"; txtB.innerText = "STANDBY";
    }

    const timeString = new Date().toLocaleTimeString('id-ID', { hour12: false });
    mainChart.data.labels.push(timeString); mainChart.data.datasets[0].data.push(tds);
    if(mainChart.data.labels.length > 15) { mainChart.data.labels.shift(); mainChart.data.datasets[0].data.shift(); }
    mainChart.update();
}

addLog("Sistem Dinyalakan. Melakukan booting...");
setTimeout(() => {
    addLog("ESP32 Terkoneksi. Membaca sensor...");
    update(); setInterval(update, 3000); 
}, 1000);
// ==========================================
// 7. LOGIKA LOGOUT
// ==========================================
const btnLogout = document.getElementById("btn-logout");

btnLogout.addEventListener("click", () => {
    // Tampilkan konfirmasi kecil
    const yakin = confirm("Apakah Anda yakin ingin keluar dari Sanjaya Farm?");
    
    if (yakin) {
        addLog("Sistem: Pengguna melakukan logout...");
        
        // Berikan efek loading sebentar sebelum pindah
        btnLogout.innerText = "Keluar...";
        btnLogout.style.opacity = "0.5";

        setTimeout(() => {
            // Arahkan kembali ke halaman login
            window.location.href = 'login.html';
        }, 800);
    }
});