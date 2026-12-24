// Negruta's "very important" calendar (epic #91, issue #93).
//
// Renders a themed month grid: Monday-first header with weekend marking, four
// stacked 6-hour band rows per day tinted by event category, emoji-marked
// important days, and infinite prev/next month navigation. Month data is
// generated lazily from a seeded PRNG keyed by "YYYY-MM" (deterministic, so
// revisiting a month always renders identically) and cached in memory +
// localStorage (bounded, LRU-capped - see issues #13/#24 for why storage
// must never grow unbounded).
//
// Data contract: assets/lists/negruta-events.json and
// assets/lists/negruta-important-days.json (schema in
// .pipeline/done/92/03-build.md).

const NEGRUTA_CAL_LS_KEY = "negruta-calendar-months-v1";
const NEGRUTA_CAL_LS_CAP = 24; // how many months to keep in localStorage
const negrutaCalMemoryCache = new Map(); // key "YYYY-MM" -> month data
let negrutaCalDataPromise = null; // shared fetch of both JSON lists
const negrutaCalCategories = new Map(); // category id -> {id,label,emoji,color}

const NEGRUTA_CAL_WEEKDAY_LABELS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun"
];

// ---- Seeded PRNG: xmur3-style string hash feeding a mulberry32 stream ----

function negrutaCalHashSeed(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i += 1) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  h ^= h >>> 16;
  return h >>> 0;
}

function negrutaCalRng(seedStr) {
  let a = negrutaCalHashSeed(seedStr);
  return function nextValue() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- Date helpers ----

function negrutaCalMonthKey(year, month1) {
  return `${year}-${String(month1).padStart(2, "0")}`;
}

function negrutaCalDaysInMonth(year, month1) {
  return new Date(year, month1, 0).getDate();
}

function negrutaCalIsoWeekday(date) {
  return ((date.getDay() + 6) % 7) + 1; // 1=Mon .. 7=Sun
}

// ---- Recurrence evaluator: the six recurrence types from #92 ----

function negrutaCalMatchesDay(rec, date) {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const weekday = negrutaCalIsoWeekday(date);
  const daysInMonth = negrutaCalDaysInMonth(year, month);
  switch (rec.type) {
    case "daily":
      return true;
    case "weekly":
      return weekday === rec.weekday;
    case "monthly":
      // Clamp to month length (day 31 must also hit February).
      return day === Math.min(rec.day, daysInMonth);
    case "yearly":
      return month === rec.month && day === rec.day;
    case "nth-weekday": {
      if (weekday !== rec.weekday) return false;
      if (rec.month !== undefined && month !== rec.month) return false;
      if (rec.n > 0) return Math.ceil(day / 7) === rec.n;
      // Negative n counts occurrences from the end of the month.
      return Math.floor((daysInMonth - day) / 7) === -rec.n - 1;
    }
    case "once":
      // A one-off historical date matches only in its exact year.
      return year === rec.year && month === rec.month && day === rec.day;
    default:
      return false;
  }
}

// ---- Month generation (deterministic per "YYYY-MM") ----

function negrutaCalGenerateMonth(year, month1, data) {
  const key = negrutaCalMonthKey(year, month1);
  const rng = negrutaCalRng(key);
  const daysInMonth = negrutaCalDaysInMonth(year, month1);

  // Seeded surprise events: 2-4 per month, day + optional bands drawn from
  // the seeded stream, so every month is identical on every visit.
  const surprises = [];
  const surpriseCount = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < surpriseCount; i += 1) {
    const entry =
      data.surprisePool[Math.floor(rng() * data.surprisePool.length)];
    const day = 1 + Math.floor(rng() * daysInMonth);
    let bands = null;
    if (rng() < 0.6) {
      const start = Math.floor(rng() * 4);
      const length = 1 + Math.floor(rng() * (4 - start));
      bands = [start, start + length];
    }
    surprises.push({
      title: entry.title,
      category: entry.category,
      day,
      bands
    });
  }

  const cells = [];
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month1 - 1, day);
    const important = data.importantDays
      .filter((d) => negrutaCalMatchesDay(d.recurrence, date))
      .map((d) => ({ title: d.title, emoji: d.emoji }));
    const events = data.events
      .filter((ev) => negrutaCalMatchesDay(ev.recurrence, date))
      .map((ev) => ({
        title: ev.title,
        category: ev.category,
        bands: ev.bands || null
      }));
    cells.push({
      day,
      weekday: negrutaCalIsoWeekday(date),
      important,
      events,
      surprises: surprises.filter((s) => s.day === day)
    });
  }
  return { key, year, month1, cells };
}

