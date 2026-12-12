const slides = document.querySelectorAll('.slide');
const progressNav = document.getElementById('progressNav');
const labels = ['Home','Data Projects','LLM & ML Projects','FullStack Projects','Education','Skills','Experience'];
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
if (updateHash && location.hash !== `#${project}`) location.hash = project;
}
function closeMenu(updateHash = true) {
closeAiChat(false);
const closedProject = current_project;
if (closedProject) document.getElementById(closedProject).classList.remove('open');
document.getElementById('sideMenu').classList.remove('open');
document.getElementById('menuOverlay').classList.remove('open');
current_project = null;
if (updateHash && closedProject && location.hash === `#${closedProject}`) {
    history.replaceState(null, '', `#${slides[current].id}`);
}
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

const projectPanel = document.getElementById(route);
if (projectPanel && route.startsWith('project_') && projectPanel.classList.contains('content')) {
    const projectSlideIndex = findProjectSlide(route);
    if (projectSlideIndex !== -1) goToSlide(projectSlideIndex, false);
    openMenu(route, false);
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