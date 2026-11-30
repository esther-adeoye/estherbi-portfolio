const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const safeLink = (value) => { try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; } };

async function loadSiteContent() {
  try {
    const response = await fetch('content/site.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Content request failed: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('EstherBI content could not be loaded.', error);
    return { projects: [], experience: [], skills: [], certifications: [] };
  }
}

function renderSite(state) {
  const projects = Array.isArray(state.projects) ? state.projects : [];
  const categories = ['All', ...new Set(projects.map(project => project.category).filter(Boolean))];
  let activeFilter = 'All';

  if (state.introLead) $('#introLead').textContent = state.introLead;
  if (state.introDetail) $('#introDetail').textContent = state.introDetail;
  if (state.about) $('#aboutText').textContent = state.about;
  if (state.photo) $('#profilePhoto').src = state.photo;

  const cvLinks = ['#cvTop', '#cvHero'].map(selector => $(selector));
  if (state.cv && safeLink(new URL(state.cv, window.location.href).href)) {
    cvLinks.forEach(link => { link.href = state.cv; link.download = state.cvName || 'Esther_Adeoye_CV.pdf'; link.hidden = false; });
  } else {
    cvLinks.forEach(link => { link.hidden = true; });
  }

  const emailLink = $('#emailLink');
  const copyEmailButton = $('#copyEmailBtn');
  const email = String(state.email || '').trim();
  if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    emailLink.href = `mailto:${email}`;
    emailLink.hidden = false;
    copyEmailButton.hidden = false;
    copyEmailButton.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(email); copyEmailButton.textContent = 'Copied ✓'; }
      catch { window.prompt('Copy your email address:', email); }
    });
  } else {
    emailLink.hidden = true;
    copyEmailButton.hidden = true;
  }

  for (const [key, id] of [['linkedin', 'linkedinLink'], ['github', 'githubLink']]) {
    const link = $('#' + id);
    const url = safeLink(state[key]);
    if (url) { link.href = url; link.hidden = false; }
    else link.hidden = true;
  }

  function renderProjects() {
    const filtered = projects.filter(project => activeFilter === 'All' || project.category === activeFilter);
    $('#filters').innerHTML = categories.map(category => `<button class="${activeFilter === category ? 'active' : ''}" data-filter="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('');
    $('#projectGrid').innerHTML = filtered.length ? filtered.map(project => `
      <article class="project-card">
        <span class="status ${project.status === 'Completed' ? 'completed' : project.status === 'In Progress' ? 'progress' : 'planned'}">● ${escapeHtml(project.status)}</span>
        <div class="project-visual" aria-hidden="true">${project.cover ? `<img class="project-cover" src="${escapeHtml(project.cover)}" alt="Screenshot of ${escapeHtml(project.title)}">` : [44,68,55,80,49,90,61,75,53,83,64,73].map(height => `<i style="--h:${height}%"></i>`).join('')}</div>
        <h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.description)}</p>
        <div class="tags"><span>${escapeHtml(project.category)}</span>${(project.tools || []).map(tool => `<span>${escapeHtml(tool)}</span>`).join('')}</div>
        <button class="view-project" data-project="${escapeHtml(project.id)}">View Project →</button>
      </article>`).join('') : '<p>Projects will appear here soon.</p>';
  }
  renderProjects();
  $('#filters').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (button) { activeFilter = button.dataset.filter; renderProjects(); }
  });
  $('#projectGrid').addEventListener('click', event => {
    const button = event.target.closest('[data-project]');
    if (!button) return;
    const project = projects.find(item => item.id === button.dataset.project);
    if (!project) return;
    const resources = [
      ['powerbiUrl', 'Power BI Dashboard'],
      ['githubUrl', 'GitHub Repository'],
      ['demoUrl', 'Live Demo']
    ].map(([key, label]) => safeLink(project[key]) ? `<a href="${escapeHtml(safeLink(project[key]))}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : '').join('');
    const gallery = (project.gallery || []).filter(Boolean).map((source, index) => `<img src="${escapeHtml(source)}" alt="${escapeHtml(project.title)} screenshot ${index + 1}">`).join('');
    $('#dialogContent').innerHTML = `<p class="eyebrow">${escapeHtml(project.category)} · ${escapeHtml(project.status)}</p><h2>${escapeHtml(project.title)}</h2><p>${escapeHtml(project.description)}</p><h3>Case study overview</h3><div class="case-study-copy">${escapeHtml(project.detail || 'Case study details will be added.').replace(/\n/g, '<br><br>')}</div><p class="tiny">Tools: ${escapeHtml((project.tools || []).join(', '))}</p><div class="project-resource-links">${resources}</div>${gallery ? `<div class="case-gallery">${gallery}</div>` : ''}`;
    $('#projectDialog').showModal();
  });

  const experience = Array.isArray(state.experience) ? state.experience : [];
  $('#experienceGrid').innerHTML = experience.map(item => `<article class="info"><h3>${escapeHtml(item.role)}</h3><p>${escapeHtml(item.company)}</p><p>${escapeHtml(item.summary)}</p></article>`).join('');
  $('#skillChips').innerHTML = (state.skills || []).map(skill => `<span>${escapeHtml(skill)}</span>`).join('');
  const certifications = Array.isArray(state.certifications) ? state.certifications : [];
  $('#certificationGrid').innerHTML = certifications.length ? certifications.map(certificate => `
    <article class="certification-card"><div class="certification-media">${certificate.fileType === 'application/pdf' ? `<iframe src="${escapeHtml(certificate.file)}" title="${escapeHtml(certificate.name)} certificate" loading="lazy"></iframe>` : `<a href="${escapeHtml(certificate.file)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(certificate.name)} certificate"><img src="${escapeHtml(certificate.file)}" alt="${escapeHtml(certificate.name)} certificate"></a>`}</div>
    <div class="certification-caption"><h3>${escapeHtml(certificate.name)}</h3><p>${escapeHtml(certificate.issuer || '')}</p>${certificate.date ? `<span>${escapeHtml(certificate.date)}</span>` : ''}</div></article>`).join('') : '<p class="cert-empty">Certifications will appear here once added.</p>';

  if (state.dashboardImage) {
    const dashboard = $('#homepageDashboard');
    dashboard.classList.add('dashboard-screenshot');
    dashboard.innerHTML = `<img src="${escapeHtml(state.dashboardImage)}" alt="POS and Merchant Performance Power BI dashboard screenshot">`;
  }
}

