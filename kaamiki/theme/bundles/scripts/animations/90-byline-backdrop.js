    const backdropKit = (() => {
        const SHOWN_MS = 7000;
        const FADE_MS = 1200;
        const ENTER_MS = 700;
        const EASE = 'cubic-bezier(0.42, 0, 0.58, 1)';
        const ZOOM = [{ scale: '1' }, { scale: '1.1' }];

        function ms(node, token) {
            node.style.setProperty(
                'transition-duration',
                `var(${token})`,
                'important',
            );
            const found = getComputedStyle(node).transitionDuration;
            node.style.removeProperty('transition-duration');
            return parseFloat(found) * 1000;
        }

        function timing(byline) {
            const pace = ENTER_MS
                / (ms(byline, '--km-motion-enter') || ENTER_MS);
            return {
                shown: (Number(byline.dataset.kmInterval) || SHOWN_MS) / pace,
                fade: FADE_MS / pace,
            };
        }

        const decoded = new Map();

        function decode(url) {
            const { href } = new URL(url, location.href);
            if (!decoded.has(href)) {
                const picture = new Image();
                picture.src = href;
                const done = picture.decode().catch(() => {}).then(() => {
                    done.done = true;
                });
                decoded.set(href, done);
            }
            return decoded.get(href);
        }

        function zoom(picture, duration, id = '') {
            return picture.animate(ZOOM, {
                duration,
                easing: 'linear',
                fill: 'both',
                id,
            });
        }

        let held = null;
        let gone = 0;

        function hold() {
            if (held) return;
            const found = document.getAnimations().filter((animation) => (
                animation.effect?.target?.closest?.('.km-backdrop')
                && animation.playState !== 'idle'
                && animation.playState !== 'paused'
            ));
            held = {
                at: document.timeline.currentTime,
                looks: new Map(found.map(({ effect }) => [
                    effect.target,
                    effect.target.style.cssText,
                ])),
                starts: found.map((animation) => [
                    animation,
                    animation.startTime,
                ]),
                waiting: [],
            };
            found.forEach((animation) => animation.commitStyles());
            found.forEach((animation) => animation.cancel());
        }

        function resume() {
            if (!held) return;
            const { at, looks, starts, waiting } = held;
            const lost = document.timeline.currentTime - at;
            held = null;
            gone += lost;
            looks.forEach((look, node) => {
                node.style.cssText = look;
            });
            starts.forEach(([animation, start]) => {
                if (start === null) animation.play();
                else animation.startTime = start + lost;
            });
            waiting.forEach((then) => then());
        }

        function after(then) {
            if (held) held.waiting.push(then);
            else then();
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

        function build(main) {
            const box = document.createElement('div');
            box.className = 'km-backdrop';
            box.setAttribute('aria-hidden', 'true');
            const edge = document.createElement('div');
            edge.className = 'km-backdrop__edge';
            box.append(edge);
            main.append(box);
            return box;
        }

        function soft(box) {
            return box.querySelector('.km-backdrop__edge');
        }

        return {
            EASE,
            after,
            build,
            decode,
            layer,
            soft,
            get gone() {
                return gone;
            },
            hold,
            resume,
            timing,
            zoom,
        };
    })();
    const carried = window.Kaamiki.backdrop?.carry;
    if (carried) backdropKit.carry = carried;
    window.Kaamiki.backdrop = backdropKit;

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
        if (plan.still) return [];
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
