/* ══ i18n ═════════════════════════════════════════════════════════════════ */
const LANGS = {
  en: {
    appTitle:"Star Atlas",appSub:"GitHub starred repos analyzer",
    uploadTitle:"Drop your starred repos JSON",uploadSub:"Export from GitHub API · processed 100% locally",
    uploadBtn:"Choose file",pasteTab:"Paste JSON",uploadTab:"Upload file",pasteLabel:"Paste your JSON here",parseCta:"Analyze",
    totalRepos:"repos",tabs:["Timeline","Stats","Languages","Topics","Orgs","Duplicates","Formula"],
    search:"Search name or description…",language:"Language",topic:"Topic",owner:"Owner",status:"Status",
    all:"All",active:"Active",archived:"Archived",starsRange:"Stars range",dateRange:"Starred date",
    groupBy:"Group by",sortBy:"Sort by",viewMode:"View",month:"Month",year:"Year",none:"None",
    dateStarred:"Date starred",repoStars:"Repo stars",name:"Name",list:"List",grid:"Grid",
    copyUrl:"Copy URL",copied:"Copied!",created:"Created",starred:"Starred",daysAfter:"days after creation",
    stars:"Stars",forks:"Forks",issues:"Issues",noResults:"No repos match the current filters.",
    totalStarred:"Total starred",uniqueLangs:"Languages",uniqueOrgs:"Orgs / Users",period:"Period",
    starsPerMonth:"Stars per month",cumulative:"Cumulative growth",topLangs:"Top 10 languages",
    topOrgs:"Top 10 owners",topTopics:"Top 10 topics",langChart:"Distribution",langTable:"Table",
    count:"Count",percent:"% of total",topicsCloud:"Topics cloud",topicsTable:"Table",topicsGroup:"Grouped repos",
    type:"Type",user:"User",org:"Organization",firstStarred:"First starred",lastStarred:"Last starred",
    dupSameName:"Same repo name (different owners)",dupSameRepo:"Same owner/repo (starred twice)",dupSameTopics:"Same exact topics",
    formulaTitle:"Custom Formula",formulaDesc:"JS expression using: stars, forks, open_issues, size, days_since_created, days_since_pushed, days_since_starred, forks_ratio",
    formulaInput:"Formula (e.g. stars * 0.7 + forks * 0.3)",formulaApply:"Apply",formulaReset:"Reset",
    formulaRankChart:"Top repos by formula score",formulaCol:"Score",formulaSort:"Sort by formula",
    heatmapTitle:"Activity heatmap",score:"Score",rank:"Rank",repoArchivedBadge:"Archived",
    weightedScore:"Weighted score",growthRate:"Growth rate (stars/day)",
    forgottenRepo:"Forgotten repos (starred >1yr, no push >1yr)",ratioLabel:"Stars/Forks ratio",timeGap:"Days from creation to star",
  },
  pt: {
    appTitle:"Star Atlas",appSub:"Analisador de repositórios estrelados",
    uploadTitle:"Solte o JSON dos seus repos estrelados",uploadSub:"Exportado da API do GitHub · processado 100% localmente",
    uploadBtn:"Escolher arquivo",pasteTab:"Colar JSON",uploadTab:"Upload de arquivo",pasteLabel:"Cole seu JSON aqui",parseCta:"Analisar",
    totalRepos:"repos",tabs:["Timeline","Estatísticas","Linguagens","Tópicos","Orgs","Duplicatas","Fórmula"],
    search:"Buscar por nome ou descrição…",language:"Linguagem",topic:"Tópico",owner:"Owner",status:"Status",
    all:"Todos",active:"Ativos",archived:"Arquivados",starsRange:"Range de stars",dateRange:"Data estrelado",
    groupBy:"Agrupar por",sortBy:"Ordenar por",viewMode:"Visualização",month:"Mês",year:"Ano",none:"Nenhum",
    dateStarred:"Data estrelado",repoStars:"Stars do repo",name:"Nome",list:"Lista",grid:"Grade",
    copyUrl:"Copiar URL",copied:"Copiado!",created:"Criado",starred:"Estrelado",daysAfter:"dias após criação",
    stars:"Stars",forks:"Forks",issues:"Issues",noResults:"Nenhum repo corresponde aos filtros atuais.",
    totalStarred:"Total estrelado",uniqueLangs:"Linguagens",uniqueOrgs:"Orgs / Usuários",period:"Período",
    starsPerMonth:"Stars por mês",cumulative:"Crescimento cumulativo",topLangs:"Top 10 linguagens",
    topOrgs:"Top 10 owners",topTopics:"Top 10 tópicos",langChart:"Distribuição",langTable:"Tabela",
    count:"Qtd",percent:"% do total",topicsCloud:"Nuvem de tópicos",topicsTable:"Tabela",topicsGroup:"Repos agrupados",
    type:"Tipo",user:"Usuário",org:"Organização",firstStarred:"Primeiro estrelado",lastStarred:"Último estrelado",
    dupSameName:"Mesmo nome de repo (owners diferentes)",dupSameRepo:"Mesmo owner/repo (estrelado 2x)",dupSameTopics:"Mesmos tópicos exatos",
    formulaTitle:"Fórmula Customizada",formulaDesc:"Expressão JS com: stars, forks, open_issues, size, days_since_created, days_since_pushed, days_since_starred, forks_ratio",
    formulaInput:"Fórmula (ex: stars * 0.7 + forks * 0.3)",formulaApply:"Aplicar",formulaReset:"Limpar",
    formulaRankChart:"Top repos pelo score da fórmula",formulaCol:"Score",formulaSort:"Ordenar por fórmula",
    heatmapTitle:"Heatmap de atividade",score:"Score",rank:"Rank",repoArchivedBadge:"Arquivado",
    weightedScore:"Score ponderado",growthRate:"Taxa de crescimento (stars/dia)",
    forgottenRepo:"Repos esquecidos (estrelado >1ano, sem push >1ano)",ratioLabel:"Ratio Stars/Forks",timeGap:"Dias da criação até estrelar",
  }
};

/* ══ HELPERS ════════════════════════════════════════════════════════════════ */
const fmt = n => n != null ? n.toLocaleString() : "—";
const fmtDate = d => d ? new Date(d).toLocaleDateString() : "—";
const daysBetween = (a, b) => Math.round(Math.abs(new Date(b) - new Date(a)) / 86400000);
const now = new Date();
const COLORS = ["#f7c948","#4ade80","#60a5fa","#f472b6","#fb923c","#a78bfa","#34d399","#f87171","#38bdf8","#facc15"];

