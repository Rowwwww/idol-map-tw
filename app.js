const GOOGLE_FORM_URL = "https://docs.google.com/forms/"; // ← 換成你的 Google 表單網址

const DEFAULT_SPOTS = [
  {
    id: 1,
    name: "饒河街觀光夜市（胡椒餅）",
    group: "QWER",
    city: "台北/新北",
    category: "美食",
    status: "營業中",
    lat: 25.0509,
    lng: 121.5775,
    address: "台北市松山區饒河街",
    hours: "17:00 - 23:00",
    ordered: "炭烤胡椒餅、夜市小吃",
    stayMinutes: 60,
    note: "經典台灣夜市必踩！建議從松山慈祐宮牌樓進去排胡椒餅最順路。",
    photo: "",
    source: "https://www.threads.net/"
  },
  {
    id: 2,
    name: "鼎泰豐（信義/101 店）",
    group: "SEVENTEEN",
    city: "台北/新北",
    category: "美食",
    status: "營業中",
    lat: 25.0339,
    lng: 121.5645,
    address: "台北市信義區市府路45號B1（台北101）",
    hours: "11:00 - 20:30",
    ordered: "小籠包、排骨蛋炒飯、紅油抄手、空心菜",
    stayMinutes: 75,
    note: "許多韓星來台必訪的經典清單，建議先用 APP 抽取號碼牌再上去逛街。",
    photo: "",
    source: "https://www.threads.net/"
  },
  {
    id: 3,
    name: "阿宗麵線（西門町店）",
    group: "(G)I-DLE",
    city: "台北/新北",
    category: "美食",
    status: "營業中",
    lat: 25.0434,
    lng: 121.5076,
    address: "台北市萬華區峨眉街8-1號",
    hours: "08:00 - 22:30",
    ordered: "大腸麵線（加烏醋與辣醬）",
    stayMinutes: 25,
    note: "西門町最具代表性的站著吃小吃，旁邊就能順便拍西門町街景。",
    photo: "",
    source: "https://www.threads.net/"
  },
  {
    id: 4,
    name: "萬華龍山寺",
    group: "NewJeans",
    city: "台北/新北",
    category: "景點",
    status: "營業中",
    lat: 25.0372,
    lng: 121.4999,
    address: "台北市萬華區廣州街211號",
    hours: "06:00 - 21:45",
    ordered: "寺廟參拜、求平安符／御守",
    stayMinutes: 45,
    note: "台灣復古街道與傳統廟宇氛圍，超適合搭配西門町排成半日散步路線。",
    photo: "",
    source: "https://www.threads.net/"
  },
  {
    id: 5,
    name: "九份老街（阿妹茶樓）",
    group: "TWICE",
    city: "台北/新北",
    category: "景點",
    status: "營業中",
    lat: 25.1091,
    lng: 121.8442,
    address: "新北市瑞芳區市下巷20號",
    hours: "08:30 - 21:00",
    ordered: "烏龍茶、芋圓、草仔粿",
    stayMinutes: 120,
    note: "傍晚紅燈籠亮起最有電影感！推薦黃昏時段到場一次拍到白天與夜景。",
    photo: "",
    source: "https://www.threads.net/"
  },
  {
    id: 6,
    name: "宮原眼科",
    group: "aespa",
    city: "台中",
    category: "美食",
    status: "營業中",
    lat: 24.1376,
    lng: 120.6836,
    address: "台中市中區中山路20號",
    hours: "10:00 - 21:00",
    ordered: "巧克力／茶類冰淇淋＋鳳梨酥配料",
    stayMinutes: 45,
    note: "台中火車站步行即達，復古紅磚建築與華麗挑高大廳很好拍。",
    photo: "",
    source: "https://www.threads.net/"
  },
  {
    id: 7,
    name: "春水堂（創始店）",
    group: "IU",
    city: "台中",
    category: "應援咖啡廳",
    status: "營業中",
    lat: 24.1419,
    lng: 120.6813,
    address: "台中市西區四維街30號",
    hours: "08:30 - 22:00",
    ordered: "珍珠奶茶、功夫麵、蘿蔔糕",
    stayMinutes: 60,
    note: "珍珠奶茶發源地，木質茶館氛圍非常有台灣味。",
    photo: "",
    source: "https://www.threads.net/"
  },
  {
    id: 8,
    name: "台南林百貨",
    group: "LE SSERAFIM",
    city: "台南",
    category: "景點",
    status: "營業中",
    lat: 22.9918,
    lng: 120.2025,
    address: "台南市中西區忠義路二段63號",
    hours: "11:00 - 21:00",
    ordered: "頂樓神社拍照、台南伴手禮選物",
    stayMinutes: 50,
    note: "經典日治時期老百貨，頂樓的末廣社與復古指針電梯必拍。",
    photo: "",
    source: "https://www.threads.net/"
  },
  {
    id: 9,
    name: "高雄駁二藝術特區（大港橋）",
    group: "BLACKPINK",
    city: "高雄",
    category: "景點",
    status: "營業中",
    lat: 22.6197,
    lng: 120.2817,
    address: "高雄市鹽埕區大勇路1號",
    hours: "10:00 - 20:00",
    ordered: "港邊散步拍照、大港橋旋轉秀",
    stayMinutes: 90,
    note: "海風超舒服，每天下午 3 點有大港橋旋轉秀，很適合排進高雄一日遊。",
    photo: "",
    source: "https://www.threads.net/"
  }
];

