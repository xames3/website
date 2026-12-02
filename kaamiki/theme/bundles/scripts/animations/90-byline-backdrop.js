    function shuffle(list) {
        for (let i = list.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [list[i], list[j]] = [list[j], list[i]];
        }
        return list;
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
        const { backdrop } = window.Kaamiki;
        return plan ? backdrop.decode(plan.urls[0]) : Promise.resolve();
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
            leaving.addEventListener('finish', () => last.remove(), {
                once: true,
            });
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
            const { backdrop } = window.Kaamiki;
            let at = zoom.startTime + zoom.effect.getComputedTiming().endTime
                - plan.fade;
            let moved = backdrop.gone;
            let index = 0;
            const next = () => {
                index = (index + 1) % urls.length;
                const url = urls[index];
                let since = 0;
                const later = () => {
                    at += backdrop.gone - moved;
                    moved = backdrop.gone;
                    since = moved;
                    const wait = at - document.timeline.currentTime
                        - plan.fade;
                    window.setTimeout(change, Math.max(0, wait));
                };
                const change = () => {
                    if (document.hidden) {
                        document.addEventListener('visibilitychange', change, {
                            once: true,
                        });
                        return;
                    }
                    backdrop.decode(url).then(() => backdrop.after(() => {
                        if (backdrop.gone !== since) {
                            later();
                            return;
                        }
                        at = Math.max(at, document.timeline.currentTime);
                        showBackdrop(plan, box, url, at);
                        at += plan.fade + plan.shown;
                        next();
                    }));
                };
                later();
            };
            next();
        }, () => {});
    }

    function settleBackdrop(plan, rise) {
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
                duration: rise,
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
        const ready = backdropReady();
        if (!ready.done) {
            ready.then(() => window.Kaamiki.backdrop.after(() => {
                const late = enterBackdrop();
                const now = document.timeline.currentTime;
                late.forEach((animation) => {
                    animation.startTime = now;
                });
            }));
            return [];
        }
        plan.begun = true;
        if (plan.carried) {
            afterText(plan, BACKDROP_REST_MS, () => crossCarried(plan));
            return [];
        }
        if (arrival() === 'link') {
            afterText(plan, 0, () => settleBackdrop(plan, plan.fade));
            return [];
        }
        return settleBackdrop(
            plan,
            engine.paced(BACKDROP_RISE_MS, plan.byline),
        );
    }

    function afterText(plan, rest, start) {
        entrance.done.then(() => window.setTimeout(
            () => window.Kaamiki.backdrop.after(() => {
                const now = document.timeline.currentTime;
                start().forEach((animation) => {
                    animation.startTime = now;
                });
            }),
            engine.paced(rest, plan.byline),
        ));
    }

    function crossCarried(plan) {
        const { box, shown } = plan.carried;
        if (!plan.carried.done) {
            shown.then(() => window.Kaamiki.backdrop.after(() => {
                const now = document.timeline.currentTime;
                crossCarried(plan).forEach((animation) => {
                    animation.startTime = now;
                });
            }));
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
        const shown = Promise.all([backdrop.decode(url), carry.held])
            .then(([, held]) => {
                box.style.removeProperty('visibility');
                drop(held);
            });
        if (own) {
            plan.carried = { box, shown };
            shown.then(() => {
                plan.carried.done = true;
            });
            return;
        }
        const duration = engine.paced(BACKDROP_LEND_MS, box);
        const easing = backdrop.EASE;
        const began = carry.lent.then((lent) => {
            const now = document.timeline.currentTime;
            lent.forEach((animation) => {
                animation.effect.setKeyframes([{ opacity: 1 }, { opacity: 0 }]);
                animation.effect.updateTiming({ duration, easing });
                animation.startTime = now;
            });
            return lent.length ? now : null;
        });
        Promise.all([shown, began]).then(([, at]) => {
            const fade = box.animate({
                opacity: [getComputedStyle(box).opacity, 0],
            }, { duration, easing, fill: 'forwards' });
            fade.startTime = at ?? document.timeline.currentTime;
            fade.addEventListener('finish', () => {
                box.remove();
                main.classList.remove('km-layout__content--carrying');
            }, { once: true });
        });
    }

    function initBylineBackdrop() {
        borrowBackdrop();
        if (!planBackdrop()) return;
        backdropReady();
        entrance.done.then(() => window.Kaamiki.backdrop.after(() => (
            enterBackdrop().forEach((animation) => {
                animation.startTime = document.timeline.currentTime;
            })
        )));
    }
