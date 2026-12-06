    function notFoundBand(shown) {
        const [from, to] = NOTFOUND_BAND;
        const [ahead, behind] = shown
            ? ['#000', 'transparent']
            : ['transparent', '#000'];
        return `linear-gradient(90deg, ${ahead} 0 ${from}%, `
            + `${behind} ${to}% 100%)`;
    }

    function notFoundFront(digits, shown, delay, duration) {
        const mask = {
            maskImage: notFoundBand(shown),
            maskSize: '300% 100%',
            maskRepeat: 'no-repeat',
            opacity: 1,
        };
        return digits.animate([
            { ...mask, maskPosition: '100% 0' },
            { ...mask, maskPosition: '0% 0' },
        ], { duration, delay, easing: NOTFOUND_EASE, fill: 'both' });
    }

    function sweepNotFound(box) {
        const [solid, dashed] = box.querySelectorAll('.km-notfound__digits');
        const sweep = engine.paced(NOTFOUND_SWEEP_MS, box);
        const lag = engine.paced(NOTFOUND_LAG_MS, box);
        const focus = sweep * NOTFOUND_FOCUS_SHARE;
        const size = solid.getScreenCTM().a * 100;
        const blur = `blur(${size * NOTFOUND_BLUR_SHARE}px)`;
        return [
            notFoundFront(solid, false, 0, sweep),
            notFoundFront(dashed, true, lag, sweep),
            solid.animate([{ filter: 'blur(0px)' }, { filter: blur }], {
                duration: focus,
                easing: getCssVar('--km-ease-unfocus'),
                fill: 'both',
            }),
            dashed.animate([{ filter: blur }, { filter: 'blur(0px)' }], {
                duration: focus,
                delay: sweep - focus + lag,
                easing: ENTRANCE_EASE,
                fill: 'both',
            }),
        ];
    }

    function enterNotFound() {
        return document.getAnimations()
            .filter((animation) => animation.id === NOTFOUND_RISE);
    }

    function initNotFound() {
        const box = document.querySelector('.km-notfound');
        if (!box || prefersStill(box)) return;
        box.animate(BACKDROP_FADE, {
            duration: engine.paced(BACKDROP_RISE_MS, box),
            easing: BACKDROP_BLEND,
            fill: 'backwards',
            id: NOTFOUND_RISE,
        }).pause();
        entrance.done.then(() => window.setTimeout(() => {
            const now = document.timeline.currentTime;
            sweepNotFound(box).forEach((animation) => {
                animation.startTime = now;
            });
        }, engine.paced(NOTFOUND_HOLD_MS, box)));
    }
