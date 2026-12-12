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

function goToSlide(index) {
slides[current].classList.remove('active');
document.querySelectorAll('.progress-item')[current].classList.remove('active');
current = index;
slides[current].classList.add('active');
document.querySelectorAll('.progress-item')[current].classList.add('active');
document.getElementById('prevBtn').disabled = current === 0;
document.getElementById('nextBtn').disabled = current === slides.length - 1;
}

function nextSlide() { if (current < slides.length - 1) goToSlide(current + 1); }
function prevSlide() { if (current > 0) goToSlide(current - 1); }

function openMenu(project) {
current_project = project;
document.getElementById('sideMenu').classList.add('open');
document.getElementById('menuOverlay').classList.add('open');
document.getElementById(project).classList.add('open');/*this is where the project dive go */
}
function closeMenu() {
closeAiChat(false);
document.getElementById(current_project).classList.remove('open');
document.getElementById('sideMenu').classList.remove('open');
document.getElementById('menuOverlay').classList.remove('open');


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

// Keyboard navigation
document.addEventListener('keydown', e => {
if (e.key === 'ArrowRight') nextSlide();
if (e.key === 'ArrowLeft') prevSlide();
if (e.key === 'Escape') closeAiChat();
});

goToSlide(0);