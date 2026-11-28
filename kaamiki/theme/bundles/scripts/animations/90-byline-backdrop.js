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
            const decoded = picture.decode().catch(() => {}).then(() => {
                decoded.done = true;
            });
            backdropPictures.set(url, decoded);
        }
        return backdropPictures.get(url);
    }

    let backdropPlan = null;

    function planBackdrop() {
        if (backdropPlan) return backdropPlan;
        const byline = document.querySelector('.km-byline[data-km-backdrop]');
        const main = document.querySelector('.km-layout__content');
        const [first, ...rest] = (byline?.dataset.kmBackdrop ?? '').trim()
            .split(/\s+/).filter(Boolean);
        if (!main || !first) return null;
        backdropPlan = {
            byline,
            main,
            urls: [first, ...shuffle(rest)],
            still: prefersStill(byline),
            every: engine.paced(
                Number(byline.dataset.kmInterval) || BACKDROP_INTERVAL_MS,
                byline,
            ),
            fade: engine.paced(BACKDROP_FADE_MS, byline),
            begun: false,
        };
        return backdropPlan;
    }

    function backdropReady() {
        const plan = planBackdrop();
        return plan ? decodeBackdrop(plan.urls[0]) : Promise.resolve();
    }

    function showBackdrop(plan, box, url) {
        const { backdrop } = window.Kaamiki;
        const layer = backdrop.layer(backdrop.soft(box), url);
        const last = layer.previousElementSibling;
        const crossing = {
            duration: plan.fade,
            easing: BACKDROP_EASE,
            fill: 'forwards',
        };
        layer.animate(BACKDROP_ZOOM, {
            duration: plan.every + plan.fade,
            easing: BACKDROP_EASE,
            fill: 'forwards',
        });
        layer.animate(BACKDROP_FADE, crossing);
        last?.animate([...BACKDROP_FADE].reverse(), crossing)
            .finished.then(() => last.remove(), () => {});
    }

    function cycleBackdrop(plan, box) {
        const { backdrop } = window.Kaamiki;
        new ResizeObserver(rafThrottle(
            () => backdrop.measure(box, plan.byline, plan.main),
        )).observe(plan.main);
        const { urls } = plan;
        if (plan.still || urls.length < 2) return;
        let index = 0;
        let busy = false;
        decodeBackdrop(urls[1]);
        setInterval(async () => {
            if (busy) return;
            busy = true;
            index = (index + 1) % urls.length;
            await decodeBackdrop(urls[index]);
            showBackdrop(plan, box, urls[index]);
            decodeBackdrop(urls[(index + 1) % urls.length]);
            busy = false;
        }, plan.every);
    }

    function settleBackdrop(plan) {
        const { backdrop } = window.Kaamiki;
        const box = backdrop.build(plan.byline, plan.main);
        const picture = backdrop.layer(backdrop.soft(box), plan.urls[0]);
        picture.classList.add('km-backdrop__picture--still');
        cycleBackdrop(plan, box);
        if (plan.still) return [];
        return [
            box.animate({
                opacity: [0, getComputedStyle(box).opacity],
            }, {
                duration: engine.paced(BACKDROP_RISE_MS, plan.byline),
                easing: BACKDROP_EASE,
                fill: 'backwards',
            }),
            picture.animate({ scale: [`${BACKDROP_PAST}`, '1'] }, {
                duration: engine.paced(BACKDROP_BACK_MS, plan.byline),
                easing: BACKDROP_EASE,
                fill: 'backwards',
                id: 'km-backdrop-zoom',
            }),
        ];
    }

    function enterBackdrop() {
        const plan = planBackdrop();
        if (!plan || plan.begun) return [];
        const flown = plan.main.querySelector(':scope > .km-backdrop');
        if (flown) {
            plan.begun = true;
            cycleBackdrop(plan, flown);
            return [];
        }
        const ready = backdropPictures.get(plan.urls[0]);
        if (!ready?.done) {
            backdropReady().then(() => {
                const late = enterBackdrop();
                const now = document.timeline.currentTime;
                late.forEach((animation) => {
                    animation.startTime = now;
                });
            });
            return [];
        }
        plan.begun = true;
        return settleBackdrop(plan);
    }

    function initBylineBackdrop() {
        if (!planBackdrop()) return;
        backdropReady();
        entrance.done.then(() => enterBackdrop().forEach((animation) => {
            animation.startTime = document.timeline.currentTime;
        }));
    }