function parseRepos(raw) {
  return raw.map(item => {
    const r = item.repo, sa = item.starred_at;
    return {
      id: r.id, full_name: r.full_name, name: r.name,
      owner: r.owner.login, owner_type: r.owner.type, owner_avatar: r.owner.avatar_url,
      description: r.description || "", html_url: r.html_url,
      language: r.language || null, topics: r.topics || [],
      stars: r.stargazers_count, forks: r.forks_count, open_issues: r.open_issues_count,
      size: r.size, archived: r.archived, starred_at: sa,
      created_at: r.created_at, pushed_at: r.pushed_at,
      days_since_created: daysBetween(r.created_at, now),
      days_since_pushed: daysBetween(r.pushed_at, now),
      days_since_starred: daysBetween(sa, now),
      forks_ratio: r.forks_count > 0 ? r.stargazers_count / r.forks_count : r.stargazers_count,
      days_creation_to_star: daysBetween(r.created_at, sa),
    };
  });
}

function evalFormula(formula, repo) {
  try {
    const {stars,forks,open_issues,size,days_since_created,days_since_pushed,days_since_starred,forks_ratio} = repo;
    // eslint-disable-next-line no-new-func
    return Number(new Function("stars","forks","open_issues","size","days_since_created","days_since_pushed","days_since_starred","forks_ratio",`return (${formula})`)(stars,forks,open_issues,size,days_since_created,days_since_pushed,days_since_starred,forks_ratio));
  } catch { return NaN; }
}

