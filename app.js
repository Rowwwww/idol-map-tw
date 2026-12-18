const GOOGLE_FORM_URL = "https://docs.google.com/forms/";

let allSpots = [];
let markers = [];
let userMarker = null;
let userCoords = null;
let activeQuickGroup = "";

let favIds = JSON.parse(localStorage.getItem("idol_map_favs") || "[]");
let visitedIds = JSON.parse(localStorage.getItem("idol_map_visited") || "[]");
let routeIds = JSON.parse(localStorage.getItem("idol_map_route") || "[]");

const taiwanBounds = L.latLngBounds([21.8, 119.3], [25.4, 122.1]);
const map = L.map("map", {
  maxBounds: taiwanBounds.pad(0.15),
  minZoom: 7,
  maxZoom: 18
});
map.fitBounds(taiwanBounds);

// 台灣國土測繪中心 NLSC 通用電子地圖（有市區、行政區與街道名稱）
const nlscLayer = L.tileLayer(
  "https://wmts.nlsc.gov.tw/wmts/EMAP/default/GoogleMapsCompatible/{z}/{y}/{x}",
  {
    attribution: "&copy; 國土測繪中心 NLSC",
    maxZoom: 18
  }
).addTo(map);

// 備援底圖：若 NLSC 偶爾載入失敗，避免整片空白
let fallbackAdded = false;
nlscLayer.on("tileerror", () => {
  if (fallbackAdded) return;
  fallbackAdded = true;
  L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
    attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
    subdomains: "abcd",
    maxZoom: 19
  }).addTo(map);
});

const formLinkEl = document.getElementById("googleFormLink");
if (formLinkEl) formLinkEl.href = GOOGLE_FORM_URL;

function injectFeatureStyles() {
  if (document.getElementById("retroExtraStyle")) return;
  const style = document.createElement("style");
  style.id = "retroExtraStyle";
  style.textContent = `
    .extra-toolbar { display: flex; flex-direction: column; gap: 7px; margin-top: 2px; }
    .passport-row {
      display: flex; align-items: center; gap: 8px;
      font-size: 0.78rem; font-weight: 800; color: #1e1b18;
    }
    .passport-bar {
      flex: 1; height: 8px; background: #f3ece1; border-radius: 999px;
      border: 1.5px solid #1e1b18; overflow: hidden;
    }
    .passport-fill { height: 100%; background: #146c43; transition: width 0.2s ease; }
    .quick-row { display: flex; gap: 5px; overflow-x: auto; scrollbar-width: none; padding-bottom: 2px; }
    .quick-row::-webkit-scrollbar { display: none; }
    .chip-btn {
      white-space: nowrap; border: 1.5px solid #1e1b18; background: #fffdf8; color: #1e1b18;
      border-radius: 999px; padding: 3px 9px; font-size: 0.74rem; font-weight: 700; cursor: pointer;
    }
    .chip-btn.active { background: #d9381e; border-color: #1e1b18; color: #fff; }
    .near-btn {
      background: #146c43; color: #fff; border: 2px solid #1e1b18; border-radius: 10px;
      box-shadow: 2px 2px 0 #1e1b18; padding: 6px 10px; font-size: 0.78rem; font-weight: 800;
      cursor: pointer; text-align: left;
    }
    .near-btn:hover { background: #0f5635; }
    .near-btn:active { transform: translate(2px, 2px); box-shadow: none; }
    .status-badge {
      font-size: 0.7rem; font-weight: 700; padding: 2px 7px; border-radius: 999px;
      background: #e3f5ec; color: #146c43; border: 1.5px solid #1e1b18;
    }
    .status-closed { background: #ffe8e3; color: #b91c1c; }
    .status-limited { background: #fff3d6; color: #92400e; }
    .dist-badge {
      font-size: 0.7rem; font-weight: 700; padding: 2px 7px; border-radius: 999px;
      background: #e0f2fe; color: #0369a1; border: 1.5px solid #1e1b18;
    }
    .btn-visited { background: #e3f5ec !important; border-color: #1e1b18 !important; color: #146c43 !important; }
    .user-loc-dot {
      width: 14px; height: 14px; border-radius: 50%; background: #d9381e;
      border: 2.5px solid #fff; box-shadow: 0 0 0 2px #1e1b18;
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
    <div class="passport-row">
      <span id="passportText">打卡 0 / 0</span>
      <div class="passport-bar"><div id="passportFill" class="passport-fill" style="width: 0%;"></div></div>
    </div>
    <button id="btnNearby" class="near-btn">定位附近地點</button>
    <div id="quickGroupBar" class="quick-row"></div>
  `;
  filtersEl.appendChild(box);
  document.getElementById("btnNearby").addEventListener("click", locateNearby);
}

function renderQuickGroupChips() {
  const bar = document.getElementById("quickGroupBar");
  if (!bar) return;

  const preferred = ["QWER", "SEVENTEEN", "TWICE", "IU", "BLACKPINK", "TXT", "LE SSERAFIM", "NewJeans"];
  const allGroups = [...new Set(allSpots.map(s => s.group))];
  const ordered = [
    ...preferred.filter(g => allGroups.includes(g)),
    ...allGroups.filter(g => !preferred.includes(g))
  ];

  bar.innerHTML = `<button class="chip-btn ${activeQuickGroup === "" ? "active" : ""}" data-qgroup="">全部</button>` +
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
  if (textEl) textEl.textContent = `打卡 ${done} / ${total}`;
  if (fillEl) fillEl.style.width = `${pct}%`;
}

