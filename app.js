const $ = (s) => document.querySelector(s);
let saved = [];
try {
  saved = JSON.parse(localStorage.getItem("agla")) || [];
} catch (e) {}
let hls;

function youtubeId(u) {
  const m = u.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|live\/|shorts\/))([\w-]{11})/,
  );
  return m && m[1];
}
function stop() {
  if (hls) {
    hls.destroy();
    hls = null;
  }
  $("#screen").innerHTML = "";
  $("#msg").textContent = "";
}
function play(v) {
  if (!/^https?:\/\//i.test(v.url)) return;
  stop();
  $("#player").hidden = false;
  $("#now").textContent = v.title;
  const id = youtubeId(v.url);
  const el = document.createElement(id ? "iframe" : "video");
  const fail = () =>
    ($("#msg").textContent =
      "This link could not be played. Check that it is a direct video link.");
  if (id) {
    el.src = "https://www.youtube.com/embed/" + id;
    el.allow = "autoplay; fullscreen; picture-in-picture";
    el.allowFullscreen = true;
  } else {
    el.controls = true;
    el.playsInline = true;
    el.onerror = fail;
    if (/\.m3u8(\?|$)/i.test(v.url) && window.Hls && Hls.isSupported()) {
      hls = new Hls();
      hls.on(Hls.Events.ERROR, (_, d) => d.fatal && fail());
      hls.loadSource(v.url);
      hls.attachMedia(el);
    } else el.src = v.url;
  }
  $("#screen").append(el);
  $("#player").scrollIntoView();
}
function render() {
  const q = $("#search").value.toLowerCase();
  const list = [...VIDEOS, ...saved].filter((v) =>
    (v.title + v.subject).toLowerCase().includes(q),
  );
  $("#grid").replaceChildren(
    ...list.map((v) => {
      const b = document.createElement("button");
      b.className = "card";
      b.innerHTML = "<i>▶</i><div><h3></h3><span></span></div>";
      b.querySelector("h3").textContent = v.title;
      b.querySelector("span").textContent = v.subject;
      b.onclick = () => play(v);
      return b;
    }),
  );
  if (!list.length) $("#grid").textContent = "No classes match your search.";
}
$("#search").oninput = render;
$("#close").onclick = () => {
  stop();
  $("#player").hidden = true;
};
$("#form").onsubmit = (e) => {
  e.preventDefault();
  saved.push(Object.fromEntries(new FormData(e.target)));
  try {
    localStorage.setItem("agla", JSON.stringify(saved));
  } catch (err) {}
  e.target.reset();
  render();
  location.hash = "classes";
};
render();
