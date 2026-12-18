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
const ICONS = { Physics: "⚛️", Chemistry: "🧪", Maths: "➗", Biology: "🧬", English: "📖", SST: "🌍" };
const SUBJECTS = [...new Set(["Physics", "Chemistry", "Maths", "Biology", "English", "SST", ...DATA.map(v => v.subject)])];
let current = "Physics";
function make(tag, cls, text) {
  const e = document.createElement(tag);
  e.className = cls; e.textContent = text || "";
  return e;
}
function render() {
  const q = $("#search").value.toLowerCase();
  $("#subjects").replaceChildren(...SUBJECTS.map(s => {
    const n = DATA.filter(v => v.subject === s).length;
    const b = make("button", s === current ? "sub on" : "sub");
    b.append(make("span", "e", ICONS[s] || "📚"), make("b", "", s), make("small", "", n + (n === 1 ? " lecture" : " lectures")));
    b.onclick = () => { current = s; render(); };
    return b;
  }));
  const list = DATA.filter(v => v.subject === current && v.title.toLowerCase().includes(q));
  $("#list").replaceChildren(...list.map(v => {
    const card = make("div", "card clay"), w = make("button", "watch");
    w.append(make("i", "", "▶"), make("h3", "", v.title));
    w.onclick = () => play(v);
    card.append(w);
    const pdfs = (v.pdfs || []).filter(p => /^https?:\/\//i.test(p.url));
    if (pdfs.length) {
      const box = make("div", "pdfs");
      pdfs.forEach(p => {
        const l = make("a", "pdf", "📄 " + p.title);
        l.href = p.url; l.target = "_blank"; l.rel = "noopener noreferrer";
        box.append(l);
      });
      card.append(box);
    }
    return card;
  }));
  if (!list.length) $("#list").append(make("p", "", BROKEN ? "Videos could not load. Check videos.js." : q ? "No matching lectures." : "No lectures yet."));
}
$("#search").oninput = render;
$("#close").onclick = () => { stop(); $("#player").hidden = true; };
render();
