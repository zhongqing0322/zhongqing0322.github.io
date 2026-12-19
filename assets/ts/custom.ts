const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const motionAllowed = () => !reducedMotion.matches && root.dataset.motion !== 'paused';
const readPreference = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const savePreference = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch {} };
// Recompute on cached-page restoration as well as ordinary page loads.
const updatePageDirection = () => {
    let source = document.referrer;
    try { source = sessionStorage.getItem('journal-page-source') || source; } catch {}
    let returning = false;
    try {
        const previous = new URL(source, location.href);
        const homePath = document.querySelector<HTMLAnchorElement>('.journal-brand')?.pathname || '/';
        const fromArticle = previous.pathname.startsWith(`${homePath}p/`);
        const toArticle = location.pathname.startsWith(`${homePath}p/`);
        returning = previous.origin === location.origin && previous.pathname !== location.pathname &&
            (location.pathname === homePath || (fromArticle && !toArticle));
    } catch {}
    root.dataset.pageDirection = returning ? 'back' : 'forward';
};
updatePageDirection();
window.addEventListener('pagereveal', event => {
    updatePageDirection();
    // The curtain should reveal a complete page, not another entrance animation.
    if ((event as Event & { viewTransition?: unknown }).viewTransition) root.classList.add('scene-entered');
});
window.addEventListener('pageshow', updatePageDirection);
window.addEventListener('pagehide', () => {
    try { sessionStorage.setItem('journal-page-source', location.href); } catch {}
});
root.dataset.motion = readPreference('journal-motion') === 'paused' ? 'paused' : 'running';
if (root.dataset.motion === 'paused') root.classList.add('scene-entered');

const cover = document.querySelector<HTMLElement>('.cover-window');
if (cover) {
    cover.querySelector('.cover-landscape')?.addEventListener('animationend', () => root.classList.add('scene-entered'), { once: true });
    let frame = 0;
    let sceneTop = window.scrollY + cover.getBoundingClientRect().top;
    const updateScene = () => {
        frame = 0;
        if (!motionAllowed()) return;
        const progress = Math.max(0, Math.min((window.scrollY - sceneTop + 70) / 420, 1));
        cover.style.setProperty('--distance', String(progress));
        cover.style.setProperty('--scene-shift', `${progress * (window.innerWidth < 761 ? 45 : 105)}px`);
        cover.style.setProperty('--sky-scroll', `${progress * 18}px`);
        cover.style.setProperty('--copy-scroll', `${progress * -20}px`);
    };
    const requestScene = () => { if (!frame) frame = requestAnimationFrame(updateScene); };
    window.addEventListener('scroll', requestScene, { passive: true });
    window.addEventListener('resize', () => { sceneTop = window.scrollY + cover.getBoundingClientRect().top; requestScene(); });
    window.addEventListener('journal:motion', requestScene);
    cover.addEventListener('pointermove', event => {
        if (!motionAllowed() || !finePointer.matches) return;
        const rect = cover.getBoundingClientRect();
        cover.style.setProperty('--sky-x', `${((event.clientX - rect.left) / rect.width - .5) * -18}px`);
        cover.style.setProperty('--sky-y', `${((event.clientY - rect.top) / rect.height - .5) * -12}px`);
    });
    cover.addEventListener('pointerleave', () => {
        cover.style.setProperty('--sky-x', '0px');
        cover.style.setProperty('--sky-y', '0px');
    });
    requestScene();
}

// Reveal once, so previously read content stays visible on the way back up.
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: .08, rootMargin: '0px 0px 35px 0px' });
    document.querySelectorAll<HTMLElement>('.field-section-heading, .notebook-entry, .field-entry-row, .index-card, .subscribe-card, .desk-note, .colophon-strip').forEach((element, index) => {
        element.dataset.reveal = '';
        element.style.setProperty('--reveal-delay', `${index % 3 * 65}ms`);
        observer.observe(element);
    });
    root.classList.add('motion-ready');
}
document.querySelectorAll<HTMLElement>('.notebook-entry').forEach(card => {
    let frame = 0;
    card.addEventListener('pointermove', event => {
        if (!motionAllowed() || !finePointer.matches) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
            const rect = card.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;
            card.style.setProperty('--tilt-x', `${(.5 - y) * 3}deg`);
            card.style.setProperty('--tilt-y', `${(x - .5) * 3}deg`);
            card.style.setProperty('--glow-x', `${x * 100}%`);
            card.style.setProperty('--glow-y', `${y * 100}%`);
        });
    });
    card.addEventListener('pointerleave', () => {
        cancelAnimationFrame(frame);
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
    });
});

