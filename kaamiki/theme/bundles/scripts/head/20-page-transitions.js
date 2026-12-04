(function() {
    const root = document.documentElement;
    const classes = root.classList;
    let revealed = false;
    let timer = 0;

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

    const CARRY = 'km-backdrop-carry';
    const CARRY_FRESH_MS = 10000;
    const CARRY_CAP_MS = 2000;
    const BACKDROP = '.km-layout__content > .km-backdrop';
    const LENT = '::view-transition-old(km-backdrop)';
    const LEFT = '::view-transition-old(root)';
    const CONTENT = '::view-transition-old(km-content)';
    const LEAVE = 'km-leave';
    const LEAVING = `::view-transition-old(${LEAVE}-`;
    const LEAVER = /^km-leave-(\d+|card)$/;
    const INSET = /^(-?[\d.]+px|-100vmax)( (-?[\d.]+px|-100vmax)){3}$/;
    const SPLIT = '.km-page, .km-page__fold, .km-page__content, section, '
        + '.km-feedback-section, .km-related, .km-carousel__track';
    const CARD = '.km-related__card';
    let picked = null;
    let leavers = [];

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

    function rect(node) {
        const { left, top, width, height } = node.getBoundingClientRect();
        return { left, top, width, height };
    }

    const navigated = performance.getEntriesByType('navigation')[0]
        ?.type === 'navigate';
    const lent = take(CARRY);
    const carried = navigated && lent?.url === location.href
        && Date.now() - lent.at < CARRY_FRESH_MS ? lent : null;
    let hand = () => {};
    let paused = () => {};
    if (carried) {
        window.Kaamiki.backdrop = {
            carry: {
                ...carried,
                held: new Promise((resolve) => {
                    hand = resolve;
                }),
                lent: new Promise((resolve) => {
                    paused = resolve;
                }),
            },
        };
    }
    const told = navigated ? take(LEAVE) : null;
    const leaves = told?.url === location.href && Array.isArray(told.parts)
        ? told.parts.filter(({ name, at, inset }) => LEAVER.test(name)
            && Number.isInteger(at) && INSET.test(inset))
        : [];

    function blocks(node) {
        return Array.from(node?.children ?? []).flatMap((child) => (
            child.matches(SPLIT) ? blocks(child) : [child]
        ));
    }

    function shown(node, top) {
        const box = node.getBoundingClientRect();
        const area = {
            top,
            right: window.innerWidth,
            bottom: window.innerHeight,
            left: 0,
        };
        for (let up = node.parentElement; up; up = up.parentElement) {
            const { overflowX, overflowY } = getComputedStyle(up);
            const edge = up.getBoundingClientRect();
            if (overflowX !== 'visible') {
                area.left = Math.max(area.left, edge.left);
                area.right = Math.min(area.right, edge.right);
            }
            if (overflowY !== 'visible') {
                area.top = Math.max(area.top, edge.top);
                area.bottom = Math.min(area.bottom, edge.bottom);
            }
        }
        if (box.right <= area.left || box.left >= area.right
            || box.bottom <= area.top || box.top >= area.bottom
            || getComputedStyle(node).visibility === 'hidden') return null;
        return {
            top: box.top,
            left: box.left,
            inset: [
                area.top - box.top,
                box.right - area.right,
                box.bottom - area.bottom,
                area.left - box.left,
            ].map((cut) => (cut > 0 ? `${cut}px` : '-100vmax')).join(' '),
        };
    }

    function leave(card, url) {
        const top = document.querySelector('.km-header')
            ?.getBoundingClientRect().bottom ?? 0;
        const found = [
            ...blocks(document.querySelector('.km-layout__content')),
            ...blocks(document.querySelector('.km-related')),
            document.querySelector('.km-footer'),
        ].filter((node) => node && node !== card && !node.matches(BACKDROP))
            .map((node) => ({ node, seen: shown(node, top) }))
            .filter(({ seen }) => seen)
            .sort((a, b) => a.seen.top - b.seen.top
                || a.seen.left - b.seen.left);
        const parts = found.map(({ node, seen }, at) => ({
            node,
            name: `${LEAVE}-${at}`,
            at,
            inset: seen.inset,
        }));
        const own = shown(card, top);
        if (own) {
            parts.push({
                node: card,
                name: `${LEAVE}-card`,
                at: found.length,
                inset: own.inset,
            });
        }
        parts.forEach(({ node, name }) => {
            node.style.viewTransitionName = name;
        });
        leavers = parts.map(({ node }) => node);
        save(LEAVE, {
            url,
            parts: parts.map(({ name, at, inset }) => ({ name, at, inset })),
        });
    }

    function stagger() {
        if (!leaves.length) return;
        const sheet = document.createElement('style');
        sheet.textContent = leaves.map(({ name, at, inset }) => (
            `::view-transition-group(${name}) { z-index: 1; }\n`
            + `::view-transition-old(${name}) { animation: km-nav-unfocus `
            + 'var(--km-motion-unfocus) var(--km-ease-unfocus) '
            + `calc(var(--km-title-step) * ${at}) both; `
            + `mix-blend-mode: normal; clip-path: inset(${inset}); }`
        )).join('\n');
        document.head.append(sheet);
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
        const gone = document.getAnimations().filter((animation) => {
            const pseudo = animation.effect?.pseudoElement ?? '';
            return pseudo === CONTENT || pseudo.startsWith(LEAVING);
        });
        return Promise.allSettled(gone.map((animation) => animation.finished));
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

    document.addEventListener('click', (event) => {
        picked = event.target.closest?.(CARD) ?? null;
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
        const to = event.activation?.entry?.url;
        if (document.querySelector('.km-sidebar--visible')) {
            document.body.classList.add('km-body--sidebar-leaving');
            lend(to, false);
            return;
        }
        lend(to, true);
        const card = picked;
        picked = null;
        if (card?.href === to && !card.closest('.km-motion--off')) {
            leave(card, to);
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
        document.querySelector(BACKDROP)
            ?.style.removeProperty('view-transition-name');
        leavers.forEach((node) => {
            node.style.removeProperty('view-transition-name');
        });
        leavers = [];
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
            return release();
        }
        revealed = true;
        hold();
        stagger();
        if (carried) keep(change);
        change.ready.then(lift, () => {});
        change.finished.catch(() => {}).then(release);
    });
})();
