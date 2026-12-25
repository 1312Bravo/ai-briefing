const params = new URLSearchParams(location.search);
const datedIssue = editions.find(edition => edition.date === params.get('edition'));
const report = datedIssue ?? editions[0];
const main = document.querySelector('#main');
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function formatDate(value) {
  return dateFormat.format(new Date(value));
}

function issueLink(edition, page = 'overview', anchor = '') {
  const query = new URLSearchParams();
  if (edition) query.set('edition', edition.date);
  if (page !== 'overview') query.set('section', page);
  const path = query.size ? '?' + query.toString() : 'index.html';
  return anchor ? path + '#' + encodeURIComponent(anchor) : path;
}

function issueNavigation() {
  const index = editions.indexOf(report);
  const older = editions[index + 1];
  const newer = editions[index - 1];
  if (!older && !newer) return '';
  return `<nav class="issue-navigation" aria-label="Adjacent issues">
    ${older ? `<a href="${issueLink(older)}">← Older issue</a>` : '<span></span>'}
    ${newer ? `<a href="${issueLink(newer)}">Newer issue →</a>` : '<span></span>'}
  </nav>`;
}

function showIssue() {
  const sections = issueSections(report);
  const defaultPage = sectionForBookmark(target);
  const active = sections.find(item => item.id === params.get('section'))
    ?? sections.find(item => item.id === defaultPage) ?? sections[0];
  main.innerHTML = renderIssue(report, sections, active, page => issueLink(datedIssue, page),
    report !== editions[0]) + issueNavigation();
  const words = [...main.querySelectorAll('.issue .article-section :is(p, li, blockquote, td)')]
    .map(element => element.textContent.trim()).join(' ').trim().split(/\s+/).length;
  document.querySelector('#reading-time').textContent = ` · ${Math.max(1, Math.ceil(words / 200))} min read`;
  document.title = `${active.label} · ${report.title} · AI Newsletter`;
}

function renderArchive() {
  const years = [...new Set(editions.map(edition => edition.date.slice(0, 4)))];
  main.innerHTML = `<h1>Issue archive</h1>${years.map(year =>
    `<section class="article-section"><h2>${year}</h2><ul class="archive-list">${editions
      .filter(edition => edition.date.startsWith(year)).map(edition =>
        `<li><a href="${issueLink(edition)}" aria-describedby="archive-date-${edition.date}">${escapeText(edition.title)}</a>
        <span class="archive-date" id="archive-date-${edition.date}"><time datetime="${edition.date}">${formatDate(edition.date)}</time>
        ${edition === editions[0] ? '<span>Latest issue</span>' : ''}</span></li>`).join('')}</ul></section>`).join('')}`;
  document.title = 'Archive · AI Newsletter';
}

main.addEventListener('click', async event => {
  const announcement = document.querySelector('#announcement');
  const provider = event.target.closest('[data-provider]');
  if (provider) {
    announcement.textContent = filterProvider(provider.closest('#news'), provider.dataset.provider);
    return;
  }
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  try {
    await navigator.clipboard.writeText(report.workflows[Number(button.dataset.copy)].prompt);
    button.textContent = 'Copied';
    announcement.textContent = 'Prompt copied to clipboard.';
    setTimeout(() => { button.textContent = 'Copy prompt'; }, 2200);
  } catch {
    announcement.textContent = 'Copy unavailable. Select the prompt text to copy it.';
    button.textContent = 'Select text to copy';
  }
});

main.addEventListener('change', event => {
  const picker = event.target.closest('[data-provider-picker]');
  if (picker) {
    document.querySelector('#announcement').textContent = filterProvider(picker.closest('#news'), picker.value);
  }
});

// Keep links from the previous layout usable when opening a saved issue.
function sectionForBookmark(id) {
  if (/^(story-\d+-\d+|news-provider-\d+)$/.test(id)) return 'news';
  if (/^(pricing|recommendations|workflows|area-\d+|task-\d+-\d+|legacy-task-\d+|workflow-\d+)$/.test(id)) {
    return 'current-state';
  }
  return id;
}

const legacySections = { developments: 'overview', 'model-guide': 'recommendations', 'try-this': 'workflows' };
function bookmarkTarget(hash) {
  const [anchor, detail] = hash.slice(1).split('/');
  return anchor === 'workflows' && detail ? `workflow-${detail}` : legacySections[anchor] ?? anchor;
}

function showBookmark() {
  const id = bookmarkTarget(location.hash);
  if (!id || id === 'top' || id === 'main') return;
  const bookmark = document.getElementById(id);
  if (!bookmark) return;
  const provider = bookmark.closest('[data-news-provider]');
  if (provider?.hidden) filterProvider(provider.closest('#news'), provider.dataset.newsProvider);
  bookmark.scrollIntoView({ behavior: 'instant' });
}

const target = bookmarkTarget(location.hash);
const anchor = location.hash.slice(1);
const isArchive = params.has('archive') || anchor === 'archive';

if (isArchive) renderArchive();
else showIssue();

const activeShelf = isArchive || report !== editions[0] ? '?archive=1' : 'index.html';
document.querySelector(`.issue-tabs a[href="${activeShelf}"]`).setAttribute('aria-current', isArchive ? 'page' : 'location');

if (!isArchive) {
  showBookmark();
  window.addEventListener('hashchange', showBookmark);
}
