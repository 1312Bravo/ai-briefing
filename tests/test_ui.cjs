// Rendering must work without app.js or a browser DOM.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const context = vm.createContext({ URLSearchParams });
for (const name of ['shared.js', 'issue.js']) {
  vm.runInContext(readFileSync(path.join(__dirname, '..', 'ui', name), 'utf8'), context);
}

function currentReport() {
  return {
    date: '2026-01-05', title: 'Example <issue>', intro: '<p>Coverage.</p>',
    overview: '<p>Summary.</p>',
    headlines: [{ title: 'A release', target: 'story-1-1', summary: 'A useful update.' }],
    news: '', newsGroups: [{ name: 'Example provider', content: '', stories: [
      { title: 'A release', content: '<p>Release details.</p>' },
    ] }],
    guideIntro: '', areas: [{ name: 'Writing', intro: '', tasks: [
      { title: 'Draft a note', model: 'Example model', content: '<p>Check the facts.</p>', workflow: 0 },
    ] }],
    workflows: [{ prompt: 'Draft <a note> & check it.' }],
    prices: [{ provider: 'Example provider', model: 'Example model', tasks: ['Writing'],
      cells: ['Example provider', 'Example model', 'Drafting', 'Standard', '$1 in / $2 out', '$1.50'],
      details: 'Verify access.' }],
    priceProviders: ['Example provider'], priceColumns: ['Provider', 'Model', 'Best for', 'Thinking / effort', 'API rates', 'Example bill'],
    priceGuide: true, priceIntro: '<p>Prices.</p>', priceNotes: '',
    sources: '<p>Sources.</p>', worthYourTime: '<p>A guide.</p>', promptNote: '',
  };
}

function render(report, section, archived = false) {
  const sections = context.issueSections(report);
  const active = sections.find(item => item.id === section);
  return context.renderIssue(report, sections, active, page => context.issueLink(report, page), archived);
}

