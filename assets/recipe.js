(function () {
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
