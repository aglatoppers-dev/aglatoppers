const $ = s => document.querySelector(s);
const DATA = typeof VIDEOS !== "undefined" && Array.isArray(VIDEOS) ? VIDEOS : [];
const BROKEN = DATA !== (typeof VIDEOS !== "undefined" ? VIDEOS : null);
let hls;

function youtubeId(u) {
  const m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|live\/|shorts\/))([\w-]{11})/);
  return m && m[1];
}
function stop() { if (hls) { hls.destroy(); hls = null; } $("#screen").innerHTML = ""; $("#msg").textContent = ""; }
function play(v) {
  if (!/^https?:\/\//i.test(v.url)) return;
  stop();
  $("#player").hidden = false;
  $("#now").textContent = v.title;
  const id = youtubeId(v.url);
  const el = document.createElement(id ? "iframe" : "video");
  const fail = () => $("#msg").textContent = "This link could not be played. Check that it is a direct video link.";
  if (id) {
    el.src = "https://www.youtube.com/embed/" + id;
    el.allow = "autoplay; fullscreen; picture-in-picture";
    el.allowFullscreen = true;
  } else {
    el.controls = true; el.setAttribute("controlsList", "nodownload"); el.oncontextmenu = e => e.preventDefault(); el.playsInline = true; el.onerror = fail;
    if (/\.m3u8(\?|$)/i.test(v.url) && window.Hls && Hls.isSupported()) {
      hls = new Hls();
      hls.on(Hls.Events.ERROR, (_, d) => d.fatal && fail());
      hls.loadSource(v.url); hls.attachMedia(el);
    } else el.src = v.url;
  }
  $("#screen").append(el);
  $("#player").scrollIntoView();
}
let localV = [], localP = [];
try { localV = JSON.parse(localStorage.getItem("agla")) || []; localP = JSON.parse(localStorage.getItem("aglaPdf")) || []; } catch (e) {}
const kk = v => v.subject + "||" + v.url;
const merged = new Map(DATA.map(v => [kk(v), { ...v, pdfs: [...(v.pdfs || [])] }]));
let pending = 0;
localV.forEach(v => { if (!merged.has(kk(v))) { merged.set(kk(v), { title: v.title, subject: v.subject, url: v.url, pdfs: [], isNew: true }); pending++; } });
localP.forEach(p => {
  const v = merged.get(p.key);
  if (v && !v.pdfs.some(x => x.url === p.url)) { v.pdfs.push({ title: p.title, url: p.url, isNew: true }); pending++; }
});
const ALL = [...merged.values()];
const ICONS = { Physics: "⚛️", Chemistry: "🧪", Maths: "➗", Biology: "🧬", English: "📖", SST: "🌍" };
const SUBJECTS = [...new Set(["Physics", "Chemistry", "Maths", "Biology", "English", "SST", ...ALL.map(v => v.subject)])];
let current = "Physics";
function make(tag, cls, text) {
  const e = document.createElement(tag);
  e.className = cls; e.textContent = text || "";
  return e;
}
function render() {
  const q = $("#search").value.toLowerCase();
  $("#subjects").replaceChildren(...SUBJECTS.map(s => {
    const n = ALL.filter(v => v.subject === s).length;
    const b = make("button", s === current ? "sub on" : "sub");
    b.append(make("span", "e", ICONS[s] || "📚"), make("b", "", s), make("small", "", n + (n === 1 ? " lecture" : " lectures")));
    b.onclick = () => { current = s; render(); };
    return b;
  }));
  const list = ALL.filter(v => v.subject === current && v.title.toLowerCase().includes(q));
  $("#list").replaceChildren(...list.map(v => {
    const card = make("div", "card clay"), w = make("button", "watch");
    w.append(make("i", "", "▶"), make("h3", "", v.title + (v.isNew ? " (new)" : "")));
    w.onclick = () => play(v);
    card.append(w);
    const pdfs = (v.pdfs || []).filter(p => /^https?:\/\//i.test(p.url));
    if (pdfs.length) {
      const box = make("div", "pdfs");
      pdfs.forEach(p => {
        const l = make("a", "pdf", "📄 " + p.title + (p.isNew ? " (new)" : ""));
        l.href = p.url; l.target = "_blank"; l.rel = "noopener noreferrer";
        box.append(l);
      });
      card.append(box);
    }
    return card;
  }));
  if (!list.length) $("#list").append(make("p", "", BROKEN ? "Videos could not load. Check videos.js." : q ? "No matching lectures." : "No lectures yet."));
}
if (pending) {
  const n = make("p", "err", pending + " new item(s) are showing only on this device. To show them to everyone: Admin > Download videos.js > replace the old file > upload again.");
  $("#subjects").before(n);
}
$("#search").oninput = render;
$("#close").onclick = () => { stop(); $("#player").hidden = true; };
render();
