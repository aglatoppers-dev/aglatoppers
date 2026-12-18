const $ = s => document.querySelector(s);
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
