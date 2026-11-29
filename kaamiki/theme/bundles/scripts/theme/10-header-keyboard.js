    function initHeaderHeight() {
        const header = document.querySelector('.km-header');
        if (!header) return;
        const fit = () => root.style.setProperty(
            '--km-header-height',
            `${headerHeight()}px`,
        );
        fit();
        new ResizeObserver(rafThrottle(fit)).observe(header);
    }
    function initKeyboardModality() {
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Tab'
                || event.key?.startsWith('Arrow')) {
                root.setAttribute('data-km-keyboard', '');
            }
        }, true);
        onPage(
            document,
            'pointerdown',
            () => root.removeAttribute('data-km-keyboard'),
            true,
        );
    }

