(function() {
    function measure(box, byline, main) {
        const group = byline.querySelector('.km-byline__meta-group');
        const tops = [...(group?.children || [])]
            .filter((item) => !item.matches('.km-byline__separator'))
            .map((item) => item.getBoundingClientRect())
            .filter((found) => found.height)
            .map((found) => found.top);
        const top = tops.length
            ? Math.min(...tops)
            : byline.getBoundingClientRect().top;
        const height = top - main.getBoundingClientRect().top - box.offsetTop;
        box.style.height = `${Math.max(0, height)}px`;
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

    function build(byline, main) {
        const box = document.createElement('div');
        box.className = 'km-backdrop';
        box.setAttribute('aria-hidden', 'true');
        const edge = document.createElement('div');
        edge.className = 'km-backdrop__edge';
        box.append(edge);
        main.classList.add('km-layout__content--backdrop');
        main.append(box);
        measure(box, byline, main);
        return box;
    }

    function soft(box) {
        return box.querySelector('.km-backdrop__edge');
    }

    window.Kaamiki = {
        ...window.Kaamiki,
        backdrop: { build, measure, layer, soft },
    };
})();