function badge(text, cls, small) {
  const sp = document.createElement("span");
  sp.className = "badge" + (small ? " badge-sm" : "") + " " + (cls||"badge-accent");
  sp.textContent = text;
  return sp;
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/* ══ CHART REGISTRY (destroy before recreate) ═══════════════════════════════ */
const chartInstances = {};
function destroyChart(id) { if (chartInstances[id]) { chartInstances[id].destroy(); delete chartInstances[id]; } }
function makeChart(id, type, data, options) {
  destroyChart(id);
  const canvas = document.getElementById(id);
  if (!canvas) return;
  chartInstances[id] = new Chart(canvas, { type, data, options: options || {} });
  return chartInstances[id];
}

/* ══ APP STATE ══════════════════════════════════════════════════════════════ */
let state = {
  repos: [], filtered: [], lang: "pt", dark: true, activeTab: 0,
  filters: {}, formula: "", tlGroupBy: "month", tlSortBy: "dateStarred", tlView: "list",
  langSubTab: "chart", topicsSubTab: "cloud",
};
let t = LANGS[state.lang];

/* ══ UPLOAD ══════════════════════════════════════════════════════════════════ */
(function initUpload() {
  // Generate star background
  const bg = document.getElementById("stars-bg");
  for (let i = 0; i < 60; i++) {
    const s = document.createElement("div");
    s.className = "star-dot";
    const sz = Math.random() * 2 + 1;
    s.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random()*100}%;top:${Math.random()*100}%;opacity:${(Math.random()*.4+.1)};animation-duration:${2+Math.random()*3}s;animation-delay:${Math.random()*3}s`;
    bg.appendChild(s);
  }

  // Tab switching
  document.querySelectorAll(".upload-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".upload-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const tab = btn.dataset.tab;
      document.getElementById("panel-upload").classList.toggle("active", tab === "upload");
      document.getElementById("panel-paste").classList.toggle("active", tab === "paste");
    });
  });

  // Dropzone
  const dz = document.getElementById("dropzone");
  dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("drag"); });
  dz.addEventListener("dragleave", () => dz.classList.remove("drag"));
  dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("drag"); const f = e.dataTransfer.files[0]; if (f) readFile(f); });
  dz.addEventListener("click", () => document.getElementById("file-input").click());
  document.getElementById("file-input").addEventListener("change", e => { if (e.target.files[0]) readFile(e.target.files[0]); });
  document.getElementById("choose-file-btn").addEventListener("click", e => { e.stopPropagation(); document.getElementById("file-input").click(); });

  document.getElementById("parse-btn").addEventListener("click", () => {
    processText(document.getElementById("paste-input").value);
  });
})();

function readFile(file) {
  const r = new FileReader();
  r.onload = e => processText(e.target.result);
  r.readAsText(file);
}

function processText(text) {
  try {
    const json = JSON.parse(text);
    if (!Array.isArray(json) || !json[0]?.repo) throw new Error("Invalid format");
    document.getElementById("upload-error").textContent = "";
    initApp(json);
  } catch {
    document.getElementById("upload-error").textContent = "JSON inválido. Esperado array de {starred_at, repo}.";
  }
}

/* ══ INIT APP ════════════════════════════════════════════════════════════════ */
function initApp(raw) {
  state.repos = parseRepos(raw);
  applyFilters();
  document.getElementById("upload-screen").style.display = "none";
  document.getElementById("app-screen").style.display = "";
  buildMainTabs();
  buildFilterBar();
  renderAll();
}

/* ══ FILTERS ═════════════════════════════════════════════════════════════════ */
function applyFilters() {
  const f = state.filters;
  let arr = state.repos;
  if (f.search) { const q = f.search.toLowerCase(); arr = arr.filter(r => r.full_name.toLowerCase().includes(q) || r.description.toLowerCase().includes(q)); }
  if (f.status === "active") arr = arr.filter(r => !r.archived);
  if (f.status === "archived") arr = arr.filter(r => r.archived);
  if (f.languages?.length) arr = arr.filter(r => f.languages.includes(r.language));
  if (f.topics?.length) arr = arr.filter(r => f.topics.some(tp => r.topics.includes(tp)));
  if (f.owner) arr = arr.filter(r => r.owner === f.owner);
  if (f.minStars) arr = arr.filter(r => r.stars >= Number(f.minStars));
  if (f.maxStars) arr = arr.filter(r => r.stars <= Number(f.maxStars));
  if (f.dateFrom) arr = arr.filter(r => r.starred_at >= f.dateFrom);
  if (f.dateTo) arr = arr.filter(r => r.starred_at <= f.dateTo + "T23:59:59Z");
  state.filtered = arr;
}

function setFilter(key, val) {
  state.filters[key] = val;
  applyFilters();
  renderAll();
  updateActivePills();
  updateHeaderBadge();
}

function toggleMultiFilter(key, val) {
  const cur = state.filters[key] || [];
  state.filters[key] = cur.includes(val) ? cur.filter(x => x !== val) : [...cur, val];
  applyFilters();
  renderAll();
  updateActivePills();
  updateHeaderBadge();
}

function resetFilters() {
  state.filters = {};
  document.getElementById("filter-search").value = "";
  document.getElementById("filter-min-stars").value = "";
  document.getElementById("filter-max-stars").value = "";
  document.getElementById("filter-date-from").value = "";
  document.getElementById("filter-date-to").value = "";
  applyFilters();
  buildFilterBar();
  renderAll();
  updateActivePills();
  updateHeaderBadge();
}

/* ══ HEADER + TABS ═══════════════════════════════════════════════════════════ */
function buildMainTabs() {
  const nav = document.getElementById("main-tabs");
  nav.innerHTML = "";
  t.tabs.forEach((label, i) => {
    const btn = el("button", "main-tab" + (i === state.activeTab ? " active" : ""), label);
    btn.addEventListener("click", () => switchTab(i));
    nav.appendChild(btn);
  });
}

function switchTab(i) {
  state.activeTab = i;
  document.querySelectorAll(".main-tab").forEach((b, idx) => b.classList.toggle("active", idx === i));
  document.querySelectorAll(".tab-panel").forEach((p, idx) => p.classList.toggle("active", idx === i));
  renderTab(i);
}

function updateHeaderBadge() {
  const f = state.filters;
  const count = Object.values(f).filter(v => v && (Array.isArray(v) ? v.length : v !== "all")).length;
  const hc = document.getElementById("header-count");
  hc.textContent = `${fmt(state.filtered.length)} / ${fmt(state.repos.length)} ${t.totalRepos}`;
  const hb = document.getElementById("header-filter-badge");
  hb.style.display = count > 0 ? "" : "none";
  hb.textContent = count + " filtros ativos";
}

/* ══ FILTER BAR ══════════════════════════════════════════════════════════════ */
function buildFilterBar() {
  // Status buttons
  const sg = document.getElementById("filter-status-group");
  sg.innerHTML = "";
  ["all","active","archived"].forEach(s => {
    const btn = el("button","filter-status" + ((state.filters.status||"all") === s ? " active" : ""), t[s]);
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-status").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      setFilter("status", s);
    });
    sg.appendChild(btn);
  });

  // Languages
  const langs = [...new Set(state.repos.map(r => r.language).filter(Boolean))].sort();
  const lg = document.getElementById("filter-langs");
  lg.innerHTML = "";
  langs.slice(0, 14).forEach(l => {
    const active = (state.filters.languages || []).includes(l);
    const btn = el("button", "lang-pill" + (active ? " active" : ""), l);
    btn.addEventListener("click", () => {
      btn.classList.toggle("active");
      toggleMultiFilter("languages", l);
    });
    lg.appendChild(btn);
  });

  // Search input
  const si = document.getElementById("filter-search");
  si.placeholder = t.search;
  si.oninput = () => setFilter("search", si.value);

  // Stars
  document.getElementById("filter-min-stars").oninput = e => setFilter("minStars", e.target.value);
  document.getElementById("filter-max-stars").oninput = e => setFilter("maxStars", e.target.value);

  // Dates
  document.getElementById("filter-date-from").onchange = e => setFilter("dateFrom", e.target.value);
  document.getElementById("filter-date-to").onchange = e => setFilter("dateTo", e.target.value);

  // Reset
  document.getElementById("filter-reset-all").onclick = resetFilters;

  updateActivePills();
  updateHeaderBadge();
}

function updateActivePills() {
  const wrap = document.getElementById("filter-active-pills");
  wrap.innerHTML = "";

  if (state.filters.owner) {
    const btn = el("button","active-pill owner-pill");
    btn.innerHTML = `owner: ${state.filters.owner} <span style="opacity:.7">✕</span>`;
    btn.onclick = () => { delete state.filters.owner; applyFilters(); renderAll(); updateActivePills(); updateHeaderBadge(); };
    wrap.appendChild(btn);
  }

  (state.filters.topics || []).forEach(tp => {
    const btn = el("button","active-pill");
    btn.innerHTML = `topic: ${tp} <span style="opacity:.7">✕</span>`;
    btn.onclick = () => { toggleMultiFilter("topics", tp); };
    wrap.appendChild(btn);
  });
}

/* ══ RENDER ALL ══════════════════════════════════════════════════════════════ */
function renderAll() {
  updateHeaderBadge();
  renderTab(state.activeTab);
}

function renderTab(i) {
  switch(i) {
    case 0: renderTimeline(); break;
    case 1: renderStats(); break;
    case 2: renderLanguages(); break;
    case 3: renderTopics(); break;
    case 4: renderOrgs(); break;
    case 5: renderDuplicates(); break;
    case 6: renderFormula(); break;
  }
}

/* ══ TAB 0: TIMELINE ════════════════════════════════════════════════════════ */
function renderTimeline() {
  const panel = document.getElementById("panel-0");
  panel.innerHTML = "";

  // Controls
  const ctrl = el("div","timeline-controls");
  ctrl.appendChild(makeCtrlGroup(t.groupBy, ["month","year","none"], [t.month,t.year,t.none], state.tlGroupBy, v => { state.tlGroupBy = v; renderTimeline(); }));
  ctrl.appendChild(makeCtrlGroup(t.sortBy, ["dateStarred","repoStars","name","formula"], [t.dateStarred,t.repoStars,t.name,t.formulaSort||"Formula"], state.tlSortBy, v => { state.tlSortBy = v; renderTimeline(); }));
  ctrl.appendChild(makeCtrlGroup(t.viewMode, ["list","grid"], [t.list,t.grid], state.tlView, v => { state.tlView = v; renderTimeline(); }));
  panel.appendChild(ctrl);

  // Sort
  let arr = [...state.filtered];
  if (state.tlSortBy === "dateStarred") arr.sort((a,b) => new Date(b.starred_at) - new Date(a.starred_at));
  else if (state.tlSortBy === "repoStars") arr.sort((a,b) => b.stars - a.stars);
  else if (state.tlSortBy === "name") arr.sort((a,b) => a.full_name.localeCompare(b.full_name));
  else if (state.tlSortBy === "formula" && state.formula) arr.sort((a,b) => (evalFormula(state.formula,b)||0) - (evalFormula(state.formula,a)||0));

  // Group
  let groups;
  if (state.tlGroupBy === "none") {
    groups = [{key:"", repos:arr}];
  } else {
    const map = new Map();
    arr.forEach(r => {
      const d = new Date(r.starred_at);
      const key = state.tlGroupBy === "year" ? `${d.getFullYear()}` : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(r);
    });
    groups = [...map.entries()].map(([key,repos]) => ({key,repos}));
  }

  const body = el("div","panel-pad");

  if (groups.length === 0 || (groups.length === 1 && groups[0].repos.length === 0)) {
    body.appendChild(el("div","no-results",t.noResults));
    panel.appendChild(body);
    return;
  }

  groups.forEach(({key, repos}) => {
    const grp = el("div");
    grp.style.marginBottom = "28px";

    if (key) {
      const hdr = el("div","group-header");
      hdr.appendChild(el("span","group-key",key));
      hdr.appendChild(badge(`${repos.length} repos`, "badge-accent badge-sm"));
      hdr.appendChild(el("div","group-divider"));
      grp.appendChild(hdr);
    }

    const list = el("div", state.tlView === "grid" ? "repos-grid" : "repos-list");
    repos.forEach(r => list.appendChild(buildRepoCard(r)));
    grp.appendChild(list);
    body.appendChild(grp);
  });

  panel.appendChild(body);
}

function makeCtrlGroup(label, vals, labels, current, onChange) {
  const wrap = el("div","ctrl-group");
  wrap.appendChild(el("span","ctrl-label", label + ":"));
  const btns = el("div","filter-group");
  vals.forEach((v, i) => {
    const btn = el("button","btn-ctrl" + (current === v ? " active" : ""), labels[i]);
    btn.addEventListener("click", () => onChange(v));
    btns.appendChild(btn);
  });
  wrap.appendChild(btns);
  return wrap;
}

function buildRepoCard(r) {
  const isGrid = state.tlView === "grid";
  const card = el("div","repo-card" + (isGrid ? " grid" : ""));

  const img = document.createElement("img");
  img.src = r.owner_avatar; img.alt = ""; img.width = isGrid ? 28 : 24; img.height = isGrid ? 28 : 24;
  img.className = "repo-avatar";
  img.onerror = () => img.style.display = "none";
  card.appendChild(img);

  const body = el("div","repo-body");

  // Name row
  const nameRow = el("div");
  nameRow.style.cssText = "display:flex;align-items:center;gap:6px;flex-wrap:wrap";
  const link = document.createElement("a");
  link.href = r.html_url; link.target = "_blank"; link.rel = "noopener noreferrer";
  link.className = "repo-name"; link.textContent = r.full_name;
  nameRow.appendChild(link);
  if (r.archived) nameRow.appendChild(badge(t.repoArchivedBadge, "badge-danger badge-sm"));
  if (r.language) nameRow.appendChild(badge(r.language, "badge-accent badge-sm"));
  const fscore = state.formula ? evalFormula(state.formula, r) : NaN;
  if (!isNaN(fscore)) nameRow.appendChild(badge(`${t.score}: ${fscore.toFixed(2)}`, "badge-green badge-sm"));
  body.appendChild(nameRow);

  if (r.description) {
    const desc = el("div","repo-desc" + (isGrid ? " wrap" : ""), r.description);
    body.appendChild(desc);
  }

  if (r.topics.length) {
    const tags = el("div","repo-tags");
    r.topics.slice(0,5).forEach(tp => tags.appendChild(badge(tp, "badge-blue badge-sm")));
    body.appendChild(tags);
  }

  const meta = el("div","repo-meta");
  meta.innerHTML = `<span>⭐ ${fmt(r.stars)}</span><span>🍴 ${fmt(r.forks)}</span><span>📋 ${fmt(r.open_issues)}</span><span>${t.created}: ${fmtDate(r.created_at)}</span><span>${t.starred}: ${fmtDate(r.starred_at)}</span><span>(${r.days_creation_to_star} ${t.daysAfter})</span>`;
  body.appendChild(meta);
  card.appendChild(body);

  const actions = el("div","repo-actions");
  const copyBtn = el("button","copy-btn",t.copyUrl);
  copyBtn.onclick = e => { e.stopPropagation(); navigator.clipboard.writeText(r.html_url); copyBtn.textContent = t.copied; copyBtn.classList.add("copied"); setTimeout(() => { copyBtn.textContent = t.copyUrl; copyBtn.classList.remove("copied"); }, 1500); };
  actions.appendChild(copyBtn);
  const openBtn = document.createElement("a");
  openBtn.href = r.html_url; openBtn.target = "_blank"; openBtn.rel = "noopener noreferrer";
  openBtn.className = "open-btn"; openBtn.textContent = "↗";
  actions.appendChild(openBtn);
  card.appendChild(actions);

  return card;
}

/* ══ TAB 1: STATS ════════════════════════════════════════════════════════════ */
function renderStats() {
  const panel = document.getElementById("panel-1");
  panel.innerHTML = "";
  destroyChart("chart-monthly"); destroyChart("chart-cumulative");
  destroyChart("chart-langs"); destroyChart("chart-topics"); destroyChart("chart-orgs");

  const fr = state.filtered;
  const body = el("div","panel-pad");

  // KPI cards
  const kpiGrid = el("div","stats-kpi");
  const dates = fr.map(r => new Date(r.starred_at));
  const minD = fr.length ? new Date(Math.min(...dates)).toLocaleDateString() : "—";
  const maxD = fr.length ? new Date(Math.max(...dates)).toLocaleDateString() : "—";

  [{label:t.totalStarred, val:fr.length, big:true, color:"var(--accent)"},
   {label:t.uniqueLangs, val:new Set(fr.map(r=>r.language).filter(Boolean)).size, big:true, color:"var(--blue)"},
   {label:t.uniqueOrgs, val:new Set(fr.map(r=>r.owner)).size, big:true, color:"var(--accent2)"},
   {label:t.period, val:`${minD} → ${maxD}`, big:false, color:"var(--muted)"}
  ].forEach(({label,val,big,color}) => {
    const c = el("div","kpi-card");
    c.appendChild(el("div","kpi-label",label));
    const v = el("div","kpi-val " + (big ? "big" : "sm"), String(val));
    v.style.color = color;
    c.appendChild(v);
    kpiGrid.appendChild(c);
  });
  body.appendChild(kpiGrid);

  // Monthly data
  const monthMap = {};
  fr.forEach(r => {
    const d = new Date(r.starred_at);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
    monthMap[key] = (monthMap[key]||0)+1;
  });
  const monthlyLabels = Object.keys(monthMap).sort();
  const monthlyCounts = monthlyLabels.map(k => monthMap[k]);
  let acc = 0;
  const cumulCounts = monthlyCounts.map(v => acc += v);

  // Monthly bar chart
  const card1 = el("div","card");
  card1.appendChild(el("div","card-title",t.starsPerMonth));
  const w1 = el("div","chart-wrap"); w1.style.height = "180px";
  const c1 = document.createElement("canvas"); c1.id = "chart-monthly"; w1.appendChild(c1); card1.appendChild(w1);
  body.appendChild(card1);

  // Cumulative line chart
  const card2 = el("div","card");
  card2.appendChild(el("div","card-title",t.cumulative));
  const w2 = el("div","chart-wrap"); w2.style.height = "160px";
  const c2 = document.createElement("canvas"); c2.id = "chart-cumulative"; w2.appendChild(c2); card2.appendChild(w2);
  body.appendChild(card2);

  // Top langs & topics side by side
  const twoCol = el("div","two-col");

  const card3 = el("div","card"); card3.appendChild(el("div","card-title",t.topLangs));
  const w3 = el("div","chart-wrap"); w3.style.height = "240px";
  const c3 = document.createElement("canvas"); c3.id = "chart-langs"; w3.appendChild(c3); card3.appendChild(w3);
  twoCol.appendChild(card3);

  const card4 = el("div","card"); card4.appendChild(el("div","card-title",t.topTopics));
  const w4 = el("div","chart-wrap"); w4.style.height = "240px";
  const c4 = document.createElement("canvas"); c4.id = "chart-topics"; w4.appendChild(c4); card4.appendChild(w4);
  twoCol.appendChild(card4);
  body.appendChild(twoCol);

  // Top orgs
  const card5 = el("div","card"); card5.appendChild(el("div","card-title",t.topOrgs));
  const w5 = el("div","chart-wrap"); w5.style.height = "200px";
  const c5 = document.createElement("canvas"); c5.id = "chart-orgs"; w5.appendChild(c5); card5.appendChild(w5);
  body.appendChild(card5);

  // Heatmap
  const card6 = el("div","card");
  card6.appendChild(el("div","card-title",t.heatmapTitle));
  const heatData = {};
  fr.forEach(r => { const d = r.starred_at.slice(0,10); heatData[d] = (heatData[d]||0)+1; });
  const maxHeat = Math.max(...Object.values(heatData),1);
  const heatGrid = el("div","heatmap-grid");
  if (fr.length) {
    const minDate = new Date(Math.min(...fr.map(r=>new Date(r.starred_at))));
    const maxDate = new Date(Math.max(...fr.map(r=>new Date(r.starred_at))));
    const cur = new Date(minDate); cur.setDate(cur.getDate()-cur.getDay());
    const limit = new Date(); limit.setFullYear(limit.getFullYear()-1);
    const start = cur < limit ? limit : cur;
    const d = new Date(start);
    while (d <= maxDate) {
      const key = d.toISOString().slice(0,10);
      const val = heatData[key]||0;
      const op = val===0 ? 0.08 : 0.2+(val/maxHeat)*0.8;
      const cell = el("div","heat-cell");
      cell.style.background = `rgba(247,201,72,${op})`;
      cell.title = `${key}: ${val}`;
      heatGrid.appendChild(cell);
      d.setDate(d.getDate()+1);
    }
  }
  card6.appendChild(heatGrid);
  body.appendChild(card6);

  panel.appendChild(body);

  // Draw charts after DOM insertion
  requestAnimationFrame(() => {
    const cfg = { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false},tooltip:{callbacks:{}}}, scales:{x:{ticks:{color:"#7a8aaa",font:{family:"DM Mono",size:10}},grid:{color:"#1e2d47"}},y:{ticks:{color:"#7a8aaa",font:{family:"DM Mono",size:10}},grid:{color:"#1e2d47"}}} };
    makeChart("chart-monthly","bar",{labels:monthlyLabels,datasets:[{data:monthlyCounts,backgroundColor:"#f7c948",borderRadius:2}]},cfg);
    makeChart("chart-cumulative","line",{labels:monthlyLabels,datasets:[{data:cumulCounts,borderColor:"#4ade80",borderWidth:2,pointRadius:0,tension:.4,fill:false}]},cfg);

    const topLangs = topN(fr,r=>r.language,10);
    makeChart("chart-langs","bar",{labels:topLangs.map(x=>x.name),datasets:[{data:topLangs.map(x=>x.value),backgroundColor:COLORS,borderRadius:2}]},{...cfg,indexAxis:"y"});

    const topTopics = topNFlat(fr,r=>r.topics,10);
    makeChart("chart-topics","bar",{labels:topTopics.map(x=>x.name),datasets:[{data:topTopics.map(x=>x.value),backgroundColor:COLORS.slice(3),borderRadius:2}]},{...cfg,indexAxis:"y"});

    const topOrgs = topN(fr,r=>r.owner,10);
    makeChart("chart-orgs","bar",{labels:topOrgs.map(x=>x.name),datasets:[{data:topOrgs.map(x=>x.value),backgroundColor:COLORS.slice(5),borderRadius:2}]},{...cfg,indexAxis:"y"});
  });
}

function topN(arr, keyFn, n) {
  const cnt = {};
  arr.forEach(r => { const k = keyFn(r); if (k) cnt[k] = (cnt[k]||0)+1; });
  return Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([name,value])=>({name,value}));
}
function topNFlat(arr, keyFn, n) {
  const cnt = {};
  arr.forEach(r => keyFn(r).forEach(k => { cnt[k] = (cnt[k]||0)+1; }));
  return Object.entries(cnt).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([name,value])=>({name,value}));
}

/* ══ TAB 2: LANGUAGES ════════════════════════════════════════════════════════ */
function renderLanguages() {
  const panel = document.getElementById("panel-2");
  panel.innerHTML = "";
  destroyChart("chart-lang-pie");

  const body = el("div","panel-pad");

  const subTabs = el("div","sub-tabs");
  ["chart","table"].forEach(s => {
    const btn = el("button","sub-tab"+(state.langSubTab===s?" active":""), s==="chart"?t.langChart:t.langTable);
    btn.onclick = () => { state.langSubTab = s; renderLanguages(); };
    subTabs.appendChild(btn);
  });
  body.appendChild(subTabs);

  const cnt = {};
  state.filtered.forEach(r => { if (r.language) cnt[r.language] = (cnt[r.language]||0)+1; });
  const total = Object.values(cnt).reduce((a,b)=>a+b,0);
  const langData = Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([name,count])=>({name,count,pct:((count/total)*100).toFixed(1)}));

  if (state.langSubTab === "chart") {
    const two = el("div","two-col");

    const card1 = el("div","card");
    const w = el("div","chart-wrap"); w.style.height="300px";
    const c = document.createElement("canvas"); c.id="chart-lang-pie"; w.appendChild(c); card1.appendChild(w);
    two.appendChild(card1);

    const card2 = el("div","card");
    langData.slice(0,10).forEach((l,i) => {
      const row = el("div","lang-bar-row"); row.style.marginBottom="6px";
      const dot = el("div","lang-dot"); dot.style.background=COLORS[i%COLORS.length]; row.appendChild(dot);
      const lbtn = el("button","",l.name); lbtn.style.cssText="background:none;border:none;color:var(--text);font-family:var(--font);font-size:13px;flex:1;text-align:left;cursor:pointer";
      lbtn.onclick = () => { state.filters.languages=[l.name]; applyFilters(); renderAll(); updateActivePills(); };
      row.appendChild(lbtn);
      const bg = el("div","lang-bar-bg"); const fill = el("div","lang-bar-fill"); fill.style.width=l.pct+"%"; fill.style.background=COLORS[i%COLORS.length]; bg.appendChild(fill); row.appendChild(bg);
      row.appendChild(el("span","",l.pct+"%")); row.style.fontSize="12px"; row.style.color="var(--muted)";
      const cnt2 = el("span","",String(l.count)); cnt2.style.cssText="font-size:11px;color:var(--muted);min-width:28px;text-align:right"; row.appendChild(cnt2);
      card2.appendChild(row);
    });
    two.appendChild(card2);
    body.appendChild(two);

    panel.appendChild(body);
    requestAnimationFrame(() => {
      makeChart("chart-lang-pie","doughnut",{
        labels:langData.slice(0,10).map(l=>l.name),
        datasets:[{data:langData.slice(0,10).map(l=>l.count),backgroundColor:COLORS,borderWidth:1,borderColor:"#131b2e"}]
      },{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:true,labels:{color:"#7a8aaa",font:{family:"DM Mono",size:10}}}}});
    });
  } else {
    const card = el("div","card");
    const tbl = el("table","sa-table");
    tbl.innerHTML = `<thead><tr><th>${t.language}</th><th>${t.count}</th><th>${t.percent}</th></tr></thead>`;
    const tbody = el("tbody");
    langData.forEach((l,i) => {
      const tr = el("tr");
      const td1 = el("td"); const lbtn = el("button","",l.name); lbtn.style.cssText=`background:none;border:none;color:${COLORS[i%COLORS.length]};font-family:var(--font);font-size:13px;font-weight:600;cursor:pointer`;
      lbtn.onclick = () => { state.filters.languages=[l.name]; applyFilters(); renderAll(); updateActivePills(); };
      td1.appendChild(lbtn); tr.appendChild(td1);
      tr.appendChild(el("td","",String(l.count))); tr.appendChild(el("td","",l.pct+"%"));
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody); card.appendChild(tbl); body.appendChild(card); panel.appendChild(body);
  }
}

/* ══ TAB 3: TOPICS ═══════════════════════════════════════════════════════════ */
function renderTopics() {
  const panel = document.getElementById("panel-3");
  panel.innerHTML = "";
  const body = el("div","panel-pad");

  const subTabs = el("div","sub-tabs");
  ["cloud","table","group"].forEach(s => {
    const label = s==="cloud"?t.topicsCloud:s==="table"?t.topicsTable:t.topicsGroup;
    const btn = el("button","sub-tab"+(state.topicsSubTab===s?" active":""),label);
    btn.onclick = () => { state.topicsSubTab = s; renderTopics(); };
    subTabs.appendChild(btn);
  });
  body.appendChild(subTabs);

  const cnt = {};
  state.filtered.forEach(r => r.topics.forEach(tp => { cnt[tp]=(cnt[tp]||0)+1; }));
  const topicData = Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([name,count])=>({name,count}));
  const maxCount = topicData[0]?.count||1;

  if (state.topicsSubTab === "cloud") {
    const card = el("div","card");
    const cloud = el("div","topic-cloud");
    topicData.forEach(({name,count}) => {
      const size = 11+(count/maxCount)*20;
      const btn = document.createElement("button");
      btn.className = "topic-btn";
      btn.style.fontSize = size+"px";
      btn.style.fontWeight = count > maxCount*0.5 ? "700" : "400";
      btn.innerHTML = `${name} <span style="opacity:.6;font-size:${size*.75}px">${count}</span>`;
      btn.onclick = () => { toggleMultiFilter("topics",name); };
      cloud.appendChild(btn);
    });
    card.appendChild(cloud); body.appendChild(card);
  } else if (state.topicsSubTab === "table") {
    const card = el("div","card");
    const tbl = el("table","sa-table");
    tbl.innerHTML = `<thead><tr><th>${t.topic}</th><th>${t.count}</th></tr></thead>`;
    const tbody = el("tbody");
    topicData.forEach(({name,count}) => {
      const tr = el("tr");
      const td1 = el("td"); const btn = el("button","",name); btn.style.cssText="background:none;border:none;color:var(--blue);font-family:var(--font);font-size:13px;cursor:pointer";
      btn.onclick = () => toggleMultiFilter("topics",name); td1.appendChild(btn); tr.appendChild(td1);
      tr.appendChild(el("td","",String(count))); tbody.appendChild(tr);
    });
    tbl.appendChild(tbody); card.appendChild(tbl); body.appendChild(card);
  } else {
    topicData.slice(0,20).forEach(({name,count}) => {
      const repos = state.filtered.filter(r=>r.topics.includes(name));
      const card = el("div","card");
      const hdr = el("div"); hdr.style.cssText="display:flex;align-items:center;gap:8px;margin-bottom:10px";
      hdr.appendChild(el("span","section-title",name));
      hdr.appendChild(badge(String(count),"badge-blue badge-sm"));
      card.appendChild(hdr);
      repos.slice(0,5).forEach(r => {
        const a = document.createElement("a"); a.href=r.html_url; a.target="_blank"; a.rel="noopener noreferrer";
        a.style.cssText="display:block;color:var(--muted);font-size:12px;font-family:var(--font);margin-bottom:2px";
        a.textContent = "↗ "+r.full_name; card.appendChild(a);
      });
      if (repos.length>5) card.appendChild(el("span","",`+${repos.length-5} more`));
      body.appendChild(card);
    });
  }

  panel.appendChild(body);
}

/* ══ TAB 4: ORGS ═════════════════════════════════════════════════════════════ */
function renderOrgs() {
  const panel = document.getElementById("panel-4");
  panel.innerHTML = "";
  const body = el("div","panel-pad");

  const map = {};
  state.filtered.forEach(r => {
    if (!map[r.owner]) map[r.owner]={owner:r.owner,type:r.owner_type,avatar:r.owner_avatar,repos:[]};
    map[r.owner].repos.push(r);
  });
  const orgData = Object.values(map).sort((a,b)=>b.repos.length-a.repos.length).map(o => ({
    ...o, count:o.repos.length,
    first:o.repos.reduce((a,b)=>new Date(a.starred_at)<new Date(b.starred_at)?a:b),
    last:o.repos.reduce((a,b)=>new Date(a.starred_at)>new Date(b.starred_at)?a:b),
  }));

  const summary = el("div","filter-group");
  summary.appendChild(badge(`${orgData.filter(o=>o.type==="User").length} users`,"badge-accent"));
  summary.appendChild(badge(`${orgData.filter(o=>o.type==="Organization").length} orgs`,"badge-green"));
  body.appendChild(summary);

  const card = el("div","card");
  const tbl = el("table","sa-table");
  tbl.innerHTML = `<thead><tr><th>${t.owner}</th><th>${t.type}</th><th>${t.count}</th><th>${t.firstStarred}</th><th>${t.lastStarred}</th></tr></thead>`;
  const tbody = el("tbody");
  orgData.forEach(o => {
    const tr = el("tr");
    const td1 = el("td");
    const inner = el("div"); inner.style.cssText="display:flex;align-items:center;gap:8px";
    const img = document.createElement("img"); img.src=o.avatar; img.width=22; img.height=22; img.className="org-avatar"; img.onerror=()=>img.style.display="none"; inner.appendChild(img);
    const btn = el("button","",o.owner); btn.style.cssText="background:none;border:none;color:var(--accent);font-family:var(--font);font-size:13px;font-weight:600;cursor:pointer";
    btn.onclick = () => { setFilter("owner",o.owner); };
    inner.appendChild(btn); td1.appendChild(inner); tr.appendChild(td1);
    tr.appendChild(badge(o.type==="Organization"?t.org:t.user, o.type==="Organization"?"badge-green badge-sm":"badge-blue badge-sm")).parentNode; // hacky, fix:
    const td2 = el("td"); td2.appendChild(badge(o.type==="Organization"?t.org:t.user, o.type==="Organization"?"badge-green badge-sm":"badge-blue badge-sm")); tr.appendChild(td2);
    const td3 = el("td","",String(o.count)); td3.style.fontWeight="600"; tr.appendChild(td3);
    tr.appendChild(el("td","",fmtDate(o.first.starred_at)));
    tr.appendChild(el("td","",fmtDate(o.last.starred_at)));
    tbody.appendChild(tr);
  });
  tbl.appendChild(tbody); card.appendChild(tbl); body.appendChild(card);
  panel.appendChild(body);
}

/* ══ TAB 5: DUPLICATES ═══════════════════════════════════════════════════════ */
function renderDuplicates() {
  const panel = document.getElementById("panel-5");
  panel.innerHTML = "";
  const body = el("div","panel-pad");
  const all = state.repos;

  // Same name
  const nameMap = {};
  all.forEach(r => { if(!nameMap[r.name]) nameMap[r.name]=[]; nameMap[r.name].push(r); });
  const sameName = Object.entries(nameMap).filter(([,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length);

  // Same repo (starred twice)
  const fullMap = {};
  all.forEach(r => { if(!fullMap[r.full_name]) fullMap[r.full_name]=[]; fullMap[r.full_name].push(r); });
  const sameRepo = Object.entries(fullMap).filter(([,v])=>v.length>1);

  // Same topics
  const topicGroups = [];
  const seen = new Set();
  all.forEach((r,i) => {
    if (!r.topics.length || seen.has(i)) return;
    const key = [...r.topics].sort().join(",");
    if (seen.has(key)) return;
    const matches = all.filter((r2,j) => j!==i && r2.topics.length && JSON.stringify([...r2.topics].sort())===JSON.stringify([...r.topics].sort()));
    if (matches.length) { topicGroups.push({topics:r.topics,repos:[r,...matches]}); seen.add(key); }
  });

  function dupSection(title, count, buildFn) {
    const card = el("div","card");
    const hdr = el("div"); hdr.style.cssText="display:flex;align-items:center;gap:8px;margin-bottom:12px";
    hdr.appendChild(el("span","",title)); hdr.querySelector("span").style.cssText="font-family:var(--fontD);font-weight:700;font-size:14px;color:var(--text)";
    hdr.appendChild(badge(String(count),"badge-danger badge-sm"));
    card.appendChild(hdr);
    buildFn(card);
    body.appendChild(card);
  }

  dupSection(t.dupSameName, sameName.length, card => {
    sameName.slice(0,10).forEach(([name,repos]) => {
      const grp = el("div"); grp.style.marginBottom="10px";
      grp.appendChild(el("div","",name)).querySelector("div").style.cssText="font-family:var(--fontD);font-weight:700;font-size:13px;color:var(--accent);margin-bottom:4px";
      const nameEl = el("div",""); nameEl.style.cssText="font-family:var(--fontD);font-weight:700;font-size:13px;color:var(--accent);margin-bottom:4px"; nameEl.textContent=name;
      grp.innerHTML=""; grp.appendChild(nameEl);
      repos.forEach(r => {
        const a = document.createElement("a"); a.href=r.html_url; a.target="_blank"; a.rel="noopener noreferrer";
        a.style.cssText="display:block;color:var(--muted);font-size:12px;font-family:var(--font);text-decoration:none;margin-bottom:2px";
        a.textContent=`↗ ${r.full_name} · ⭐${fmt(r.stars)} · ${fmtDate(r.starred_at)}`; grp.appendChild(a);
      });
      card.appendChild(grp);
    });
  });

  dupSection(t.dupSameRepo, sameRepo.length, card => {
    if (!sameRepo.length) { card.appendChild(el("div","",t.noResults||"Nenhuma duplicata encontrada.")); return; }
    sameRepo.forEach(([name,repos]) => {
      const grp = el("div"); grp.style.marginBottom="8px";
      const a = document.createElement("a"); a.href=repos[0].html_url; a.target="_blank"; a.style.cssText="color:var(--accent);font-family:var(--fontD);font-weight:700;font-size:13px";
      a.textContent=name; grp.appendChild(a);
      repos.forEach((r,i) => { const d = el("div","",`Starred: ${fmtDate(r.starred_at)}`); d.style.cssText="color:var(--muted);font-size:11px;font-family:var(--font)"; grp.appendChild(d); });
      card.appendChild(grp);
    });
  });

  dupSection(t.dupSameTopics, topicGroups.length, card => {
    topicGroups.slice(0,8).forEach(({topics,repos}) => {
      const grp = el("div"); grp.style.marginBottom="10px";
      const tagsRow = el("div","repo-tags"); tagsRow.style.marginBottom="4px";
      topics.forEach(tp => tagsRow.appendChild(badge(tp,"badge-blue badge-sm")));
      grp.appendChild(tagsRow);
      repos.slice(0,3).forEach(r => {
        const a = document.createElement("a"); a.href=r.html_url; a.target="_blank";
        a.style.cssText="display:block;color:var(--muted);font-size:11px;font-family:var(--font);text-decoration:none";
        a.textContent="↗ "+r.full_name; grp.appendChild(a);
      });
      card.appendChild(grp);
    });
  });

  panel.appendChild(body);
}

/* ══ TAB 6: FORMULA ══════════════════════════════════════════════════════════ */
function renderFormula() {
  const panel = document.getElementById("panel-6");
  panel.innerHTML = "";
  destroyChart("chart-formula");
  const body = el("div","panel-pad");

  const card = el("div","card");
  const titleEl = el("div","card-title",t.formulaTitle); card.appendChild(titleEl);
  card.appendChild(el("div","formula-desc",t.formulaDesc));

  const presets = [
    {label:t.weightedScore, f:"stars * 0.7 + forks * 0.3"},
    {label:t.growthRate, f:"stars / Math.max(days_since_created, 1)"},
    {label:t.ratioLabel, f:"forks > 0 ? stars / forks : stars"},
    {label:t.timeGap, f:"days_creation_to_star"},
    {label:t.forgottenRepo, f:"days_since_pushed > 365 && days_since_starred > 365 ? 1 : 0"},
  ];
  const presetsWrap = el("div","formula-presets");
  presets.forEach(p => {
    const btn = el("button","preset-btn",p.label);
    btn.onclick = () => { input.value = p.f; state.formula = p.f; renderFormula(); };
    presetsWrap.appendChild(btn);
  });
  card.appendChild(presetsWrap);

  const row = el("div","formula-row");
  const input = document.createElement("input"); input.type="text"; input.className="formula-input"; input.placeholder=t.formulaInput; input.value=state.formula||"";
  const applyBtn = el("button","formula-apply",t.formulaApply);
  const resetBtn = el("button","formula-reset",t.formulaReset);
  row.appendChild(input); row.appendChild(applyBtn); row.appendChild(resetBtn);
  card.appendChild(row);

  const errEl = el("div","formula-error"); card.appendChild(errEl);
  body.appendChild(card);

  const apply = () => {
    try {
      const dummy = {stars:0,forks:0,open_issues:0,size:0,days_since_created:0,days_since_pushed:0,days_since_starred:0,forks_ratio:0,days_creation_to_star:0};
      evalFormula(input.value, dummy);
      state.formula = input.value; errEl.textContent = ""; renderFormula();
    } catch(e) { errEl.textContent = "Fórmula inválida: "+e.message; }
  };
  applyBtn.onclick = apply;
  input.onkeydown = e => { if (e.key==="Enter") apply(); };
  resetBtn.onclick = () => { input.value=""; state.formula=""; renderFormula(); };

  if (state.formula) {
    const scored = state.filtered.map(r => ({...r, score:evalFormula(state.formula,r)})).filter(r=>!isNaN(r.score)).sort((a,b)=>b.score-a.score);

    if (scored.length) {
      // Chart
      const card2 = el("div","card");
      card2.appendChild(el("div","card-title",t.formulaRankChart));
      const w = el("div","chart-wrap"); w.style.height="280px";
      const c = document.createElement("canvas"); c.id="chart-formula"; w.appendChild(c); card2.appendChild(w);
      body.appendChild(card2);

      // Table
      const card3 = el("div","card");
      const tbl = el("table","sa-table");
      tbl.innerHTML=`<thead><tr><th>${t.rank}</th><th>${t.name}</th><th>${t.formulaCol}</th><th>${t.stars}</th><th>${t.forks}</th></tr></thead>`;
      const tbody = el("tbody");
      scored.slice(0,50).forEach((r,i) => {
        const tr = el("tr");
        tr.appendChild(el("td","",`#${i+1}`)).querySelector("td").style.color="var(--muted)";
        const td2 = el("td"); const a = document.createElement("a"); a.href=r.html_url; a.target="_blank"; a.style.cssText="color:var(--accent);font-family:var(--fontD);font-weight:600;font-size:13px"; a.textContent=r.full_name; td2.appendChild(a); tr.appendChild(td2);
        const tds = el("td","",r.score.toFixed(3)); tds.style.cssText="color:var(--accent2);font-weight:600"; tr.appendChild(tds);
        tr.appendChild(el("td","",fmt(r.stars))); tr.appendChild(el("td","",fmt(r.forks)));
        tbody.appendChild(tr);
      });
      tbl.appendChild(tbody); card3.appendChild(tbl); body.appendChild(card3);

      panel.appendChild(body);
      requestAnimationFrame(() => {
        const top20 = scored.slice(0,20);
        makeChart("chart-formula","bar",{
          labels:top20.map(r=>r.name),
          datasets:[{data:top20.map(r=>+r.score.toFixed(2)),backgroundColor:COLORS,borderRadius:3}]
        },{responsive:true,maintainAspectRatio:false,indexAxis:"y",plugins:{legend:{display:false}},scales:{x:{ticks:{color:"#7a8aaa",font:{family:"DM Mono",size:10}},grid:{color:"#1e2d47"}},y:{ticks:{color:"#7a8aaa",font:{family:"DM Mono",size:10}},grid:{color:"#1e2d47"}}}});
      });
      return;
    }
  }

  panel.appendChild(body);
}

