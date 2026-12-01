/* ==========================================================================
   Благотворителен футболен турнир — скриптове
   ========================================================================== */

/* ---------- НАСТРОЙКИ: сменете тези стойности ---------- */
const CONFIG = {
  // Имейл, на който да пристигат съобщенията от формата.
  email: "klas12@example.com",
  // По избор: адрес на услуга за формуляри (напр. https://formspree.io/f/xxxxxx).
  // Ако е празно, формата отваря имейл клиента на посетителя.
  formEndpoint: "",
};

document.documentElement.classList.remove("no-js");

/* ---------- Хедър: сянка при скрол ---------- */
const header = document.querySelector(".site-header");
const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 10);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* ---------- Мобилно меню ---------- */
const navToggle = document.querySelector(".nav-toggle");
navToggle?.addEventListener("click", () => {
  const open = document.body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(open));
});

/* ---------- Падащо меню „Контакти“ ---------- */
document.querySelectorAll(".nav__item--dropdown").forEach((item) => {
  const btn = item.querySelector("button");
  btn.addEventListener("click", () => {
    const open = item.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!item.contains(e.target)) {
      item.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    }
  });
  item.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      item.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      btn.focus();
    }
  });
});

// Затваряне на мобилното меню при избор на връзка
document.querySelectorAll(".nav a").forEach((a) =>
  a.addEventListener("click", () => {
    document.body.classList.remove("nav-open");
    navToggle?.setAttribute("aria-expanded", "false");
  })
);

/* ---------- Анимации при скрол ---------- */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* ---------- Обратно броене ---------- */
const countdown = document.querySelector("[data-countdown]");
if (countdown) {
  const target = new Date(countdown.dataset.countdown).getTime();
  const parts = {
    d: countdown.querySelector("[data-d]"),
    h: countdown.querySelector("[data-h]"),
    m: countdown.querySelector("[data-m]"),
    s: countdown.querySelector("[data-s]"),
  };
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    parts.d.textContent = d;
    parts.h.textContent = pad(h);
    parts.m.textContent = pad(m);
    parts.s.textContent = pad(s);
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- Лента на събраните средства ---------- */
document.querySelectorAll("[data-progress]").forEach((el) => {
  const raised = Number(el.dataset.raised) || 0;
  const goal = Number(el.dataset.goal) || 1;
  const pct = Math.min(100, Math.round((raised / goal) * 100));
  const fmt = new Intl.NumberFormat("bg-BG");
  el.querySelector("[data-raised-label]").textContent = `${fmt.format(raised)} €`;
  el.querySelector("[data-goal-label]").textContent = `от ${fmt.format(goal)} €`;
  el.querySelector("[data-pct-label]").textContent = `${pct}% от целта`;
  const fill = el.querySelector(".progress__fill");
  new IntersectionObserver(([entry], obs) => {
    if (entry.isIntersecting) {
      fill.style.width = pct + "%";
      obs.disconnect();
    }
  }).observe(el);
});

/* ---------- Табове (резултати) ---------- */
document.querySelectorAll("[role='tablist']").forEach((list) => {
  const tabs = [...list.querySelectorAll("[role='tab']")];
  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      const next = tabs[(i + dir + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
});

/* ---------- Филтър на участниците ---------- */
const playerGrid = document.querySelector("[data-players]");
if (playerGrid) {
  const players = [...playerGrid.querySelectorAll(".player")];
  const chips = [...document.querySelectorAll("[data-filter]")];
  chips.forEach((chip) => {
    const f = chip.dataset.filter;
    const count = f === "all" ? players.length : players.filter((p) => p.dataset.position === f).length;
    chip.insertAdjacentHTML("beforeend", ` <span class="count">${count}</span>`);
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      players.forEach((p) => (p.hidden = f !== "all" && p.dataset.position !== f));
    });
  });
}

/* ---------- Подменю на страница Контакти ---------- */
const subnavLinks = [...document.querySelectorAll(".subnav a")];
if (subnavLinks.length) {
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        subnavLinks.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  subnavLinks.forEach((a) => spy.observe(document.querySelector(a.getAttribute("href"))));
}

/* ---------- Диалог за билети ---------- */
document.querySelectorAll("[data-open-dialog]").forEach((btn) => {
  const dialog = document.getElementById(btn.dataset.openDialog);
  btn.addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close(); // клик извън прозореца
  });
});
document.querySelectorAll("[data-close-dialog]").forEach((btn) =>
  btn.addEventListener("click", () => btn.closest("dialog").close())
);

/* ---------- Форма за контакт ---------- */
const form = document.querySelector("[data-contact-form]");
if (form) {
  const topic = form.querySelector("[name='topic']");
  const status = form.querySelector(".form-status");

  // Предварителен избор на тема: kontakti.html?tema=uchastnik#vaprosi
  const preset = new URLSearchParams(location.search).get("tema");
  if (preset && topic.querySelector(`option[value='${preset}']`)) topic.value = preset;

  // Бутони, които попълват темата и скролват до формата
  document.querySelectorAll("[data-topic]").forEach((btn) =>
    btn.addEventListener("click", () => {
      topic.value = btn.dataset.topic;
      setTimeout(() => form.querySelector("[name='name']").focus({ preventScroll: true }), 500);
    })
  );

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const topicLabel = topic.options[topic.selectedIndex].text;
    status.className = "form-status";

    if (CONFIG.formEndpoint) {
      status.textContent = "Изпращане…";
      try {
        const res = await fetch(CONFIG.formEndpoint, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.textContent = "Благодарим! Съобщението е изпратено. Ще ви отговорим скоро.";
        status.classList.add("is-ok");
      } catch {
        status.textContent = `Нещо се обърка. Моля, пишете ни директно на ${CONFIG.email}.`;
        status.classList.add("is-error");
      }
      return;
    }

    const subject = `[Турнир] ${topicLabel}`;
    const body = `${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`;
    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    status.textContent = "Отваряме вашата имейл програма — натиснете „Изпрати“ там.";
    status.classList.add("is-ok");
  });
}

/* ---------- Година във футъра ---------- */
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Имейл навсякъде от CONFIG ---------- */
document.querySelectorAll("[data-email]").forEach((el) => {
  el.textContent = CONFIG.email;
  if (el.tagName === "A") el.href = `mailto:${CONFIG.email}`;
});
