// Shared "share a recipe" helper, used by recipe pages and recipe cards.
// Opens the device's share sheet where there is one; otherwise copies the
// link and shows a short "Link copied" message. If copying is blocked too,
// shows the link in a box, selected, so it can be copied by hand.
window.shareRecipe = (function () {
  var toast;
  var hideTimer;

  function showToast(text, link) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "share-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    clearTimeout(hideTimer);
    toast.innerHTML = "";
    var msg = document.createElement("span");
    msg.textContent = text;
    toast.appendChild(msg);
    if (link) {
      var box = document.createElement("input");
      box.readOnly = true;
      box.value = link;
      box.setAttribute("aria-label", "Recipe link");
      toast.appendChild(box);
      box.focus();
      box.select();
    }
    toast.hidden = false;
    hideTimer = setTimeout(function () { toast.hidden = true; }, link ? 8000 : 2000);
  }

  function legacyCopy(url) {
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
  }

  function copy(url) {
    if (legacyCopy(url)) showToast("Link copied");
    else showToast("Copy this link:", url);
  }

  return function (url, title) {
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function (err) {
        // AbortError just means the share sheet was closed.
        if (!err || err.name !== "AbortError") copy(url);
      });
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { showToast("Link copied"); }, function () { copy(url); });
    } else {
      copy(url);
    }
  };
})();
