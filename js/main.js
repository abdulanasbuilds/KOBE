/* Page rendering and progressive enhancements. */
(function () {
  "use strict";

  const KB = window.KB;
  if (!KB) return;

  const CHANNEL = "https://www.youtube.com/@kobeboujee77";
  const ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  const ART = {
    kanayo: {
      src: "/assets/images/kobe-boujee-tv-interview.webp",
      alt: "Kobe Boujee seated for a television interview.",
    },
    accent: {
      src: "/assets/images/kobe-boujee-street-style-winter.webp",
      alt: "Kobe Boujee in winter street style outdoors.",
    },
    "senegal-ghana": {
      src: "/assets/images/kobe-boujee-red-backdrop-portrait.webp",
      alt: "Kobe Boujee in a red-lit studio portrait.",
    },
    "food-politics": {
      src: "/assets/images/kobe-boujee-studio-microphone.webp",
      alt: "Kobe Boujee with a studio microphone.",
    },
    prampram: {
      src: "/assets/images/kobe-boujee-city-plaza-portrait.webp",
      alt: "Kobe Boujee in a dark suit in a sunlit Accra plaza.",
    },
    boxing: {
      src: "/assets/images/kobe-boujee-red-backdrop-studio.webp",
      alt: "Kobe Boujee against a red studio backdrop.",
    },
    dakar: {
      src: "/assets/images/kobe-boujee-dakar-2026-media.webp",
      alt: "Kobe Boujee holding a microphone at the Dakar 2026 Youth Olympic Games.",
    },
  };

  const FALLBACK_ART = {
    src: "/assets/images/kobe-boujee-white-blazer-portrait.webp",
    alt: "Kobe Boujee in a white blazer.",
  };

  const initYear = function () {
    const year = Math.max(2026, new Date().getFullYear());
    document.querySelectorAll("[data-year]").forEach(function (node) {
      node.textContent = String(year);
    });
  };

  const addArrow = function (parent, className) {
    const holder = KB.el("span", className || "story-card__arrow");
    holder.innerHTML = ARROW;
    parent.appendChild(holder);
  };

  const makeStoryCard = function (item) {
    const card = KB.el("a", "story-card");
    card.href = item.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.dataset.category = item.category || "";

    const meta = KB.el("div", "story-card__meta");
    meta.appendChild(KB.el("span", null, item.category || "Story"));
    meta.appendChild(KB.el("span", null, item.views + " views"));

    const title = KB.el("h3", null, item.title);
    const excerpt = KB.el("p", "story-card__excerpt", item.excerpt);

    const foot = KB.el("div", "story-card__foot");
    const time = KB.el("time", null, KB.formatDate(item.date));
    time.dateTime = item.date;
    foot.appendChild(time);
    addArrow(foot);

    card.appendChild(meta);
    card.appendChild(title);
    card.appendChild(excerpt);
    card.appendChild(foot);
    card.appendChild(KB.el("span", "visually-hidden", " Opens on YouTube in a new tab."));

    return card;
  };

  const makeVideoCard = function (item, eager) {
    const card = KB.el("a", "video-card");
    card.href = item.url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";
    card.dataset.category = item.category || "";

    const art = ART[item.id] || FALLBACK_ART;
    const media = KB.el("div", "video-card__media");
    const image = KB.el("img");
    image.src = art.src;
    image.alt = art.alt;
    image.width = 480;
    image.height = 300;
    image.loading = eager ? "eager" : "lazy";
    image.decoding = "async";
    media.appendChild(image);
    media.appendChild(KB.el("span", "video-card__duration", "Film"));

    const body = KB.el("div", "video-card__body");
    const meta = KB.el("div", "video-card__meta");
    meta.appendChild(KB.el("span", null, item.category || "Story"));
    meta.appendChild(KB.el("span", null, item.views + " views"));

    const title = KB.el("h3", null, item.title);
    const excerpt = KB.el("p", "video-card__excerpt", item.excerpt);

    const foot = KB.el("div", "video-card__foot");
    foot.appendChild(KB.el("span", null, "Watch on YouTube"));
    addArrow(foot, "video-card__arrow");

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(excerpt);
    body.appendChild(foot);

    card.appendChild(media);
    card.appendChild(body);
    card.appendChild(KB.el("span", "visually-hidden", " Opens on YouTube in a new tab."));

    return card;
  };

  const addGridCta = function (container) {
    const cta = KB.el("div", "grid-cta");
    cta.setAttribute("data-grid-cta", "");

    const copy = KB.el("div");
    copy.appendChild(KB.el("h3", null, container.dataset.ctaTitle || "Keep watching."));
    copy.appendChild(KB.el("p", null, container.dataset.ctaCopy || "New work publishes on YouTube."));

    const link = KB.el("a", "text-link", container.dataset.ctaLabel || "Open YouTube");
    link.href = container.dataset.ctaHref || CHANNEL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.insertAdjacentHTML(
      "beforeend",
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9"/></svg>'
    );

    cta.appendChild(copy);
    cta.appendChild(link);
    container.appendChild(cta);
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
        const variant = container.dataset.variant || "story";

        if (!items.length) {
          KB.renderEmpty(container, "No stories are listed yet.", CHANNEL, "Visit the channel");
          container.setAttribute("aria-busy", "false");
          return;
        }

        const fragment = document.createDocumentFragment();
        items.forEach(function (item, index) {
          fragment.appendChild(
            variant === "video" ? makeVideoCard(item, index < 3) : makeStoryCard(item)
          );
        });

        container.replaceChildren(fragment);

        if (container.dataset.cta) addGridCta(container);
        container.setAttribute("aria-busy", "false");
      });
    } catch (error) {
      containers.forEach(function (container) {
        KB.renderEmpty(
          container,
          "The story index could not load. The channel is still the best way in.",
          CHANNEL,
          "Visit YouTube"
        );
        container.setAttribute("aria-busy", "false");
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
          container.setAttribute("aria-busy", "false");
          return;
        }

        const fragment = document.createDocumentFragment();

        items.forEach(function (item, index) {
          const card = KB.el("article", "press-card");
          if (index === 0) card.classList.add("press-card--accent");

          const source = KB.el("p", "press-card__source", item.source);
          const meta = KB.el("div", "press-card__meta");
          const time = KB.el("time", null, item.displayDate);
          time.dateTime = item.date;
          meta.appendChild(time);

          const title = KB.el("h3", null, item.title);
          const desc = KB.el("p", "press-card__desc", item.desc);
          const type = KB.el("span", "press-card__type", item.type);

          card.appendChild(source);
          card.appendChild(meta);
          card.appendChild(title);
          card.appendChild(desc);
          card.appendChild(type);
          fragment.appendChild(card);
        });

        container.replaceChildren(fragment);
        container.setAttribute("aria-busy", "false");
      });
    } catch (error) {
      containers.forEach(function (container) {
        KB.renderEmpty(container, "Press listings could not load. Please use the contact form for a current press pack.");
        container.setAttribute("aria-busy", "false");
      });
    }
  };

  const initFilters = function () {
    const bar = document.querySelector("[data-filter-bar]");
    const list = document.querySelector("[data-stories-list]");
    if (!bar || !list) return;

    const count = document.querySelector("[data-stories-count]");
    const buttons = Array.from(bar.querySelectorAll("[data-filter]"));

    const apply = function (filter, label) {
      const cards = Array.from(list.querySelectorAll(".story-card"));
      let visible = 0;

      cards.forEach(function (card) {
        const show = filter === "all" || card.dataset.category === filter;
        card.hidden = !show;
        if (show) visible += 1;
      });

      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", button.dataset.filter === filter ? "true" : "false");
      });

      if (count) {
        const noun = visible === 1 ? "story" : "stories";
        count.textContent =
          filter === "all" ? visible + " " + noun : visible + " " + (label || filter) + " " + noun;
      }

      const cta = list.querySelector("[data-grid-cta]");
      if (cta) cta.hidden = filter !== "all";
    };

    bar.addEventListener("click", function (event) {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      apply(button.dataset.filter, button.textContent.trim());
    });

    apply("all", "All");
  };

  const copyText = async function (text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (error) {
        /* Older and locked-down browsers can refuse the async API. */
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
    });
  };

  const initQuickContacts = function () {
    document.querySelectorAll("[data-quick-contact]").forEach(function (form) {
      const input = form.querySelector('input[type="email"]');
      const status = form.parentElement.querySelector("[data-quick-status]");
      const email = form.dataset.email || "kobeyark@gmail.com";

      if (!input) return;

      input.addEventListener("input", function () {
        if (input.checkValidity()) input.removeAttribute("aria-invalid");
      });

      form.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!input.value.trim() || !input.checkValidity()) {
          input.setAttribute("aria-invalid", "true");
          if (status) status.textContent = "Please add a valid email address.";
          input.focus();
          return;
        }

        const sender = input.value.trim();
        const subject = "A note from the website";
        const body =
          "Hi Kobe," +
          "\n\n" +
          "You can reach me at " +
          sender +
          "." +
          "\n\n" +
          "Sent from the website contact form.";

        if (status) status.textContent = "Opening your email app with the details filled in.";
        window.location.href =
          "mailto:" +
          email +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(body);
      });
    });
  };

  const initContactForms = function () {
    document.querySelectorAll("[data-contact-form]").forEach(function (form) {
      const status = form.querySelector("[data-form-status]");
      const fallback = form.querySelector("[data-mailto-fallback]");
      const submit = form.querySelector('[type="submit"]');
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
        if (message) field.setAttribute("aria-invalid", "true");
        else field.removeAttribute("aria-invalid");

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

        const subject = "Website enquiry: " + type + ", " + name;
        const lines = ["Name: " + name, "Email: " + sender, "Enquiry: " + type];
        if (timeline) lines.push("Timeline: " + timeline);
        lines.push("", message, "", "Sent from the website enquiry form.");

        const mailto =
          "mailto:" +
          email +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(lines.join("\n").trim());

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
    });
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
    initQuickContacts();
    initContactForms();
    initAnalytics();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