/* ══ EXPORTS ═════════════════════════════════════════════════════════════════ */
function downloadFile(content, filename, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content],{type}));
  a.download = filename; a.click();
}
function exportCSV(repos) {
  const headers = ["full_name","description","language","stars","forks","open_issues","topics","starred_at","created_at","pushed_at","archived","url"];
  const rows = repos.map(r => headers.map(h => {
    const v = h==="topics"?r.topics.join(";"):h==="url"?r.html_url:r[h]??"";
    return `"${String(v).replace(/"/g,'""')}"`;
  }).join(","));
  downloadFile(["\uFEFF"+headers.join(","),...rows].join("\n"),"stars.csv","text/csv");
}
function exportJSON(repos) { downloadFile(JSON.stringify(repos,null,2),"stars.json","application/json"); }
function exportMarkdown(repos) {
  const lines = ["# Starred Repos\n"];
  repos.forEach(r => lines.push(`- [${r.full_name}](${r.html_url}) — ${r.description||""} ⭐${r.stars}`));
  downloadFile(lines.join("\n"),"stars.md","text/markdown");
}

/* ══ HEADER BUTTONS ══════════════════════════════════════════════════════════ */
document.getElementById("export-csv").onclick = () => exportCSV(state.filtered);
document.getElementById("export-json").onclick = () => exportJSON(state.filtered);
document.getElementById("export-md").onclick = () => exportMarkdown(state.filtered);

