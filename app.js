const GOOGLE_FORM_URL = "https://docs.google.com/forms/"; // ← 換成你的 Google 表單網址

let allSpots = [];
let markers = [];
let favIds = JSON.parse(localStorage.getItem("idol_map_favs") || "[]");
let routeIds = JSON.parse(localStorage.getItem("idol_map_route") || "[]");

// 鎖定台灣視野範圍
const taiwanBounds = L.latLngBounds([21.5, 119.2], [25.6, 122.6]);
const map = L.map("map", {
  maxBounds: taiwanBounds.pad(0.25),
  minZoom: 7,
  maxZoom: 18
}).setView([23.75, 120.95], 8);

L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
  attribution: "&copy; OpenStreetMap &copy; CARTO"
}).addTo(map);

document.getElementById("googleFormLink").href = GOOGLE_FORM_URL;

// 可愛分類圖標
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

// 計算兩點距離 (km)
function calcDistanceKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// 估算移動時間（分鐘）
function estimateTravelMins(distKm) {
  if (distKm < 2.5) return Math.max(8, Math.round(distKm * 12)); // 步行或短程
  if (distKm < 15) return Math.round(distKm * 3.5);             // 市區車程／捷運
  return Math.round(distKm * 1.1 + 15);                         // 跨縣市高鐵／台鐵粗估
}

function formatDuration(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} 分鐘`;
  if (m === 0) return `${h} 小時`;
  return `${h} 小時 ${m} 分`;
}

async function init() {
  try {
    const res = await fetch("./spots.json");
    allSpots = await res.json();
    populateGroupFilter();
    render();
    updateRouteCount();
  } catch (err) {
    console.error("讀取 spots.json 失敗：", err);
  }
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

  return allSpots.filter(s => {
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
    const inRoute = routeIds.includes(s.id);

    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      ${s.photo ? `<img class="card-photo" src="${s.photo}" alt="${s.name} 偶像同款照片" loading="lazy" />` : ""}
      <div class="card-top">
        <h3>${s.name}</h3>
        <button class="btn btn-soft" data-fav="${s.id}">${isFav ? "♥" : "♡"}</button>
      </div>
      <div class="badges">
        <span class="badge group">${s.group}</span>
        <span class="badge">${s.city}</span>
        <span class="badge">${s.category}</span>
        <span class="badge">約停留 ${s.stayMinutes || 45} 分</span>
      </div>
      ${s.ordered ? `<div class="ordered-box"><b>偶像同款／點了什麼：</b>${s.ordered}</div>` : ""}
      <p>${s.note}</p>
      <div class="card-actions">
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
      <span style="color:#d95f43;font-weight:700;">${s.group}</span> · ${s.category}<br>
      ${s.ordered ? `同款：${s.ordered}<br>` : ""}
      <small>${s.address}</small>
    `);
    markers.push(marker);
  });

  listEl.querySelectorAll("[data-fav]").forEach(btn => {
    btn.addEventListener("click", () => toggleFav(Number(btn.dataset.fav)));
  });
  listEl.querySelectorAll("[data-route]").forEach(btn => {
    btn.addEventListener("click", () => toggleRoute(Number(btn.dataset.route)));
  });
}

function toggleFav(id) {
  favIds = favIds.includes(id) ? favIds.filter(x => x !== id) : [...favIds, id];
  localStorage.setItem("idol_map_favs", JSON.stringify(favIds));
  render();
}

function toggleRoute(id) {
  routeIds = routeIds.includes(id) ? routeIds.filter(x => x !== id) : [...routeIds, id];
  localStorage.setItem("idol_map_route", JSON.stringify(routeIds));
  updateRouteCount();
  render();
}

function updateRouteCount() {
  document.getElementById("routeCount").textContent = routeIds.length;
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

// 篩選事件
["searchInput", "cityFilter", "groupFilter", "categoryFilter", "favOnly"].forEach(id => {
  document.getElementById(id).addEventListener("input", render);
  document.getElementById(id).addEventListener("change", render);
});

// 彈窗與路線按鈕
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
  selected.sort((a, b) => b.lat - a.lat); // 由北到南排順路
  routeIds = selected.map(s => s.id);
  localStorage.setItem("idol_map_route", JSON.stringify(routeIds));
  renderRouteModal();
});

// 分頁切換
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("fanTab").classList.add("hidden");
    document.getElementById("adminTab").classList.add("hidden");
    document.getElementById(tab.dataset.tab).classList.remove("hidden");
  });
});

// 管理員產生 JSON
document.getElementById("btnGenJson").addEventListener("click", async () => {
  const newSpot = {
    id: Date.now(),
    name: document.getElementById("aName").value.trim(),
    group: document.getElementById("aGroup").value.trim(),
    city: document.getElementById("aCity").value,
    category: document.getElementById("aCategory").value,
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

