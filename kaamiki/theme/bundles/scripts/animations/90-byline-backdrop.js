    function shuffle(list) {
        for (let i = list.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
        }
        return list;
    }

    const backdropPictures = new Map();

    function decodeBackdrop(url) {
        if (!backdropPictures.has(url)) {
            const picture = new Image();
            picture.src = url;
            backdropPictures.set(url, picture.decode().catch(() => {}));
        }
        return backdropPictures.get(url);
    }

    function backdropEdge(byline, main) {
        const group = byline.querySelector('.km-byline__meta-group');
        const tops = [...(group?.children || [])]
            .filter((item) => !item.matches('.km-byline__separator'))
            .map((item) => item.getBoundingClientRect())
            .filter((box) => box.height)
            .map((box) => box.top);
        const top = tops.length
            ? Math.min(...tops)
            : byline.getBoundingClientRect().top;
        return top - main.getBoundingClientRect().top;
    }

    function backdropLayer(box, url) {
        const layers = box.querySelectorAll('.km-backdrop__picture');
        [...layers].slice(0, -1).forEach((layer) => layer.remove());
        const layer = document.createElement('div');
        layer.className = 'km-backdrop__picture';
        layer.style.backgroundImage = `url("${url}")`;
        box.append(layer);
        return layer;
    }

    function initBylineBackdrop() {
        const byline = document.querySelector('.km-byline[data-km-backdrop]');
        const main = document.querySelector('.km-layout__content');
        if (!byline || !main) return;
        const [first, ...rest] = byline.dataset.kmBackdrop.trim().split(/\s+/)
            .filter(Boolean);
        const urls = first ? [first, ...shuffle(rest)] : [];
        if (!urls.length) return;
        const still = prefersStill(byline);
        const every = engine.paced(
            Number(byline.dataset.kmInterval) || BACKDROP_INTERVAL_MS,
            byline,
        );
        const fade = engine.paced(BACKDROP_FADE_MS, byline);

        const show = (box, url) => {
            const layer = backdropLayer(box, url);
            if (still) {
                layer.classList.add('km-backdrop__picture--still');
                return;
            }
            const last = layer.previousElementSibling;
            const crossing = {
                duration: fade,
                easing: BACKDROP_EASE,
                fill: 'forwards',
            };
            layer.animate(BACKDROP_ZOOM, {
                duration: every + fade,
                easing: BACKDROP_EASE,
                fill: 'forwards',
            });
            layer.animate(BACKDROP_FADE, crossing);
            last?.animate([...BACKDROP_FADE].reverse(), crossing)
                .finished.then(() => last.remove(), () => {});
        };

        engine.calm(() => decodeBackdrop(urls[0]).then(() => {
            const box = document.createElement('div');
            box.className = 'km-backdrop';
            box.setAttribute('aria-hidden', 'true');
            main.classList.add('km-layout__content--backdrop');
            main.append(box);
            const measure = () => {
                const height = backdropEdge(byline, main) - box.offsetTop;
                box.style.height = `${Math.max(0, height)}px`;
            };
            measure();
            new ResizeObserver(rafThrottle(measure)).observe(main);
            show(box, urls[0]);
            if (still || urls.length < 2) return;

            let index = 0;
            let busy = false;
            decodeBackdrop(urls[1]);
            setInterval(async () => {
                if (busy) return;
                busy = true;
                index = (index + 1) % urls.length;
                await decodeBackdrop(urls[index]);
                show(box, urls[index]);
                decodeBackdrop(urls[(index + 1) % urls.length]);
                busy = false;
            }, every);
        }));
    }

