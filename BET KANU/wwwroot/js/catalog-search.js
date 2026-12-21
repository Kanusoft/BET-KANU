(function () {
    "use strict";

    function initCatalogSearch(root) {
        var input = root.querySelector("[data-bk-search-input]");
        var clearBtn = root.querySelector("[data-bk-search-clear]");
        var resetBtn = root.querySelector("[data-bk-search-reset]");
        var countEl = root.querySelector("[data-bk-results-count]");
        var emptyEl = root.querySelector("[data-bk-no-results]");
        var tabs = Array.prototype.slice.call(root.querySelectorAll("[data-bk-category-tab]"));
        var items = Array.prototype.slice.call(root.querySelectorAll("[data-bk-item]"));

        if (!input) {
            return;
        }

        var singular = root.getAttribute("data-label-singular") || "item";
        var plural = root.getAttribute("data-label-plural") || "items";
        var activeCategory = "all";

        // Pre-compute normalized search text for fast live filtering
        var indexedItems = items.map(function (el) {
            var rawText = (el.getAttribute("data-search") || "") + " " + (el.textContent || "");
            return {
                el: el,
                category: (el.getAttribute("data-category") || "").toLowerCase(),
                searchText: rawText.toLowerCase().replace(/\s+/g, " ").trim()
            };
        });

        function applyFilter() {
            var rawQuery = (input.value || "").trim();
            var normalizedQuery = rawQuery.toLowerCase();
            var tokens = normalizedQuery ? normalizedQuery.split(/\s+/) : [];

            if (clearBtn) {
                clearBtn.style.display = rawQuery.length > 0 ? "block" : "none";
            }

            var totalInScope = 0;
            var matchedCount = 0;

            indexedItems.forEach(function (entry) {
                var matchesCategory = activeCategory === "all" || entry.category === activeCategory;
                if (matchesCategory) {
                    totalInScope++;
                }

                var matchesSearch = true;
                for (var i = 0; i < tokens.length; i++) {
                    if (entry.searchText.indexOf(tokens[i]) === -1) {
                        matchesSearch = false;
                        break;
                    }
                }

                var visible = matchesCategory && matchesSearch;
                entry.el.classList.toggle("bk-search-hidden", !visible);
                if (visible) {
                    matchedCount++;
                }
            });

            if (countEl) {
                var label = matchedCount === 1 ? singular : plural;
                if (tokens.length > 0) {
                    countEl.textContent = "Showing " + matchedCount + " of " + totalInScope + " " + (totalInScope === 1 ? singular : plural);
                } else {
                    countEl.textContent = matchedCount + " " + label;
                }
            }

            if (emptyEl) {
                var showEmpty = indexedItems.length > 0 && matchedCount === 0;
                emptyEl.style.display = showEmpty ? "block" : "none";
            }
        }

        function setCategory(cat) {
            activeCategory = (cat || "all").toLowerCase();
            tabs.forEach(function (tab) {
                var tabCat = (tab.getAttribute("data-bk-category-tab") || "all").toLowerCase();
                var isActive = tabCat === activeCategory;
                tab.classList.toggle("active", isActive);
                tab.setAttribute("aria-selected", isActive ? "true" : "false");
            });
            applyFilter();
        }

        input.addEventListener("input", applyFilter);

        input.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && input.value) {
                input.value = "";
                applyFilter();
            }
        });

        if (clearBtn) {
            clearBtn.addEventListener("click", function () {
                input.value = "";
                applyFilter();
                input.focus();
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener("click", function () {
                input.value = "";
                setCategory("all");
                input.focus();
            });
        }

        tabs.forEach(function (tab) {
            tab.addEventListener("click", function () {
                setCategory(tab.getAttribute("data-bk-category-tab"));
            });
        });

        // Support optional initial URL query parameters (?q=... or ?search=..., ?category=...)
        try {
            var params = new URLSearchParams(window.location.search);
            var initialQuery = params.get("q") || params.get("search");
            var initialCategory = params.get("category");
            if (initialQuery) {
                input.value = initialQuery;
            }
            if (initialCategory && tabs.length > 0) {
                var targetCat = initialCategory.toLowerCase();
                var hasMatchingTab = tabs.some(function (t) {
                    return (t.getAttribute("data-bk-category-tab") || "").toLowerCase() === targetCat;
                });
                if (hasMatchingTab) {
                    activeCategory = targetCat;
                    tabs.forEach(function (tab) {
                        var isActive = (tab.getAttribute("data-bk-category-tab") || "").toLowerCase() === activeCategory;
                        tab.classList.toggle("active", isActive);
                        tab.setAttribute("aria-selected", isActive ? "true" : "false");
                    });
                }
            }
        } catch (err) {
            // Ignore URLSearchParams errors on older browsers
        }

        applyFilter();
    }

    document.addEventListener("DOMContentLoaded", function () {
        var roots = document.querySelectorAll("[data-bk-catalog]");
        Array.prototype.forEach.call(roots, initCatalogSearch);
    });
})();