document.getElementById("lang-toggle").onclick = function() {
  state.lang = state.lang === "pt" ? "en" : "pt";
  t = LANGS[state.lang];
  this.textContent = state.lang === "pt" ? "EN" : "PT";
  // Update upload screen labels
  document.getElementById("ul-sub").textContent = t.appSub;
  document.getElementById("drop-title").textContent = t.uploadTitle;
  document.getElementById("drop-sub").textContent = t.uploadSub;
  document.querySelectorAll(".upload-tab")[0].textContent = t.uploadTab;
  document.querySelectorAll(".upload-tab")[1].textContent = t.pasteTab;
  document.getElementById("paste-input").placeholder = t.pasteLabel;
  document.getElementById("parse-btn").textContent = t.parseCta;
  document.getElementById("choose-file-btn").textContent = t.uploadBtn;
  // Update app
  buildMainTabs();
  buildFilterBar();
  renderAll();
};

document.getElementById("theme-toggle").onclick = function() {
  state.dark = !state.dark;
  document.body.classList.toggle("dark", state.dark);
  document.body.classList.toggle("light", !state.dark);
  this.textContent = state.dark ? "☀️" : "🌙";
  renderAll();
};

document.getElementById("reset-btn").onclick = () => {
  state.repos=[]; state.filtered=[]; state.filters={}; state.formula=""; state.activeTab=0;
  document.getElementById("app-screen").style.display="none";
  document.getElementById("upload-screen").style.display="";
  document.getElementById("file-input").value="";
  document.getElementById("paste-input").value="";
  document.getElementById("upload-error").textContent="";
};