// ---- localStorage persistence (bounded LRU; failures are non-fatal) ----

function negrutaCalReadStore() {
  try {
    const raw = localStorage.getItem(NEGRUTA_CAL_LS_KEY);
    if (!raw) return { order: [], months: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.order)) {
      return { order: [], months: {} };
    }
    return { order: parsed.order, months: parsed.months || {} };
  } catch {
    return { order: [], months: {} };
  }
}

function negrutaCalWriteStore(store) {
  try {
    localStorage.setItem(NEGRUTA_CAL_LS_KEY, JSON.stringify(store));
  } catch {
    // Storage full or unavailable (private mode): memory cache still works.
  }
}

function negrutaCalPersistMonth(key, monthData) {
  const store = negrutaCalReadStore();
  store.order = [key, ...store.order.filter((k) => k !== key)];
  store.order = store.order.slice(0, NEGRUTA_CAL_LS_CAP);
  store.months[key] = monthData;
  for (const stale of store.order.slice(NEGRUTA_CAL_LS_CAP)) {
    delete store.months[stale];
  }
  negrutaCalWriteStore(store);
}

// ---- Month cache access ----

function negrutaCalGetMonth(year, month1, data) {
  const key = negrutaCalMonthKey(year, month1);
  if (negrutaCalMemoryCache.has(key)) return negrutaCalMemoryCache.get(key);
  const stored = negrutaCalReadStore().months[key];
  const monthData =
    stored && Array.isArray(stored.cells)
      ? stored
      : negrutaCalGenerateMonth(year, month1, data);
  negrutaCalMemoryCache.set(key, monthData);
  if (!stored) negrutaCalPersistMonth(key, monthData);
  return monthData;
}

// ---- Data loading ----

function negrutaCalLoadData() {
  if (!negrutaCalDataPromise) {
    negrutaCalDataPromise = Promise.all([
      fetch("assets/lists/negruta-events.json"),
      fetch("assets/lists/negruta-important-days.json")
    ])
      .then(async ([eventsRes, daysRes]) => {
        if (!eventsRes.ok)
          throw new Error(`events JSON: HTTP ${eventsRes.status}`);
        if (!daysRes.ok)
          throw new Error(`important days JSON: HTTP ${daysRes.status}`);
        const [eventsData, daysData] = await Promise.all([
          eventsRes.json(),
          daysRes.json()
        ]);
        eventsData.categories.forEach((cat) =>
          negrutaCalCategories.set(cat.id, cat)
        );
        return {
          surprisePool: eventsData.surprisePool || [],
          events: eventsData.events || [],
          importantDays: daysData.days || [],
          categories: eventsData.categories || []
        };
      })
      .catch((error) => {
        console.error("Failed to load Negruta calendar data:", error);
        negrutaCalDataPromise = null; // allow retry on next mount
        return null;
      });
  }
  return negrutaCalDataPromise;
}

// ---- Rendering helpers ----

function negrutaCalCategoryColor(categoryId) {
  const cat = negrutaCalCategories.get(categoryId);
  return cat && cat.color ? cat.color : "#888888";
}

function negrutaCalBuildBand(events, bandIndex) {
  // Collect the categories tinting this 6-hour band.
  const colors = [];
  const titles = [];
  for (const ev of events) {
    if (!ev.bands) continue; // all-day events show as emoji badges, not bands
    if (bandIndex >= ev.bands[0] && bandIndex < ev.bands[1]) {
      const color = negrutaCalCategoryColor(ev.category);
      if (!colors.includes(color)) colors.push(color);
      titles.push(ev.title);
    }
  }
  const band = document.createElement("div");
  band.className = "cal-band";
  if (titles.length === 0) {
    band.classList.add("cal-band-empty");
    band.setAttribute("aria-hidden", "true");
    return band;
  }
  if (colors.length === 1) {
    band.style.backgroundColor = colors[0];
  } else {
    // Multiple categories share the band: split it into a two-tone gradient.
    band.style.background = `linear-gradient(90deg, ${colors
      .map((c) => `${c} 0 50%`)
      .join(", ")}, ${colors[colors.length - 1]} 50% 100%)`;
  }
  band.title = titles.join(" • ");
  return band;
}

