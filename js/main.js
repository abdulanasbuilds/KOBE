/* Page rendering and progressive enhancements. */
(function () {
  "use strict";

  const KB = window.KB;
  if (!KB) return;

  const initYear = function () {
    const year = Math.max(2026, new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach(function (node) {
      node.textContent = String(year);
    });
  };

  const renderStories = async function () {
    const containers = document.querySelectorAll("[data-stories-list]");
    if (!containers.length) return;

    try {
      const data = await KB.loadJSON("/data/stories.json");
      const all = Array.isArray(data.items) ? data.items : [];

      containers.forEach(function (container) {
        const limit = Number(container.dataset.limit) || all.length;
        const items = all.slice(0, limit);

        if (!items.length) {
          KB.renderEmpty(
            container,
            "No stories are listed yet.",
            "https://www.youtube.com/@kobeboujee77",
            "Visit the channel"
          );
          return;
        }

        const fragment = document.createDocumentFragment();

        items.forEach(function (item) {
          const row = KB.el("article", "work-row");
          row.dataset.category = item.category || "";

          const link = KB.el("a", "work-row__link");
          link.href = item.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";

          const body = KB.el("div", "work-row__body");
          body.appendChild(KB.el("h3", "work-row__title", item.title));
          body.appendChild(KB.el("p", "work-row__excerpt", item.excerpt));

          const meta = KB.el("div", "work-row__meta");
          meta.appendChild(KB.el("span", null, item.category));
          meta.appendChild(KB.el("span", null, item.views + " views"));

          const date = KB.el("time", null, KB.formatDate(item.date));
          date.dateTime = item.date;
          meta.appendChild(date);

          link.appendChild(body);
          link.appendChild(meta);
          link.appendChild(KB.el("span", "visually-hidden", " Opens on YouTube in a new tab."));

          row.appendChild(link);
          fragment.appendChild(row);
        });

        container.replaceChildren(fragment);
      });
    } catch (error) {
      containers.forEach(function (container) {
        KB.renderEmpty(
          container,
          "The story index could not load. The channel is still the best way in.",
          "https://www.youtube.com/@kobeboujee77",
          "Visit YouTube"
        );
      });
    }
  };

  const renderPress = async function () {
    const containers = document.querySelectorAll("[data-press-list]");
    if (!containers.length) return;

    try {
      const data = await KB.loadJSON("/data/press.json");
      const all = Array.isArray(data.items) ? data.items : [];

      containers.forEach(function (container) {
        const limit = Number(container.dataset.limit) || all.length;
        const items = all.slice(0, limit);

        if (!items.length) {
          KB.renderEmpty(container, "No appearances are listed yet.");
          return;
        }

        const fragment = document.createDocumentFragment();

        items.forEach(function (item) {
          const row = KB.el("article", "press-row");

          const date = KB.el("time", "press-row__date", item.displayDate);
          date.dateTime = item.date;

          const body = KB.el("div", "press-row__body");
          body.appendChild(KB.el("p", "press-row__source", item.source));
          body.appendChild(KB.el("h3", "press-row__title", item.title));
          body.appendChild(KB.el("p", "press-row__desc", item.desc));

          row.appendChild(date);
          row.appendChild(body);
          row.appendChild(KB.el("span", "press-row__type", item.type));
          fragment.appendChild(row);
        });

        container.replaceChildren(fragment);
      });
    } catch (error) {
      containers.forEach(function (container) {
        KB.renderEmpty(
          container,
          "Press listings could not load. Please use the contact page for a current press pack."
        );
      });
    }
  };

  const initFilters = function () {
    const bar = document.querySelector("[data-filter-bar]");
    const list = document.querySelector("[data-stories-list]");
    if (!bar || !list) return;

    bar.hidden = false;

    const empty = document.querySelector("[data-filter-empty]");
    const status = document.querySelector("[data-filter-status]");
    const buttons = Array.from(bar.querySelectorAll("[data-filter]"));

    const apply = function (filter, label) {
      const rows = Array.from(list.querySelectorAll(".work-row"));
      let visible = 0;

      rows.forEach(function (row) {
        const show = filter === "all" || row.dataset.category === filter;
        row.hidden = !show;
        if (show) visible += 1;
      });

      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", button.dataset.filter === filter ? "true" : "false");
      });

      if (empty) empty.hidden = visible !== 0;
      if (status) {
        const noun = visible === 1 ? "story" : "stories";
        status.textContent =
          "Showing " + visible + " " + (filter === "all" ? noun : label + " " + noun) + ".";
      }
    };

    bar.addEventListener("click", function (event) {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      apply(button.dataset.filter, button.dataset.label || button.textContent.trim());
    });

    apply("all", "all");
  };

  const copyText = async function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (error) {
        /* Older and locked-down browsers can refuse the async API; the helper still works. */
      }
    }

    const helper = KB.el("textarea", "clipboard-helper");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.setAttribute("aria-hidden", "true");
    helper.tabIndex = -1;
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();

    if (!copied) throw new Error("Copy failed");
  };

  const initCopyButtons = function () {
    const buttons = document.querySelectorAll("[data-copy]");
    if (!buttons.length) return;

    buttons.forEach(function (button) {
      const original = button.textContent.trim();
      let resetTimer = null;

      button.addEventListener("click", async function () {
        const target = document.querySelector(button.dataset.copy);
        if (!target) return;

        const text = target.textContent.replace(/\s+/g, " ").trim();

        try {
          await copyText(text);
          button.textContent = "Copied";
          button.classList.add("is-copied");
        } catch (error) {
          button.textContent = "Copy failed";
        }

        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          button.textContent = original;
          button.classList.remove("is-copied");
        }, 2200);
      });

      button.hidden = false;
    });
  };

  const initContactForm = function () {
    const form = document.querySelector("[data-contact-form]");
    if (!form) return;

    const status = form.querySelector("[data-form-status]");
    const fallback = form.querySelector("[data-mailto-fallback]");
    const submit = form.querySelector("[type=\"submit\"]");
    const email = form.dataset.email || "kobeyark@gmail.com";

    const rules = [
      {
        name: "name",
        test: function (value) {
          return value.trim().length >= 2;
        },
        message: "Please add your name.",
      },
      {
        name: "email",
        test: function (value) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
        },
        message: "Please add a valid email address.",
      },
      {
        name: "type",
        test: function (value) {
          return value.trim().length > 0;
        },
        message: "Please choose an enquiry type.",
      },
      {
        name: "message",
        test: function (value) {
          return value.trim().length >= 20;
        },
        message: "Please add a little more detail (at least 20 characters).",
      },
    ];

    const setError = function (name, message) {
      const field = form.elements[name];
      if (!field) return;
      const wrapper = field.closest(".form__field");
      const error = wrapper ? wrapper.querySelector("[data-error]") : null;

      if (wrapper) wrapper.classList.toggle("has-error", Boolean(message));
      field.setAttribute("aria-invalid", message ? "true" : "false");

      if (error) {
        error.hidden = !message;
        error.textContent = message || "";
        if (message) error.setAttribute("role", "alert");
        else error.removeAttribute("role");
      }
    };

    const validate = function () {
      let firstInvalid = null;

      rules.forEach(function (rule) {
        const field = form.elements[rule.name];
        const valid = field ? rule.test(field.value) : false;
        setError(rule.name, valid ? "" : rule.message);
        if (!valid && !firstInvalid && field) firstInvalid = field;
      });

      return firstInvalid;
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const firstInvalid = validate();
      if (firstInvalid) {
        if (status) status.textContent = "Please check the highlighted fields.";
        firstInvalid.focus();
        return;
      }

      const name = form.elements.name.value.trim();
      const sender = form.elements.email.value.trim();
      const type = form.elements.type.value.trim();
      const timeline = form.elements.timeline ? form.elements.timeline.value.trim() : "";
      const message = form.elements.message.value.trim();

      const subject = "Enquiry: " + type + ", " + name;
      const lines = ["Name: " + name, "Email: " + sender, "Enquiry: " + type];
      if (timeline) lines.push("Timeline: " + timeline);
      lines.push("", message, "", "Sent from the website enquiry form.");

      const body = lines.join("\n").trim();

      const mailto =
        "mailto:" +
        email +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(body);

      if (fallback) {
        fallback.href = mailto;
        fallback.hidden = false;
      }

      if (status) {
        status.textContent =
          "Your email app should open with the details filled in. Nothing has been sent by this website.";
      }

      window.location.href = mailto;
    });

    const clearWhenValid = function (event) {
      const field = event.target;
      if (!field.name) return;
      const rule = rules.find(function (item) {
        return item.name === field.name;
      });

      if (rule && rule.test(field.value)) setError(field.name, "");
    };

    form.addEventListener("input", clearWhenValid);
    form.addEventListener("change", clearWhenValid);

    if (submit) submit.disabled = false;
  };

  const initWhatsApp = async function () {
    const slots = document.querySelectorAll("[data-whatsapp]");
    if (!slots.length) return;

    try {
      const site = await KB.loadJSON("/data/site.json");
      const number = String(site.whatsapp || "").replace(/[^\d]/g, "");
      if (!number) return;

      const href = "https://wa.me/" + number;
      slots.forEach(function (slot) {
        const link = slot.querySelector("a");
        if (!link) return;
        link.href = href;
        link.textContent = "Message on WhatsApp";
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        slot.hidden = false;
      });
    } catch (error) {
      /* Missing configuration simply means no WhatsApp link. */
    }
  };

  const initAnalytics = async function () {
    try {
      const site = await KB.loadJSON("/data/site.json");
      const analytics = site.analytics || {};

      if (analytics.provider !== "plausible" || !analytics.domain) return;

      const script = document.createElement("script");
      script.defer = true;
      script.src = "https://plausible.io/js/script.js";
      script.dataset.domain = analytics.domain;
      document.head.appendChild(script);
    } catch (error) {
      /* Analytics is optional and off by default. */
    }
  };

  const init = async function () {
    initYear();
    await Promise.all([renderStories(), renderPress()]);
    initFilters();
    initCopyButtons();
    initContactForm();
    initWhatsApp();
    initAnalytics();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
