const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const pages = ["watch", "discover", "settings"];

function showPage() {
  const hash = location.hash.slice(1);
  const page = pages.includes(hash) ? hash : "watch";
  pages.forEach(id => { document.getElementById(id).hidden = id !== page; });
  all("nav a").forEach(link => {
    if (link.hash === "#" + page) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  window.scrollTo(0, 0);
}

// The buttons select local visual fixtures. No video, model or storage APIs are used.
const states = {
  auto: { time: "04:09", progress: "32.76%", label: "即将跳过广告", hint: "点击取消" },
  edit: { time: "04:12", progress: "33.16%", label: "调整广告区间", hint: "区间与边缘可拖动" },
  falseAd: { time: "04:12", progress: "33.16%", label: "选择一段误报", hint: "点击右侧广告明细" },
  removed: { time: "04:12", progress: "33.16%", label: "误报已移除", hint: "本地修正" },
  skipped: { time: "05:08", progress: "40.53%", label: "已跳至广告结尾", hint: "" },
  canceled: { time: "04:09", progress: "32.76%", label: "本次跳过已取消", hint: "" }
};
let currentState = "auto";
function closeFeedback() {
  $("#feedback-menu").hidden = true;
  $("#feedback").setAttribute("aria-expanded", "false");
}
function showState(name, removedIndex = -1) {
  const state = states[name];
  currentState = name;
  closeFeedback();
  $("#clock").textContent = state.time;
  $(".played").style.width = state.progress;
  $(".player").classList.toggle("editing", name === "edit");
  $(".results").classList.toggle("picking", name === "falseAd");
  $("#notice").replaceChildren(state.label);
  if (state.hint) {
    const small = document.createElement("small");
    small.textContent = state.hint;
    $("#notice").append(small);
  }
  $("#notice").disabled = name !== "auto";
  all("#states button").forEach(button => {
    const active = button.dataset.state === name;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
  all(".segment").forEach((segment, index) => {
    segment.hidden = index === removedIndex;
    segment.disabled = name !== "falseAd";
    all(".ad")[index].hidden = segment.hidden;
  });
  $("#count").innerHTML = (removedIndex < 0 ? "2" : "1") + " <em>段</em>";
  $("#duration").textContent = removedIndex < 0 ? "1:22" : (removedIndex === 0 ? "0:26" : "0:56");
}
all("[data-state]").forEach(button => button.addEventListener("click", () => showState(button.dataset.state)));
$("#feedback").addEventListener("click", () => {
  const menu = $("#feedback-menu");
  menu.hidden = !menu.hidden;
  $("#feedback").setAttribute("aria-expanded", String(!menu.hidden));
});
all(".segment").forEach((row, i) => row.addEventListener("click", () => {
  if (currentState === "falseAd") showState("removed", i);
}));
$("#notice").addEventListener("click", () => showState("canceled"));
$("#skip").addEventListener("click", () => showState("skipped"));
$("#report").addEventListener("click", () => { $("#reported").hidden = true; });
$("#detect").addEventListener("change", event => {
  $("#auto-check").disabled = !event.target.checked;
  $("#auto-label").classList.toggle("disabled", !event.target.checked);
});

const videos = [
  { title: "深海漂流：水母的另一种时间", cover: "assets/jellyfish.webp", author: "海洋观察室", plays: "28.6 万", time: "12:40", ad: "P1 广告 · 潮汐随身音箱" },
  { title: "黑胶唱片里的声音，究竟藏在哪里？", cover: "assets/record.jpg", author: "声音档案馆", plays: "6.3 万", time: "08:26", ad: "" }
];
function showCards(filter) {
  const list = filter === "search" ? videos.slice(0, 1) : videos;
  $("#list-caption").textContent = filter === "search" ? "“水母”的搜索结果" : "封面标记来自本机已有的广告检测结果。";
  $("#cards").replaceChildren();
  for (const video of list) {
    const card = document.createElement("article");
    card.className = "video-card";
    const cover = document.createElement("div");
    cover.className = "cover";
    cover.style.backgroundImage = "url(" + video.cover + ")";
    const time = document.createElement("span");
    time.className = "cover-time";
    time.textContent = video.time;
    cover.append(time);
    if (video.ad) {
      const badge = document.createElement("span");
      badge.className = "cover-label";
      badge.textContent = video.ad;
      cover.append(badge);
    }
    const info = document.createElement("div");
    info.className = "card-info";
    const title = document.createElement("b");
    title.textContent = video.title;
    const details = document.createElement("small");
    details.textContent = video.author + "　·　" + video.plays + "次播放";
    info.append(title, details);
    card.append(cover, info);
    $("#cards").append(card);
  }
  all("[data-filter]").forEach(button => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
}
all("[data-filter]").forEach(button => button.addEventListener("click", () => showCards(button.dataset.filter)));
window.addEventListener("hashchange", showPage);
document.addEventListener("keydown", event => { if (event.key === "Escape") closeFeedback(); });
showCards("all");
showState("auto");
showPage();
