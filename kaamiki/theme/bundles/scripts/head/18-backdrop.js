(function() {
    const SHOWN_MS = 7000;
    const FADE_MS = 1200;
    const ENTER_MS = 700;
    const EASE = 'cubic-bezier(0.42, 0, 0.58, 1)';
    const ZOOM = [{ scale: '0.9' }, { scale: '1' }];

    function timing(byline) {
        const { ms } = window.Kaamiki.body;
        const pace = ENTER_MS / (ms(byline, '--km-motion-enter') || ENTER_MS);
        return {
            shown: (Number(byline.dataset.kmInterval) || SHOWN_MS) / pace,
            fade: FADE_MS / pace,
        };
    }

    function zoom(picture, duration, id = '') {
        return picture.animate(ZOOM, {
            duration,
            easing: 'linear',
            fill: 'both',
            id,
        });
    }

    function edge(box) {
        const found = document.createElement('div');
        found.className = 'km-backdrop__edge km-backdrop__edge--sharp';
        box.append(found);
        return found;
    }

    function measure(box, byline, main) {
        const group = byline.querySelector('.km-byline__meta-group');
        const tops = [...(group?.children || [])]
            .filter((item) => !item.matches('.km-byline__separator'))
            .map((item) => item.getBoundingClientRect())
            .filter((found) => found.height)
            .map((found) => found.top);
        const top = tops.length
            ? Math.min(...tops)
            : byline.getBoundingClientRect().top;
        const height = top - main.getBoundingClientRect().top - box.offsetTop;
        box.style.height = `${Math.max(0, height)}px`;
    }

    function layer(into, url) {
        const found = into.querySelectorAll('.km-backdrop__picture');
        [...found].slice(0, -1).forEach((each) => each.remove());
        const picture = document.createElement('div');
        picture.className = 'km-backdrop__picture';
        picture.style.backgroundImage = `url("${url}")`;
        into.append(picture);
        return picture;
    }

    function build(byline, main) {
        const box = document.createElement('div');
        box.className = 'km-backdrop';
        box.setAttribute('aria-hidden', 'true');
        const edge = document.createElement('div');
        edge.className = 'km-backdrop__edge';
        box.append(edge);
        main.classList.add('km-layout__content--backdrop');
        main.append(box);
        measure(box, byline, main);
        return box;
    }

    function soft(box) {
        return box.querySelector(
            '.km-backdrop__edge:not(.km-backdrop__edge--sharp)',
        );
    }

    window.Kaamiki = {
        ...window.Kaamiki,
        backdrop: {
            EASE,
            build,
            measure,
            layer,
            soft,
            edge,
            timing,
            zoom,
        },
    };
})();
