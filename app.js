const GOOGLE_FORM_URL = "https://docs.google.com/forms/"; // ← 換成你的 Google 表單網址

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
