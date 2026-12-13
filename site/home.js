// Handwritten pairs illustrate the effect of context. No user input or model calls.
const scenes = [
  {
    first: "我喝咖啡只加燕麦奶，不放糖。",
    next: "早上好，今天喝点什么？",
    memory: "咖啡加燕麦奶，不加糖",
    withMemory: "早啊。来杯燕麦拿铁？照你的习惯，不加糖。今天想喝热的还是冰的？",
    withoutMemory: "早啊。今天想喝咖啡、茶，还是来点别的？",
  },
  {
    first: "周四面试，我最怕开场的自我介绍。",
    next: "明天就到周四了，有点紧张。",
    memory: "周四面试，担心自我介绍",
    withMemory: "是明天面试的开场吗？要不先说第一句，我来当听众。",
    withoutMemory: "明天有什么让你挂心的事吗？愿意的话，跟我说说。",
  },
  {
    first: "周末我喜欢沿河走，人少，还能看白鹭。",
    next: "下午空出来了，想出去转一圈。",
    memory: "喜欢沿河散步、看白鹭",
    withMemory: "要去河边走走吗？上次你说那里很安静，也许今天还能遇见白鹭。",
    withoutMemory: "想往热闹的地方走，还是找条安静的小路？",
  },
];
const byId = id => document.getElementById(id);
const buttons = [...byId("scenes").querySelectorAll("button")];
const remember = byId("remember");
let selected = 0;
function render() {
  const scene = scenes[selected];
  buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === selected)));
  byId("first").textContent = scene.first;
  byId("next").textContent = scene.next;
  byId("reply").textContent = remember.checked ? scene.withMemory : scene.withoutMemory;
  byId("reason").textContent = remember.checked ? "本次用到的记忆 · " + scene.memory : "仅参考第二次聊天的内容。";
}
buttons.forEach((button, i) => button.addEventListener("click", () => {
  selected = i;
  render();
}));
remember.addEventListener("change", render);
render();

const config = window.LUYAO_CONFIG || {};
byId("avatar").src = config.avatar || "../assets/ui/luyao-avatar.png";
const url = config.appUrl;
const frame = document.querySelector("iframe");
if (url) {
  byId("external").href = url;
  byId("open-app").hidden = false;
  byId("availability").textContent = "在线对话由远端服务提供，请勿输入敏感信息。";
}
function route() {
  const live = Boolean(url && location.hash === "#live");
  byId("demo").hidden = live;
  byId("live").hidden = !live;
  byId("open-app").hidden = live || !url;
  if (live && !frame.hasAttribute("src")) frame.src = url + "/?__theme=light";
  if (!live) frame.removeAttribute("src");
}
window.addEventListener("hashchange", route);
route();
