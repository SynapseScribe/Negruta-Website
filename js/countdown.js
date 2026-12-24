// Countdown to the next important Negruta day (epic #91, issue #95).
//
// Computes the next upcoming important day from
// assets/lists/negruta-important-days.json (schema in
// .pipeline/done/92/03-build.md) and renders a small banner inside the
// calendar section. Handles year rollover (once the last day of the year
// passes, the target becomes the same day next year) and skips `once`
// recurrences whose year is in the past (eg. Negruta's 2011 birth from the
// Void). Follows the js/calendar.js component pattern: mounts on any
// [data-negruta-countdown] element.

// ---- Date helpers ----

function negrutaCountdownStartOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function negrutaCountdownIsoWeekday(date) {
  return ((date.getDay() + 6) % 7) + 1; // 1=Mon .. 7=Sun
}

function negrutaCountdownDaysInMonth(year, month1) {
  return new Date(year, month1, 0).getDate();
}

// ---- Next-occurrence math (one function per recurrence type) ----

// Does a recurrence hit this exact date? (Mirrors negrutaCalMatchesDay from
// calendar.js so the countdown agrees with the calendar grid.)
function negrutaCountdownMatchesDay(rec, date) {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const weekday = negrutaCountdownIsoWeekday(date);
  const daysInMonth = negrutaCountdownDaysInMonth(year, month);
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
      return year === rec.year && month === rec.month && day === rec.day;
    default:
      return false;
  }
}

// Earliest date >= `from` (both local midnight) that `rec` hits, or null
// when the recurrence can never be "next" again (eg. a past `once` year).
function negrutaCountdownNextOccurrence(rec, from) {
  const today = negrutaCountdownStartOfDay(from);
  switch (rec.type) {
    case "daily":
      return today;
    case "weekly": {
      const offset = (rec.weekday - negrutaCountdownIsoWeekday(today) + 7) % 7;
      return new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate() + offset
      );
    }
    case "monthly": {
      const year = today.getFullYear();
      const month1 = today.getMonth() + 1;
      const day = Math.min(rec.day, negrutaCountdownDaysInMonth(year, month1));
      if (today.getDate() <= day) {
        return new Date(year, month1 - 1, day);
      }
      const nextMonth = month1 === 12 ? 1 : month1 + 1;
      const nextYear = month1 === 12 ? year + 1 : year;
      return new Date(
        nextYear,
        nextMonth - 1,
        Math.min(rec.day, negrutaCountdownDaysInMonth(nextYear, nextMonth))
      );
    }
    case "yearly": {
      const thisYear = new Date(today.getFullYear(), rec.month - 1, rec.day);
      if (thisYear >= today) return thisYear;
      return new Date(today.getFullYear() + 1, rec.month - 1, rec.day);
    }
    case "nth-weekday": {
      // Positive n counts from the start of the month; negative n from the
      // end. With a month filter, only that month (this year, else next) is
      // scanned; without one, months are scanned forward from the current.
      const matchesInMonth = (year, month1) => {
        const daysInMonth = negrutaCountdownDaysInMonth(year, month1);
        for (let day = 1; day <= daysInMonth; day += 1) {
          const date = new Date(year, month1 - 1, day);
          if (!negrutaCountdownMatchesDay(rec, date)) continue;
          if (date >= today) return date;
        }
        return null;
      };
      if (rec.month !== undefined) {
        const year = today.getFullYear();
        return (
          matchesInMonth(year, rec.month) || matchesInMonth(year + 1, rec.month)
        );
      }
      const year = today.getFullYear();
      const month1 = today.getMonth() + 1;
      for (let i = 0; i < 24; i += 1) {
        const m = month1 + i;
        const found = matchesInMonth(
          year + Math.floor((m - 1) / 12),
          ((m - 1) % 12) + 1
        );
        if (found) return found;
      }
      return null;
    }
    case "once": {
      const date = new Date(rec.year, rec.month - 1, rec.day);
      // A past one-off can never be "next" (spec: skip it).
      return date >= today ? date : null;
    }
    default:
      return null;
  }
}

// ---- Banner rendering ----

function negrutaCountdownFormatDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function negrutaCountdownRender(container, days) {
  if (!Array.isArray(days) || days.length === 0) {
    container.hidden = true;
    return;
  }
  const today = negrutaCountdownStartOfDay(new Date());
  let best = null;
  for (const day of days) {
    const when = negrutaCountdownNextOccurrence(day.recurrence, today);
    if (!when) continue; // past `once` entries etc. can never be "next".
    if (!best || when < best.when) best = { day, when };
  }
  if (!best) {
    container.hidden = true;
    return;
  }
  container.hidden = false;
  // Calendar-day distance to the target: 0 means the event is within the
  // next 24h (today), >=1 means more than 24h away (shown as whole days).
  const daysToGo = Math.round(
    (best.when.getTime() - today.getTime()) / 86400000
  );

  // Two-line banner: line one says what's happening / what's next, line
  // two is always the countdown quantity itself.
  let line1;
  let line2;
  if (daysToGo === 0) {
    // It's the day itself: count down to midnight, when the 60s refresh
    // below rolls the banner over to the next important day. Label the
    // countdown with whatever that next important day is called.
    const now = Date.now();
    const midnight = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + 1
    ).getTime();
    const msLeft = midnight - now;
    const hoursLeft = Math.floor(msLeft / 3600000);
    const minutesLeft = Math.floor((msLeft % 3600000) / 60000);
    let nextTitle = null;
    let nextMs = Infinity;
    for (const day of days) {
      const when = negrutaCountdownNextOccurrence(day.recurrence, today);
      if (!when) continue;
      // Strictly after today's event: the next important day ahead.
      if (when.getTime() > best.when.getTime() && when.getTime() < nextMs) {
        nextMs = when.getTime();
        nextTitle = day.title;
      }
    }
    const untilLabel = nextTitle ? `until ${nextTitle}` : "until midnight";
    line1 = `🎉 It's ${best.day.emoji} ${best.day.title} today!`;
    line2 = `⏳ ${hoursLeft}h ${minutesLeft}m left ${untilLabel}`;
  } else {
    line1 = `Next up: ${best.day.emoji} ${best.day.title}`;
    line2 = `⏳ ${daysToGo} day${daysToGo === 1 ? "" : "s"} to go (${negrutaCountdownFormatDate(best.when)})`;
  }

  container.className =
    daysToGo === 0 ? "cal-countdown cal-countdown-today" : "cal-countdown";
  const line1El = document.createElement("span");
  line1El.textContent = line1;
  const line2El = document.createElement("span");
  line2El.textContent = line2;
  container.replaceChildren(line1El, line2El);
}

function negrutaCountdownInit(container) {
  fetch("assets/lists/negruta-important-days.json")
    .then((res) => {
      if (!res.ok) throw new Error(`important days JSON: HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      const days = Array.isArray(data.days) ? data.days : [];
      negrutaCountdownRender(container, days);
      // Re-evaluate every minute so the "days to go" number rolls over at
      // midnight without a page reload.
      setInterval(() => negrutaCountdownRender(container, days), 60000);
    })
    .catch((error) => {
      console.error("Failed to load important days for countdown:", error);
      // Non-fatal: the banner stays hidden and the calendar works fine.
    });
}

function negrutaCountdownInitAll() {
  document.querySelectorAll("[data-negruta-countdown]").forEach((container) => {
    negrutaCountdownInit(container);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", negrutaCountdownInitAll);
} else {
  negrutaCountdownInitAll();
}
