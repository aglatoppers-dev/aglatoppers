const $ = s => document.querySelector(s);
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
const SUBJECTS = [...new Set(["Physics", "Chemistry", "Maths", "Biology", "English", "SST", ...VIDEOS.map(v => v.subject)])];
let current = "Physics";
function make(tag, cls, text) {
  const e = document.createElement(tag);
  e.className = cls; e.textContent = text || "";
  return e;
}
function render() {
  const q = $("#search").value.toLowerCase();
  const list = VIDEOS.filter(v => v.subject === current && v.title.toLowerCase().includes(q));
  $("#list").replaceChildren(...list.map(v => {
    const b = make("button", "card clay");
    b.append(make("i", "", "▶"), make("h3", "", v.title));
    b.onclick = () => play(v);
    return b;
  }));
  if (!list.length) $("#list").append(make("p", "", q ? "No matching lectures." : "No lectures yet."));
}
const sel = $("#subject");
SUBJECTS.forEach(s => sel.append(new Option(s, s)));
sel.value = current;
sel.onchange = () => { current = sel.value; render(); };
$("#search").oninput = render;
$("#close").onclick = () => { stop(); $("#player").hidden = true; };
render();