function negrutaCalBuildCell(cell, isToday) {
  const cellEl = document.createElement("div");
  cellEl.className = "cal-cell";
  if (cell.weekday >= 6) cellEl.classList.add("cal-cell-weekend");
  if (isToday) cellEl.classList.add("cal-cell-today");
  if (cell.important.length > 0) {
    cellEl.classList.add("cal-cell-important");
  }

  const head = document.createElement("div");
  head.className = "cal-cell-head";
  const dayNum = document.createElement("span");
  dayNum.className = "cal-daynum";
  dayNum.textContent = String(cell.day);
  head.appendChild(dayNum);

  // All-day events + all-day surprises: emoji badges with tooltips.
  const allDay = cell.events.filter((ev) => !ev.bands);
  const badges = [
    ...allDay.map((ev) => ({
      emoji: (negrutaCalCategories.get(ev.category) || {}).emoji || "•",
      title: ev.title
    })),
    ...cell.surprises
      .filter((s) => !s.bands)
      .map((s) => ({
        emoji: (negrutaCalCategories.get(s.category) || {}).emoji || "🎉",
        title: `Surprise: ${s.title}`
      }))
  ];
  for (const badge of badges) {
    const span = document.createElement("span");
    span.className = "cal-badge";
    span.textContent = badge.emoji;
    span.title = badge.title;
    head.appendChild(span);
  }
  cellEl.appendChild(head);

  // Important days: visible title rows (emoji + human-readable title).
  if (cell.important.length > 0) {
    const important = document.createElement("div");
    important.className = "cal-important";
    for (const imp of cell.important) {
      const row = document.createElement("div");
      row.className = "cal-important-title";
      row.textContent = `${imp.emoji} ${imp.title}`;
      row.title = imp.title;
      important.appendChild(row);
    }
    cellEl.appendChild(important);
  }

  const bands = document.createElement("div");
  bands.className = "cal-bands";
  for (let bandIndex = 0; bandIndex < 4; bandIndex += 1) {
    bands.appendChild(negrutaCalBuildBand(cell.events, bandIndex));
  }
  // Surprise events with bands paint over the 6-hour rows too.
  for (const s of cell.surprises) {
    if (!s.bands) continue;
    for (let bandIndex = s.bands[0]; bandIndex < s.bands[1]; bandIndex += 1) {
      const bandEl = bands.children[bandIndex];
      const overlay = document.createElement("div");
      overlay.className = "cal-band-overlay";
      overlay.style.borderColor = negrutaCalCategoryColor(s.category);
      overlay.title = `Surprise: ${s.title}`;
      bandEl.appendChild(overlay);
    }
  }
  cellEl.appendChild(bands);
  return cellEl;
}

// ---- Per-calendar state + navigation ----

function negrutaCalShiftMonth(state, direction) {
  state.month1 += direction;
  if (state.month1 < 1) {
    state.month1 = 12;
    state.year -= 1;
  } else if (state.month1 > 12) {
    state.month1 = 1;
    state.year += 1;
  }
}

function negrutaCalRender(state) {
  const { data, year, month1 } = state;
  const monthData = negrutaCalGetMonth(year, month1, data);

  // Recompute the today flag on every render: month data is cached under
  // "YYYY-MM", so a flag baked in at generation time would go stale once
  // midnight passes (the highlight would lag behind the real date).
  const now = new Date();
  const isCurrentMonth =
    year === now.getFullYear() && month1 === now.getMonth() + 1;
  const todayDay = now.getDate();

  state.label.textContent = `${new Date(year, month1 - 1, 1).toLocaleString(
    "en-US",
    { month: "long" }
  )} ${year}`;

  // Month theme (12 seasonal gradients defined in style.css).
  state.grid.className = `cal-grid cal-theme-${month1}`;

  const fragment = document.createDocumentFragment();
  for (const label of NEGRUTA_CAL_WEEKDAY_LABELS) {
    const headCell = document.createElement("div");
    headCell.className = "cal-head-cell";
    headCell.textContent = label;
    fragment.appendChild(headCell);
  }
  // Weekend header marking.
  fragment.children[5].classList.add("cal-head-weekend");
  fragment.children[6].classList.add("cal-head-weekend");

  // Monday-first offset for the 1st of the month.
  const firstWeekday = negrutaCalIsoWeekday(new Date(year, month1 - 1, 1));
  for (let i = 1; i < firstWeekday; i += 1) {
    const blank = document.createElement("div");
    blank.className = "cal-blank";
    fragment.appendChild(blank);
  }
  for (const cell of monthData.cells) {
    fragment.appendChild(negrutaCalBuildCell(cell, isCurrentMonth && cell.day === todayDay));
  }
  // Pad the trailing row so the grid stays rectangular.
  const totalCells = firstWeekday - 1 + monthData.cells.length;
  const trailing = (7 - (totalCells % 7)) % 7;
  for (let i = 0; i < trailing; i += 1) {
    const blank = document.createElement("div");
    blank.className = "cal-blank";
    fragment.appendChild(blank);
  }
  state.grid.replaceChildren(fragment);
}

