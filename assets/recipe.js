(function () {
  // Versions (e.g. flavors): show only the parts of the recipe tagged with the
  // chosen version. Tag content in Markdown with {: data-variant="id"}.
  var picker = document.querySelector(".variant-picker");
  if (picker) {
    var buttons = picker.querySelectorAll("[data-variant-choice]");
    var ids = Array.prototype.map.call(buttons, function (b) { return b.dataset.variantChoice; });
    var variantKey = "recipe-variant:" + location.pathname;
    var choose = function (id, remember) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.variantChoice === id)); });
      document.querySelectorAll(".recipe-body [data-variant]").forEach(function (el) {
        el.hidden = el.dataset.variant.split(/\s+/).indexOf(id) === -1;
      });
      if (remember) localStorage.setItem(variantKey, id);
      var url = new URL(location.href);
      url.searchParams.set("version", id);
      history.replaceState(null, "", url);
    };
    var fromUrl = new URLSearchParams(location.search).get("version");
    var stored = localStorage.getItem(variantKey);
    choose([fromUrl, stored].filter(function (id) { return ids.indexOf(id) !== -1; })[0] || ids[0], false);
    buttons.forEach(function (b) {
      b.addEventListener("click", function () { choose(b.dataset.variantChoice, true); });
    });
  }

  // Tap an ingredient or step to mark it done. State is remembered per recipe.
  var key = "recipe-progress:" + location.pathname;
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) {}

  var items = document.querySelectorAll(".recipe-body li");
  items.forEach(function (li, i) {
    li.classList.add("checkable");
    li.tabIndex = 0;
    if (saved[i]) li.classList.add("done");
    var toggle = function (e) {
      if (e.target.closest("a")) return;
      e.stopPropagation(); // a nested item shouldn't also toggle its parent step
      li.classList.toggle("done");
      saved[i] = li.classList.contains("done");
      localStorage.setItem(key, JSON.stringify(saved));
      resetBtn.hidden = !document.querySelector(".recipe-body li.done");
    };
    li.addEventListener("click", toggle);
    li.addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); toggle(e); }
    });
  });

  var actions = document.querySelector(".recipe-actions");
  var resetBtn = document.createElement("button");
  resetBtn.type = "button";
  resetBtn.textContent = "Clear checkmarks";
  resetBtn.hidden = !document.querySelector(".recipe-body li.done");
  resetBtn.addEventListener("click", function () {
    items.forEach(function (li) { li.classList.remove("done"); });
    saved = {};
    localStorage.removeItem(key);
    resetBtn.hidden = true;
  });
  actions.appendChild(resetBtn);

  // Share: the phone's share sheet where available, otherwise copy the link.
  // The link includes the chosen version (e.g. ?version=psl).
  var shareBtn = document.getElementById("share");
  if (shareBtn) {
    var flash = function (text) {
      shareBtn.textContent = text;
      setTimeout(function () { shareBtn.textContent = "Share"; }, 2000);
    };
    var legacyCopy = function (url) {
      var t = document.createElement("textarea");
      t.value = url;
      t.setAttribute("readonly", "");
      t.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(t);
      t.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      t.remove();
      return ok;
    };
    var showLink = function (url) {
      var box = document.getElementById("share-link");
      if (!box) {
        box = document.createElement("input");
        box.id = "share-link";
        box.className = "share-link";
        box.readOnly = true;
        box.setAttribute("aria-label", "Recipe link");
        shareBtn.parentNode.appendChild(box);
      }
      box.value = url;
      box.focus();
      box.select();
    };
    var copy = function (url) {
      if (legacyCopy(url)) flash("Link copied");
      else showLink(url);
    };
    shareBtn.addEventListener("click", function () {
      var url = location.href;
      if (navigator.share) {
        navigator.share({ title: document.title, url: url }).catch(function (err) {
          // AbortError just means the share sheet was closed.
          if (!err || err.name !== "AbortError") copy(url);
        });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { flash("Link copied"); }, function () { copy(url); });
      } else {
        copy(url);
      }
    });
  }

  // Keep the screen awake while cooking (where supported).
  var wakeBtn = document.getElementById("wake-lock");
  if ("wakeLock" in navigator) {
    var lock = null;
    var wanted = false;
    var setState = function (on) {
      wakeBtn.setAttribute("aria-pressed", String(on));
      wakeBtn.textContent = on ? "Screen will stay on" : "Keep screen on";
    };
    var request = function () {
      navigator.wakeLock.request("screen").then(function (l) {
        lock = l;
        setState(true);
        l.addEventListener("release", function () { setState(false); });
      }).catch(function () { wanted = false; setState(false); });
    };
    wakeBtn.hidden = false;
    wakeBtn.addEventListener("click", function () {
      wanted = !wanted;
      if (wanted) request();
      else if (lock) { lock.release(); lock = null; }
    });
    // The browser drops the lock when the tab is hidden; take it back on return.
    document.addEventListener("visibilitychange", function () {
      if (wanted && document.visibilityState === "visible") request();
    });
  }
})();