let allSpots = [];
let markers = [];
let userMarker = null;
let userCoords = null;
let activeQuickGroup = "";

let favIds = JSON.parse(localStorage.getItem("idol_map_favs") || "[]");
let visitedIds = JSON.parse(localStorage.getItem("idol_map_visited") || "[]");
let routeIds = JSON.parse(localStorage.getItem("idol_map_route") || "[]");

// 鎖定顯示一整個台灣本島 + 免費免 API Key 底圖
const taiwanBounds = L.latLngBounds([21.8, 119.3], [25.4, 122.1]);
const map = L.map("map", {
  maxBounds: taiwanBounds.pad(0.15),
  minZoom: 7,
  maxZoom: 18
});
map.fitBounds(taiwanBounds);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
  maxZoom: 19
}).addTo(map);

const formLinkEl = document.getElementById("googleFormLink");
if (formLinkEl) formLinkEl.href = GOOGLE_FORM_URL;

function injectFeatureStyles() {
  const style = document.createElement("style");
  style.textContent = `
    .extra-toolbar { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }
    .passport-card {
      background: linear-gradient(135deg, #fcece7 0%, #f5ebe0 100%);
      border: 1px solid #eadfce; border-radius: 12px; padding: 8px 11px;
      display: flex; flex-direction: column; gap: 5px;
    }
    .passport-top {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 0.8rem; font-weight: 700; color: #8b5a2b;
    }
    .passport-bar {
      width: 100%; height: 7px; background: rgba(255,255,255,0.85);
      border-radius: 999px; overflow: hidden;
    }
    .passport-fill {
      height: 100%; background: #d95f43; border-radius: 999px; transition: width 0.25s ease;
    }
    .quick-row { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none; }
    .quick-row::-webkit-scrollbar { display: none; }
    .chip-btn {
      white-space: nowrap; border: 1px solid #eadfce; background: #fff; color: #70645b;
      border-radius: 999px; padding: 4px 10px; font-size: 0.76rem; font-weight: 700; cursor: pointer;
    }
    .chip-btn.active { background: #d95f43; border-color: #d95f43; color: #fff; }
    .near-btn {
      background: #2f7d68; color: #fff; border: none; border-radius: 999px;
      padding: 7px 12px; font-size: 0.8rem; font-weight: 700; cursor: pointer; width: 100%;
    }
    .near-btn:disabled { opacity: 0.65; cursor: wait; }
    .status-badge { font-size: 0.72rem; padding: 2px 8px; border-radius: 999px; font-weight: 700; }
    .status-open { background: #e6f4ef; color: #1f6b55; }
    .status-closed { background: #f3e8e8; color: #9c3636; }
    .status-limited { background: #fff4df; color: #9c6b17; }
    .dist-badge { background: #e9f1fb; color: #295b9a; font-size: 0.72rem; padding: 2px 8px; border-radius: 999px; font-weight: 700; }
    .btn-visited { background: #2f7d68 !important; color: #fff !important; }
    .user-loc-dot {
      width: 16px; height: 16px; border-radius: 50%; background: #2563eb;
      border: 3px solid #fff; box-shadow: 0 0 0 4px rgba(37,99,235,0.28);
    }
  `;
  document.head.appendChild(style);
}

