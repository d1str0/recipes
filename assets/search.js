(function () {
  var recipes = JSON.parse(document.getElementById("recipe-data").textContent);
  var input = document.getElementById("search");
  var results = document.getElementById("results");
  var chips = document.getElementById("categories");
  var count = document.getElementById("count");
  var empty = document.getElementById("empty");

  var norm = function (s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  };

  var slug = function (s) { return norm(s).trim().replace(/\s+/g, "-"); };

  recipes.forEach(function (r) {
    r.hashtags = Array.from(new Set([r.category].concat(r.tags || []).filter(Boolean).map(slug)));
    r._title = norm(r.title);
    r._meta = norm([r.description, r.category, (r.tags || []).join(" "), r.hashtags.join(" ")].join(" "));
    r._body = norm(r.body);
  });

  var params = new URLSearchParams(location.search);
  var activeCategory = params.get("category") || "";
  input.value = params.get("q") || "";

  // Category chips
  var categories = Array.from(new Set(recipes.map(function (r) { return r.category; }).filter(Boolean))).sort();
  function renderChips() {
    chips.innerHTML = "";
    if (categories.length < 2) return;
    ["All"].concat(categories).forEach(function (c) {
      var value = c === "All" ? "" : c;
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = c;
      b.setAttribute("aria-pressed", String(value === activeCategory));
      b.addEventListener("click", function () {
        activeCategory = value;
        renderChips();
        update();
      });
      chips.appendChild(b);
    });
  }

  function score(r, terms) {
    var total = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      if (r._title.indexOf(t) !== -1) total += 10;
      else if (r._meta.indexOf(t) !== -1) total += 5;
      else if (r._body.indexOf(t) !== -1) total += 1;
      else return 0; // every term must match somewhere
    }
    return total;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var SHARE_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M12 3v12"/><path d="M7.5 7.5 12 3l4.5 4.5"/><path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2"/></svg>';

  function card(r) {
    var tags = r.hashtags.map(function (t) {
      return '<button type="button" class="hashtag" data-tag="' + escapeHtml(t) + '">#' + escapeHtml(t) + "</button>";
    }).join("");
    return '<li><article class="card">' +
      '<button type="button" class="card-share" data-url="' + escapeHtml(r.url) + '" data-title="' + escapeHtml(r.title) + '" aria-label="Share ' + escapeHtml(r.title) + '" title="Share">' + SHARE_ICON + "</button>" +
      '<h2><a class="card-link" href="' + escapeHtml(r.url) + '">' + escapeHtml(r.title) + "</a></h2>" +
      (r.description ? "<p>" + escapeHtml(r.description) + "</p>" : "") +
      (tags ? '<div class="hashtags">' + tags + "</div>" : "") +
      "</article></li>";
  }

  // Share icon on each card.
  results.addEventListener("click", function (e) {
    var b = e.target.closest(".card-share");
    if (!b) return;
    window.shareRecipe(new URL(b.dataset.url, location.href).href, b.dataset.title);
  });

  // Clicking a hashtag searches for it.
  results.addEventListener("click", function (e) {
    var b = e.target.closest(".hashtag");
    if (!b) return;
    input.value = "#" + b.dataset.tag;
    update();
    input.focus();
  });

  var shown = [];
  function update() {
    var terms = norm(input.value).split(/\s+/).map(function (t) { return t.replace(/^#+/, ""); }).filter(Boolean);
    shown = recipes
      .filter(function (r) { return !activeCategory || r.category === activeCategory; })
      .map(function (r) { return { r: r, s: terms.length ? score(r, terms) : 1 }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s || a.r.title.localeCompare(b.r.title); })
      .map(function (x) { return x.r; });

    results.innerHTML = shown.map(card).join("");
    empty.hidden = shown.length > 0 || recipes.length === 0;
    count.textContent = recipes.length === 0
      ? "No recipes yet — add one to the _recipes folder."
      : shown.length + " of " + recipes.length + " recipe" + (recipes.length === 1 ? "" : "s");

    var p = new URLSearchParams();
    if (input.value.trim()) p.set("q", input.value.trim());
    if (activeCategory) p.set("category", activeCategory);
    var qs = p.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
  }

  input.addEventListener("input", update);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && shown.length) location.href = shown[0].url;
    if (e.key === "Escape") { input.value = ""; update(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement !== input) { e.preventDefault(); input.focus(); }
  });

  renderChips();
  update();
})();
