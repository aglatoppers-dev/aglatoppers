const $ = s => document.querySelector(s);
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
const SUBJECTS = [...new Set(["Physics", "Chemistry", "Maths", "Biology", "English", "SST", ...VIDEOS.map(v => v.subject)])];
const key = v => v.subject + "||" + v.url;
const allVideos = () => [...new Map([...VIDEOS, ...drafts].map(v => [key(v), v])).values()];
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
  fillLectures();
}
$("#form").onsubmit = e => {
  e.preventDefault();
  drafts.push(Object.fromEntries(new FormData(e.target)));
  e.target.reset(); save();
};
$("#pdfSubject").onchange = fillLectures;
$("#pdfForm").onsubmit = e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(e.target));
  if (!d.lecture) { $("#pdfMsg").textContent = "Pick a lecture first."; return; }
  pdfDrafts.push({ key: d.lecture, title: d.title, url: d.url });
  $("#pdfMsg").textContent = "PDF added. Download videos.js to publish.";
  e.target.title.value = ""; e.target.url.value = ""; save();
};
$("#export").onclick = () => {
  const map = new Map(allVideos().map(v => [key(v), { title: v.title, subject: v.subject, url: v.url, pdfs: [...(v.pdfs || [])] }]));
  pdfDrafts.forEach(p => {
    const v = map.get(p.key);
    if (v && !v.pdfs.some(x => x.url === p.url)) v.pdfs.push({ title: p.title, url: p.url });
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["const VIDEOS = " + JSON.stringify([...map.values()], null, 2) + ";\n"]));
  a.download = "videos.js";
  a.click();
};
$("#clear").onclick = () => { drafts = []; pdfDrafts = []; save(); };
save();