function injectExtraUI() {
  const filtersEl = document.querySelector(".filters");
  if (!filtersEl || document.getElementById("extraToolbar")) return;

  const box = document.createElement("div");
  box.id = "extraToolbar";
  box.className = "extra-toolbar";
  box.innerHTML = `
    <div class="passport-card">
      <div class="passport-top">
        <span>🎫 踩點打卡護照</span>
        <span id="passportText">已攻略 0 / 0 個同款點</span>
      </div>
      <div class="passport-bar">
        <div id="passportFill" class="passport-fill" style="width: 0%;"></div>
      </div>
    </div>
    <button id="btnNearby" class="near-btn">📍 附近有什麼？（一鍵 GPS 定位排序）</button>
    <div id="quickGroupBar" class="quick-row"></div>
  `;
  filtersEl.appendChild(box);
  document.getElementById("btnNearby").addEventListener("click", locateNearby);
}

function renderQuickGroupChips() {
  const bar = document.getElementById("quickGroupBar");
  if (!bar) return;

  const preferred = ["QWER", "SEVENTEEN", "TWICE", "IU", "BLACKPINK"];
  const allGroups = [...new Set(allSpots.map(s => s.group))];
  const ordered = [
    ...preferred.filter(g => allGroups.includes(g)),
    ...allGroups.filter(g => !preferred.includes(g))
  ];

  bar.innerHTML = `<button class="chip-btn ${activeQuickGroup === "" ? "active" : ""}" data-qgroup="">全部團體</button>` +
    ordered.map(g => `<button class="chip-btn ${activeQuickGroup === g ? "active" : ""}" data-qgroup="${g}">${g}</button>`).join("");

  bar.querySelectorAll("[data-qgroup]").forEach(btn => {
    btn.addEventListener("click", () => {
      activeQuickGroup = btn.dataset.qgroup;
      document.getElementById("groupFilter").value = activeQuickGroup;
      renderQuickGroupChips();
      render();
    });
  });
}

function updatePassportUI() {
  const total = allSpots.length;
  const done = visitedIds.filter(id => allSpots.some(s => s.id === id)).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const textEl = document.getElementById("passportText");
  const fillEl = document.getElementById("passportFill");
  if (textEl) textEl.textContent = `已攻略 ${done} / ${total} 個同款點 (${pct}%)`;
  if (fillEl) fillEl.style.width = `${pct}%`;
}

