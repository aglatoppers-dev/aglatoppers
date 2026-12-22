const $ = s => document.querySelector(s);
window.addEventListener("error", e => { const f = $("#fatal"); if (f) { f.hidden = false; f.textContent = "Error: " + e.message; } });
const LOADED = typeof VIDEOS !== "undefined" && Array.isArray(VIDEOS);
const BASE = LOADED ? VIDEOS : [];
function hashPw(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)}
const OK = "lz24nbizao";
function unlock(on) {
  $("#lock").hidden = on; $("#panel").hidden = !on;
  try { on ? sessionStorage.setItem("aglaAdmin", OK) : sessionStorage.removeItem("aglaAdmin"); } catch (e) {}
}
$("#login").onsubmit = e => {
  e.preventDefault();
  if (hashPw($("#pw").value.trim()) === OK) { $("#err").textContent = ""; unlock(true); }
  else { $("#err").textContent = "Wrong password."; $("#pw").value = ""; }
};
$("#relock").onclick = () => unlock(false);
try { if (sessionStorage.getItem("aglaAdmin") === OK) unlock(true); } catch (e) {}
let drafts = [], pdfDrafts = [];
try { drafts = JSON.parse(localStorage.getItem("agla")) || []; } catch (e) {}
try { pdfDrafts = JSON.parse(localStorage.getItem("aglaPdf")) || []; } catch (e) {}
if (!LOADED) $("#warn").hidden = false;
const SUBJECTS = [...new Set(["Physics", "Chemistry", "Maths", "Biology", "English", "SST", ...BASE.map(v => v.subject)])];
const key = v => v.subject + "||" + v.url;
const allVideos = () => [...new Map([...BASE, ...drafts].map(v => [key(v), v])).values()];
document.querySelectorAll("select.subjects").forEach(s => SUBJECTS.forEach(x => s.append(new Option(x, x))));

function fillLectures() {
  const sel = $("#lecture"), sub = $("#pdfSubject").value;
  sel.replaceChildren();
  const list = allVideos().filter(v => v.subject === sub);
  list.forEach(v => sel.append(new Option(v.title, key(v))));
  if (!list.length) { const o = new Option("No lectures in this subject yet", ""); o.disabled = true; sel.append(o); }
}
function item(text, onRemove) {
  const li = document.createElement("li"), b = document.createElement("button");
  li.textContent = text + " "; b.textContent = "Remove"; b.onclick = onRemove;
  li.append(b);
  return li;
}
function save() {
  try { localStorage.setItem("agla", JSON.stringify(drafts)); localStorage.setItem("aglaPdf", JSON.stringify(pdfDrafts)); } catch (e) {}
  const title = k => (allVideos().find(v => key(v) === k) || {}).title || "lecture";
  $("#drafts").replaceChildren(
    ...drafts.map((v, i) => item("Video - " + v.subject + ": " + v.title, () => { drafts.splice(i, 1); save(); })),
    ...pdfDrafts.map((p, i) => item("PDF - " + p.title + " -> " + title(p.key), () => { pdfDrafts.splice(i, 1); save(); }))
  );
  if (!drafts.length && !pdfDrafts.length) $("#drafts").textContent = "Nothing added yet.";
  fillLectures();
}
function build() {
  const map = new Map(allVideos().map(v => [key(v), { title: v.title, subject: v.subject, url: v.url, pdfs: [...(v.pdfs || [])] }]));
  pdfDrafts.forEach(p => {
    const v = map.get(p.key);
    if (v && !v.pdfs.some(x => x.url === p.url)) v.pdfs.push({ title: p.title, url: p.url });
  });
  return "const VIDEOS = " + JSON.stringify([...map.values()], null, 2) + ";\n";
}
$("#form").onsubmit = e => {
  e.preventDefault();
  drafts.push(Object.fromEntries(new FormData(e.target)));
  e.target.reset(); save();

  $("#vidMsg").textContent = "Video added. Now download or copy videos.js below.";
};
$("#pdfSubject").onchange = fillLectures;
$("#pdfForm").onsubmit = e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  if (!d.lecture) { $("#pdfMsg").textContent = "Pick a lecture first."; return; }
  pdfDrafts.push({ key: d.lecture, title: d.title, url: d.url });
  $("#pdfMsg").textContent = "PDF added. Now download or copy videos.js below.";
  e.target.title.value = ""; e.target.url.value = ""; save();
};
$("#export").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([build()], { type: "text/javascript" }));
  a.download = "videos.js";
  document.body.append(a); a.click(); a.remove();
};
$("#show").onclick = () => { $("#out").hidden = false; $("#copy").hidden = false; $("#out").value = build(); };
$("#copy").onclick = async () => {
  $("#out").value = build();
  try { await navigator.clipboard.writeText($("#out").value); $("#copyMsg").textContent = "Copied. Paste it into videos.js."; }
  catch (e) { $("#out").select(); $("#copyMsg").textContent = "Select all and copy manually."; }
};
$("#clear").onclick = () => { drafts = []; pdfDrafts = []; $("#out").value = ""; save(); };
save();

// ----- Timetable & weekly planner -----
const PBASE = typeof PLANNER !== "undefined" && PLANNER ? PLANNER : {};
let plan = { timetable: PBASE.timetable || "", weekly: PBASE.weekly || "", label: PBASE.label || "" };
try { plan = { ...plan, ...(JSON.parse(localStorage.getItem("aglaPlan")) || {}) }; } catch (e) {}
const pf = $("#planForm");
pf.timetable.value = plan.timetable; pf.weekly.value = plan.weekly; pf.label.value = plan.label;
const planCode = () => "const PLANNER = " + JSON.stringify(plan, null, 2) + ";\n";
pf.onsubmit = e => {
  e.preventDefault();
  plan = { timetable: pf.timetable.value.trim(), weekly: pf.weekly.value.trim(), label: pf.label.value.trim() };
  try { localStorage.setItem("aglaPlan", JSON.stringify(plan)); } catch (err) {}
  $("#planMsg").textContent = "Saved on this device. Now download or copy planner.js and replace the old file to make it live for everyone.";
};
$("#planDl").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([planCode()], { type: "text/javascript" }));
  a.download = "planner.js";
  document.body.append(a); a.click(); a.remove();
};
$("#planShow").onclick = async () => {
  const o = $("#planOut"); o.hidden = false; o.value = planCode(); o.select();
  try { await navigator.clipboard.writeText(o.value); $("#planMsg").textContent = "Code copied. Paste it into planner.js."; } catch (err) {}
};
