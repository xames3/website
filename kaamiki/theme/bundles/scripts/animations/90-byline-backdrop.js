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
            ...window.Kaamiki.backdrop.timing(byline),
            begun: false,
        };
        return backdropPlan;
    }

    function backdropReady() {
        const plan = planBackdrop();
        return plan ? decodeBackdrop(plan.urls[0]) : Promise.resolve();
    }

    function crossBackdrop(plan, box, url, id = '') {
        const { backdrop } = window.Kaamiki;
        const layer = backdrop.layer(backdrop.soft(box), url);
        const last = layer.previousElementSibling;
        const crossing = {
            duration: plan.fade,
            easing: backdrop.EASE,
            fill: 'both',
        };
        const changing = [
            backdrop.zoom(layer, plan.fade + plan.shown + plan.fade, id),
            layer.animate(BACKDROP_FADE, crossing),
        ];
        if (last) {
            const leaving = last.animate(
                [...BACKDROP_FADE].reverse(),
                crossing,
            );
            leaving.finished.then(() => last.remove(), () => {});
            changing.push(leaving);
        }
        return changing;
    }

    function showBackdrop(plan, box, url, at) {
        crossBackdrop(plan, box, url).forEach((animation) => {
            animation.startTime = at;
        });
    }

    function cycleBackdrop(plan, box) {
        const zoom = Array.from(
            box.querySelectorAll('.km-backdrop__picture'),
            (picture) => picture.getAnimations(),
        ).flat().find(({ id }) => id === 'km-backdrop-zoom');
        const { urls } = plan;
        if (plan.still || !zoom || urls.length < 2) return;
        zoom.ready.then(() => {
            let at = zoom.startTime + zoom.effect.getComputedTiming().endTime
                - plan.fade;
            let index = 0;
            const next = () => {
                index = (index + 1) % urls.length;
                const url = urls[index];
                const change = () => {
                    if (document.hidden) {
                        document.addEventListener('visibilitychange', change, {
                            once: true,
                        });
                        return;
                    }
                    decodeBackdrop(url).then(() => {
                        at = Math.max(at, document.timeline.currentTime);
                        showBackdrop(plan, box, url, at);
                        at += plan.fade + plan.shown;
                        next();
                    });
                };
                const wait = at - document.timeline.currentTime - plan.fade;
                window.setTimeout(change, Math.max(0, wait));
            };
            next();
        }, () => {});
    }

    function settleBackdrop(plan) {
        const { backdrop } = window.Kaamiki;
        const box = backdrop.build(plan.main);
        const picture = backdrop.layer(backdrop.soft(box), plan.urls[0]);
        picture.classList.add('km-backdrop__picture--still');
        if (plan.still) {
            cycleBackdrop(plan, box);
            return [];
        }
        const entering = [
            box.animate({
                opacity: [0, getComputedStyle(box).opacity],
            }, {
                duration: engine.paced(BACKDROP_RISE_MS, plan.byline),
                easing: BACKDROP_BLEND,
                fill: 'backwards',
            }),
            backdrop.zoom(
                picture,
                plan.shown + plan.fade,
                'km-backdrop-zoom',
            ),
        ];
        cycleBackdrop(plan, box);
        return entering;
    }

    function enterBackdrop() {
        const plan = planBackdrop();
        if (!plan || plan.begun) return [];
        const flown = !plan.carried && plan.main.querySelector(
            ':scope > .km-backdrop:not(.km-backdrop--carried)',
        );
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
        return plan.carried ? crossCarried(plan) : settleBackdrop(plan);
    }

    function crossCarried(plan) {
        const { box, shown } = plan.carried;
        if (!plan.carried.done) {
            shown.then(() => {
                const now = document.timeline.currentTime;
                crossCarried(plan).forEach((animation) => {
                    animation.startTime = now;
                });
            });
            return [];
        }
        const changing = crossBackdrop(
            plan,
            box,
            plan.urls[0],
            'km-backdrop-zoom',
        );
        cycleBackdrop(plan, box);
        return changing;
    }

    function fits(box, rect) {
        const found = box.getBoundingClientRect();
        return ['top', 'left', 'width', 'height'].every((side) => (
            Math.abs(found[side] - rect[side]) < 1
        ));
    }

    function borrowBackdrop() {
        const { backdrop } = window.Kaamiki;
        const { carry } = backdrop;
        if (!carry) return;
        const main = document.querySelector('.km-layout__content');
        const drop = (held) => held.forEach((animation) => animation.finish());
        if (!main || location.hash || prefersStill(main)) {
            carry.held.then(drop);
            return;
        }
        const { rect, picture: url, scale } = carry;
        const plan = planBackdrop();
        const box = backdrop.build(main);
        const own = plan && !plan.still && fits(box, rect);
        if (!own) {
            const home = main.getBoundingClientRect();
            box.classList.add('km-backdrop--carried');
            main.classList.add('km-layout__content--carrying');
            Object.assign(box.style, {
                top: `${rect.top - home.top}px`,
                left: `${rect.left - home.left}px`,
                width: `${rect.width}px`,
                height: `${rect.height}px`,
                marginLeft: '0',
                aspectRatio: 'auto',
            });
        }
        box.style.visibility = 'hidden';
        const picture = backdrop.layer(backdrop.soft(box), url);
        picture.classList.add('km-backdrop__picture--still');
        if (scale && scale !== 'none') picture.style.scale = scale;
        const shown = Promise.all([decodeBackdrop(url), carry.held])
            .then(([, held]) => new Promise((resolve) => {
                requestAnimationFrame(() => {
                    box.style.removeProperty('visibility');
                    drop(held);
                    resolve();
                });
            }));
        if (own) {
            plan.carried = { box, shown };
            shown.then(() => {
                plan.carried.done = true;
            });
            return;
        }
        Promise.all([shown, entrance.started]).then(() => {
            const fade = box.animate({
                opacity: [getComputedStyle(box).opacity, 0],
            }, {
                duration: engine.paced(BACKDROP_LEND_MS, box),
                easing: backdrop.EASE,
                fill: 'forwards',
            });
            fade.finished.then(() => {
                box.remove();
                main.classList.remove('km-layout__content--carrying');
            }, () => {});
        });
    }

    function initBylineBackdrop() {
        borrowBackdrop();
        if (!planBackdrop()) return;
        backdropReady();
        entrance.done.then(() => enterBackdrop().forEach((animation) => {
            animation.startTime = document.timeline.currentTime;
        }));
    }
