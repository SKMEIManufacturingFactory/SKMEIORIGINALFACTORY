/* SKMEI shared helpers — used by products.html / product.html / index.html */
(function () {
    var C = window.SKMEI || { groups: [], labels: {}, products: [] };
    var WA = "8618022868694";
    var STRAP = {
        ss: "Stainless Steel Strap",
        leather: "Leather Strap",
        silicone: "Silicone Strap",
        nylon: "Nylon Strap",
        pu: "PU Strap"
    };
    var MF = {
        barometer: "Barometer",
        compass: "Compass",
        pedometer: "Pedometer",
        solar: "Solar",
        thermometer: "Thermometer"
    };

    var byModel = {};
    C.products.forEach(function (p) { byModel[p.m] = p; });
    var byKey = {};
    C.groups.forEach(function (g) { byKey[g.key] = g; });

    function catLabel(key) { return C.labels[key] || key; }

    // 型号归一化：允许 "BOXMA2" 与 "SKMEI BOXMA2" 两种写法互相命中
    function resolveModel(name) {
        if (!name) return null;
        var n = String(name).trim();
        if (byModel[n]) return byModel[n];
        var alt = /^skmei\s+/i.test(n) ? n.replace(/^skmei\s+/i, "") : "SKMEI " + n;
        if (byModel[alt]) return byModel[alt];
        var lower = alt.toLowerCase();
        for (var k in byModel) {
            if (k.toLowerCase() === lower) return byModel[k];
        }
        return null;
    }

    // resolve the top-level group key for any category key (parent or child)
    function groupKeyOf(cat) {
        for (var i = 0; i < C.groups.length; i++) {
            var g = C.groups[i];
            if (g.key === cat) return g.key;
            for (var j = 0; j < g.children.length; j++) {
                if (g.children[j].key === cat) return g.key;
            }
        }
        return cat;
    }

    function strapOf(p) {
        if (!p) return "";
        var cat = p.c || "";
        if (cat === "stainless") return "Stainless Steel Strap";
        var last = cat.split("-").pop();
        return STRAP[last] || "";
    }

    // strap category → material name (used when the parameter sheet hasn't been parsed yet)
    var BAND_MATERIAL = {
        ss: "Stainless steel",
        leather: "Leather",
        silicone: "Silicone",
        pu: "PU",
        nylon: "Nylon"
    };

    function bandMaterialOf(p) {
        if (!p) return "";
        var cat = p.c || "";
        if (cat === "stainless") return "Stainless steel";
        return BAND_MATERIAL[cat.split("-").pop()] || "";
    }

    function movementOf(p) {
        if (!p) return "";
        var cat = p.c || "";
        if (cat.indexOf("quartz") !== -1) return "Quartz";
        if (cat.indexOf("dual-movement") === 0) return "Analog Sport";
        if (cat.indexOf("multi-function") === 0) return "Multi-function";
        if (cat.indexOf("digital") === 0) return "Digital";
        if (cat === "Mechanical") return "Mechanical";
        if (cat === "kids") return "Quartz";
        return "";
    }

    function modelNumber(m) {
        var n = parseInt(String(m).replace(/\D/g, ""), 10);
        return isNaN(n) ? 0 : n;
    }

    function waLink(model, pageUrl) {
        var text = "Hello SKMEI, I am interested in " + model +
            ". Please send me the price, MOQ (in-stock / custom) and available colors.";
        if (pageUrl) text += " " + pageUrl;
        return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
    }

    function sortList(list, mode) {
        var arr = list.slice();
        if (mode === "model-asc" || mode === "model-desc") {
            var dir = mode === "model-asc" ? 1 : -1;
            return arr.sort(function (a, b) {
                var na = modelNumber(a.m), nb = modelNumber(b.m);
                if (na !== nb) return (na - nb) * dir;
                return String(a.m).localeCompare(String(b.m)) * dir;
            });
        }
        // newest first: added date desc, then original catalogue order
        return arr.sort(function (a, b) {
            if (a.d === b.d) return (a.n - b.n);
            return a.d < b.d ? 1 : -1;
        });
    }

    function isNew(p) {
        return (p.d || "") >= "2026-11-15";
    }

    function cardHtml(p, opts) {
        opts = opts || {};
        var href = "product.html?model=" + encodeURIComponent(p.m);
        var strap = strapOf(p);
        var move = movementOf(p);
        var tags = [];
        if (p.c === "Box") tags.push('<span class="tag">Packaging</span>');
        if (strap) tags.push('<span class="tag">' + strap + "</span>");
        if (move) tags.push('<span class="tag">' + move + "</span>");
        if (isNew(p) && !opts.noNew) tags.push('<span class="tag" style="border-color:rgba(201,162,39,.5);color:#E4C77B">New</span>');
        var alt = [p.m, strap, move, "SKMEI watch"].filter(Boolean).join(" ");
        return '' +
            '<article class="card">' +
            '<a class="card-media" href="' + href + '" aria-label="' + p.m + ' details">' +
            '<img loading="lazy" decoding="async" src="' + p.i[0] + '" alt="' + alt + ' — front view" width="750" height="800">' +
            (p.i.length > 1 ? '<span class="card-idx">' + p.i.length + " views</span>" : "") +
            "</a>" +
            '<div class="card-body">' +
            '<a class="card-model" href="' + href + '">' + p.m + "</a>" +
            (tags.length ? '<div class="card-meta">' + tags.join("") + "</div>" : "") +
            '<div class="card-actions">' +
            '<a class="btn btn-ghost btn-sm" href="' + href + '">View specs</a>' +
            '<button class="btn btn-gold btn-sm" type="button" data-inquire="' + p.m + '">Ask price</button>' +
            "</div></div></article>";
    }

    function bindInquire(scope) {
        (scope || document).addEventListener("click", function (e) {
            var btn = e.target.closest("[data-inquire]");
            if (!btn) return;
            e.preventDefault();
            e.stopPropagation();
            var model = btn.getAttribute("data-inquire");
            window.open(waLink(model), "_blank", "noopener");
        });
    }

    function initHeader() {
        var toggle = document.querySelector(".nav-toggle");
        var nav = document.querySelector(".nav");
        if (toggle && nav) {
            var setNav = function (open) {
                nav.classList.toggle("open", open);
                toggle.setAttribute("aria-expanded", open ? "true" : "false");
                toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
            };
            toggle.addEventListener("click", function () {
                setNav(!nav.classList.contains("open"));
            });
            nav.addEventListener("click", function (e) {
                if (e.target.closest("a")) setNav(false);
            });
            document.addEventListener("keydown", function (e) {
                if (e.key === "Escape" && nav.classList.contains("open")) setNav(false);
            });
        }
        document.querySelectorAll("[data-year]").forEach(function (el) {
            el.textContent = new Date().getFullYear();
        });
    }

    function crumbs(parts) {
        return '<nav class="crumbs wrap" aria-label="Breadcrumb">' + parts.map(function (p, i) {
            if (i === parts.length - 1 || !p.href) return "<span>" + p.label + "</span>";
            return '<a href="' + p.href + '">' + p.label + "</a><span class=\"sep\">/</span>";
        }).join("") + "</nav>";
    }

    window.SKMEIUtil = {
        data: C,
        byModel: function (m) { return byModel[m] || null; },
        resolveModel: resolveModel,
        groupOf: function (key) { return byKey[key] || null; },
        groupKeyOf: groupKeyOf,
        catLabel: catLabel,
        strapOf: strapOf,
        bandMaterialOf: bandMaterialOf,
        movementOf: movementOf,
        waLink: waLink,
        sortList: sortList,
        isNew: isNew,
        cardHtml: cardHtml,
        bindInquire: bindInquire,
        initHeader: initHeader,
        crumbs: crumbs
    };

    document.addEventListener("DOMContentLoaded", function () {
        initHeader();
        bindInquire(document);
    });
})();