type DialogMotion = { trigger?: HTMLElement; animation?: Animation; version: number };
const dialogMotions = new WeakMap<HTMLDialogElement, DialogMotion>();
function moveDialog(dialog: HTMLDialogElement, opening: boolean) {
    const state = dialogMotions.get(dialog)!;
    const version = ++state.version;
    const current = getComputedStyle(dialog);
    const interrupted = !!state.animation;
    const fromTransform = current.transform;
    const fromOpacity = current.opacity;
    state.animation?.cancel();
    state.animation = undefined;
    dialog.dataset.state = opening ? 'open' : 'closing';
    if (!motionAllowed()) { if (!opening) dialog.close(); return; }
    const rect = dialog.getBoundingClientRect();
    const source = state.trigger?.getBoundingClientRect();
    const hasSource = source && source.width > 0 && source.height > 0 && state.trigger !== document.body;
    const dx = hasSource ? Math.max(0, Math.min(innerWidth, source.left + source.width / 2)) - rect.left - rect.width / 2 : 0;
    const dy = hasSource ? Math.max(0, Math.min(innerHeight, source.top + source.height / 2)) - rect.top - rect.height / 2 : -24;
    const scale = hasSource ? Math.max(.18, Math.min(.6, source.width / rect.width)) : .95;
    const folded = `translate(${dx}px, ${dy}px) scale(${scale})`;
    const animation = dialog.animate([
        { transform: interrupted ? fromTransform : opening ? folded : 'none', opacity: interrupted ? fromOpacity : opening ? 0 : 1 },
        { transform: opening ? 'none' : folded, opacity: opening ? 1 : 0 }
    ], { duration: opening ? 380 : 240, easing: opening ? 'cubic-bezier(.16, 1, .3, 1)' : 'cubic-bezier(.4, 0, 1, 1)', fill: 'both' });
    state.animation = animation;
    void animation.finished.then(() => {
        if (state.version !== version) return;
        state.animation = undefined;
        if (!opening) dialog.close();
        animation.cancel();
    }).catch(() => {});
}
function openDialog(dialog: HTMLDialogElement, trigger?: HTMLElement) {
    if (dialog.open && dialog.dataset.state !== 'closing') return;
    if (!dialog.open) {
        dialogMotions.set(dialog, { trigger, version: 0 });
        dialog.showModal();
    }
    moveDialog(dialog, true);
}
function closeDialog(dialog: HTMLDialogElement) {
    if (dialog.open && dialog.dataset.state !== 'closing') moveDialog(dialog, false);
}
document.querySelectorAll<HTMLDialogElement>('.journal-dialog').forEach(dialog => {
    dialog.querySelector('.dialog-close')?.addEventListener('click', () => closeDialog(dialog));
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); });
    dialog.addEventListener('close', () => {
        const state = dialogMotions.get(dialog);
        state?.animation?.cancel();
        if (state) { state.animation = undefined; ++state.version; }
        delete dialog.dataset.state;
        state?.trigger?.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', event => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeDialog(dialog);
    });
});
type SearchNote = { title: string; content: string; permalink: string; date: string };
const searchDialog = document.querySelector<HTMLDialogElement>('#search-dialog');
if (searchDialog) {
    const input = searchDialog.querySelector<HTMLInputElement>('#quick-search-input')!;
    const results = searchDialog.querySelector<HTMLElement>('.quick-search-results')!;
    const status = searchDialog.querySelector<HTMLElement>('.quick-search-status')!;
    let indexPromise: Promise<SearchNote[]> | undefined;
    let version = 0;
    let timer = 0;
    let selected = -1;
    const select = (index: number, focus = false) => {
        const links = Array.from(results.querySelectorAll<HTMLAnchorElement>('a'));
        selected = Math.max(-1, Math.min(index, links.length - 1));
        links.forEach((link, i) => link.classList.toggle('is-selected', i === selected));
        if (focus && links[selected]) links[selected].focus();
    };
    const findNotes = async () => {
        const current = ++version;
        const query = input.value.trim();
        status.textContent = '正在翻找记录…';
        try {
            indexPromise ??= fetch(searchDialog.dataset.index!).then(response => {
                if (!response.ok) throw new Error('Search index unavailable');
                return response.json() as Promise<SearchNote[]>;
            });
            const notes = await indexPromise;
            if (current !== version) return;
            const terms = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
            const matches = notes.filter(note => terms.every(term => `${note.title} ${note.content}`.toLocaleLowerCase().includes(term)));
            results.replaceChildren();
            matches.slice(0, 8).forEach(note => {
                const url = new URL(note.permalink, window.location.origin);
                if (url.origin !== window.location.origin) return;
                const link = document.createElement('a');
                link.className = 'quick-search-result'; link.href = url.href;
                const title = document.createElement('strong'); title.textContent = note.title;
                const excerpt = document.createElement('small');
                const content = note.content.replace(/\s+/g, ' ').trim();
                const firstMatch = terms.length ? content.toLocaleLowerCase().indexOf(terms[0]) : 0;
                const start = Math.max(0, firstMatch - 24);
                excerpt.textContent = `${start ? '…' : ''}${content.slice(start, start + 100)}${content.length > start + 100 ? '…' : ''}`;
                link.append(title, excerpt); results.append(link);
            });
            selected = -1;
            status.textContent = query ? (matches.length ? `找到 ${matches.length} 条记录${matches.length > 8 ? '，显示前 8 条' : ''}` : '暂时没有找到，换个关键词试试。') : '从最近的记录开始';
        } catch {
            if (current !== version) return;
            indexPromise = undefined; results.replaceChildren();
            status.textContent = '记录暂时没有加载成功，可以稍后重试或前往搜索页。';
        }
    };
    const openSearch = (trigger?: HTMLElement) => {
        openDialog(searchDialog, trigger); input.focus(); void findNotes();
    };
    document.querySelectorAll<HTMLAnchorElement>('.header-search, .index-link[href$="/search/"]').forEach(trigger => trigger.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); openSearch(trigger);
    }));
    input.addEventListener('input', () => {
        ++version; selected = -1; results.replaceChildren(); status.textContent = '正在翻找记录…';
        window.clearTimeout(timer); timer = window.setTimeout(() => void findNotes(), 150);
    });
    searchDialog.querySelector('form')?.addEventListener('submit', event => {
        event.preventDefault();
        const links = results.querySelectorAll<HTMLAnchorElement>('a');
        if (links.length) window.location.assign(links[Math.max(0, selected)].href);
    });
    searchDialog.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            event.preventDefault();
            closeDialog(searchDialog);
            return;
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (event.key === 'ArrowUp' && selected <= 0) { select(-1); input.focus(); }
            else select(selected + (event.key === 'ArrowDown' ? 1 : -1), true);
        }
    });
    document.addEventListener('keydown', event => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !(event.target as HTMLElement).isContentEditable && !profileDialog?.open) {
            event.preventDefault();
            if (searchDialog.open && searchDialog.dataset.state !== 'closing') closeDialog(searchDialog);
            else openSearch(document.querySelector<HTMLElement>('.header-search') ?? document.activeElement as HTMLElement);
        }
    });
}

