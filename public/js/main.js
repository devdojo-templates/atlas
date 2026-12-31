(function () {
    'use strict';

    // Lifecycle: the header, atmosphere and menu bind once — they persist
    // across instant (in-place) navigations. Everything inside <main> is
    // set up in setUp(root): once on load, and again for each new <main>
    // on `instant:navigated`, after tearing down what the old one owned.

    var root = document.documentElement;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Scripting opts in to motion. Until this line runs, every animated
    // element is in its finished, visible state — so a failed script can
    // never leave the page blank.
    if (!reduced) {
        root.classList.add('js-motion');
    }

    /* ---------------------------------------------------------------
       The header frosts once the page slides beneath it.
       This is legibility rather than decoration, so it runs whatever
       the motion preference — only the transition is cosmetic.
       --------------------------------------------------------------- */
    var header = document.querySelector('[data-header]');
    // Sections dark enough that a pale frosted bar would read as a grey
    // slab sitting on them — the closing panel, on every page. They live
    // inside <main>, so setUp refreshes the list per page.
    var invertZones = [];
    var frost = function () {};

    if (header) {
        var stuck = null;
        var inverted = null;
        var headerTicking = false;

        frost = function () {
            var next = window.scrollY > 8;
            if (next !== stuck) {
                stuck = next;
                header.classList.toggle('is-stuck', next);
            }

            // Only the band the bar actually occupies matters, not the
            // whole viewport — the panel is dark long before it reaches
            // the top of the page.
            var band = header.getBoundingClientRect().bottom;
            var over = false;

            invertZones.forEach(function (zone) {
                var box = zone.getBoundingClientRect();
                if (box.top < band && box.bottom > 0) over = true;
            });

            if (over !== inverted) {
                inverted = over;
                header.classList.toggle('is-inverted', over);
            }

            headerTicking = false;
        };

        var scheduleFrost = function () {
            if (headerTicking) return;
            headerTicking = true;
            window.requestAnimationFrame(frost);
        };

        window.addEventListener('scroll', scheduleFrost, { passive: true });
        // The bar changes height at md, and the panel moves when the page
        // reflows, so the overlap has to be remeasured.
        window.addEventListener('resize', scheduleFrost, { passive: true });
    }

    /* ---------------------------------------------------------------
       The atmosphere drifts a little slower than the page.
       A shallow parallax only — enough to feel like depth, never
       enough to notice as an effect.
       --------------------------------------------------------------- */
    var sky = document.querySelector('[data-atmosphere]');

    if (sky && !reduced) {
        var ticking = false;

        var place = function () {
            var offset = Math.min(window.scrollY, 700) * 0.18;
            sky.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
            ticking = false;
        };

        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(place);
        }, { passive: true });

        place();
    }

    /* ---------------------------------------------------------------
       Mobile menu: close on outside click and on Escape
       --------------------------------------------------------------- */
    var menus = document.querySelectorAll('[data-mobile-menu]');

    var closeMenus = function () {
        menus.forEach(function (menu) { menu.open = false; });
    };

    if (menus.length) {
        document.addEventListener('click', function (event) {
            menus.forEach(function (menu) {
                if (menu.open && !menu.contains(event.target)) {
                    menu.open = false;
                }
            });
        });

        document.addEventListener('keydown', function (event) {
            if (event.key !== 'Escape') return;
            closeMenus();
        });
    }

    /* ---------------------------------------------------------------
       Page content: everything that lives inside <main>
       --------------------------------------------------------------- */
    var revealObserver = null;
    var countObserver = null;
    var countFrames = [];

    var tearDown = function () {
        if (revealObserver) revealObserver.disconnect();
        if (countObserver) countObserver.disconnect();
        revealObserver = null;
        countObserver = null;
        countFrames.forEach(function (id) { window.cancelAnimationFrame(id); });
        countFrames = [];
    };

    var setUp = function (scope) {
        tearDown();

        /* Scroll reveals */
        var revealables = scope.querySelectorAll('.reveal');

        if (!reduced && 'IntersectionObserver' in window) {
            revealObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                });
            }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

            revealables.forEach(function (el) { revealObserver.observe(el); });
        } else {
            revealables.forEach(function (el) { el.classList.add('is-visible'); });
        }

        /* Statistics count up once, on entry */
        var counters = scope.querySelectorAll('[data-count-to]');

        if (!reduced && counters.length && 'IntersectionObserver' in window) {
            var run = function (el) {
                var target = parseFloat(el.getAttribute('data-count-to'));
                if (isNaN(target)) return;

                var suffix = el.getAttribute('data-count-suffix') || '';
                var duration = 1100;
                var started = null;
                var frame = null;

                var step = function (now) {
                    if (started === null) started = now;
                    var progress = Math.min((now - started) / duration, 1);
                    // Exponential ease-out, so it arrives rather than stops.
                    var eased = 1 - Math.pow(1 - progress, 3);
                    el.textContent = Math.round(target * eased) + suffix;

                    var index = countFrames.indexOf(frame);
                    if (index !== -1) countFrames.splice(index, 1);

                    if (progress < 1) {
                        frame = window.requestAnimationFrame(step);
                        countFrames.push(frame);
                    }
                };

                frame = window.requestAnimationFrame(step);
                countFrames.push(frame);
            };

            countObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    if (entry.target.getAttribute('data-count-up') !== '1') {
                        countObserver.unobserve(entry.target);
                        return;
                    }
                    run(entry.target);
                    countObserver.unobserve(entry.target);
                });
            }, { threshold: 0.6 });

            counters.forEach(function (el) { countObserver.observe(el); });
        }

        /* The header's dark zones belong to this page's <main> */
        invertZones = Array.prototype.slice.call(scope.querySelectorAll('[data-invert-header]'));
        frost();
    };

    setUp(document);

    document.addEventListener('instant:navigated', function (event) {
        closeMenus();
        setUp(event.detail.main);
    });
})();
