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
let drafts = [];
try { drafts = JSON.parse(localStorage.getItem("agla")) || []; } catch (e) {}
function save() {
  try { localStorage.setItem("agla", JSON.stringify(drafts)); } catch (e) {}
  $("#drafts").replaceChildren(...drafts.map((v, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    li.textContent = v.subject + ": " + v.title + " ";
    b.textContent = "Remove";
    b.onclick = () => { drafts.splice(i, 1); save(); };
    li.append(b);
    return li;
  }));
}
$("#form").onsubmit = e => {
  e.preventDefault();
  drafts.push(Object.fromEntries(new FormData(e.target)));
  e.target.reset(); save();
};
$("#export").onclick = () => {
  const all = new Map([...VIDEOS, ...drafts].map(v => [v.subject + v.url, v]));
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["const VIDEOS = " + JSON.stringify([...all.values()], null, 2) + ";\n"]));
  a.download = "videos.js";
  a.click();
};
save();
