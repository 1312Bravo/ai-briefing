const pages = [
  ['overview', 'Overview'], ['model-guide', 'Model guide'], ['pricing', 'Pricing'],
  ['news', 'News'], ['workflows', 'Tools & workflows'], ['archive', 'Archive'],
];
const editionDate = new URLSearchParams(location.search).get('edition');
const report = editions.find(edition => edition.date === editionDate) ?? editions[0];
const main = document.querySelector('#main');
const navigation = document.querySelector('#navigation');
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

function escapeText(value) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function formatDate(value) {
  return dateFormat.format(new Date(value));
}

function slug(label) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const tasks = report.tasks.map(([label, model, effort, cost, reason, alternative, confidence], index) => ({
  id: slug(label) + '-' + (index + 1),
  label, model, effort, cost, reason, alternative, confidence,
}));

function layout(content, sidebar) {
  return `<div class="reading-layout"><div class="reading-column">${content}</div>
    <aside class="sidebar" aria-label="Edition notes">${sidebar}</aside></div>`;
}

function sectionNotes(content, heading) {
  if (!content) return '';
  return `<section class="sidebar-section"><h2 class="sidebar-title">${heading}</h2>
    <div class="report-prose">${content}</div></section>`;
}

function overview() {
  const recommendations = tasks.map(task => `
    <tr><th scope="row"><a href="#model-guide/${task.id}">${escapeText(task.label)}</a></th>
      <td>${task.model}</td><td>${task.effort}</td><td>${task.cost}</td></tr>`).join('');
  return layout(`
    <section class="lead report-prose" id="developments"><h2>This edition</h2>${report.overview}
      <a class="text-link" href="#news">Read the developments</a>
    </section>
    <section class="section" id="recommendations">
      <div class="section-heading"><h2 id="choices-heading">What to choose</h2><a class="text-link" href="#model-guide">Full model guide</a></div>
      <div class="table-scroll" role="region" aria-labelledby="choices-heading" tabindex="0">
        <table class="choices-table"><thead><tr><th scope="col">Task</th><th scope="col">Recommended model</th>
          <th scope="col">Effort</th><th scope="col">Cost level</th></tr></thead><tbody>${recommendations}</tbody></table>
      </div>
    </section>
    <section class="section" id="try-this">
      <div class="section-heading"><h2>Tools & workflows</h2><a class="text-link" href="#workflows">All workflows</a></div>
      <article class="panel workflow-feature"><h3>${escapeText(report.workflows[0].title)}</h3>
        <a class="text-link" href="#workflows/1">Read the prompt</a>
      </article>
    </section>`, `
    <section class="sidebar-section"><h2 class="sidebar-title">In this briefing</h2>
      <nav class="contents" aria-label="On this page"><a href="#developments">This edition</a>
      <a href="#recommendations">Task recommendations</a><a href="#try-this">Tools & workflows</a></nav>
    </section>
    ${sectionNotes(report.intro, 'The edition')}${sectionNotes(report.sources, 'Sources')}`);
}

function guideCards(filter) {
  return tasks.filter(task => filter === 'all' || task.id === filter).map(task => `
    <article class="guide-card"><div class="guide-topline"><h2>${escapeText(task.label)}</h2>
      <span class="model-label">${task.model} · ${task.effort}</span></div>
      <p>${task.reason}</p><details><summary>When to try an alternative</summary><p>${task.alternative}</p></details>
      <div class="confidence">Confidence: ${task.confidence}</div>
    </article>`).join('');
}

function modelGuide(filter) {
  const selected = tasks.some(task => task.id === filter) ? filter : 'all';
  return layout(`<div class="toolbar"><label class="field" for="task-filter">Your task
    <select id="task-filter"><option value="all">All tasks</option>${tasks.map(task =>
      `<option value="${task.id}" ${selected === task.id ? 'selected' : ''}>${escapeText(task.label)}</option>`).join('')}
    </select></label></div><div class="panel" id="guide-cards">${guideCards(selected)}</div>`,
    sectionNotes(report.taskNotes, 'Recommendation notes') + sectionNotes(report.sources, 'Sources'));
}

