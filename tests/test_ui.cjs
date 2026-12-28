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
