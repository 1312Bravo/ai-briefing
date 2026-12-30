// Page state and interactions; uses shared.js helpers and issue.js rendering.
// Print the supporting text too, then restore the reader's disclosure choices.
const articleDetailsBeforePrint = new Map();
window.addEventListener('beforeprint', () => {
  for (const detail of [...document.querySelectorAll('.article-detail'), ...document.querySelectorAll('.model-details details')]) {
    if (!articleDetailsBeforePrint.has(detail)) articleDetailsBeforePrint.set(detail, detail.open);
    detail.open = true;
  }
});
window.addEventListener('afterprint', () => {
  for (const [detail, open] of articleDetailsBeforePrint) detail.open = open;
  articleDetailsBeforePrint.clear();
});
const params = new URLSearchParams(location.search);
const datedIssue = editions.find(edition => edition.date === params.get('edition'));
const report = datedIssue ?? editions[0];
const main = document.querySelector('#main');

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
  const requestedPage = params.get('section');
  const page = requestedPage === 'current-state' && defaultPage === 'pricing' ? defaultPage : requestedPage;
  const active = sections.find(item => item.id === page)
    ?? sections.find(item => item.id === defaultPage) ?? sections[0];
  main.innerHTML = renderIssue(report, sections, active, page => issueLink(datedIssue, page),
    report !== editions[0]) + issueNavigation();
  setupTableScrollHints();
  const words = [...main.querySelectorAll('.issue .article-section :is(p, li, blockquote)')]
    .map(element => element.textContent.trim()).join(' ').trim().split(/\s+/).length;
  document.querySelector('#reading-time').textContent = ` · ${Math.max(1, Math.ceil(words / 200))} min read`;
  document.title = `${active.label} · ${report.title} · Bravo AI Newsletter`;
}

function setupTableScrollHints() {
  for (const scroller of main.querySelectorAll('.table-scroll')) {
    const hint = scroller.previousElementSibling;
    if (!hint?.matches('[data-table-scroll-hint]')) continue;
    const update = () => { hint.hidden = scroller.scrollWidth <= scroller.clientWidth + 1; };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(update);
      observer.observe(scroller);
      if (scroller.firstElementChild) observer.observe(scroller.firstElementChild);
    } else {
      window.addEventListener('resize', update);
    }
  }
}

function renderArchive() {
  const years = [...new Set(editions.map(edition => edition.date.slice(0, 4)))];
  main.innerHTML = `<h1>Issue archive</h1>${years.map(year =>
    `<section class="article-section"><h2>${year}</h2><ul class="archive-list">${editions
      .filter(edition => edition.date.startsWith(year)).map(edition =>
        `<li><span><a href="${escapeText(issueLink(edition))}">${escapeText(edition.title)}</a></span>
        <span class="archive-date"><time datetime="${edition.date}">${formatDate(edition.date)}</time>
        ${edition === editions[0] ? '<span>Latest issue</span>' : ''}</span></li>`).join('')}</ul></section>`).join('')}`;
  document.title = 'Archive · Bravo AI Newsletter';
}

function priceSearchTerms(query) {
  return query.toLowerCase().split(/\||\s+or\s+/i)
    .map(term => term.trim().replace(/^["“](.*)["”]$/, '$1').trim())
    .filter(Boolean);
}

// Suggestions apply to the term at the caret, preserving other | alternatives.
function priceSearchSegment(value, caret = value.length) {
  const start = caret > 0 ? value.lastIndexOf('|', caret - 1) + 1 : 0;
  const next = value.indexOf('|', caret);
  const end = next < 0 ? value.length : next;
  return { start, end, term: value.slice(start, end).trim() };
}

function replacePriceSearchSegment(value, caret, replacement) {
  const { start, end } = priceSearchSegment(value, caret);
  const prefix = value.slice(0, start) + (start ? ' ' : '');
  const space = end < value.length && /\s$/.test(value.slice(start, end)) ? ' ' : '';
  return { value: prefix + replacement + space + value.slice(end), caret: prefix.length + replacement.length };
}

function closePriceSuggestions(field) {
  const input = field.querySelector('[data-price-search]');
  field.querySelector('.price-suggestions').hidden = true;
  input.setAttribute('aria-expanded', 'false');
  input.removeAttribute('aria-activedescendant');
}

function showPriceSuggestions(input) {
  const field = input.closest('.price-field');
  const list = field.querySelector('.price-suggestions');
  const table = input.closest('.pricing-table');
  const term = priceSearchSegment(input.value, input.selectionStart ?? input.value.length).term.toLowerCase();
  field.querySelector('.price-clear').hidden = !input.value;
  closePriceSuggestions(field);
  list.replaceChildren();
  if (!term) return;
  const names = new Set([...table.querySelectorAll('[data-price-row]')].map(row =>
    input.dataset.priceSearch === 'provider' ? row.dataset.priceRow
      : row.dataset.model || row.querySelector('tr').cells[1].textContent));
  const matches = [...names].filter(name => name.toLowerCase().includes(term)).sort((a, b) => a.localeCompare(b, 'en'));
  for (const [index, name] of matches.entries()) {
    const option = document.createElement('li');
    option.id = `${list.id}-${index}`;
    option.setAttribute('role', 'option');
    option.setAttribute('aria-selected', 'false');
    option.dataset.priceSuggestion = name;
    option.textContent = name;
    list.append(option);
  }
  if (matches.length) {
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }
}