test('shared helpers escape text and preserve dated links', () => {
  assert.equal(context.escapeText('<a href="x">&\''), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;');
  assert.equal(context.formatDate('2026-01-05'), '5 January 2026');
  assert.equal(context.issueLink(currentReport(), 'news', 'story-1-1'), '?edition=2026-01-05&section=news#story-1-1');
  assert.equal(context.issueLink(null), 'index.html');
});

test('current issues render every section independently of application state', () => {
  const report = currentReport();
  const sections = context.issueSections(report);
  assert.deepEqual(Array.from(sections, section => section.id), [
    'overview', 'news', 'current-state', 'pricing', 'sources', 'worth-your-time',
  ]);
  for (const section of sections) {
    const html = render(report, section.id);
    assert.ok(html.includes('Example &lt;issue&gt;'));
    assert.ok(html.includes('aria-current="page"'));
    assert.ok(html.includes(`section=${section.id}`) || section.id === 'overview');
  }
  assert.ok(render(report, 'overview').includes('?edition=2026-01-05&amp;section=news#story-1-1'));
  assert.ok(render(report, 'news').includes('id="story-1-1"'));
  assert.ok(render(report, 'current-state').includes('Draft &lt;a note&gt; &amp; check it.'));
  assert.ok(render(report, 'pricing').includes('data-price-row="Example provider"'));
});

test('pricing emphasizes models and exposes accessible search controls', () => {
  const html = render(currentReport(), 'pricing');
  assert.ok(html.includes('<td>Example provider</td><th scope="row">Example model</th>'));
  assert.ok(html.includes('aria-controls="price-model-options"'));
  assert.ok(html.includes('id="price-provider-options" role="listbox"'));
  assert.ok(html.includes('aria-label="Clear model search"'));
});

test('price suggestions replace only the pipe-separated term at the caret', () => {
  const app = readFileSync(path.join(__dirname, '..', 'ui', 'app.js'), 'utf8');
  const helpers = app.slice(app.indexOf('function priceSearchSegment'), app.indexOf('function closePriceSuggestions'));
  vm.runInContext(helpers, context);
  const result = context.replacePriceSearchSegment('GPT | Cla | Gemini', 9, 'Claude Sonnet');
  assert.equal(result.value, 'GPT | Claude Sonnet | Gemini');
  assert.equal(result.caret, 19);
  assert.equal(context.replacePriceSearchSegment('Open', 4, 'OpenAI').value, 'OpenAI');
  assert.equal(context.priceSearchSegment('|Claude', 0).term, '');
});

test('task strength ranks override general order and retain stable ties', () => {
  const app = readFileSync(path.join(__dirname, '..', 'ui', 'app.js'), 'utf8');
  const page = vm.createContext({});
  vm.runInContext(app.slice(app.indexOf('function compareGuideRows'), app.indexOf('function updateGuideOrder')), page);
  const rows = [
    { dataset: { generalOrder: '0', taskOrders: '{"Coding":3}' } },
    { dataset: { generalOrder: '1', taskOrders: '{}' } },
    { dataset: { generalOrder: '2', taskOrders: '{"Coding":1}' } },
    { dataset: { generalOrder: '3', taskOrders: '{"Coding":1}' } },
  ];
  assert.deepEqual([...rows].sort((a, b) => page.compareGuideRows(a, b, 'Coding')).map(r => r.dataset.generalOrder),
    ['2', '3', '0', '1']);
  assert.deepEqual([...rows].reverse().sort((a, b) => page.compareGuideRows(a, b, '')).map(r => r.dataset.generalOrder),
    ['0', '1', '2', '3']);
});

test('provider search and the pricing list share selection in both directions', () => {
  const app = readFileSync(path.join(__dirname, '..', 'ui', 'app.js'), 'utf8');
  const page = vm.createContext({ closePriceSuggestions() {}, updatePriceFilters() {} });
  vm.runInContext(app.slice(app.indexOf('function priceSearchTerms'), app.indexOf('// Suggestions apply')), page);
  vm.runInContext(app.slice(app.indexOf('function matchingPriceProviders'), app.indexOf("main.addEventListener('click'")), page);
  const input = { value: 'OpenAI | Google' };
  const clear = { hidden: false };
  const options = ['', 'Google', 'OpenAI'].map(name => ({
    dataset: { providerOption: name }, attributes: {},
    setAttribute(key, value) { this.attributes[key] = value; },
  }));
  const field = { querySelector: selector => selector === '.price-clear' ? clear : input };
  const selection = {};
  const section = {
    id: 'full-pricing', dataset: {},
    querySelectorAll: () => options,
    querySelector: selector => selector === '[data-provider-selection]' ? selection
      : selector === '[data-provider-search-label]' ? field : input,
  };
  page.syncPriceProviderSearch(section);
  assert.equal(options[1].attributes['aria-pressed'], 'true');
  assert.equal(options[2].attributes['aria-pressed'], 'true');
  page.toggleProvider(section, 'Google');
  assert.equal(input.value, 'OpenAI');
  assert.equal(options[1].attributes['aria-pressed'], 'false');
  page.toggleProvider(section, 'Google');
  assert.equal(input.value, 'OpenAI | Google');
  input.value = '';
  page.syncPriceProviderSearch(section);
  assert.equal(options[0].attributes['aria-pressed'], 'true');
  assert.equal(options[2].attributes['aria-pressed'], 'false');
});

test('legacy issues keep recommendations and copyable prompts', () => {
  const report = currentReport();
  delete report.areas;
  report.tasks = [['Drafting', 'Example model', 'Standard', 'Low', 'Useful drafts.', 'Review manually.', 'Moderate']];
  report.taskNotes = '<p>A note.</p>';
  report.workflows = [{ title: 'Draft a note', prompt: 'Use only supplied facts.' }];
  const html = render(report, 'current-state', true);
  assert.ok(html.includes('Model recommendations'));
  assert.ok(html.includes('id="legacy-task-1"'));
  assert.ok(html.includes('data-copy="0"'));
  assert.ok(html.includes('Use only supplied facts.'));
  assert.ok(html.includes('Archive</a>'));
});

test('absent optional content does not add empty section pages', () => {
  const report = currentReport();
  Object.assign(report, { prices: [], sources: '', worthYourTime: '', promptNote: '' });
  assert.deepEqual(Array.from(context.issueSections(report), section => section.id), ['overview', 'news', 'current-state']);
});

test('article details stay optional, escaped and attached to their own story or task', () => {
  const report = currentReport();
  assert.ok(!render(report, 'news').includes('class="article-detail"'));
  assert.ok(!render(report, 'current-state').includes('class="article-detail"'));
  report.newsGroups[0].stories[0].detail = '<p>Supporting news evidence.</p>';
  report.newsGroups[0].stories[0].title = 'A <release>';
  report.areas[0].tasks[0].detail = '<p>A worked example.</p>';
  const news = render(report, 'news');
  const guide = render(report, 'current-state');
  assert.ok(news.includes('<details class="article-detail">'));
  assert.ok(!news.includes('<details class="article-detail" open'));
  assert.ok(news.includes('Read more<span class="sr-only"> for A &lt;release&gt;</span>'));
  assert.ok(news.includes('<p>Supporting news evidence.</p>'));
  assert.ok(!news.includes('A worked example.'));
  assert.ok(guide.includes('See a worked example'));
  assert.ok(guide.includes('<p>A worked example.</p>'));
  assert.ok(guide.includes('Draft &lt;a note&gt; &amp; check it.'));
});

test('printing includes article details and restores each reader choice afterward', () => {
  const handlers = {};
  const details = [{ open: false }, { open: true }];
  const element = { textContent: '', innerHTML: '', setAttribute() {}, addEventListener() {}, querySelectorAll: () => [] };
  const page = vm.createContext({
    URLSearchParams,
    editions: [currentReport()],
    location: { search: '', hash: '' },
    document: {
      querySelector: () => element,
      querySelectorAll: selector => selector === '.article-detail' ? details : [],
    },
    window: { addEventListener: (name, handler) => { handlers[name] = handler; } },
  });
  for (const name of ['shared.js', 'issue.js', 'app.js']) {
    vm.runInContext(readFileSync(path.join(__dirname, '..', 'ui', name), 'utf8'), page);
  }
  handlers.beforeprint();
  handlers.beforeprint();
  assert.deepEqual(details.map(item => item.open), [true, true]);
  handlers.afterprint();
  assert.deepEqual(details.map(item => item.open), [false, true]);
  details[0].open = true;
  details[1].open = false;
  handlers.beforeprint();
  handlers.afterprint();
  assert.deepEqual(details.map(item => item.open), [true, false]);
});