$('#closeDialog').addEventListener('click', () => $('#projectDialog').close());
$('#projectDialog').addEventListener('click', event => { if (event.target.id === 'projectDialog') $('#projectDialog').close(); });
$('#year').textContent = new Date().getFullYear();
$('#menuBtn').addEventListener('click', () => $('.top nav').classList.toggle('open'));
document.querySelectorAll('.top nav a').forEach(link => link.addEventListener('click', () => $('.top nav').classList.remove('open')));

const theme = localStorage.getItem('estherbi-theme') || 'dark';
document.body.dataset.theme = theme;
$('#themeBtn').textContent = theme === 'dark' ? '☾' : '☀';
$('#themeBtn').addEventListener('click', () => {
  const nextTheme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('estherbi-theme', nextTheme);
  document.body.dataset.theme = nextTheme;
  $('#themeBtn').textContent = nextTheme === 'dark' ? '☾' : '☀';
});

// Decorative background animation.
const canvas = $('#stars');
const context = canvas.getContext('2d');
let stars = [], width = 0, height = 0, frame = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function resizeCanvas() {
  const ratio = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth; height = innerHeight;
  canvas.width = width * ratio; canvas.height = height * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  stars = Array.from({ length: Math.min(130, Math.floor(width * height / 9500)) }, () => ({ x: Math.random() * width, y: Math.random() * height, r: .5 + Math.random() * 1.6, speed: .05 + Math.random() * .16, alpha: .3 + Math.random() * .6 }));
}
addEventListener('resize', resizeCanvas); resizeCanvas();
function drawStars() {
  context.clearRect(0, 0, width, height);
  const light = document.body.dataset.theme === 'light';
  for (const star of stars) {
    context.beginPath();
    context.fillStyle = light ? `rgba(92,65,172,${star.alpha * .3})` : `rgba(189,177,255,${star.alpha})`;
    context.shadowBlur = light ? 0 : 9; context.shadowColor = '#a07aff';
    context.arc(star.x, star.y, star.r, 0, Math.PI * 2); context.fill();
    if (!reducedMotion) { star.y -= star.speed; star.x += Math.sin(frame * .002 + star.y * .01) * .07; if (star.y < 0) star.y = height; }
  }
  context.shadowBlur = 0; frame++;
  if (!reducedMotion) requestAnimationFrame(drawStars);
}
drawStars();
loadSiteContent().then(renderSite);
