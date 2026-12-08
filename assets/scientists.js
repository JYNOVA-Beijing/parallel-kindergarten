/*
 * 园内科学家资料。收到真实照片与介绍后，在此数组中添加成员即可。
 * 每位成员可填写：
 * name: 姓名（必填）
 * title: 园内职位
 * photo: 本地照片路径，例如 assets/scientists/姓名.jpg
 * introduction: 介绍，可用换行分段
 * summary: 专业背景
 * honors: 学术荣誉数组，每项包含 name，可选 url
 * expertise: 研究方向字符串数组
 * 新成员会自动加入立体循环轮播，不限制成员数量。
 * 数组为空时保留页面内的“即将更新”版式，不展示虚构成员。
 */
const SCIENTISTS = [
    {
        name: '王飞跃',
        title: '园长',
        photo: 'assets/scientists/wang-feiyue.png',
        summary: '智能系统专家',
        introduction: '中国科学院自动化研究所研究员、博士生导师\n澳门科技大学教授',
        honors: [
            { name: '电气与电子工程师协会会士', url: 'https://baike.baidu.com/item/电气与电子工程师协会会士/64338294' },
            { name: '国际系统工程联合会会士' },
            { name: '美国科学促进会会士', url: 'https://baike.baidu.com/item/美国科学促进会会士/2993769' },
            { name: '美国机械工程师学会会士', url: 'https://baike.baidu.com/item/美国机械工程师学会会士/1507726' },
            { name: '国际自动控制联合会会士', url: 'https://baike.baidu.com/item/国际自动控制联合会会士/6505059' },
            { name: '中国自动化学会会士', url: 'https://baike.baidu.com/item/中国自动化学会/6852168' },
            { name: '中国指挥与控制学会会士', url: 'https://baike.baidu.com/item/中国指挥与控制学会/4606013' }
        ]
    }
];

(() => {
    const grid = document.getElementById('scientists-grid');
    const people = SCIENTISTS.filter(person => person && typeof person.name === 'string' && person.name.trim());
    if (!grid) return;

    const placeholders = Array.from(grid.children)
        .filter(card => card.classList.contains('scientist-placeholder'))
        .slice(0, Math.max(0, 3 - people.length));
    const palettes = ['portrait-sage', 'portrait-sand', 'portrait-clay'];
    const fragment = document.createDocumentFragment();
    people.forEach((person, index) => {
        const card = document.createElement('article');
        card.className = 'scientist-card';
        const portrait = document.createElement('div');
        portrait.className = `scientist-portrait ${palettes[index % palettes.length]}`;
        const fallback = () => {
            portrait.replaceChildren();
            const initial = document.createElement('span');
            initial.className = 'portrait-fallback';
            initial.textContent = person.name.trim().slice(0, 1);
            initial.setAttribute('aria-hidden', 'true');
            portrait.append(initial);
        };
        if (typeof person.photo === 'string' && person.photo.trim()) {
            const photo = document.createElement('img');
            photo.src = person.photo;
            photo.alt = `${person.name}的照片`;
            photo.loading = 'lazy';
            photo.width = 360;
            photo.height = 330;
            photo.addEventListener('error', fallback, { once: true });
            portrait.append(photo);
        } else {
            fallback();
        }
        const information = document.createElement('div');
        information.className = 'scientist-information';
        const name = document.createElement('h3');
        name.textContent = person.name;
        const heading = document.createElement('div');
        heading.className = 'scientist-heading';
        heading.append(name);
        if (person.title) {
            const title = document.createElement('p');
            title.className = 'scientist-role';
            title.textContent = person.title;
            heading.append(title);
        }
        information.append(heading);
        if (person.summary) {
            const summary = document.createElement('p');
            summary.className = 'scientist-summary';
            summary.textContent = person.summary;
            information.append(summary);
        }
        if (person.introduction) {
            const introduction = document.createElement('p');
            introduction.className = 'scientist-description';
            introduction.textContent = person.introduction;
            information.append(introduction);
        }
        if (Array.isArray(person.honors) && person.honors.length) {
            const honors = document.createElement('details');
            honors.className = 'scientist-honors';
            const summary = document.createElement('summary');
            summary.textContent = `学术荣誉 · ${person.honors.length} 项`;
            const list = document.createElement('ul');
            person.honors.forEach(honor => {
                const item = document.createElement('li');
                if (honor.url) {
                    const link = document.createElement('a');
                    link.href = honor.url;
                    link.target = '_blank';
                    link.rel = 'noopener noreferrer';
                    link.textContent = honor.name;
                    item.append(link);
                } else {
                    item.textContent = honor.name;
                }
                list.append(item);
            });
            honors.append(summary, list);
            information.append(honors);
        }
        if (Array.isArray(person.expertise) && person.expertise.length) {
            const tags = document.createElement('div');
            tags.className = 'scientist-expertise';
            person.expertise.forEach(subject => {
                const tag = document.createElement('span');
                tag.textContent = subject;
                tags.append(tag);
            });
            information.append(tags);
        }
        card.append(portrait, information);
        fragment.append(card);
    });
    grid.replaceChildren(fragment, ...placeholders);
    if (!placeholders.length) document.getElementById('faculty-publication-note')?.remove();
})();