const header = document.querySelector<HTMLElement>('.journal-header');
if (header) {
    let previousY = Math.max(0, window.scrollY), distance = 0, direction = 0, pending = false;
    const updateHeader = () => {
        const maxY = Math.max(0, root.scrollHeight - window.innerHeight);
        const y = Math.max(0, Math.min(window.scrollY, maxY));
        const delta = y - previousY;
        previousY = y; pending = false;
        if (y < 24 || header.querySelector(':focus-visible')) { header.classList.remove('header-hidden'); distance = 0; return; }
        if (Math.abs(delta) < 1) return;
        const nextDirection = delta > 0 ? 1 : -1;
        distance = direction === nextDirection ? distance + Math.abs(delta) : Math.abs(delta);
        direction = nextDirection;
        if (distance >= 12) { header.classList.toggle('header-hidden', direction === 1 && y > header.offsetHeight); distance = 0; }
    };
    window.addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(updateHeader); } }, { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('header-hidden'));
}

// Reveal the new theme from the same control in either direction.
const themeButton = document.querySelector<HTMLButtonElement>('#dark-mode-toggle');
function setPalette(scheme: 'light' | 'dark') {
    root.dataset.scheme = scheme;
    savePreference('StackColorScheme', scheme);
    window.dispatchEvent(new CustomEvent('onColorSchemeChange', {detail:scheme}));
}
let themeTransitioning = false;
themeButton?.addEventListener('click', event => {
    event.stopImmediatePropagation();
    if (themeTransitioning) return;
    const doc = document as Document & { startViewTransition?: (callback: () => void) => { ready: Promise<void>; finished: Promise<void> } };
    const flip = () => {
        const until = new Date();
        const hour = until.getHours();
        until.setHours(hour < 6 ? 6 : hour < 16 ? 16 : hour < 19 ? 19 : 30, 0, 0, 0);
        savePreference('journal-manual-until', String(until.getTime()));
        root.removeAttribute('data-clock');
        setPalette(root.dataset.scheme === 'dark' ? 'light' : 'dark');
    };
    if (!doc.startViewTransition || !motionAllowed()) return flip();
    themeTransitioning = true;
    const bounds = themeButton.getBoundingClientRect();
    // Keyboard activation starts at the button centre as well.
    const x = event.detail ? event.clientX : bounds.left + bounds.width / 2;
    const y = event.detail ? event.clientY : bounds.top + bounds.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 2;
    root.dataset.themeTransition = 'circle';
    const transition = doc.startViewTransition(flip);
    void transition.ready.then(() => {
        root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] }, {
            duration: 560,
            easing: 'cubic-bezier(.4, 0, .2, 1)',
            pseudoElement: '::view-transition-new(root)',
            fill: 'both'
        });
    }).catch(() => { /* The preference still changes when a snapshot is skipped. */ });
    void transition.finished.catch(() => {}).finally(() => {
        delete root.dataset.themeTransition;
        themeTransitioning = false;
    });
}, { capture: true });

