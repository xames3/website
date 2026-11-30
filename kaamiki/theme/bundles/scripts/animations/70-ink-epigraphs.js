    function initInkReveal() {
        ['km-sharpie', 'km-pencil'].forEach((block) => {
            onVisible(
                document.querySelectorAll(`.${block}`),
                (element) => element.classList.add(`${block}--visible`),
                { threshold: 0.1 },
            );
        });
    }

    function initEpigraphs() {
        onVisible(
            document.querySelectorAll('.km-epigraph'),
            (quote) => quote.classList.add('km-epigraph--visible'),
            { rootMargin: '0px 0px -15% 0px' },
        );
    }