function choosePriceSuggestion(input, name) {
  const result = replacePriceSearchSegment(input.value, input.selectionStart ?? input.value.length, name);
  input.value = result.value;
  input.focus();
  input.setSelectionRange(result.caret, result.caret);
  closePriceSuggestions(input.closest('.price-field'));
  const table = input.closest('.pricing-table');
  if (input.dataset.priceSearch === 'provider') syncPriceProviderSearch(table);
  updatePriceFilters(table);
}

main.addEventListener('keydown', event => {
  const input = event.target.closest('[data-price-search]');
  if (!input) return;
  const field = input.closest('.price-field');
  const list = field.querySelector('.price-suggestions');
  if (event.key === 'Escape') {
    closePriceSuggestions(field);
    return;
  }
  if (event.key === 'Enter' && !list.hidden) {
    const selected = list.querySelector('[aria-selected="true"]');
    if (selected) {
      event.preventDefault();
      choosePriceSuggestion(input, selected.dataset.priceSuggestion);
    }
    return;
  }
  if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
  if (list.hidden) showPriceSuggestions(input);
  if (list.hidden) return;
  event.preventDefault();
  const options = [...list.children];
  const current = options.findIndex(option => option.getAttribute('aria-selected') === 'true');
  const next = current < 0 ? (event.key === 'ArrowDown' ? 0 : options.length - 1)
    : (current + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
  options.forEach((option, index) => option.setAttribute('aria-selected', String(index === next)));
  input.setAttribute('aria-activedescendant', options[next].id);
  options[next].scrollIntoView({ block: 'nearest' });
});

main.addEventListener('focusin', event => {
  if (event.target.matches('[data-price-search]')) showPriceSuggestions(event.target);
});
main.addEventListener('focusout', event => {
  if (event.target.matches('[data-price-search]')) closePriceSuggestions(event.target.closest('.price-field'));
});
main.addEventListener('keyup', event => {
  if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)
    && event.target.matches('[data-price-search]')) showPriceSuggestions(event.target);
});
main.addEventListener('pointerdown', event => {
  if (event.target.closest('[data-price-suggestion]')) event.preventDefault();
});

function updatePriceFilters(table) {
  const rows = [...table.querySelectorAll('[data-price-row]')];
  const providerTerms = priceSearchTerms(table.querySelector('[data-price-search="provider"]').value);
  const modelTerms = priceSearchTerms(table.querySelector('[data-price-search="model"]').value);
  const task = table.dataset.selectedTask || '';
  let count = 0;
  for (const row of rows) {
    row.hidden = Boolean((providerTerms.length > 0 && !providerTerms.some(term =>
        row.dataset.priceRow.toLowerCase().includes(term)))
      || (modelTerms.length > 0 && !modelTerms.some(term =>
        (row.dataset.model || row.querySelector('tr').cells[1].textContent).toLowerCase().includes(term)))
      || (task && !row.dataset.tasks.split(',').includes(task)));
    if (!row.hidden) count += 1;
  }
  table.querySelector('[data-price-count]').textContent = `${count} ${count === 1 ? 'entry' : 'entries'}`;
  table.querySelector('[data-price-empty]').hidden = count !== 0;
}

function compareGuideRows(a, b, task) {
  const rank = row => task ? (JSON.parse(row.dataset.taskOrders || '{}')[task] ?? Infinity) : Infinity;
  const first = rank(a);
  const second = rank(b);
  return (first < second ? -1 : first > second ? 1 : 0)
    || Number(a.dataset.generalOrder) - Number(b.dataset.generalOrder);
}

function updateGuideOrder(table, task) {
  const rows = [...table.querySelectorAll('[data-price-row]')];
  const ranked = task ? rows.filter(row => JSON.parse(row.dataset.taskOrders || '{}')[task]).length : 0;
  rows.sort((a, b) => compareGuideRows(a, b, task));
  const body = table.querySelector('.model-guide');
  for (const row of rows) body.append(row);
  const note = table.querySelector('[data-guide-order-note]');
  note.textContent = !task ? 'All tasks uses general capability order.'
    : ranked ? `${task} uses task strength where ranked. Models without a task rank follow in general capability order.`
      : `No ${task.toLowerCase()} strength ranks are available for this edition. Showing general capability order.`;
}

main.addEventListener('input', event => {
  if (event.target.matches('[data-price-search]')) {
    const table = event.target.closest('.pricing-table');
    if (event.target.dataset.priceSearch === 'provider') syncPriceProviderSearch(table);
    updatePriceFilters(table);
    showPriceSuggestions(event.target);
  }
});

function matchingPriceProviders(query, names) {
  const terms = new Set(priceSearchTerms(query));
  return new Set(names.filter(name => terms.has(name.toLowerCase())));
}