function pricing() {
  const headings = ['Provider', 'Model', 'Input / output', 'Where to check access'];
  return layout(`<div class="table-scroll" role="region" aria-label="Model price comparison" tabindex="0">
    <table><caption>Public API prices</caption><thead><tr>${headings.map(heading =>
      `<th scope="col">${heading}</th>`).join('')}</tr></thead><tbody>${report.prices.map(row =>
      `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </div><div class="pricing-note report-prose">${report.priceNotes}</div>`, sectionNotes(report.sources, 'Sources'));
}

function news() {
  return layout(`<div class="panel"><article class="news-story report-prose">${report.news}</article></div>`,
    sectionNotes(report.sources, 'Sources'));
}

function workflowPage() {
  return `<div class="panel">${report.workflows.map((workflow, index) =>
    `<article class="workflow-card" id="workflow-${index + 1}"><h2>${escapeText(workflow.title)}</h2>
      <blockquote>${escapeText(workflow.prompt)}</blockquote>
      <button class="copy-button" data-copy="${index}"><span>Copy prompt</span></button>
      <p class="copy-help" hidden></p>
    </article>`).join('')}</div>`;
}

function archive() {
  const years = [...new Set(editions.map(edition => edition.date.slice(0, 4)))];
  return years.map(year => `<p class="archive-year">${year}</p><div class="panel">${editions
    .filter(edition => edition.date.startsWith(year)).map(edition =>
      `<a class="archive-entry" href="?edition=${edition.date}#overview"><h2>${escapeText(edition.title)}</h2>
        <time class="archive-date" datetime="${edition.date}">${formatDate(edition.date)}</time></a>`).join('')}</div>`).join('');
}

const renderers = { overview, 'model-guide': modelGuide, pricing, news, workflows: workflowPage, archive };
navigation.innerHTML = pages.map(([id, label]) => `<a href="#${id}" data-page="${id}">${label}</a>`).join('');
const editionTime = document.querySelector('.edition time');
editionTime.dateTime = report.date;
editionTime.textContent = formatDate(report.date);
let currentPage;

function render() {
  const [requested, detail] = location.hash.slice(1).split('/');
  const anchors = ['main', 'developments', 'recommendations', 'try-this'];
  if (requested === 'main' && currentPage) return;
  if (anchors.includes(requested) && currentPage === 'overview') return;
  const [id, label] = pages.find(([page]) => page === requested) ?? pages[0];
  navigation.querySelectorAll('a').forEach(link => {
    if (link.dataset.page === id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  main.innerHTML = `<div class="page-heading"><div>${id === 'archive' ? '' :
    `<div class="eyebrow">${formatDate(report.date)}</div>`}<h1>${label}</h1></div></div>${renderers[id](detail)}`;
  document.title = `${label} · AI Briefing`;
  document.querySelector('#announcement').textContent = '';
  if (currentPage) main.focus({ preventScroll: true });
  currentPage = id;
  const anchor = id === 'workflows' && detail ? document.getElementById(`workflow-${detail}`) :
    anchors.includes(requested) ? document.getElementById(requested) : null;
  if (anchor) anchor.scrollIntoView();
  else window.scrollTo({ top: 0, behavior: 'instant' });
}

main.addEventListener('change', event => {
  if (event.target.id !== 'task-filter') return;
  const filter = event.target.value;
  document.querySelector('#guide-cards').innerHTML = guideCards(filter);
  history.replaceState(null, '', `#model-guide${filter === 'all' ? '' : `/${filter}`}`);
  const task = tasks.find(item => item.id === filter);
  document.querySelector('#announcement').textContent = `Showing ${task?.label ?? 'all tasks'}.`;
});

main.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const help = button.nextElementSibling;
  try {
    await navigator.clipboard.writeText(report.workflows[Number(button.dataset.copy)].prompt);
    button.querySelector('span').textContent = 'Copied';
    help.hidden = true;
    document.querySelector('#announcement').textContent = 'Prompt copied to clipboard.';
    setTimeout(() => { button.querySelector('span').textContent = 'Copy prompt'; }, 2200);
  } catch {
    help.textContent = 'Select the prompt above and copy it with your keyboard.';
    help.hidden = false;
    document.querySelector('#announcement').textContent = help.textContent;
  }
});

window.addEventListener('hashchange', render);
render();
