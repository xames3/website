    function initHeaderNavDropdowns() {
        const nav = document.querySelector('.km-header__nav-tree');
        if (!nav) return;

        let current = null;
        let leave = null;
        let timer = 0;
        const trail = [];
        const track = (event) => {
            const now = performance.now();
            trail.push({ x: event.clientX, y: event.clientY, time: now });
            while (trail.length > 1
                && now - trail[0].time > DROPDOWN_AIM_WINDOW_MS) trail.shift();
        };
        const aimed = () => {
            const to = trail[trail.length - 1];
            if (!current || !to
                || performance.now() - to.time > DROPDOWN_AIM_WINDOW_MS) {
                return false;
            }
            const box = current.list.getBoundingClientRect();
            if (to.y >= box.top) return false;
            if (trail.length < 2) return to.x >= box.left && to.x <= box.right;
            const from = trail[0];
            if (to.y <= from.y) return false;
            const side = (a, b, c) => (
                (a.x - c.x) * (b.y - c.y) - (b.x - c.x) * (a.y - c.y)
            );
            const left = { x: box.left, y: box.top };
            const right = { x: box.right, y: box.top };
            const signs = [
                side(to, left, from),
                side(to, right, left),
                side(to, from, right),
            ];
            return signs.every((sign) => sign >= 0)
                || signs.every((sign) => sign <= 0);
        };

        let hovered = 0;
        const mouse = (event) => event.pointerType === 'mouse';
        const outside = (event) => {
            if (current && !current.group.contains(event.target)) hide();
        };

        const place = ({ group, trigger, list }) => {
            group.style.setProperty('--km-dropdown-shift', '0px');
            const start = group.getBoundingClientRect().left + list.offsetLeft;
            const room = document.documentElement.clientWidth
                - DROPDOWN_EDGE_PX;
            const left = Math.max(
                DROPDOWN_EDGE_PX - start,
                Math.min(0, room - start - list.offsetWidth),
            );
            group.style.setProperty('--km-dropdown-shift', `${left}px`);
            group.style.setProperty(
                '--km-dropdown-origin',
                `${trigger.offsetLeft + trigger.offsetWidth / 2 - left}px`,
            );
        };
        const glide = (list) => {
            let lit = null;
            let base = null;
            let fade = 0;
            const out = () => {
                clearTimeout(fade);
                lit = null;
                list.classList.remove(
                    'km-header__menu--lit',
                    'km-header__menu--glide',
                );
            };
            const spot = (link) => {
                let x = 0;
                let y = 0;
                for (let node = link; node && node !== list;
                    node = node.offsetParent) {
                    x += node.offsetLeft;
                    y += node.offsetTop;
                }
                return { x, y, w: link.offsetWidth, h: link.offsetHeight };
            };
            const set = (values) => {
                Object.entries(values).forEach(([name, value]) => {
                    list.style.setProperty(`--km-glide-${name}`, value);
                });
            };
            const to = (link) => {
                clearTimeout(fade);
                if (link === lit) return;
                const at = spot(link);
                if (lit) {
                    set({
                        x: `${at.x - base.x}px`,
                        y: `${at.y - base.y}px`,
                        sx: at.w / base.w,
                        sy: at.h / base.h,
                    });
                    list.classList.add('km-header__menu--glide');
                } else {
                    base = at;
                    set({
                        left: `${at.x}px`,
                        top: `${at.y}px`,
                        width: `${at.w}px`,
                        height: `${at.h}px`,
                        x: '0px',
                        y: '0px',
                        sx: 1,
                        sy: 1,
                    });
                    list.classList.remove('km-header__menu--glide');
                    list.classList.add('km-header__menu--lit');
                }
                lit = link;
            };
            const leave = () => {
                clearTimeout(fade);
                fade = setTimeout(out, DROPDOWN_GLIDE_LEAVE_MS);
            };

            list.addEventListener('pointerover', (event) => {
                if (!mouse(event)) return;
                const link = event.target.closest('a[href]');
                if (link && list.contains(link)) to(link);
                else leave();
            }, { passive: true });
            list.addEventListener('pointerleave', (event) => {
                if (mouse(event)) leave();
            }, { passive: true });
            list.addEventListener('focusin', (event) => {
                const link = event.target.closest('a[href]');
                if (link?.matches(':focus-visible')) to(link);
            });
            list.addEventListener('keydown', (event) => {
                const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
                if (!step) return;
                const links = [...list.querySelectorAll('a[href]')];
                const at = links.indexOf(document.activeElement);
                if (at < 0) return;
                event.preventDefault();
                links[(at + step + links.length) % links.length].focus();
            });
            return out;
        };
        const hide = () => {
            clearTimeout(timer);
            if (!current) return;
            current.out();
            current.group.classList.remove('km-header__nav-group--open');
            current.trigger.setAttribute('aria-expanded', 'false');
            current = null;
            document.removeEventListener('mousemove', track);
            leave?.();
            trail.length = 0;
        };
        const show = (menu, hover = false) => {
            clearTimeout(timer);
            if (current === menu) return;
            hide();
            menu.group.classList.add('km-header__nav-group--open');
            place(menu);
            menu.trigger.setAttribute('aria-expanded', 'true');
            current = menu;
            hovered = hover ? performance.now() : 0;
            document.addEventListener('mousemove', track, { passive: true });
            leave = onPage(document, 'pointerdown', outside);
        };
        const toggle = (menu) => {
            if (current !== menu) show(menu);
            else if (performance.now() - hovered > DROPDOWN_PIN_MS) hide();
        };
        const later = (fn, delay) => {
            clearTimeout(timer);
            timer = setTimeout(fn, delay);
        };

        const dropdown = (group, trigger, list) => {
            const menu = { group, trigger, list, out: glide(list) };
            const isLink = trigger.tagName === 'A';

            group.addEventListener('pointerenter', (event) => {
                if (!mouse(event)) return;
                if (current === menu) {
                    clearTimeout(timer);
                } else if (!current) {
                    later(() => show(menu, true), DROPDOWN_OPEN_DELAY_MS);
                } else {
                    const until = performance.now()
                        + DROPDOWN_SWITCH_DELAY_MS + DROPDOWN_AIM_MS;
                    const attempt = () => {
                        if (aimed() && performance.now() < until) {
                            later(attempt, DROPDOWN_AIM_STEP_MS);
                        } else show(menu, true);
                    };
                    later(attempt, DROPDOWN_SWITCH_DELAY_MS);
                }
            }, { passive: true });
            group.addEventListener('pointerleave', (event) => {
                if (!mouse(event)) return;
                if (group.querySelector(':focus-visible')) return;
                const until = performance.now()
                    + DROPDOWN_CLOSE_DELAY_MS + DROPDOWN_AIM_MS;
                const attempt = () => {
                    if (aimed() && performance.now() < until) {
                        later(attempt, DROPDOWN_AIM_STEP_MS);
                    } else hide();
                };
                later(attempt, DROPDOWN_CLOSE_DELAY_MS);
            }, { passive: true });
            group.addEventListener('focusout', (event) => {
                if (current === menu
                    && !group.contains(event.relatedTarget)) hide();
            });
            if (!isLink) trigger.addEventListener('click', () => toggle(menu));
            trigger.addEventListener('keydown', (event) => {
                if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    show(menu);
                    list.querySelector('a[href]')?.focus();
                }
            });
            group.addEventListener('keydown', (event) => {
                if (event.key !== 'Escape' || current !== menu) return;
                hide();
                trigger.focus();
            });
        };
        window.addEventListener('resize', hide, { passive: true });

        nav.querySelectorAll('.km-header__nav-group').forEach((group) => {
            dropdown(
                group,
                group.querySelector(':scope > .caption, :scope > a'),
                group.querySelector(':scope > ul'),
            );
        });
    }