// Each visit starts with the local sky unless the reader chose a fixed theme.
function refreshSky() {
    const hour = new Date().getHours();
    root.dataset.period = hour < 6 || hour >= 19 ? 'night' : hour < 16 ? 'morning' : 'dusk';
    const automatic = Number(readPreference('journal-manual-until')) <= Date.now();
    if (automatic) {
        const scheme = root.dataset.period === 'night' ? 'dark' : 'light';
        if (root.dataset.scheme !== scheme) {
            setPalette(scheme);
        }
    }
    root.toggleAttribute('data-clock', automatic);
}
const photoClock = document.querySelector<HTMLTimeElement>('.photo-clock');
const dateLabel = new Intl.DateTimeFormat('zh-CN', { month:'long', day:'numeric', weekday:'short' });
let clockTimer: number;
const age = document.querySelector<HTMLElement>('.journal-age');
function updateClock() {
    window.clearTimeout(clockTimer);
    const now = new Date();
    refreshSky();
    if (photoClock) {
        const digits = [now.getHours(),now.getMinutes()].map(v => String(v).padStart(2,'0')).join(':');
        photoClock.dateTime = digits;
        photoClock.querySelector('strong')!.textContent = digits;
        photoClock.querySelector('span')!.textContent = dateLabel.format(now);
        photoClock.hidden = false;
    }
    clockTimer = window.setTimeout(updateClock, 60000 - Date.now() % 60000);
    if (age) {
        const elapsed = Math.max(0, Math.floor(Date.now() / 1000 - Number(age.dataset.since)));
        age.textContent = '从第一篇文章起，已陪伴你 ' + Math.floor(elapsed / 86400) + ' 天 ' + Math.floor(elapsed / 3600 % 24) + ' 小时';
    }
}
updateClock();
window.addEventListener('pageshow', updateClock);
document.addEventListener('visibilitychange', () => { if (!document.hidden) updateClock(); });