// Three visual positions recycle behind the stage; only the central original is interactive.
(() => {
    const carousel = document.querySelector('[data-scientist-carousel]');
    const stage = document.getElementById('scientists-grid');
    if (!carousel || !stage) return;
    const cards = Array.from(stage.children);
    if (!cards.length) return;

    const controls = carousel.querySelector('[data-carousel-controls]');
    const previous = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    const toggle = carousel.querySelector('[data-carousel-toggle]');
    const toggleLabel = carousel.querySelector('[data-carousel-toggle-label]');
    const footer = carousel.querySelector('[data-carousel-footer]');
    const currentLabel = carousel.querySelector('[data-carousel-current]');
    const total = carousel.querySelector('[data-carousel-total]');
    const position = carousel.querySelector('[data-carousel-position]');
    const announcement = carousel.querySelector('[data-carousel-announcement]');
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover)');
    const wrap = index => (index + cards.length) % cards.length;
    const format = number => String(number).padStart(2, '0');
    const duration = 720;
    let activeIndex = 0;
    let autoplay = !motion.matches;
    let inView = !('IntersectionObserver' in window);
    let transitioning = false;
    let pendingMeasure = false;
    let timer = null;
    let pointer = null;
    let suppressClickUntil = 0;
    let baselineHeight = 0;
    let offset = 0;
    let leftVisual;
    let rightVisual;

    cards.forEach((card, index) => {
        card.dataset.scientistIndex = index;
        card.setAttribute('role', 'group');
        card.setAttribute('aria-roledescription', '介绍卡片');
        card.setAttribute('aria-label', `第 ${index + 1} 张，共 ${cards.length} 张：${card.querySelector('h3')?.textContent || '科学家介绍'}`);
    });
    carousel.classList.add('is-rotating');
    total.textContent = format(cards.length);
    controls.hidden = cards.length < 2;
    footer.hidden = cards.length < 2;

    const transform = (x, y = 0, z = 0, angle = 0, scale = 1) =>
        `translate3d(calc(-50% + ${x}px), ${y}px, ${z}px) rotateY(${angle}deg) scale(${scale})`;
    const center = () => ({ transform: transform(0), opacity: 1 });
    const side = direction => ({ transform: transform(direction * offset, 25, -190, direction * -36, .86), opacity: .78 });
    const rearEdge = direction => ({ transform: transform(direction * offset * .8, 42, -620, direction * -60, .72), opacity: .24 });
    const rearCenter = () => ({ transform: transform(0, 48, -820, 0, .64), opacity: 0 });
    const put = (element, frame) => Object.assign(element.style, frame);
    const stopTimer = () => { window.clearTimeout(timer); timer = null; };
    const updateToggle = () => {
        toggleLabel.textContent = autoplay ? '暂停轮播' : '播放轮播';
        toggle.setAttribute('aria-label', autoplay ? '暂停科学家介绍循环播放' : '开始科学家介绍循环播放');
        toggle.classList.toggle('is-paused', !autoplay);
    };
    const schedule = () => {
        stopTimer();
        const active = cards[activeIndex];
        const reading = active.contains(document.activeElement) || active.querySelector('details[open]');
        const hovered = finePointer.matches && active.matches(':hover');
        if (!autoplay || cards.length < 2 || !inView || transitioning || pointer || reading || hovered || document.hidden) return;
        timer = window.setTimeout(() => turn(1, false), 4500);
    };
    const updateHeight = () => {
        stage.style.height = `${Math.max(baselineHeight, cards[activeIndex].offsetHeight) + 52}px`;
    };
    const cloneVisual = (index, direction) => {
        const visual = cards[wrap(index)].cloneNode(true);
        visual.classList.remove('is-active');
        visual.classList.add('scientist-reflection');
        visual.removeAttribute('data-scientist-index');
        visual.removeAttribute('id');
        visual.removeAttribute('role');
        visual.removeAttribute('aria-label');
        visual.removeAttribute('aria-roledescription');
        visual.setAttribute('aria-hidden', 'true');
        visual.dataset.visualSide = direction < 0 ? 'left' : 'right';
        visual.inert = true;
        visual.hidden = false;
        visual.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
        visual.querySelectorAll('a, button, summary, [tabindex]').forEach(element => {
            element.tabIndex = -1;
            if (element.tagName === 'A') element.removeAttribute('href');
        });
        visual.querySelectorAll('details').forEach(details => { details.open = false; });
        put(visual, side(direction));
        return visual;
    };
    const updatePosition = (announce = false) => {
        carousel.dataset.activeIndex = activeIndex;
        currentLabel.textContent = format(activeIndex + 1);
        const text = `第 ${activeIndex + 1} 张，共 ${cards.length} 张：${cards[activeIndex].querySelector('h3')?.textContent || '科学家介绍'}`;
        position.setAttribute('aria-label', text);
        if (announce) announcement.textContent = text;
    };
    const render = (announce = false) => {
        leftVisual?.remove();
        rightVisual?.remove();
        cards.forEach((card, index) => {
            const active = index === activeIndex;
            card.hidden = !active;
            card.inert = !active;
            card.classList.toggle('is-active', active);
            card.setAttribute('aria-hidden', String(!active));
            put(card, center());
        });
        if (cards.length > 1) {
            leftVisual = cloneVisual(activeIndex - 1, -1);
            rightVisual = cloneVisual(activeIndex + 1, 1);
            stage.append(leftVisual, rightVisual);
        }
        updatePosition(announce);
        updateHeight();
    };
    const measure = () => {
        if (transitioning) { pendingMeasure = true; return; }
        // Measure closed original cards together, then restore the active presentation.
        cards.forEach(card => { card.hidden = false; card.style.visibility = 'hidden'; });
        baselineHeight = Math.max(...cards.map(card => card.offsetHeight));
        offset = Math.min(stage.clientWidth * .36, cards[0].offsetWidth * .91);
        cards.forEach(card => { card.style.visibility = ''; card.hidden = card !== cards[activeIndex]; });
        render();
        schedule();
    };
    const turn = async (direction, manual = true) => {
        if (transitioning || cards.length < 2) return;
        stopTimer();
        const targetIndex = wrap(activeIndex + direction);
        const outgoing = cards[activeIndex];
        const incoming = cards[targetIndex];
        outgoing.querySelectorAll('details[open]').forEach(details => { details.open = false; });
        if (motion.matches || typeof incoming.animate !== 'function') {
            activeIndex = targetIndex;
            render(manual);
            schedule();
            return;
        }
        transitioning = true;
        carousel.dataset.transitioning = 'true';
        carousel.dataset.turnDirection = direction;
        previous.setAttribute('aria-disabled', 'true');
        next.setAttribute('aria-disabled', 'true');
        const enteringVisual = direction > 0 ? rightVisual : leftVisual;
        const returningVisual = direction > 0 ? leftVisual : rightVisual;
        enteringVisual.hidden = true;
        incoming.hidden = false;
        incoming.inert = true;
        incoming.setAttribute('aria-hidden', 'true');
        outgoing.inert = true;
        put(incoming, side(direction));
        const timing = { duration, easing: 'cubic-bezier(.22,.68,.24,1)', fill: 'forwards' };
        const entering = incoming.animate([side(direction), center()], timing);
        const leaving = outgoing.animate([center(), side(-direction)], timing);
        const recycle = async () => {
            const behind = returningVisual.animate([
                side(-direction), { ...rearEdge(-direction), offset: .6 }, rearCenter()
            ], { duration: duration / 2, easing: 'ease-in', fill: 'forwards' });
            await behind.finished;
            // Content changes only while the visual is behind the central card.
            const replacement = cloneVisual(targetIndex + direction, direction);
            returningVisual.replaceChildren(...Array.from(replacement.childNodes));
            returningVisual.className = replacement.className;
            put(returningVisual, rearCenter());
            behind.cancel();
            const reenter = returningVisual.animate([
                rearCenter(), { ...rearEdge(direction), offset: .4 }, side(direction)
            ], { duration: duration / 2, easing: 'ease-out', fill: 'forwards' });
            await reenter.finished;
            put(returningVisual, side(direction));
            reenter.cancel();
        };
        try {
            await Promise.all([entering.finished, leaving.finished, recycle()]);
        } finally {
            activeIndex = targetIndex;
            render(manual);
            entering.cancel();
            leaving.cancel();
            transitioning = false;
            carousel.dataset.transitioning = 'false';
            previous.removeAttribute('aria-disabled');
            next.removeAttribute('aria-disabled');
            if (pendingMeasure) { pendingMeasure = false; measure(); }
            else schedule();
        }
    };

    previous.addEventListener('click', () => turn(-1));
    next.addEventListener('click', () => turn(1));
    toggle.addEventListener('click', () => { autoplay = !autoplay; updateToggle(); schedule(); });
    stage.addEventListener('keydown', event => {
        if (event.target !== stage || transitioning) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            turn(event.key === 'ArrowRight' ? 1 : -1);
        } else if (event.key === 'Home' || event.key === 'End') {
            event.preventDefault();
            activeIndex = event.key === 'Home' ? 0 : cards.length - 1;
            render(true);
            schedule();
        }
    });
    cards.forEach(card => {
        card.addEventListener('pointerenter', schedule);
        card.addEventListener('pointerleave', () => window.requestAnimationFrame(schedule));
    });
    stage.addEventListener('focusin', schedule);
    stage.addEventListener('focusout', () => window.requestAnimationFrame(schedule));
    stage.addEventListener('toggle', () => { updateHeight(); schedule(); }, true);
    stage.addEventListener('dragstart', event => event.preventDefault());
    stage.addEventListener('pointerdown', event => {
        if (transitioning || event.button > 0 || event.target.closest('a, button, summary, details')) return;
        stopTimer();
        pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
        stage.setPointerCapture(event.pointerId);
    });
    const finishPointer = event => {
        if (!pointer || event.pointerId !== pointer.id) return;
        const dx = event.clientX - pointer.x;
        const dy = event.clientY - pointer.y;
        pointer = null;
        if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
        if (event.type !== 'pointercancel' && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
            suppressClickUntil = performance.now() + 500;
            turn(dx < 0 ? 1 : -1);
        } else schedule();
    };
    stage.addEventListener('pointerup', finishPointer);
    stage.addEventListener('pointercancel', finishPointer);
    stage.addEventListener('click', event => {
        if (performance.now() < suppressClickUntil || event.target.closest('a, button, summary, details')) return;
        const bounds = cards[activeIndex].getBoundingClientRect();
        if (event.clientX < bounds.left) turn(-1);
        else if (event.clientX > bounds.right) turn(1);
    });
    document.addEventListener('visibilitychange', schedule);
    motion.addEventListener('change', () => {
        if (motion.matches) autoplay = false;
        updateToggle();
        schedule();
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting && entries[0].intersectionRatio >= .2;
        schedule();
    }, { threshold: [0, .2] }).observe(stage);
    if ('ResizeObserver' in window) {
        let measuredWidth = 0;
        new ResizeObserver(entries => {
            const width = entries[0].contentRect.width;
            if (Math.abs(width - measuredWidth) > 1) { measuredWidth = width; measure(); }
        }).observe(stage);
        const cardObserver = new ResizeObserver(updateHeight);
        cards.forEach(card => cardObserver.observe(card));
    } else window.addEventListener('resize', measure);
    updateToggle();
    measure();
})();
