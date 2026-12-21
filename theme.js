/* Trecho Labs: dark-mode toggle + mobile menu. Shared by every page. */
(function(){
  var root = document.documentElement;
  root.classList.add("js");

  var saved = null;
  try { saved = localStorage.getItem("trecho-theme"); } catch(e){}
  if (saved === "dark") root.setAttribute("data-theme", "dark");

  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN  = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  document.addEventListener("DOMContentLoaded", function(){
    // theme toggle in the nav
    var nav = document.querySelector("nav .wrap");
    if (nav){
      var links = nav.querySelector(".links");
      var right = document.createElement("div");
      right.className = "nav-right";
      if (links) { nav.replaceChild(right, links); right.appendChild(links); }
      else nav.appendChild(right);
      var cta = document.createElement("a");
      cta.className = "btn nav-cta"; cta.href = "/start"; cta.textContent = "Start";
      cta.style.cssText = "padding:8px 16px;font-size:.9rem";
      if (!/\/start(\.html)?$/.test(location.pathname)) right.appendChild(cta);
      var b = document.createElement("button");
      b.className = "theme-btn"; b.type = "button";
      var paint = function(){
        var dark = root.getAttribute("data-theme") === "dark";
        b.innerHTML = dark ? SUN : MOON;
        b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      };
      b.addEventListener("click", function(){
        var dark = root.getAttribute("data-theme") === "dark";
        if (dark) root.removeAttribute("data-theme"); else root.setAttribute("data-theme", "dark");
        try { localStorage.setItem("trecho-theme", dark ? "light" : "dark"); } catch(e){}
        paint();
      });
      paint();
      right.appendChild(b);

      // phone menu: the links are hidden under 640px, so give them a toggle
      if (links){
        var navEl = nav.parentElement;
        links.id = links.id || "site-links";
        var m = document.createElement("button");
        m.className = "menu-btn"; m.type = "button";
        m.setAttribute("aria-controls", links.id);
        var OPEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
        var CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';
        var setMenu = function(open){
          navEl.classList.toggle("open", open);
          m.innerHTML = open ? CLOSE : OPEN;
          m.setAttribute("aria-expanded", open ? "true" : "false");
          m.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        };
        m.addEventListener("click", function(){ setMenu(!navEl.classList.contains("open")); });
        links.addEventListener("click", function(e){ if (e.target.closest("a")) setMenu(false); });
        document.addEventListener("keydown", function(e){ if (e.key === "Escape") setMenu(false); });
        setMenu(false);
        right.appendChild(m);
      }
    }

  });
})();
