/* =====================================================================
   Swifax — shared script for every page (v2)
   1) English / Arabic    2) header, mega menu, mobile drawer
   3) hero slider         4) events        5) motion (reveal, drips,
   counters, countdown)   6) mobile WhatsApp bar
   ===================================================================== */
(function () {
    "use strict";
    var root = document.documentElement;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var desktop = window.matchMedia("(min-width: 1081px)");

    /* ---------- 1) Language ----------
       Arabic lives in data-ar / data-ar-html / data-ar-href /
       data-ar-placeholder / data-ar-alt / data-ar-aria-label.
       The English is whatever is already in the HTML. */
    var store = {
        get: function () { try { return localStorage.getItem("swifax-lang"); } catch (e) { return null; } },
        set: function (v) { try { localStorage.setItem("swifax-lang", v); } catch (e) {} }
    };
    var ATTRS = ["href", "placeholder", "alt", "aria-label"];
    var keyFor = function (a) { return "en" + a.replace(/(^|-)(\w)/g, function (_, __, c) { return c.toUpperCase(); }); };
    var lang = "en";

    function remember() {
        document.querySelectorAll("[data-ar]").forEach(function (el) { if (el.dataset.en === undefined) el.dataset.en = el.textContent; });
        document.querySelectorAll("[data-ar-html]").forEach(function (el) { if (el.dataset.enHtml === undefined) el.dataset.enHtml = el.innerHTML; });
        ATTRS.forEach(function (a) {
            document.querySelectorAll("[data-ar-" + a + "]").forEach(function (el) {
                if (el.dataset[keyFor(a)] === undefined) el.dataset[keyFor(a)] = el.getAttribute(a) || "";
            });
        });
    }
    function applyLang(next) {
        lang = next === "ar" ? "ar" : "en";
        var ar = lang === "ar";
        root.lang = lang;
        root.dir = ar ? "rtl" : "ltr";
        document.querySelectorAll("[data-ar]").forEach(function (el) { el.textContent = ar ? el.dataset.ar : el.dataset.en; });
        document.querySelectorAll("[data-ar-html]").forEach(function (el) { el.innerHTML = ar ? el.dataset.arHtml : el.dataset.enHtml; });
        ATTRS.forEach(function (a) {
            document.querySelectorAll("[data-ar-" + a + "]").forEach(function (el) {
                el.setAttribute(a, ar ? el.getAttribute("data-ar-" + a) : el.dataset[keyFor(a)]);
            });
        });
        store.set(lang);
        document.dispatchEvent(new CustomEvent("swifax:lang", { detail: lang }));
    }
    window.Swifax = { lang: function () { return lang; } };
    remember();
    if (store.get() === "ar") applyLang("ar");
    document.querySelectorAll(".lang-btn").forEach(function (btn) {
        btn.addEventListener("click", function () { applyLang(lang === "ar" ? "en" : "ar"); });
    });

    /* ---------- 2) Header ---------- */
    var header = document.getElementById("siteHeader");
    function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // sliding underline under the hovered / current link
    var nav = document.querySelector(".desk-nav");
    var indicator = nav && nav.querySelector(".nav-indicator");
    function moveIndicator(el) {
        if (!indicator) return;
        if (!el) { indicator.style.opacity = 0; return; }
        var n = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
        indicator.style.width = (r.width - 28) + "px";
        indicator.style.transform = "translateX(" + (r.left - n.left + 14) + "px)";
        indicator.style.opacity = 1;
    }
    function restingLink() { return nav && nav.querySelector('.nav-link[aria-current="page"], .nav-link[data-current]'); }
    if (nav) {
        nav.querySelectorAll(".nav-link").forEach(function (l) {
            l.addEventListener("mouseenter", function () { moveIndicator(l); });
            l.addEventListener("focus", function () { moveIndicator(l); });
        });
        nav.addEventListener("mouseleave", function () { if (!megaOpen) moveIndicator(restingLink()); });
        window.addEventListener("resize", function () { moveIndicator(restingLink()); });
        document.addEventListener("swifax:lang", function () { setTimeout(function () { moveIndicator(restingLink()); }, 30); });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { moveIndicator(restingLink()); });
        moveIndicator(restingLink());
    }

    // mega menu: opens on hover (desktop) or click, closes on Escape / outside / leaving
    var trigger = document.querySelector(".mega-trigger");
    var mega = document.getElementById("megaMenu");
    var megaOpen = false, closeTimer = null;
    function setMega(open) {
        if (!trigger || !mega) return;
        megaOpen = open;
        clearTimeout(closeTimer);
        mega.classList.toggle("open", open);
        trigger.setAttribute("aria-expanded", open);
        if (!open) moveIndicator(restingLink()); else moveIndicator(trigger);
    }
    if (trigger && mega) {
        trigger.addEventListener("click", function (e) { e.stopPropagation(); setMega(!megaOpen); });
        [trigger, mega].forEach(function (el) {
            el.addEventListener("mouseenter", function () { if (desktop.matches) { clearTimeout(closeTimer); setMega(true); } });
            el.addEventListener("mouseleave", function () { if (desktop.matches) closeTimer = setTimeout(function () { setMega(false); }, 180); });
        });
        document.addEventListener("click", function (e) { if (megaOpen && !mega.contains(e.target)) setMega(false); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape" && megaOpen) { setMega(false); trigger.focus(); } });
        mega.addEventListener("focusout", function (e) { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== trigger) setMega(false); });
    }

    // mobile drawer
    var drawer = document.getElementById("drawer");
    var menuBtn = document.querySelector(".menu-btn");
    var lastFocus = null;
    function focusables() { return drawer.querySelectorAll('a[href], button:not([tabindex="-1"])'); }
    function setDrawer(open) {
        if (!drawer) return;
        drawer.classList.toggle("open", open);
        document.body.classList.toggle("menu-open", open);
        menuBtn.setAttribute("aria-expanded", open);
        if (open) {
            lastFocus = document.activeElement;
            setTimeout(function () { var c = drawer.querySelector(".drawer-close"); if (c) c.focus(); }, 60);
        } else if (lastFocus) { lastFocus.focus(); }
        updateCta();
    }
    if (drawer && menuBtn) {
        menuBtn.addEventListener("click", function () { setDrawer(true); });
        drawer.querySelector(".drawer-close").addEventListener("click", function () { setDrawer(false); });
        drawer.querySelector(".drawer-backdrop").addEventListener("click", function () { setDrawer(false); });
        drawer.addEventListener("click", function (e) { var a = e.target.closest("a"); if (a) setDrawer(false); });
        document.addEventListener("keydown", function (e) {
            if (!drawer.classList.contains("open")) return;
            if (e.key === "Escape") { setDrawer(false); return; }
            if (e.key === "Tab") {   // keep focus inside the drawer
                var f = focusables(), first = f[0], last = f[f.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });
        desktop.addEventListener("change", function (m) { if (m.matches) setDrawer(false); });
    }

    /* ---------- 3) Hero slider (home) ---------- */
    var hero = document.querySelector(".hero");
    if (hero) {
        var slides = hero.querySelectorAll(".hero-slide");
        var tabs = hero.querySelectorAll(".hero-tab");
        var current = 0, timer = null, DURATION = 6000;
        hero.style.setProperty("--slide-ms", DURATION + "ms");
        var show = function (i) {
            current = (i + slides.length) % slides.length;
            slides.forEach(function (s, n) { s.classList.toggle("is-active", n === current); });
            tabs.forEach(function (t, n) {
                t.setAttribute("aria-selected", n === current);
                var bar = t.querySelector(".bar");
                if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
            });
        };
        var stop = function () { clearInterval(timer); };
        var play = function () { stop(); if (!reduceMotion) timer = setInterval(function () { show(current + 1); }, DURATION); };
        tabs.forEach(function (t, n) { t.addEventListener("click", function () { show(n); play(); }); });
        hero.addEventListener("mouseenter", function () { stop(); hero.classList.add("paused"); });
        hero.addEventListener("mouseleave", function () { hero.classList.remove("paused"); play(); });
        hero.addEventListener("focusin", function () { stop(); hero.classList.add("paused"); });
        show(0); play();
    }

    /* ---------- 4) Events ---------- */
    document.querySelectorAll(".event-photos").forEach(function (box) {
        var track = box.querySelector(".track");
        var count = box.querySelector(".count");
        var total = track.children.length;
        var idx = function () { return Math.round(Math.abs(track.scrollLeft) / track.clientWidth); };
        var update = function () { if (count) count.textContent = (idx() + 1) + " / " + total; };
        box.querySelectorAll(".nav").forEach(function (b) {
            b.addEventListener("click", function () {
                var next = Math.max(0, Math.min(total - 1, idx() + (b.classList.contains("next") ? 1 : -1)));
                track.scrollTo({ left: next * track.clientWidth * (root.dir === "rtl" ? -1 : 1), behavior: reduceMotion ? "auto" : "smooth" });
            });
        });
        track.addEventListener("scroll", function () { window.requestAnimationFrame(update); }, { passive: true });
        update();
    });
    var moreLabel = function (open) { return open ? (lang === "ar" ? "اقرأ أقل" : "Read less") : (lang === "ar" ? "اقرأ المزيد" : "Read more"); };
    document.querySelectorAll(".event-body .more").forEach(function (btn) {
        btn.addEventListener("click", function () {
            var open = btn.parentElement.querySelector(".text").classList.toggle("open");
            btn.setAttribute("aria-expanded", open);
            btn.textContent = moreLabel(open);
        });
    });
    document.addEventListener("swifax:lang", function () {
        document.querySelectorAll(".event-body .more").forEach(function (btn) { btn.textContent = moreLabel(btn.getAttribute("aria-expanded") === "true"); });
    });
    var scroller = document.querySelector(".events-scroller");
    document.querySelectorAll("[data-scroll]").forEach(function (b) {
        b.addEventListener("click", function () {
            if (!scroller) return;
            var dir = (b.dataset.scroll === "next" ? 1 : -1) * (root.dir === "rtl" ? -1 : 1);
            scroller.scrollBy({ left: dir * (scroller.firstElementChild.offsetWidth + 20), behavior: reduceMotion ? "auto" : "smooth" });
        });
    });

    /* ---------- 5) Motion ---------- */
    var io = "IntersectionObserver" in window;

    // reveal: groups of cards come in one after another, once
    var REVEAL = ".section-head, .supply, .brand-tile, .product, .card, .event-card, .timeline li, .steps li, .note-card, " +
                 ".retail-group, .certs, .story figure, .story > div, .benefit, .job, .gallery figure, .sponsor, .logo-strip .strip-title, .closing-grid > *";
    if (io && !reduceMotion) {
        root.classList.add("js-motion");
        var revealIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                en.target.classList.add("in");
                revealIO.unobserve(en.target);
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
        document.querySelectorAll(REVEAL).forEach(function (el) {
            var sibs = Array.prototype.filter.call(el.parentElement.children, function (c) { return c.matches(REVEAL); });
            el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 70 + "ms");
            el.setAttribute("data-reveal", "");
            revealIO.observe(el);
        });
        // drips grow out of each dark section as it scrolls in
        var dripIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("drip-in"); dripIO.unobserve(en.target); } });
        }, { threshold: 0.35 });
        document.querySelectorAll(".has-drip").forEach(function (s) { s.classList.add("drip-ready"); dripIO.observe(s); });
    }

    // counters: "40+ years" counts up from 0 the first time it is seen
    function countUp(el) {
        var final = el.textContent, m = final.match(/\d+/);
        if (!m) return;
        var target = parseInt(m[0], 10), start = null, dur = 1400;
        function step(t) {
            if (start === null) start = t;
            var p = Math.min(1, (t - start) / dur), eased = 1 - Math.pow(1 - p, 3);
            el.textContent = final.replace(m[0], String(Math.round(target * eased)));
            if (p < 1) requestAnimationFrame(step); else el.textContent = (lang === "ar" ? el.dataset.ar : el.dataset.en) || final;
        }
        requestAnimationFrame(step);
    }
    var counters = document.querySelectorAll("[data-count]");
    if (counters.length && io && !reduceMotion) {
        var countIO = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); countIO.unobserve(en.target); } });
        }, { threshold: 0.6 });
        counters.forEach(function (c) { countIO.observe(c); });
    }

    // countdown to the next show
    document.querySelectorAll("[data-countdown]").forEach(function (box) {
        var target = new Date(box.getAttribute("data-countdown")).getTime();
        var out = { d: box.querySelector("[data-unit=d]"), h: box.querySelector("[data-unit=h]"), m: box.querySelector("[data-unit=m]") };
        function tick() {
            var diff = Math.max(0, target - Date.now());
            var d = Math.floor(diff / 864e5), h = Math.floor(diff % 864e5 / 36e5), m = Math.floor(diff % 36e5 / 6e4);
            if (out.d) out.d.textContent = d;
            if (out.h) out.h.textContent = String(h).padStart(2, "0");
            if (out.m) out.m.textContent = String(m).padStart(2, "0");
            if (diff === 0) box.hidden = true;
        }
        tick(); setInterval(tick, 30000);
    });

    /* ---------- 6) Mobile WhatsApp bar ----------
       Shows after the first screen, hides while the contact section
       (which has its own buttons) or the menu is on screen. */
    var cta = document.querySelector(".mobile-cta");
    var contact = document.getElementById("contact");
    var contactVisible = false;
    function updateCta() {
        if (!cta) return;
        var show = window.scrollY > window.innerHeight * 0.5 && !contactVisible && !document.body.classList.contains("menu-open");
        cta.classList.toggle("show", show);
    }
    if (cta) {
        if (contact && io) new IntersectionObserver(function (e) { contactVisible = e[0].isIntersecting; updateCta(); }).observe(contact);
        window.addEventListener("scroll", updateCta, { passive: true });
        updateCta();
    }


    /* ---------- 7) v3 motion ---------- */
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var motionOK = !reduceMotion;

    // scroll progress (header line + back-to-top ring)
    var toTop = document.createElement("button");
    toTop.className = "to-top"; toTop.type = "button";
    toTop.setAttribute("aria-label", "Back to top"); toTop.setAttribute("data-ar-aria-label", "ارجع لأول الصفحة");
    toTop.innerHTML = '<svg class="ring" viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="24"/></svg><svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg>';
    document.body.appendChild(toTop);
    toTop.dataset.enAriaLabel = "Back to top";
    if (lang === "ar") toTop.setAttribute("aria-label", "ارجع لأول الصفحة");
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: motionOK ? "smooth" : "auto" }); });
    var timeline = document.querySelector(".timeline");
    var tlItems = timeline ? timeline.querySelectorAll("li") : [];
    var parallax = motionOK ? document.querySelectorAll("[data-parallax]") : [];
    var ticking = false;
    function onFrame() {
        ticking = false;
        var max = document.documentElement.scrollHeight - innerHeight;
        var p = max > 0 ? Math.min(1, scrollY / max) : 0;
        root.style.setProperty("--p", p.toFixed(4));
        toTop.classList.toggle("show", scrollY > innerHeight * 1.2);
        if (timeline) {
            var r = timeline.getBoundingClientRect();
            var vertical = innerWidth <= 860;
            var t = vertical ? (innerHeight * .7 - r.top) / r.height : (innerHeight * .85 - r.top) / (innerHeight * .5);
            t = Math.max(0, Math.min(1, t));
            timeline.style.setProperty("--tl", t.toFixed(3));
            tlItems.forEach(function (li, n) { li.classList.toggle("reached", t >= (vertical ? n / tlItems.length : n / (tlItems.length - 1)) - .001); });
        }
        parallax.forEach(function (el) {
            var b = el.parentElement.getBoundingClientRect();
            if (b.bottom < 0 || b.top > innerHeight) return;
            var k = parseFloat(el.dataset.parallax) || .08;
            el.style.transform = "translate3d(0," + ((b.top + b.height / 2 - innerHeight / 2) * -k).toFixed(1) + "px,0) scale(1.08)";
        });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }, { passive: true });
    window.addEventListener("resize", onFrame);
    onFrame();

    // hero headline: words rise in one after another (first load only)
    var h1 = motionOK && document.querySelector(".hero h1");
    if (h1) {
        var words = h1.textContent.trim().split(/\s+/);
        h1.setAttribute("aria-label", h1.textContent.trim());
        h1.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>'; }).join(" ");
        document.addEventListener("swifax:lang", function () { h1.removeAttribute("aria-label"); }, { once: true });
    }

    // 3D tilt + glare on brand tiles and product photos (mouse only)
    if (motionOK && finePointer) {
        document.querySelectorAll(".brand-tile, .sponsor-photo, .product-media, .story figure").forEach(function (el) {
            el.setAttribute("data-tilt", "");
            var max = el.classList.contains("brand-tile") ? 7 : 5;
            if (el.classList.contains("brand-tile")) { var g = document.createElement("span"); g.className = "glare"; el.appendChild(g); }
            el.addEventListener("pointermove", function (e) {
                var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
                el.classList.add("tilting");
                el.style.transform = "perspective(900px) rotateX(" + ((.5 - y) * max).toFixed(2) + "deg) rotateY(" + ((x - .5) * max).toFixed(2) + "deg) translateY(-4px)";
                el.style.setProperty("--gx", (x * 100) + "%"); el.style.setProperty("--gy", (y * 100) + "%");
            });
            el.addEventListener("pointerleave", function () { el.classList.remove("tilting"); el.style.transform = ""; });
        });
        // light that follows the pointer on the Caféx banner
        var sp = document.querySelector(".sponsor");
        if (sp) sp.addEventListener("pointermove", function (e) {
            var r = sp.getBoundingClientRect();
            sp.style.setProperty("--mx", (e.clientX - r.left) + "px"); sp.style.setProperty("--my", (e.clientY - r.top) + "px");
        });
    }

    // images fade in once loaded
    if (motionOK) {
        document.querySelectorAll("main img[loading=lazy]").forEach(function (img) {
            if (img.complete && img.naturalWidth) return;
            img.classList.add("fade");
            img.addEventListener("load", function () { img.classList.add("loaded"); }, { once: true });
            img.addEventListener("error", function () { img.classList.add("loaded"); }, { once: true });
        });
    }

    // soft fade between pages
    if (motionOK) {
        var veil = document.createElement("div");
        veil.className = "page-veil"; veil.innerHTML = '<img src="img/logo.png" alt="">';
        document.body.appendChild(veil);
        document.addEventListener("click", function (e) {
            var a = e.target.closest("a[href]");
            if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.hasAttribute("download")) return;
            var url = new URL(a.href, location.href);
            if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
            if (/\.(pdf|webp|png|jpg)$/i.test(url.pathname)) return;
            e.preventDefault();
            veil.classList.add("on");
            setTimeout(function () { location.href = url.href; }, 280);
        });
        window.addEventListener("pageshow", function () { veil.classList.remove("on"); });
    }

    document.querySelectorAll(".year").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