const author = document.querySelector<HTMLDialogElement>('#author-panel');
const portrait = document.querySelector<HTMLElement>('.cover-identity');
if (author && portrait) portrait.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openDialog(author, portrait);
});

const intro = document.querySelector<HTMLElement>('.cinema');
if (intro) {
    const skip = () => { intro.hidden = true; };
    intro.addEventListener('click', skip);
    intro.addEventListener('animationend', e => { if (e.animationName === 'lift-curtain') skip(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') skip(); });
    document.addEventListener('wheel', skip, { passive: true });
    window.addEventListener('journal:motion', skip);
    reducedMotion.addEventListener('change', skip);

}
const flyHome = document.querySelector<HTMLButtonElement>('.fly-home');
const progressLine = document.querySelector<HTMLElement>('.reading-line');
const story = document.querySelector<HTMLElement>('.article-content');
let waiting = false;
function measureRead() {
    waiting = false;
    const box = story?.getBoundingClientRect();
    const ratio = box ? (innerHeight - box.top) / Math.max(box.height,1)
        : scrollY / Math.max(1,root.scrollHeight - innerHeight);
    if (progressLine) progressLine.style.transform = 'scaleX(' + Math.max(0, Math.min(1,ratio)) + ')';
    header?.classList.toggle('drifting', scrollY > 40);
    if (flyHome) flyHome.hidden = scrollY < 300;
}
function scheduleRead() {
    if (!waiting) { waiting = true; requestAnimationFrame(measureRead); }
}
window.addEventListener('scroll', scheduleRead, { passive:true });
window.addEventListener('resize', scheduleRead);
window.addEventListener('pageshow', scheduleRead);
measureRead();
flyHome?.addEventListener('click', () => {
    if (motionAllowed()) flyHome.animate([{transform:'none'}, {transform:'translate(18px,-85px)',opacity:0}], {duration:420});
    window.scrollTo({top:0, behavior:motionAllowed() ? 'smooth' : 'instant'});
    document.querySelector<HTMLElement>('#main-content')?.focus({preventScroll:true});
});
import { mountMapleTrail } from './maple';
const trail = document.querySelector<HTMLElement>('.maple-trail');
if (trail) mountMapleTrail(trail, () => motionAllowed() && finePointer.matches);

const flight = document.querySelector<HTMLButtonElement>('.footer-flight');
const route = flight?.querySelector<SVGPathElement>('.flight-path');
const plane = flight?.querySelector<SVGGElement>('.footer-plane');
if (flight && plane && route) {
    const resting = plane.getAttribute('transform')!;
    flight.addEventListener('click', () => {
        if (flight.classList.contains('in-flight')) return;
        if (!motionAllowed()) {
            plane.setAttribute('transform', plane.getAttribute('transform') === resting ? 'translate(144 36) rotate(-144)' : resting);
            return;
        }
        flight.classList.add('in-flight');
        const length = route.getTotalLength();
        const start = performance.now();
        function fly(now: number) {
            const t = Math.min(1, Math.max(0, (now - start) / 3000));
            if (t >= 1 || !motionAllowed()) {
                plane!.setAttribute('transform', resting);
                flight!.classList.remove('in-flight');
                return;
            }
            const distance = length * (1 - Math.cos(Math.PI * t)) / 2;
            const point = route!.getPointAtLength(distance);
            const next = route!.getPointAtLength((distance + 1) % length);
            const angle = Math.atan2(next.y - point.y, next.x - point.x) * 180 / Math.PI;
            plane!.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ') rotate(' + angle + ')');
            requestAnimationFrame(fly);
        }
        requestAnimationFrame(fly);
    });
}
