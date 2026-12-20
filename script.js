const slides = document.querySelectorAll('.slide');
const progressNav = document.getElementById('progressNav');
const labels = ['Home', 'Data Projects', 'LLM & ML Projects', 'FullStack Projects', 'Education', 'Skills', 'Experience'];
const projectSlugs = {
    project_1: 'train-tickets',
    project_2: 'virtual-classroom',
    project_3: 'dixon-gpt',
    project_4: 'cr-elections',
    project_5: 'flight-delay-prediction',
    project_6: 'data-population-dashboards',
    project_7: 'data-science-projects',
    project_8: 'data-bicycle-dashboards',
    project_9: 'data-products-dashboards',
    project_12: 'ecommerce-data',
    project_13: 'soccer-network-data',
    project_14: 'chathub-dixon',
    project_15: 'market-dixon',
    project_16: 'social-media-stats'
};
let current = 0;
let current_project;
let activeAiProjectName = null;
let aiChatTrigger = null;
const aiChatPanel = document.getElementById('aiChatPanel');
const aiChatFrame = document.getElementById('aiChatFrame');
const aiChatCloseButton = document.getElementById('aiChatClose');

document.querySelectorAll('.content[id^="project_"]').forEach(project => {
    const title = project.querySelector('.title');
    const leftColumn = project.querySelector('.left');
    const githubLink = project.querySelector('a[href*="github.com/"]');
    const id = project.id;
    if (id === "project_14") return;
    if (!title || !leftColumn || !githubLink) return;

    const githubPath = new URL(githubLink.href).pathname.split('/').filter(Boolean);
    const githubProjectName = githubPath.length > 1
        ? githubPath[githubPath.length - 1].replace(/\.git$/, '')
        : '';
    if (!githubProjectName) return;

    const accessibleTitle = title.cloneNode(true);
    accessibleTitle.querySelectorAll('br').forEach(lineBreak => lineBreak.replaceWith(' '));
    accessibleTitle.querySelectorAll('strong').forEach(emphasis => {
        emphasis.before(' ');
        emphasis.after(' ');
    });

    const askButton = document.createElement('button');
    askButton.type = 'button';
    askButton.className = 'ask-ai-button';
    askButton.textContent = 'Ask to AI';
    askButton.setAttribute(
        'aria-label',
        `Ask AI about ${accessibleTitle.textContent.replace(/\s+/g, ' ').trim()}`
    );
    askButton.addEventListener('click', () => openAiChat(githubProjectName, askButton));
    leftColumn.appendChild(askButton);
});

// Build progress dots
labels.forEach((label, i) => {
    const item = document.createElement('div');
    item.className = 'progress-item' + (i === 0 ? ' active' : '');
    item.innerHTML = `<span class="progress-num">${i + 1}.</span><span class="progress-label">${label}</span>`;
    item.onclick = () => goToSlide(i);
    progressNav.appendChild(item);
});

function goToSlide(index, updateHash = true) {
    if (index < 0 || index >= slides.length) return;
    if (current_project && index !== current) closeMenu(false);
    slides[current].classList.remove('active');
    document.querySelectorAll('.progress-item')[current].classList.remove('active');
    current = index;
    slides[current].classList.add('active');
    document.querySelectorAll('.progress-item')[current].classList.add('active');
    document.getElementById('prevBtn').disabled = current === 0;
    document.getElementById('nextBtn').disabled = current === slides.length - 1;
    if (updateHash && location.hash !== `#${slides[current].id}`) {
        location.hash = slides[current].id;
    }
}

function nextSlide() { if (current < slides.length - 1) goToSlide(current + 1); }
function prevSlide() { if (current > 0) goToSlide(current - 1); }

function findProjectSlide(project) {
    const handler = `openMenu('${project}')`;
    return Array.from(slides).findIndex(slide =>
        Array.from(slide.querySelectorAll('[onclick]')).some(card => card.getAttribute('onclick') === handler)
    );
}

function openMenu(project, updateHash = true) {
    const projectPanel = document.getElementById(project);
    if (!projectPanel) return;
    if (current_project && current_project !== project) closeMenu(false);
    current_project = project;
    document.getElementById('sideMenu').classList.add('open');
    document.getElementById('menuOverlay').classList.add('open');
    projectPanel.classList.add('open');
    const projectSlug = projectSlugs[project] || project;
    if (updateHash && location.hash !== `#${projectSlug}`) location.hash = projectSlug;
}
function closeMenu(updateHash = true) {
    closeAiChat(false);
    const closedProject = current_project;
    if (closedProject) document.getElementById(closedProject).classList.remove('open');
    document.getElementById('sideMenu').classList.remove('open');
    document.getElementById('menuOverlay').classList.remove('open');
    current_project = null;
    const closedProjectSlug = projectSlugs[closedProject] || closedProject;
    const closedProjectRoutes = [
        `#${closedProjectSlug}`,
        `#${closedProjectSlug}-live`,
        `#${closedProjectSlug}-video`
    ];
    if (updateHash && closedProject && closedProjectRoutes.includes(location.hash)) {
        history.replaceState(null, '', `#${slides[current].id}`);
    }
}