function negrutaCalBuildLegend(categories) {
  const legend = document.createElement("div");
  legend.className = "cal-legend";
  for (const cat of categories) {
    const item = document.createElement("span");
    item.className = "cal-legend-item";
    const swatch = document.createElement("span");
    swatch.className = "cal-legend-swatch";
    swatch.style.backgroundColor = cat.color;
    item.appendChild(swatch);
    item.appendChild(document.createTextNode(`${cat.emoji} ${cat.label}`));
    legend.appendChild(item);
  }
  return legend;
}

// ---- Mount ----

function negrutaCalInitCalendar(container) {
  const now = new Date();
  const state = {
    container,
    year: now.getFullYear(),
    month1: now.getMonth() + 1,
    data: null,
    label: null,
    grid: null
  };

  container.classList.add("cal-mount");

  const nav = document.createElement("div");
  nav.className = "cal-nav";
  const prevBtn = document.createElement("button");
  prevBtn.type = "button";
  prevBtn.className = "cal-nav-btn";
  prevBtn.textContent = "‹ Prev";
  prevBtn.setAttribute("aria-label", "Previous month");
  const label = document.createElement("span");
  label.className = "cal-label";
  label.setAttribute("aria-live", "polite");
  const nextBtn = document.createElement("button");
  nextBtn.type = "button";
  nextBtn.className = "cal-nav-btn";
  nextBtn.textContent = "Next ›";
  nextBtn.setAttribute("aria-label", "Next month");
  const todayBtn = document.createElement("button");
  todayBtn.type = "button";
  todayBtn.className = "cal-nav-btn cal-today-btn";
  todayBtn.textContent = "Today";
  nav.append(prevBtn, label, nextBtn, todayBtn);

  const grid = document.createElement("div");
  grid.className = "cal-grid";
  grid.setAttribute("role", "grid");
  state.label = label;
  state.grid = grid;

  container.replaceChildren(nav, grid);

  prevBtn.addEventListener("click", () => {
    negrutaCalShiftMonth(state, -1);
    if (state.data) negrutaCalRender(state);
  });
  nextBtn.addEventListener("click", () => {
    negrutaCalShiftMonth(state, 1);
    if (state.data) negrutaCalRender(state);
  });

  // Touch: horizontal swipe on the grid shifts months (#94). The gesture is
  // ignored while the mount scrolls sideways natively (the <=480px fallback),
  // so the two gestures never fight; Prev/Next buttons cover that case.
  let touchStartX = 0;
  let touchStartY = 0;
  grid.addEventListener(
    "touchstart",
    (event) => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    },
    { passive: true }
  );
  grid.addEventListener(
    "touchend",
    (event) => {
      // Only a dominant horizontal swipe counts, so vertical page scrolling
      // never triggers a month change.
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      if (Math.abs(dx) < 50 || Math.abs(dx) <= 2 * Math.abs(dy)) return;
      if (container.scrollWidth > container.clientWidth + 4) return;
      negrutaCalShiftMonth(state, dx < 0 ? 1 : -1);
      if (state.data) negrutaCalRender(state);
    },
    { passive: true }
  );
  todayBtn.addEventListener("click", () => {
    const current = new Date();
    state.year = current.getFullYear();
    state.month1 = current.getMonth() + 1;
    if (state.data) negrutaCalRender(state);
  });

  negrutaCalLoadData().then((data) => {
    if (!data) {
      label.textContent = "Calendar data unavailable 😿";
      return;
    }
    state.data = data;
    container.appendChild(negrutaCalBuildLegend(data.categories));
    negrutaCalRender(state);
  });
}

function negrutaCalInitAll() {
  document.querySelectorAll("[data-negruta-calendar]").forEach((container) => {
    negrutaCalInitCalendar(container);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", negrutaCalInitAll);
} else {
  negrutaCalInitAll();
}
