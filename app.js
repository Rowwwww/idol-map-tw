const GOOGLE_FORM_URL = "https://docs.google.com/forms/"; // ← 換成你的表單網址

let allSpots = [];
let markers = [];
let favIds = JSON.parse(localStorage.getItem("idol_map_favs") || "[]");
let routeIds = JSON.parse(localStorage.getItem("idol_map_route") || "[]");

// 初始化地圖
const map = L.map("map").setView([23.9738, 120.982], 7);
L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
  attribution: "&copy; OpenStreetMap &copy; CARTO"
}).addTo(map);

document.getElementById("googleFormLink").href = GOOGLE_FORM_URL;

// 讀取 spots.json
async function init() {
  try {
    const res = await fetch("./spots.json");
    allSpots = await res.json();
    populateGroupFilter();
    render();
    updateRouteCount();
  } catch (err) {
    console.error("讀取 spots.json 失敗，請用 Live Server 或部署後開啟：", err);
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
      const hay = `${s.name} ${s.group} ${s.address} ${s.note}`.toLowerCase();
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
  spots.forEach(s => {
    const isFav = favIds.includes(s.id);
    const inRoute = routeIds.includes(s.id);

    // 清單卡片
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="card-top">
        <h3>${s.name}</h3>
        <button class="btn btn-soft" data-fav="${s.id}">${isFav ? "♥" : "♡"}</button>
      </div>
      <div class="badges">
        <span class="badge">${s.group}</span>
        <span class="badge">${s.city}</span>
        <span class="badge">${s.category}</span>
      </div>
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

    // 地圖地標
    const marker = L.marker([s.lat, s.lng]).addTo(map);
    marker.bindPopup(`<b>${s.name}</b><br>${s.group} · ${s.category}<br>${s.address}`);
    markers.push(marker);
  });

  // 綁定卡片按鈕事件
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
  const selected = routeIds.map(id => allSpots.find(s => s.id === id)).filter(Boolean);
  if (!selected.length) {
    el.innerHTML = `<p class="desc">還沒加入任何地點，回地圖點「+ 加入路線」開始規劃！</p>`;
    document.getElementById("btnExportGmaps").href = "#";
    return;
  }
  el.innerHTML = selected.map((s, i) => `
    <div class="route-item">
      <span>${i + 1}. ${s.name}</span>
      <button class="btn btn-soft" data-rm-route="${s.id}">移除</button>
    </div>
  `).join("");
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

// 彈窗開關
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
    note: document.getElementById("aNote").value.trim(),
    source: document.getElementById("aSource").value.trim()
  };
  const out = JSON.stringify(newSpot, null, 2);
  document.getElementById("jsonOutput").value = out;
  try {
    await navigator.clipboard.writeText(out);
    alert("已產生並複製 JSON！貼進 spots.json 推上 GitHub 即可更新。");
  } catch {
    alert("已產生 JSON，請手動複製下方文字。");
  }
});

init();
