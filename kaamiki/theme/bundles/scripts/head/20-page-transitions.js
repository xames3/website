(function() {
    const root = document.documentElement;
    const classes = root.classList;
    let revealed = false;
    let timer = 0;
    let teardown = null;

    function release() {
        revealed = true;
        window.clearTimeout(timer);
        root.removeAttribute('data-km-handing');
    }

    function hold() {
        window.clearTimeout(timer);
        timer = window.setTimeout(release, 4500);
    }

    if ('PageRevealEvent' in window) {
        root.setAttribute('data-km-handing', '');
        hold();
    }

    const MORPH = 'km-morph';
    const CARRY = 'km-backdrop-carry';
    const CARRY_FRESH_MS = 10000;
    const CARRY_CAP_MS = 2000;
    const BACKDROP = '.km-layout__content > .km-backdrop';
    const LENT = '::view-transition-old(km-backdrop)';
    const LEFT = '::view-transition-old(root)';
    const CONTENT = '::view-transition-old(km-content)';
    const { body } = window.Kaamiki;
    const HOLD_MS = 600;
    const STEADY_MS = 20;
    const STEADY_FRAMES = 3;
    const PEAK_IN_GLIDE = 22 / 38;
    const TRAIL = '.km-breadcrumbs:not(.km-breadcrumbs--empty)';
    const TRAIL_SHARE = 0.3;
    const EASE = 'cubic-bezier(0.42, 0, 0.58, 1)';
    const COVER_STEPS = 16;
    const BLEND_SHARE = 0.3;
    const BLEND = 'cubic-bezier(0.25, 0.1, 0.25, 1)';
    let started = false;
    document.addEventListener('DOMContentLoaded', () => {
        started = true;
    }, { once: true });
    const PARTS = {
        banner: ['.km-related__banner', null],
        stamp: ['.km-related__meta', `${TRAIL}, .km-page__stamp`],
        title: ['.km-related__title', '#km-content > section > h1'],
    };
    let picked = null;

    function save(key, value) {
        try {
            sessionStorage.setItem(key, JSON.stringify(value));
        } catch {}
    }

    function take(key) {
        try {
            const found = JSON.parse(sessionStorage.getItem(key));
            sessionStorage.removeItem(key);
            return found;
        } catch {
            return null;
        }
    }

    function letters(node) {
        const box = node.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(node);
        const text = range.getClientRects()[0] ?? box;
        return {
            size: Number.parseFloat(getComputedStyle(node).fontSize),
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
            x: text.left - box.left,
            y: text.top - box.top,
        };
    }

    function handover() {
        const bounce = document.getAnimations().find(
            (animation) => animation.animationName === 'km-body-full'
                || animation.id === 'km-morph-clock'
        );
        if (bounce) body.handover(bounce).then(release, () => {});
    }

    function corner(node) {
        const { left, top } = node.getBoundingClientRect();
        return { left, top };
    }

    function rect(node) {
        const { left, top, width, height } = node.getBoundingClientRect();
        return { left, top, width, height };
    }

    function landing(box) {
        const byline = document.querySelector('.km-byline[data-km-backdrop]');
        const main = document.querySelector('.km-layout__content');
        const first = byline?.dataset.kmBackdrop.trim().split(/\s+/)[0];
        if (!main || !first || !box?.picture || !box.natural?.[0]
            || byline.closest('.km-motion--off')
            || new URL(first, location.href).href !== box.picture) return null;
        return window.Kaamiki.backdrop.build(main);
    }

    function grow(box, from, glide, byline) {
        const { backdrop } = window.Kaamiki;
        const end = rect(box);
        const card = from.banner;
        const [across, down] = from.natural;
        const ms = body.ms(box, '--km-motion-morph');
        const { shown, fade } = backdrop.timing(byline);
        const cover = (w, h) => Math.max(w / across, h / down);
        const rest = cover(end.width, end.height);
        const shape = (share) => {
            const w = card.width + (end.width - card.width) * share;
            const h = card.height + (end.height - card.height) * share;
            const wide = w / end.width;
            const high = h / end.height;
            const size = cover(w, h);
            const x = size / (wide * rest);
            const y = size / (high * rest);
            const left = (w - across * size) / 2 / wide
                - end.width / 2 + x * across * rest / 2;
            const top = (h - down * size) / 2 / high
                - end.height / 2 + y * down * rest / 2;
            return {
                transform: `translate(${left}px, ${top}px) scale(${x}, ${y})`,
            };
        };
        const steps = Array.from(
            { length: COVER_STEPS + 1 },
            (_, step) => shape(step / COVER_STEPS),
        );
        const blend = (from, to) => [
            { opacity: from, easing: BLEND },
            { opacity: to, offset: BLEND_SHARE },
            { opacity: to },
        ];
        const timing = { duration: ms, fill: 'backwards' };
        const soft = backdrop.soft(box);
        const sharp = backdrop.edge(box);
        sharp.style.borderRadius = `${
            from.radius * end.width / card.width}px / ${
            from.radius * end.height / card.height}px`;
        const pictures = [soft, sharp].map((edge) => {
            const picture = backdrop.layer(edge, from.picture);
            picture.classList.add('km-backdrop__picture--still');
            picture.style.inset = `${(end.height - down * rest) / 2}px ${
                (end.width - across * rest) / 2}px`;
            return picture;
        });
        const gone = sharp.animate(blend(1, 0), { ...timing, fill: 'both' });
        gone.addEventListener('finish', () => sharp.remove(), { once: true });
        return {
            frames: `from { transform: translate(${card.left}px, ${
                card.top}px) scale(${card.width / end.width}, ${
                card.height / end.height}) } to { transform: translate(${
                end.left}px, ${end.top}px) }`,
            animations: [
                box.animate(blend(1, getComputedStyle(box).opacity), {
                    ...timing,
                    id: 'km-morph-clock',
                }),
                soft.animate(blend(0, 1), timing),
                gone,
                ...pictures.flatMap((picture, index) => {
                    const flown = picture.animate(steps, {
                        ...timing,
                        easing: glide,
                    });
                    flown.addEventListener('finish', () => (
                        picture.style.removeProperty('inset')
                    ), { once: true });
                    return [flown, backdrop.zoom(
                        picture,
                        ms + shown + fade,
                        index ? '' : 'km-backdrop-zoom',
                    )];
                }),
            ],
        };
    }

    function named(nodes, on) {
        Object.entries(nodes).forEach(([part, node]) => {
            if (!node) return;
            if (on) node.style.viewTransitionName = `${MORPH}-${part}`;
            else node.style.removeProperty('view-transition-name');
        });
    }

    function parts(scope, side) {
        return Object.fromEntries(Object.entries(PARTS).map(
            ([part, selectors]) => [
                part,
                selectors[side] && scope.querySelector(selectors[side]),
            ]
        ));
    }

    const navigated = performance.getEntriesByType('navigation')[0]
        ?.type === 'navigate';
    const arrived = navigated ? take(MORPH) : null;
    const morph = arrived?.url === location.href ? arrived : null;
    if (morph) root.setAttribute('data-km-morph', 'arrive');
    const lent = take(CARRY);
    const carried = navigated && !morph && lent?.url === location.href
        && Date.now() - lent.at < CARRY_FRESH_MS ? lent : null;
    let hand = () => {};
    let paused = () => {};
    if (carried) {
        window.Kaamiki.backdrop.carry = {
            ...carried,
            held: new Promise((resolve) => {
                hand = resolve;
            }),
            lent: new Promise((resolve) => {
                paused = resolve;
            }),
        };
    }

    function lend(url, named) {
        const box = document.querySelector(BACKDROP);
        const picture = box?.querySelector('.km-backdrop__picture:last-child');
        const source = /url\("?(.*?)"?\)/.exec(
            picture?.style.backgroundImage ?? '',
        )?.[1];
        if (!url || !source) return;
        const { top, bottom } = box.getBoundingClientRect();
        if (bottom <= 0 || top >= window.innerHeight) return;
        if (named) box.style.viewTransitionName = 'km-backdrop';
        save(CARRY, {
            url,
            at: Date.now(),
            picture: source,
            scale: getComputedStyle(picture).scale,
            rect: rect(box),
        });
    }

    function on(pseudo) {
        return document.getAnimations().filter((animation) => (
            animation.effect?.pseudoElement === pseudo
        ));
    }

    function left() {
        return Promise.allSettled(on(CONTENT).map((animation) => (
            animation.finished
        )));
    }

    function lift() {
        if (!on(CONTENT).length) return;
        const easing = getComputedStyle(root)
            .getPropertyValue('--km-ease-smooth').trim();
        on(LEFT).forEach((animation) => animation.effect.updateTiming({
            easing,
        }));
        left().then(release);
    }

    function keep(change) {
        const give = hand;
        const show = paused;
        hand = () => {};
        paused = () => {};
        change.ready.then(() => {
            const lent = on(LENT);
            const old = on(LEFT);
            const held = lent.length ? lent : old;
            held.forEach((animation) => animation.pause());
            show(lent);
            Promise.all([
                Promise.allSettled(held.map((animation) => animation.finished)),
                left(),
            ]).then(release);
            window.setTimeout(() => held.forEach((animation) => (
                animation.finish()
            )), CARRY_CAP_MS);
            if (!lent.length) give(held);
            else Promise.allSettled(old.map((animation) => animation.finished))
                .then(() => give(held));
        }, () => {
            show([]);
            give([]);
        });
    }

    function arrive(change) {
        const to = parts(document, 1);
        const tokens = {};
        const shape = {};
        const frames = {};
        const rules = [];
        const flight = [];
        const glide = getComputedStyle(root)
            .getPropertyValue('--km-ease-morph-glide').trim();
        to.banner = landing(morph);
        named(to, true);
        if (to.title) {
            const end = letters(to.title);
            const grow = end.size / morph.size;
            const start = 1 / grow;
            const shift = (a, b, scale) => `translate(${a.x - b.x * scale}px, `
                + `${a.y - b.y * scale}px) scale(${scale})`;
            frames['km-morph-shrink'] = `from { transform: ${
                shift(morph, end, start)} }`;
            frames['km-morph-fly-title'] = `from { transform: translate(${
                morph.left}px, ${morph.top}px) }`;
            tokens.from = `${morph.width}px`;
            tokens.to = `${end.width}px`;
            shape.height = `${end.height}px`;
            shape.peak = `${body.peak(start, body.glided(
                glide,
                PEAK_IN_GLIDE,
            ))}`;
            tokens['title-fly'] = 'km-morph-fly-title';
        }
        if (to.stamp && morph.stamp) {
            const { left, top } = morph.stamp;
            frames['km-morph-fly-stamp'] = `from { transform: translate(${
                left}px, ${top}px) }`;
            tokens['stamp-fly'] = 'km-morph-fly-stamp';
        }
        if (to.stamp?.matches(TRAIL) && morph.stamp) {
            const fade = (from, end) => `${from}(${MORPH}-stamp) { `
                + `mix-blend-mode: plus-lighter; animation: km-morph-trail-${
                    end} calc(var(--km-motion-morph) * ${TRAIL_SHARE}) ${
                    EASE} both; }`;
            const shown = (a, b) => (
                `from { opacity: ${a} } to { opacity: ${b} }`
            );
            frames['km-morph-trail-out'] = shown(1, 0);
            frames['km-morph-trail-in'] = shown(0, 1);
            rules.push(
                fade('::view-transition-old', 'out'),
                fade('::view-transition-new', 'in'),
            );
        }
        const target = to.stamp ?? to.title;
        if (to.banner) {
            const grown = grow(
                to.banner,
                morph,
                glide,
                document.querySelector('.km-byline[data-km-backdrop]'),
            );
            const group = `::view-transition-group(${MORPH}-banner)`;
            frames['km-morph-fly-banner'] = grown.frames;
            tokens['banner-fly'] = 'km-morph-fly-banner';
            flight.push(...grown.animations);
            rules.push(
                `${group} { animation-duration: var(--km-motion-morph); }`,
                `::view-transition-image-pair(${MORPH}-banner) { `
                    + 'animation: none; }',
                `::view-transition-old(${MORPH}-banner) { block-size: 100%; `
                    + 'animation: km-morph-hand-out 1ms steps(1, end) both; }',
                `::view-transition-new(${MORPH}-banner) { animation: none; `
                    + 'mix-blend-mode: normal; }',
                `::view-transition-image-pair(${MORPH}-title) { `
                    + 'animation: none; }',
                `::view-transition-group(${MORPH}-stamp) { animation-name: `
                    + 'var(--km-morph-stamp-fly, none); }',
            );
        } else if (target && morph.banner) {
            const { left, top } = morph.banner;
            const end = corner(target);
            frames['km-morph-fly-banner'] = `from { transform: translate(${
                left}px, ${top}px) } to { transform: translate(${end.left}px, ${
                end.top}px) scale(0) }`;
            tokens['banner-fly'] = 'km-morph-fly-banner';
        }
        const sheet = document.createElement('style');
        sheet.textContent = [
            ...Object.entries(frames).map(
                ([name, steps]) => `@keyframes ${name} { ${steps} }`
            ),
            `::view-transition { ${Object.entries(tokens).map(
                ([token, value]) => `--km-morph-${token}: ${value};`
            ).join(' ')} }`,
            `::view-transition-group(${MORPH}-title), `
                + `::view-transition-group(${MORPH}-stamp) { ${
                    Object.entries(shape).map(([token, value]) => (
                        `--km-body-${token}: ${value};`
                    )).join(' ')} }`,
            ...rules,
        ].join('\n');
        document.head.append(sheet);
        flight.forEach((animation) => animation.pause());
        const pictured = to.banner
            ? window.Kaamiki.backdrop.decode(morph.picture)
            : { done: true };
        let flying = false;
        const fly = () => change.ready.then(() => {
            if (flying) return;
            flying = true;
            const now = document.timeline.currentTime;
            document.getAnimations().filter((animation) => (
                animation.effect?.pseudoElement?.startsWith('::view-transition')
            )).concat(flight).forEach((animation) => {
                animation.play();
                animation.startTime = now;
            });
            requestAnimationFrame(handover);
        }, () => flight.forEach((animation) => animation.finish()));
        let last = 0;
        let steady = 0;
        const watch = (now) => {
            if (flying) return;
            steady = last && now - last < STEADY_MS ? steady + 1 : 0;
            last = now;
            if (started && pictured.done && steady >= STEADY_FRAMES) fly();
            else requestAnimationFrame(watch);
        };
        change.ready.then(() => requestAnimationFrame(watch))
            .catch(() => {});
        window.setTimeout(fly, HOLD_MS);
        teardown = () => {
            teardown = null;
            named(to, false);
            root.removeAttribute('data-km-morph');
        };
        change.finished.catch(() => {}).then(() => teardown?.());
    }

    document.addEventListener('click', (event) => {
        const kaamiki = window.Kaamiki;
        const card = event.target.closest?.('.km-related__card');
        picked = null;
        if (!card || !kaamiki || event.defaultPrevented
            || !('PageRevealEvent' in window)
            || kaamiki.isModifiedClick(event)
            || kaamiki.prefersStill(card)) return;
        picked = card;
        const track = card.parentElement;
        const view = track.clientWidth;
        const left = card.offsetLeft - track.scrollLeft;
        const right = left + card.offsetWidth;
        if (left >= -1 && right <= view + 1) return;
        event.preventDefault();
        const go = () => {
            track.style.scrollSnapType = 'none';
            location.assign(card.href);
        };
        kaamiki.glideAcross(track, left < 0
            ? card.offsetLeft
            : card.offsetLeft + card.offsetWidth - view).then(go, go);
    });

    // The old page names its content and an open dropdown so
    // they can be pictured as they were, and gives the names
    // up if it's shown again from the back and forward cache.
    // With the sidebar open, nothing is named and the old page
    // stays whole, sidebar on top, until the new one takes over.
    const menus = () => document.querySelectorAll(
        '.km-header__nav-group > ul'
    );
    window.addEventListener('pageswap', (event) => {
        if (!event.viewTransition) return;
        if (event.activation?.navigationType === 'traverse') {
            event.viewTransition.skipTransition();
            return;
        }
        teardown?.();
        const to = event.activation?.entry?.url;
        if (document.querySelector('.km-sidebar--visible')) {
            document.body.classList.add('km-body--sidebar-leaving');
            lend(to, false);
            return;
        }
        const card = picked;
        picked = null;
        if (!card || card.href !== to) lend(to, true);
        if (card && card.href === to) {
            const from = parts(card, 0);
            card.classList.add('km-related__card--picked');
            named(from, true);
            root.setAttribute('data-km-morph', 'leave');
            const picture = from.banner.querySelector('img');
            save(MORPH, {
                url: card.href,
                banner: rect(from.banner),
                picture: picture?.currentSrc ?? '',
                natural: picture
                    && [picture.naturalWidth, picture.naturalHeight],
                radius: parseFloat(
                    getComputedStyle(from.banner).borderTopLeftRadius,
                ) || 0,
                stamp: from.stamp && corner(from.stamp),
                ...letters(from.title),
            });
        }
        Array.from(menus()).find((menu) => (
            getComputedStyle(menu).visibility !== 'hidden'
        ))?.style.setProperty(
            'view-transition-name',
            'km-dropdown'
        );
        const content = document.querySelector(
            '.km-layout__content'
        );
        const header = document.querySelector('.km-header');
        if (content && header) {
            const box = content.getBoundingClientRect();
            const top = header.getBoundingClientRect()
                .bottom - box.top;
            const bottom = box.bottom - window.innerHeight;
            content.style.clipPath = 'inset(' +
                `${Math.max(0, top)}px -100vmax ` +
                `${Math.max(0, bottom)}px -100vmax)`;
        }
        classes.add('km-document--leaving');
    });

    window.addEventListener('pageshow', (event) => {
        if (!event.persisted) return;
        classes.remove('km-document--leaving');
        document.body.classList.remove('km-body--sidebar-leaving');
        document.querySelector('.km-layout__content')
            ?.style.removeProperty('clip-path');
        menus().forEach((menu) => {
            menu.style.removeProperty('view-transition-name');
        });
        document.querySelectorAll('.km-related__card').forEach((card) => {
            named(parts(card, 0), false);
            card.classList.remove('km-related__card--picked');
            card.parentElement.style.removeProperty('scroll-snap-type');
        });
        root.removeAttribute('data-km-morph');
        document.querySelector(BACKDROP)
            ?.style.removeProperty('view-transition-name');
    });

    // Fires before the first frame, often before deferred
    // scripts have run, and has a transition when the reader
    // came from another page of the site.
    window.addEventListener('pagereveal', (event) => {
        const change = event.viewTransition;
        // A page shown again from the back and forward
        // cache, or reached from the history, is whole
        // already, with no content to show in once the old
        // one has left.
        const history = revealed || root.getAttribute(
            'data-km-arrival'
        ) === 'history';
        if (history && change) change.skipTransition();
        if (history || !change) {
            hand([]);
            paused([]);
            root.removeAttribute('data-km-morph');
            return release();
        }
        revealed = true;
        hold();
        if (morph) arrive(change);
        if (carried) keep(change);
        if (!morph) change.ready.then(lift, () => {});
        change.finished.catch(() => {}).then(release);
    });
})();
