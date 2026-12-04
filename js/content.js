/* Shared content helpers. Data is local, static JSON. */
(function () {
  "use strict";

  const cache = new Map();

  async function loadJSON(path) {
    if (cache.has(path)) return cache.get(path);

    const request = fetch(path, {
      headers: { Accept: "application/json" },
    }).then(function (response) {
      if (!response.ok) {
        throw new Error("Could not load " + path + " (" + response.status + ")");
      }
      return response.json();
    });

    /* Cache the request so concurrent callers share one network call. */
    cache.set(path, request);

    try {
      return await request;
    } catch (error) {
      cache.delete(path);
      throw error;
    }
  }

  function formatDate(value) {
    const date = new Date(value + "T00:00:00Z");
    if (Number.isNaN(date.getTime())) return value;

    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderEmpty(container, message, href, label) {
    const box = el("div", "empty-state");
    box.appendChild(el("p", null, message));

    if (href && label) {
      const link = el("a", "text-link", label);
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      box.appendChild(link);
    }

    container.replaceChildren(box);
  }

  window.KB = { loadJSON, formatDate, el, renderEmpty };
})();