function syncPriceProviderSearch(section) {
  const names = [...section.querySelectorAll('[data-provider-option]')]
    .map(option => option.dataset.providerOption).filter(Boolean);
  const query = section.querySelector('[data-price-search="provider"]').value;
  setProviderSelection(section, matchingPriceProviders(query, names), true);
}

// The provider list and search share the same selection in pricing.
function setProviderSelection(section, selected, fromSearch = false) {
  section.dataset.selectedProviders = JSON.stringify([...selected]);
  for (const option of section.querySelectorAll('[data-provider-option]')) {
    const name = option.dataset.providerOption;
    option.setAttribute('aria-pressed', String(name ? selected.has(name) : selected.size === 0));
  }
  section.querySelector('[data-provider-selection]').textContent = [...selected].join(' · ') || 'All providers';

  if (section.id === 'news') {
    for (const stories of section.querySelectorAll('[data-news-provider]')) {
      stories.hidden = selected.size > 0 && !selected.has(stories.dataset.newsProvider);
    }
    const names = [...selected].join(', ');
    document.querySelector('#announcement').textContent = names ? `Showing news for ${names}.` : 'Showing all providers.';
  } else {
    if (!fromSearch) {
      const providerField = section.querySelector('[data-provider-search-label]');
      providerField.querySelector('[data-price-search]').value = [...selected].join(' | ');
      providerField.querySelector('.price-clear').hidden = selected.size === 0;
      closePriceSuggestions(providerField);
    }
    if (!fromSearch) updatePriceFilters(section);
  }
}

function toggleProvider(section, name) {
  const selected = new Set(JSON.parse(section.dataset.selectedProviders || '[]'));
  if (!name) selected.clear();
  else if (selected.has(name)) selected.delete(name);
  else selected.add(name);
  setProviderSelection(section, selected);
}

main.addEventListener('click', async event => {
  const announcement = document.querySelector('#announcement');
  if (event.target.matches('[data-price-search]')) {
    showPriceSuggestions(event.target);
    return;
  }
  const suggestion = event.target.closest('[data-price-suggestion]');
  if (suggestion) {
    const input = suggestion.closest('.price-field').querySelector('[data-price-search]');
    choosePriceSuggestion(input, suggestion.dataset.priceSuggestion);
    return;
  }
  const clear = event.target.closest('[data-price-clear]');
  if (clear) {
    const field = clear.closest('.price-field');
    const input = field.querySelector('[data-price-search]');
    input.value = '';
    input.focus();
    showPriceSuggestions(input);
    const table = input.closest('.pricing-table');
    if (input.dataset.priceSearch === 'provider') syncPriceProviderSearch(table);
    updatePriceFilters(table);
    return;
  }
  const taskButton = event.target.closest('[data-guide-task]');
  if (taskButton) {
    const table = taskButton.closest('.pricing-table');
    table.dataset.selectedTask = taskButton.dataset.guideTask;
    for (const option of table.querySelectorAll('[data-guide-task]')) {
      option.setAttribute('aria-pressed', String(option === taskButton));
    }
    updateGuideOrder(table, taskButton.dataset.guideTask);
    updatePriceFilters(table);
    return;
  }
  const providerOption = event.target.closest('[data-provider-option]');
  if (providerOption) {
    toggleProvider(providerOption.closest('.pricing-table, #news'), providerOption.dataset.providerOption);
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

// Keep links from the previous layout usable when opening a saved issue.
function sectionForBookmark(id) {
  if (/^(story-\d+-\d+|news-provider-\d+)$/.test(id)) return 'news';
  if (id === 'full-pricing') return 'pricing';
  if (/^(recommendations|workflows|area-\d+|task-\d+-\d+|legacy-task-\d+|workflow-\d+)$/.test(id)) {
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
  if (provider?.hidden) {
    const news = provider.closest('#news');
    const selected = new Set(JSON.parse(news.dataset.selectedProviders || '[]'));
    selected.add(provider.dataset.newsProvider);
    setProviderSelection(news, selected);
  }
  if (bookmark instanceof HTMLDetailsElement) bookmark.open = true;
  bookmark.scrollIntoView({ behavior: 'instant' });
}

// Horizontal gestures move across sections without stealing table scrolling or control interaction.
function swipeDirection(dx, dy) {
  if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return '';
  return dx < 0 ? 'next' : 'previous';
}

let swipeStart = null;
main.addEventListener('touchstart', event => {
  swipeStart = null;
  if (event.touches.length !== 1 || event.target.closest('a, button, input, select, textarea, summary, .table-scroll')) return;
  const touch = event.touches[0];
  swipeStart = { x: touch.clientX, y: touch.clientY };
}, { passive: true });

main.addEventListener('touchcancel', () => { swipeStart = null; }, { passive: true });
main.addEventListener('touchend', event => {
  if (!swipeStart || event.changedTouches.length !== 1) return;
  const touch = event.changedTouches[0];
  const direction = swipeDirection(touch.clientX - swipeStart.x, touch.clientY - swipeStart.y);
  swipeStart = null;
  if (!direction || window.getSelection()?.toString()) return;
  const link = main.querySelector(`.section-navigation [data-section-direction="${direction}"]`);
  if (link) location.href = link.href;
}, { passive: true });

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
