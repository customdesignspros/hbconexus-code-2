const menuButton = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');

function closeMenu() {
    menuButton.setAttribute('aria-expanded', 'false');
}

menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!expanded));
});

document.addEventListener('click', event => {
    if (!menuButton.contains(event.target)) closeMenu();
});

document.addEventListener('focusin', event => {
    if (!navigation.contains(event.target) && event.target !== menuButton) closeMenu();
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuButton.focus();
    }
});

const desktopMenu = window.matchMedia('(min-width: 1140px)');
desktopMenu.addEventListener('change', closeMenu);

// Resources is a section on the home page, with its own mobile menu link.
const resourcesLink = navigation.querySelector('a[href="#resources"]');
if (resourcesLink) {
    const homeLink = navigation.querySelector('a[href="index.html"]');
    function updateCurrentLink() {
        const onResources = !desktopMenu.matches && location.hash === resourcesLink.hash;
        if (onResources) {
            homeLink.removeAttribute('aria-current');
            resourcesLink.setAttribute('aria-current', 'location');
        } else {
            resourcesLink.removeAttribute('aria-current');
            homeLink.setAttribute('aria-current', 'page');
        }
    }
    updateCurrentLink();
    window.addEventListener('hashchange', updateCurrentLink);
    desktopMenu.addEventListener('change', updateCurrentLink);
}

// Content stays visible by default, including when scripting or motion is disabled.
function setupReveals() {
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
    if (!window.IntersectionObserver || !Element.prototype.animate) return;

    const active = new Map();
    const fadeFrom = x => ({ opacity: [0, 1], translate: [x + 'px 0', '0 0'] });
    const left = fadeFrom(-100);
    const right = fadeFrom(100);
    const slide = fadeFrom(45);
    const zoom = { opacity: [0, 1], scale: [.65, 1] };
    const rise = { opacity: [0, 1], translate: ['0 20px', '0 0'] };

    function effectFor(item) {
        if (item.matches('.split > *, .box-container-1 .row > *, .heading-1 .row > *, .contact-layout > *, .contact-options > *')) {
            // The second home-page row reverses the text and photo.
            const reverse = item.parentElement.id === 'about';
            return item.matches(':first-child') !== reverse ? left : right;
        }
        if (item.matches('.tablet-copy')) return right;
        if (item.matches('.the-impact-section .col-lg-6')) return left;
        if (item.matches('.the-impact-section .box, .demo-section h2, blockquote')) return zoom;
        if (item.matches('article, .card-container .row > *, .latest-article-section .row > *')) return slide;
        return rise;
    }

    const observer = new IntersectionObserver(entries => {
        const groups = new Map();
        for (const entry of entries) {
            const item = entry.target;
            // Replay on the next downward pass, without animating the return scroll.
            if (!entry.isIntersecting || active.has(item)) continue;
            // Leave restored scroll positions, anchor destinations and focused controls alone.
            if (!motion.matches || entry.boundingClientRect.top < 0 ||
                item.matches(':target, :focus-within') || item.querySelector(':target')) continue;

            const parent = item.parentElement;
            const index = groups.get(parent) || 0;
            groups.set(parent, index + 1);
            const effect = effectFor(item);
            const animation = item.animate(effect, {
                duration: effect === slide ? 300 : 400,
                delay: effect === left || effect === right ? 0 : Math.min(index, 4) * 50,
                easing: 'ease',
                fill: 'backwards'
            });
            active.set(item, animation);
            animation.onfinish = animation.oncancel = () => active.delete(item);
        }
    });

    document.querySelectorAll(`
        .box-container-1 .row > *, .heading-1 .row > *, .card-container .row > *,
        .the-impact-section .col-lg-6, .the-impact-section .box,
        .latest-article-section .main-block > :is(p, h2), .latest-article-section .row > *,
        .split > *, .tablet-copy, .inner-section.text-center > .container > :is(h2, p),
        .benefit-grid > *, .role-grid > *, .value-grid > *, .approach-grid > *, .philosophy-grid > *,
        .contact-options > *, .contact-layout > *, .demo-section .container > *, footer .main-block > *
    `).forEach(item => observer.observe(item));

    document.addEventListener('focusin', event => {
        for (const [item, animation] of active) {
            if (item.contains(event.target)) animation.cancel();
        }
    });
    motion.addEventListener('change', () => active.forEach(animation => animation.cancel()));
}

setupReveals();
