    const {
        initShowMore,
        initAccordions,
        initSearchHighlights,
        initRepositoryWidgets,
        initTickers,
        initTurns,
        initInkReveal,
        initEpigraphs,
        initPageReveal,
        initBylineBackdrop,
        initNotFound,
    } = window.Kaamiki;
    Object.freeze(window.Kaamiki);
    const start = (inits) => {
        for (const init of inits) {
            try {
                init();
            } catch (error) {
                console.error(error);
            }
        }
    };
    start([
        initHeaderHeight,
        initKeyboardModality,
        initColourModes,
        initLogoInvert,
        initNavFit,
        initSidebar,
        initScrollTop,
        initTabSets,
        initCarousels,
        initShowMore,
        initHeaderSearch,
        initAnchorScrolling,
        initFocusInView,
        initCopyUrl,
        initPrefetch,
        initHeaderLinks,
        initFuzzyBlur,
        initImageZoom,
        initPixelatedBlur,
        initTouchReveal,
        initImageEnlarge,
        initHeaderNavDropdowns,
        initAccordions,
        initHighlightedLines,
        initCodeCopy,
        initScrollFades,
        initBreadcrumbs,
        initBylineFit,
        initColumnFit,
        initYouTubeBlocks,
        initYouTubeFacades,
        initVideoFlags,
        initVideoAutoplay,
        initRepositoryWidgets,
        initTickers,
        initTurns,
        initInkReveal,
        initEpigraphs,
        initSearchHighlights,
        initBylineBackdrop,
        initNotFound,
    ]);
    engine.calm(() => start([initScrollable]));
    start([initPageReveal]);
})();