function locateNearby() {
  const btn = document.getElementById("btnNearby");
  if (!navigator.geolocation) {
    alert("你的瀏覽器不支援 GPS 定位功能。");
    return;
  }
  btn.disabled = true;
  btn.textContent = "定位中，請稍候...";

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      btn.disabled = false;
      btn.textContent = "📍 已定位！依距離由近到遠排序";

      if (userMarker) map.removeLayer(userMarker);
      userMarker = L.marker([userCoords.lat, userCoords.lng], {
        icon: L.divIcon({
          className: "",
          html: `<div class="user-loc-dot"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
      }).addTo(map).bindPopup("<b>你的目前位置</b>").openPopup();

      map.setView([userCoords.lat, userCoords.lng], 14);
      render();
    },
    (err) => {
      btn.disabled = false;
      btn.textContent = "📍 附近有什麼？（一鍵 GPS 定位排序）";
      alert("無法取得你的位置，請確認手機／瀏覽器已允許定位權限。");
      console.error(err);
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function getCategoryIcon(category) {
  const meta = {
    "美食": { cls: "pin-food", emoji: "🍜" },
    "應援咖啡廳": { cls: "pin-cafe", emoji: "☕" },
    "MV取景": { cls: "pin-mv", emoji: "🎬" },
    "景點": { cls: "pin-spot", emoji: "📍" }
  }[category] || { cls: "pin-spot", emoji: "📍" };

  return L.divIcon({
    className: "",
    html: `<div class="pin-wrap ${meta.cls}">${meta.emoji}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -16]
  });
}

function getStatusMeta(status) {
  const val = (status || "營業中").trim();
  if (val.includes("歇業") || val.includes("結束") || val.includes("暫停")) {
    return { text: val, cls: "status-closed" };
  }
  if (val.includes("限定") || val.includes("活動") || val.includes("預約")) {
    return { text: val, cls: "status-limited" };
  }
  return { text: val, cls: "status-open" };
}

function calcDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function estimateTravelMins(distKm) {
  if (distKm < 2.5) return Math.max(8, Math.round(distKm * 12));
  if (distKm < 15) return Math.round(distKm * 3.5);
  return Math.round(distKm * 1.1 + 15);
}

function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} 分鐘`;
  if (m === 0) return `${h} 小時`;
  return `${h} 小時 ${m} 分`;
}

async function init() {
  injectFeatureStyles();
  injectExtraUI();

  try {
    const res = await fetch("./spots.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allSpots = Array.isArray(data) && data.length ? data : DEFAULT_SPOTS;
  } catch (err) {
    console.warn("改用內建備援地點資料：", err);
    allSpots = DEFAULT_SPOTS;
  }

  populateGroupFilter();
  renderQuickGroupChips();
  updatePassportUI();
  render();
  updateRouteCount();
}

function populateGroupFilter() {
  const select = document.getElementById("groupFilter");
  const groups = [...new Set(allSpots.map(s => s.group))];
  groups.forEach(g => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g;
    select.appendChild(opt);
  });
}

function getFilteredSpots() {
  const kw = document.getElementById("searchInput").value.trim().toLowerCase();
  const city = document.getElementById("cityFilter").value;
  const group = document.getElementById("groupFilter").value;
  const cat = document.getElementById("categoryFilter").value;
  const favOnly = document.getElementById("favOnly").checked;

  let list = allSpots.filter(s => {
    if (city && s.city !== city) return false;
    if (group && s.group !== group) return false;
    if (cat && s.category !== cat) return false;
    if (favOnly && !favIds.includes(s.id)) return false;
    if (kw) {
      const hay = `${s.name} ${s.group} ${s.ordered || ""} ${s.address} ${s.note}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  if (userCoords) {
    list = list.map(s => ({
      ...s,
      _distKm: calcDistanceKm(userCoords.lat, userCoords.lng, s.lat, s.lng)
    })).sort((a, b) => a._distKm - b._distKm);
  }
  return list;
}

