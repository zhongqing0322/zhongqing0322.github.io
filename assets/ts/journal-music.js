(() => {
    const root = document.querySelector('[data-journal-music]');
    if (!root) return;
    const audio = root.querySelector('[data-music-audio]');
    const play = root.querySelector('[data-music-play]');
    const toggle = root.querySelector('[data-music-toggle]');
    const seek = root.querySelector('[data-music-seek]');
    const time = root.querySelector('[data-music-time]');
    const status = root.querySelector('[data-music-status]');
    const iconPlay = root.querySelector('[data-music-icon-play]');
    const iconPause = root.querySelector('[data-music-icon-pause]');
    const key = 'journal-music-v1:' + audio.getAttribute('src');
    const read = () => {
        try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; }
    };
    const stored = read();
    let stopped = stored.stopped === true;
    let restored = false;
    audio.volume = 0.35;

    if (toggle) {
        function setExpanded(expanded) {
            root.toggleAttribute('data-mobile-expanded', expanded);
            toggle.setAttribute('aria-expanded', String(expanded));
            toggle.setAttribute('aria-label', expanded ? '收起音乐播放器' : '展开音乐播放器');
        }
        toggle.addEventListener('click', () => setExpanded(!root.hasAttribute('data-mobile-expanded')));
        root.addEventListener('keydown', event => {
            if (event.key === 'Escape' && root.hasAttribute('data-mobile-expanded') && toggle.getClientRects().length) {
                event.stopPropagation();
                setExpanded(false);
                toggle.focus();
            }
        });
        toggle.hidden = false;
        root.setAttribute('data-can-collapse', '');
    }

    function save() {
        const position = restored ? audio.currentTime : stored.position;
        try { sessionStorage.setItem(key, JSON.stringify({ stopped, position })); } catch {}
    }
    function notice(message = '') {
        status.textContent = message;
        status.hidden = !message;
    }
    function format(value) {
        const seconds = Math.floor(value);
        return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    }
    function sync() {
        const playing = !audio.paused && !audio.ended;
        root.toggleAttribute('data-playing', playing);
        play.setAttribute('aria-label', playing ? '暂停' : '播放');
        iconPlay.toggleAttribute('hidden', playing);
        iconPause.toggleAttribute('hidden', !playing);
        const ready = Number.isFinite(audio.duration) && audio.duration > 0;
        seek.disabled = !ready;
        seek.max = ready ? String(Math.floor(audio.duration)) : '0';
        seek.value = String(Math.floor(audio.currentTime));
        const max = Number(seek.max);
        seek.style.setProperty('--song-progress', max > 0 ? (100 * Number(seek.value) / max) + '%' : '0%');
        time.textContent = format(audio.currentTime) + (ready ? ' / ' + format(audio.duration) : '');
    }
    async function start(isAutomatic = false) {
        try {
            await audio.play();
            stopped = false;
            notice();
            save();
        } catch (error) {
            if (error.name === 'AbortError') return;
            if (isAutomatic && error.name === 'NotAllowedError') {
                notice(); // The visible play button is the manual fallback.
            } else {
                notice(error.name === 'NotAllowedError' ? '浏览器阻止了播放，请再点一次。' : '这首歌暂时无法播放。');
            }
        }
        sync();
    }

    play.addEventListener('click', () => {
        if (!audio.paused) {
            stopped = true;
            audio.pause();
            save();
        } else {
            start();
        }
    });
    seek.addEventListener('input', () => {
        if (!seek.disabled) audio.currentTime = Number(seek.value);
    });
    audio.addEventListener('loadedmetadata', () => {
        if (!restored && Number.isFinite(stored.position) && stored.position > 0 && stored.position < audio.duration - 0.5) {
            audio.currentTime = stored.position;
        }
        restored = true;
        sync();
    });
    audio.addEventListener('ended', () => {
        stopped = true;
        try { sessionStorage.setItem(key, JSON.stringify({ stopped, position: 0 })); } catch {}
        sync();
    });
    audio.addEventListener('playing', () => root.toggleAttribute('data-spinning', true));
    for (const event of ['pause', 'ended', 'waiting', 'error', 'emptied']) {
        audio.addEventListener(event, () => root.toggleAttribute('data-spinning', false));
    }
    audio.addEventListener('error', () => notice('这首歌暂时无法播放。'));
    for (const event of ['durationchange', 'timeupdate', 'play', 'pause', 'seeked']) audio.addEventListener(event, sync);
    window.addEventListener('pagehide', () => { if (!audio.ended) save(); });
    window.addEventListener('pageshow', event => {
        if (event.persisted) {
            const latest = read();
            stopped = latest.stopped === true;
            if (stopped) audio.pause();
            if (Number.isFinite(latest.position) && latest.position < audio.duration) audio.currentTime = latest.position;
            if (!stopped && audio.paused && root.dataset.autoplay === 'true') start(true);
            sync();
        }
    });
    sync();
    if (!stopped && root.dataset.autoplay === 'true') start(true);
})();
