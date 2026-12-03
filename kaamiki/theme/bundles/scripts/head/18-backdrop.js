(function() {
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
        const pace = ENTER_MS / (ms(byline, '--km-motion-enter') || ENTER_MS);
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
            starts: found.map((animation) => [animation, animation.startTime]),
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

    window.Kaamiki = {
        ...window.Kaamiki,
        backdrop: {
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
        },
    };
})();