function render() {
  const listEl = document.getElementById("spotList");
  listEl.innerHTML = "";
  markers.forEach(m => map.removeLayer(m));
  markers = [];

  const spots = getFilteredSpots();
  document.getElementById("resultCount").textContent = `共 ${spots.length} 個地點`;

  spots.forEach(s => {
    const isFav = favIds.includes(s.id);
    const isVisited = visitedIds.includes(s.id);
    const inRoute = routeIds.includes(s.id);
    const status = getStatusMeta(s.status);
    const distTag = s._distKm !== undefined
      ? `<span class="dist-badge">距離 ${s._distKm < 1 ? Math.round(s._distKm * 1000) + " m" : s._distKm.toFixed(1) + " km"}</span>`
      : "";

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      ${s.photo ? `<img class="card-photo" src="${s.photo}" alt="${s.name} 偶像同款照片" loading="lazy" />` : ""}
      <div class="card-top">
        <h3>${s.name}</h3>
        <button class="btn btn-soft" data-fav="${s.id}" title="收藏">${isFav ? "♥" : "♡"}</button>
      </div>
      <div class="badges">
        <span class="badge group">${s.group}</span>
        <span class="badge">${s.city}</span>
        <span class="badge">${s.category}</span>
        <span class="status-badge ${status.cls}">${status.text}</span>
        ${distTag}
        <span class="badge">約停留 ${s.stayMinutes || 45} 分</span>
      </div>
      ${s.ordered ? `<div class="ordered-box"><b>偶像同款／點了什麼：</b>${s.ordered}</div>` : ""}
      <p>${s.note}</p>
      <div class="card-actions">
        <button class="btn ${isVisited ? "btn-visited" : "btn-soft"}" data-visit="${s.id}">${isVisited ? "✓ 我去過了" : "打卡集章"}</button>
        <button class="btn btn-soft" data-route="${s.id}">${inRoute ? "已在路線" : "+ 加入路線"}</button>
        ${s.source ? `<a class="btn btn-soft" href="${s.source}" target="_blank" rel="noopener">來源</a>` : ""}
      </div>
    `;
    card.addEventListener("click", (e) => {
      if (e.target.closest("button") || e.target.closest("a")) return;
      map.setView([s.lat, s.lng], 15);
    });
    listEl.appendChild(card);

    const marker = L.marker([s.lat, s.lng], { icon: getCategoryIcon(s.category) }).addTo(map);
    const popupPhoto = s.photo ? `<img src="${s.photo}" style="width:100%;max-width:210px;border-radius:8px;margin-bottom:6px;display:block;" />` : "";
    marker.bindPopup(`
      ${popupPhoto}
      <b>${s.name}</b><br>
      <span style="color:#d95f43;font-weight:700;">${s.group}</span> · ${s.category} · <b>${status.text}</b><br>
      ${s.ordered ? `同款：${s.ordered}<br>` : ""}
      <small>${s.address}</small>
    `);
    markers.push(marker);
  });

  listEl.querySelectorAll("[data-fav]").forEach(btn => btn.addEventListener("click", () => toggleFav(Number(btn.dataset.fav))));
  listEl.querySelectorAll("[data-visit]").forEach(btn => btn.addEventListener("click", () => toggleVisited(Number(btn.dataset.visit))));
  listEl.querySelectorAll("[data-route]").forEach(btn => btn.addEventListener("click", () => toggleRoute(Number(btn.dataset.route))));
}

function toggleFav(id) {
  favIds = favIds.includes(id) ? favIds.filter(x => x !== id) : [...favIds, id];
  localStorage.setItem("idol_map_favs", JSON.stringify(favIds));
  render();
}

function toggleVisited(id) {
  visitedIds = visitedIds.includes(id) ? visitedIds.filter(x => x !== id) : [...visitedIds, id];
  localStorage.setItem("idol_map_visited", JSON.stringify(visitedIds));
  updatePassportUI();
  render();
}

function toggleRoute(id) {
  routeIds = routeIds.includes(id) ? routeIds.filter(x => x !== id) : [...routeIds, id];
  localStorage.setItem("idol_map_route", JSON.stringify(routeIds));
  updateRouteCount();
  render();
}

function updateRouteCount() {
  const el = document.getElementById("routeCount");
  if (el) el.textContent = routeIds.length;
}

function renderRouteModal() {
  const el = document.getElementById("routeList");
  const summaryEl = document.getElementById("routeSummary");
  const selected = routeIds.map(id => allSpots.find(s => s.id === id)).filter(Boolean);

  if (!selected.length) {
    summaryEl.textContent = "還沒加入任何地點，回地圖點「+ 加入路線」開始排行程！";
    el.innerHTML = "";
    document.getElementById("btnExportGmaps").href = "#";
    return;
  }

  let totalStay = 0;
  let totalTravel = 0;
  let html = "";

  selected.forEach((s, i) => {
    const stay = s.stayMinutes || 45;
    totalStay += stay;
    html += `
      <div class="route-item">
        <div>
          <b>${i + 1}. ${s.name}</b><br>
          <small style="color:#70645b;">${s.city} · 建議停留 ${stay} 分鐘</small>
        </div>
        <button class="btn btn-soft" data-rm-route="${s.id}">移除</button>
      </div>
    `;
    if (i < selected.length - 1) {
      const next = selected[i + 1];
      const dist = calcDistanceKm(s.lat, s.lng, next.lat, next.lng);
      const mins = estimateTravelMins(dist);
      totalTravel += mins;
      html += `<div class="route-leg">↓ 距離約 ${dist.toFixed(1)} km · 預估移動 ${formatDuration(mins)}</div>`;
    }
  });

  summaryEl.textContent = `預估總行程：${formatDuration(totalStay + totalTravel)}（停留 ${formatDuration(totalStay)}＋移動 ${formatDuration(totalTravel)}）`;
  el.innerHTML = html;

  el.querySelectorAll("[data-rm-route]").forEach(btn => {
    btn.addEventListener("click", () => {
      toggleRoute(Number(btn.dataset.rmRoute));
      renderRouteModal();
    });
  });

  const coords = selected.map(s => `${s.lat},${s.lng}`).join("/");
  document.getElementById("btnExportGmaps").href = `https://www.google.com/maps/dir/${coords}`;
}

document.getElementById("groupFilter").addEventListener("change", (e) => {
  activeQuickGroup = e.target.value;
  renderQuickGroupChips();
  render();
});
["searchInput", "cityFilter", "categoryFilter", "favOnly"].forEach(id => {
  document.getElementById(id).addEventListener("input", render);
  document.getElementById(id).addEventListener("change", render);
});

document.getElementById("btnOpenRoute").addEventListener("click", () => {
  renderRouteModal();
  document.getElementById("routeModal").classList.remove("hidden");
});
document.getElementById("btnOpenSubmit").addEventListener("click", () => {
  document.getElementById("submitModal").classList.remove("hidden");
});
document.querySelectorAll("[data-close]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.close).classList.add("hidden");
  });
});
document.getElementById("btnClearRoute").addEventListener("click", () => {
  routeIds = [];
  localStorage.setItem("idol_map_route", "[]");
  updateRouteCount();
  renderRouteModal();
  render();
});
document.getElementById("btnAutoSort").addEventListener("click", () => {
  const selected = routeIds.map(id => allSpots.find(s => s.id === id)).filter(Boolean);
  selected.sort((a, b) => b.lat - a.lat);
  routeIds = selected.map(s => s.id);
  localStorage.setItem("idol_map_route", JSON.stringify(routeIds));
  renderRouteModal();
});

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("fanTab").classList.add("hidden");
    document.getElementById("adminTab").classList.add("hidden");
    document.getElementById(tab.dataset.tab).classList.remove("hidden");
  });
});

document.getElementById("btnGenJson").addEventListener("click", async () => {
  const newSpot = {
    id: Date.now(),
    name: document.getElementById("aName").value.trim(),
    group: document.getElementById("aGroup").value.trim(),
    city: document.getElementById("aCity").value,
    category: document.getElementById("aCategory").value,
    status: "營業中",
    lat: Number(document.getElementById("aLat").value),
    lng: Number(document.getElementById("aLng").value),
    address: document.getElementById("aAddress").value.trim(),
    hours: document.getElementById("aHours").value.trim() || "請依店家公告為主",
    ordered: document.getElementById("aOrdered").value.trim(),
    stayMinutes: Number(document.getElementById("aStay").value) || 45,
    photo: document.getElementById("aPhoto").value.trim(),
    note: document.getElementById("aNote").value.trim(),
    source: document.getElementById("aSource").value.trim()
  };
  const out = JSON.stringify(newSpot, null, 2);
  document.getElementById("jsonOutput").value = out;
  try {
    await navigator.clipboard.writeText(out);
    alert("已產生並複製 JSON！貼進 spots.json 即可更新。");
  } catch {
    alert("已產生 JSON，請手動複製下方文字。");
  }
});

init();
