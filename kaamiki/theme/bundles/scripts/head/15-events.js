(function() {
    const SLOTS = new Map([
        [document, [
            'pointerdown true',
            'pointerdown false',
            'pointerover false',
            'pointerout false',
            'pointermove false',
            'pointerup false',
            'pointercancel false',
            'touchstart false',
        ]],
        [window, [
            'wheel false',
            'touchstart false',
            'touchmove false',
            'touchend false',
            'touchcancel false',
        ]],
    ]);
    const PASSIVE = /^(touch|wheel)/;
    const handlers = new Map();

    SLOTS.forEach((slots, target) => {
        const types = new Map();
        handlers.set(target, types);
        slots.forEach((slot) => {
            const [type, phase] = slot.split(' ');
            const set = new Set();
            types.set(slot, set);
            target.addEventListener(type, (event) => {
                Array.from(set).forEach((fn) => {
                    if (!set.has(fn)) return;
                    try {
                        fn(event);
                    } catch (error) {
                        reportError(error);
                    }
                });
            }, { capture: phase === 'true', passive: PASSIVE.test(type) });
        });
    });

    function onPage(target, type, fn, capture = false) {
        const slot = `${type} ${capture}`;
        const set = handlers.get(target)?.get(slot);
        if (!set) throw new Error(`Kaamiki: no page slot for "${slot}"`);
        set.add(fn);
        return () => set.delete(fn);
    }

    window.Kaamiki = { ...window.Kaamiki, onPage };
})();
