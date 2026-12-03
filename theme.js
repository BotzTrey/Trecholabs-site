/* Trecho Labs: dark-mode toggle + fade-in on scroll. Shared by every page. */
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
      cta.className = "btn nav-cta"; cta.href = "start.html"; cta.textContent = "Start";
      cta.style.cssText = "padding:8px 16px;font-size:.9rem";
      if (!/start\.html$/.test(location.pathname)) right.appendChild(cta);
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
    }

    // fade sections in as they scroll into view
    var els = document.querySelectorAll(".reveal, section .card, section .sec-head, section .pbox, section .step, section details, fieldset");
    if (!("IntersectionObserver" in window)) { els.forEach(function(e){ e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function(e, i){
      e.classList.add("reveal");
      var sib = e.parentElement ? [].indexOf.call(e.parentElement.children, e) : 0;
      e.style.transitionDelay = Math.min(sib, 5) * 70 + "ms";
      io.observe(e);
    });
  });
})();