document.querySelectorAll('.carousel').forEach(carousel => {
    if (!carousel.querySelector('.carousel__slide[data-media]')) return;

    let routeUpdateTimeout;
    carousel.addEventListener('scroll', () => {
        window.clearTimeout(routeUpdateTimeout);
        routeUpdateTimeout = window.setTimeout(() => {
            const projectPanel = carousel.closest('.content[id^="project_"]');
            if (!projectPanel || !projectPanel.classList.contains('open') || current_project !== projectPanel.id) return;

            const mediaSlides = Array.from(carousel.querySelectorAll('.carousel__slide[data-media]'));
            const carouselLeft = carousel.getBoundingClientRect().left;
            const activeSlide = mediaSlides.reduce((nearest, slide) => {
                const nearestDistance = Math.abs(nearest.getBoundingClientRect().left - carouselLeft);
                const slideDistance = Math.abs(slide.getBoundingClientRect().left - carouselLeft);
                return slideDistance < nearestDistance ? slide : nearest;
            });
            const mediaType = activeSlide.dataset.media;
            const projectSlug = projectSlugs[projectPanel.id] || projectPanel.id;
            const mediaHash = mediaType === 'video' ? `#${projectSlug}-video` : `#${projectSlug}`;
            if (location.hash !== mediaHash) history.replaceState(null, '', mediaHash);
        }, 150);
    });
});

function showProjectMedia(projectPanel, mediaType) {
    const targetSlide = projectPanel.querySelector(`.carousel__slide[data-media="${mediaType}"]`);
    if (!targetSlide) return;

    requestAnimationFrame(() => {
        const carousel = targetSlide.closest('.carousel');
        if (!carousel) return;
        carousel.scrollLeft += targetSlide.getBoundingClientRect().left - carousel.getBoundingClientRect().left;
    });
}

function openAiChat(projectName, trigger) {
    const projectUrl = new URL('https://dixon-gpt.vercel.app/');
    projectUrl.searchParams.set('embed', '1');
    projectUrl.searchParams.set('project', projectName);

    if (activeAiProjectName !== projectName) {
        aiChatFrame.src = projectUrl.toString();
        activeAiProjectName = projectName;
    }

    aiChatTrigger = trigger;
    aiChatPanel.classList.add('open');
    aiChatPanel.setAttribute('aria-hidden', 'false');
    aiChatCloseButton.focus();
}

function closeAiChat(restoreFocus = true) {
    if (!aiChatPanel.classList.contains('open')) return;

    aiChatPanel.classList.remove('open');
    aiChatPanel.setAttribute('aria-hidden', 'true');
    if (restoreFocus && aiChatTrigger) aiChatTrigger.focus();
    aiChatTrigger = null;
}

function handleSearch(e) {
    const val = document.getElementById('searchInput').value.toLowerCase();
    const idx = labels.findIndex(l => l.toLowerCase().includes(val));
    if (e.key === 'Enter' && idx !== -1) goToSlide(idx);
}

function syncRouteFromHash() {
    const route = location.hash.slice(1);
    const sectionIndex = Array.from(slides).findIndex(slide => slide.id === route);
    const mediaRoute = route.match(/^(.*)-(live|video)$/);
    const projectRoute = mediaRoute ? mediaRoute[1] : route;

    if (!route) {
        if (current_project) closeMenu(false);
        goToSlide(0, false);
        return;
    }

    if (sectionIndex !== -1) {
        if (current_project) closeMenu(false);
        goToSlide(sectionIndex, false);
        return;
    }

    const matchedProject = Object.keys(projectSlugs).find(project => projectSlugs[project] === projectRoute);
    const legacyProject = projectSlugs[projectRoute] ? projectRoute : null;
    const project = matchedProject || legacyProject;
    const projectPanel = project && document.getElementById(project);
    if (projectPanel && projectPanel.classList.contains('content')) {
        if (mediaRoute && !projectPanel.querySelector(`.carousel__slide[data-media="${mediaRoute[2]}"]`)) return;
        const projectSlideIndex = findProjectSlide(project);
        if (projectSlideIndex !== -1) goToSlide(projectSlideIndex, false);
        openMenu(project, false);
        showProjectMedia(projectPanel, mediaRoute ? mediaRoute[2] : 'live');
        if (legacyProject || (mediaRoute && mediaRoute[2] === 'live')) {
            const mediaSuffix = mediaRoute && mediaRoute[2] === 'video' ? '-video' : '';
            history.replaceState(null, '', `#${projectSlugs[project]}${mediaSuffix}`);
        }
    }
}

// Keyboard navigation
document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') nextSlide();
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'Escape') closeAiChat();
});

goToSlide(0, false);
window.addEventListener('hashchange', syncRouteFromHash);
syncRouteFromHash();