function locateNearby() {
  const btn = document.getElementById("btnNearby");
  if (!navigator.geolocation) return alert("此瀏覽器不支援定位。");

  btn.disabled = true;
  btn.textContent = "定位中...";

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      btn.disabled = false;
      btn.textContent = "已依距離排序";

      if (userMarker) map.removeLayer(userMarker);
      userMarker = L.marker([userCoords.lat, userCoords.lng], {
        icon: L.divIcon({
          className: "",
          html: `<div class="user-loc-dot"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        })
      }).addTo(map).bindPopup("目前位置");

      map.setView([userCoords.lat, userCoords.lng], 14);
      render();
    },
    () => {
      btn.disabled = false;
      btn.textContent = "定位附近地點";
      alert("無法取得位置，請確認定位權限。");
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
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -14]
  });
}

function getStatusMeta(status) {
  const val = (status || "營業中").trim();
  if (val.includes("歇業") || val.includes("結束")) return { text: val, cls: "status-closed" };
  if (val.includes("限定") || val.includes("活動")) return { text: val, cls: "status-limited" };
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
  if (!h) return `${m} 分鐘`;
  return m ? `${h} 小時 ${m} 分` : `${h} 小時`;
}

function spreadCoords(spots) {
  const groups = new Map();
  spots.forEach(s => {
    const key = `${s.lat.toFixed(3)},${s.lng.toFixed(3)}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  });

  const result = new Map();
  groups.forEach(list => {
    if (list.length === 1) {
      result.set(list[0].id, [list[0].lat, list[0].lng]);
      return;
    }
    list.forEach((s, i) => {
      const angle = (2 * Math.PI * i) / list.length;
      const r = 0.0014;
      result.set(s.id, [s.lat + Math.sin(angle) * r, s.lng + Math.cos(angle) * r]);
    });
  });
  return result;
}

async function init() {
  injectFeatureStyles();
  injectExtraUI();

  try {
    const res = await fetch("./spots.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    allSpots = Array.isArray(data) ? data : [];
  } catch (err) {
    console.error("讀取 spots.json 失敗：", err);
    allSpots = [];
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
  const coordMap = spreadCoords(spots);
  document.getElementById("resultCount").textContent = `${spots.length} 個地點`;

  spots.forEach(s => {
    const isFav = favIds.includes(s.id);
    const isVisited = visitedIds.includes(s.id);
    const inRoute = routeIds.includes(s.id);
    const status = getStatusMeta(s.status);
    const [lat, lng] = coordMap.get(s.id) || [s.lat, s.lng];
    const distTag = s._distKm !== undefined
      ? `<span class="dist-badge">${s._distKm < 1 ? Math.round(s._distKm * 1000) + "m" : s._distKm.toFixed(1) + "km"}</span>`
      : "";

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      ${s.photo ? `<img class="card-photo" src="${s.photo}" alt="${s.name}" loading="lazy" />` : ""}
      <div class="card-top">
        <h3>${s.name}</h3>
        <button class="btn btn-soft" data-fav="${s.id}">${isFav ? "♥" : "♡"}</button>
      </div>
      <div class="badges">
        <span class="badge group">${s.group}</span>
        <span class="badge">${s.category}</span>
        <span class="status-badge ${status.cls}">${status.text}</span>
        ${distTag}
      </div>
      ${s.ordered ? `<div class="ordered-box">同款：${s.ordered}</div>` : ""}
      <p>${s.address || ""}</p>
      <div class="card-actions">
        <button class="btn ${isVisited ? "btn-visited" : "btn-soft"}" data-visit="${s.id}">${isVisited ? "✓ 已打卡" : "打卡"}</button>
        <button class="btn btn-soft" data-route="${s.id}">${inRoute ? "已在路線" : "+ 路線"}</button>
        ${s.mapUrl ? `<a class="btn btn-soft" href="${s.mapUrl}" target="_blank" rel="noopener">地圖</a>` : ""}
        ${s.source ? `<a class="btn btn-soft" href="${s.source}" target="_blank" rel="noopener">來源</a>` : ""}
      </div>
    `;

    const marker = L.marker([lat, lng], { icon: getCategoryIcon(s.category) }).addTo(map);
    const popupMapLink = s.mapUrl ? `<br><a href="${s.mapUrl}" target="_blank" rel="noopener">開啟 Google 地圖</a>` : "";
    marker.bindPopup(`
      <b>${s.name}</b><br>
      <span style="color:#d9381e;font-weight:800;">${s.group}</span> · ${status.text}<br>
      ${s.ordered ? `同款：${s.ordered}<br>` : ""}
      <span style="color:#5c534a;">${s.address || ""}</span>
      ${popupMapLink}
    `);
    markers.push(marker);

    card.addEventListener("click", (e) => {
      if (e.target.closest("button") || e.target.closest("a")) return;
      map.closePopup();
      map.setView([lat, lng], 15);
      marker.openPopup();
    });
    listEl.appendChild(card);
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
    summaryEl.textContent = "尚未加入地點";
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
        <div><b>${i + 1}. ${s.name}</b><br><small style="color:#5c534a;">停留 ${stay} 分鐘</small></div>
        <button class="btn btn-soft" data-rm-route="${s.id}">移除</button>
      </div>
    `;
    if (i < selected.length - 1) {
      const next = selected[i + 1];
      const dist = calcDistanceKm(s.lat, s.lng, next.lat, next.lng);
      const mins = estimateTravelMins(dist);
      totalTravel += mins;
      html += `<div class="route-leg">↓ ${dist.toFixed(1)} km · 約 ${formatDuration(mins)}</div>`;
    }
  });

  summaryEl.textContent = `總計 ${formatDuration(totalStay + totalTravel)}（停留 ${formatDuration(totalStay)}＋移動 ${formatDuration(totalTravel)}）`;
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
    mapUrl: "",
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
    alert("已產生並複製 JSON");
  } catch {
    alert("已產生 JSON，請手動複製");
  }
});

init();
