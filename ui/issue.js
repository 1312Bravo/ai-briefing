function section(id, heading, content) {
  return `<section class="article-section" id="${id}"><h2>${heading}</h2>${content}</section>`;
}

function referenceLink(href, label) {
  return `<a class="reference-link" href="${escapeText(href)}" aria-label="${escapeText(label)}">[link]</a>`;
}

function priceProviderFilters(report) {
  const mainProviders = ['Alibaba Cloud', 'Anthropic', 'DeepSeek', 'Google', 'Meta', 'Mistral', 'OpenAI', 'xAI'];
  const providers = [...report.priceProviders].sort((a, b) => a.localeCompare(b, 'en'));
  const button = name => `<button type="button" class="price-option" data-price-provider="${escapeText(name)}"
    aria-pressed="${name === ''}">${escapeText(name || 'All providers')}</button>`;
  const group = (title, names, open) => names.length ? `<details class="price-group"${open ? ' open' : ''}>
    <summary>${title}</summary><div class="price-options">${names.map(button).join('')}</div>
    </details>` : '';
  return `<details class="price-menu">
    <summary>Provider · <span data-price-selection>All providers</span></summary>
    <div class="price-filters">
      <p class="note">Select multiple providers. Double-click to remove one.</p>
      ${button('')}
      ${group('Main providers', providers.filter(name => mainProviders.includes(name)), true)}
      ${group('Other providers', providers.filter(name => !mainProviders.includes(name)), false)}
    </div>
    </details>`;
}

function priceSearches(report) {
  const count = report.prices.length;
  return `<div class="price-controls">
    ${priceProviderFilters(report)}
    <div class="price-searches" role="search" aria-label="Search pricing">
      <label data-provider-search-label>Provider
        <input type="search" data-price-search="provider" placeholder="Search providers" autocomplete="off" aria-describedby="provider-search-hint">
        <span class="search-hint" id="provider-search-hint">Contains any name, e.g. OpenAI | Anthropic.</span>
      </label>
      <label>Model
        <input type="search" data-price-search="model" placeholder="Search models" autocomplete="off" aria-describedby="model-search-hint">
        <span class="search-hint" id="model-search-hint">Contains any name, e.g. Luna | Sonnet | Flash.</span>
      </label>
    </div>
    <span class="price-count" role="status" data-price-count>${count} ${count === 1 ? 'entry' : 'entries'}</span>
  </div>`;
}

function priceSection(report) {
  const rows = report.prices.map(({ provider, cells, tasks, details }, rowIndex) =>
    `<tbody data-price-row="${escapeText(provider)}" data-model="${escapeText(report.prices[rowIndex].model || '')}"
      data-tasks="${escapeText((tasks || []).join(','))}">
      <tr>${cells.map((cell, index) => index === 0
        ? `<th scope="row">${cell}</th>` : `<td>${cell}</td>`).join('')}</tr>
      ${details ? `<tr class="model-details"><td colspan="6"><details>
        <summary>Sources &amp; notes<span class="sr-only"> for ${escapeText(report.prices[rowIndex].model)}</span></summary>
        <p>${details}</p></details></td></tr>` : ''}
      </tbody>`).join('');
  const taskFilters = report.priceGuide ? `<div class="guide-task-filters" role="group" aria-label="Filter by task">
    ${['All tasks', 'Writing', 'Coding', 'Research', 'Data', 'Everyday use'].map((task, index) =>
      `<button type="button" data-guide-task="${index ? escapeText(task) : ''}"
        aria-pressed="${index === 0}">${escapeText(task)}</button>`).join('')}
    </div><p class="note">Editorial order draws on published evaluations and model positioning. The best choice depends on your task.</p>` : '';
  return section('pricing', 'Pricing &amp; Value', `${report.priceIntro}
    <section class="pricing-table" id="full-pricing">
      <h3>${report.priceGuide ? 'Choose a model' : 'Full pricing table'}</h3>
      ${taskFilters}
      ${priceSearches(report)}
      <div class="table-scroll" role="region" aria-label="Public API prices" tabindex="0">
        <table${report.priceGuide ? ' class="model-guide"' : ''}><caption class="sr-only">Model choices and public API prices</caption><thead><tr>${report.priceColumns.map(heading =>
          `<th scope="col">${escapeText(heading)}</th>`).join('')}</tr></thead>${rows}</table>
      </div>
      <p class="note" data-price-empty hidden>No matching models. Try another search.</p>
    </section>${report.priceNotes ? `<aside class="pricing-note" aria-label="Pricing note">${report.priceNotes}</aside>` : ''}`);
}

function overviewSection(report) {
  const headlines = (report.headlines ?? []).map(item => {
    const page = item.target.startsWith('story-') ? 'news' : 'current-state';
    const label = page === 'news' ? 'What’s New' : 'Current State';
    return `<li><span class="navigation-label">${label}</span>
      <h3>${escapeText(item.title)} ${referenceLink(issueLink(report, page, item.target), item.title)}</h3>
      <p>${item.summary}</p></li>`;
  }).join('');
  const content = headlines ? `<div class="issue-scope">${report.intro}</div>
    <ul class="front-page-headlines">${headlines}</ul>
    <div class="front-page-note">${report.overview}</div>` : report.overview;
  return section('overview', 'Overview', content);
}

function providerControls(groups) {
  if (groups.length < 2) return '';
  const options = ['All providers', ...groups.map(group => group.name)];
  const picker = groups.length > 5 ? `<label class="provider-picker">
    <span class="navigation-label">Filter by provider</span>
    <select data-provider-picker>${options.map((name, index) =>
      `<option value="${index - 1}">${escapeText(name)}</option>`).join('')}</select>
    </label>` : '';
  return `${picker}<div class="provider-filters${picker ? ' has-picker' : ''}" role="group" aria-labelledby="provider-filter-label">
    <span class="navigation-label" id="provider-filter-label">Filter by provider</span>
    ${options.map((name, index) => `<button type="button" data-provider="${index - 1}"
      aria-pressed="${index === 0}">${escapeText(name)}</button>`).join('')}
    </div>`;
}

function newsSection(report) {
  const groups = report.newsGroups ?? [];
  const providers = groups.map((group, index) => {
    const stories = (group.stories ?? []).map((story, storyIndex) => {
      const id = `story-${index + 1}-${storyIndex + 1}`;
      return `<article class="news-story" id="${id}" aria-labelledby="${id}-heading">
        <p class="jump-context">What’s New · <a href="#news-provider-${index + 1}">${escapeText(group.name)}</a></p>
        <h4 id="${id}-heading">${escapeText(story.title)}
          ${referenceLink(issueLink(report, 'news', id), `Permalink to ${story.title}`)}</h4>
        ${story.content}
        </article>`;
    }).join('');
    return `<section class="provider-stories" id="news-provider-${index + 1}" data-news-provider="${index}">
      <h3>${escapeText(group.name)}</h3>${group.content}${stories}</section>`;
  }).join('');
  const coverage = groups.length && report.prices.length ? `<p class="provider-coverage">
    This filter lists providers with stories in this issue. See
    <a href="${escapeText(issueLink(report, 'pricing', 'full-pricing'))}">Pricing &amp; Value</a>
    for more providers.</p>` : '';
  return section('news', 'What’s New', report.news + coverage + providerControls(groups) + providers);
}

function promptBlock(report, index, taskHeading) {
  return `<div class="workflow-prompt" id="workflow-${index + 1}">
    <div class="prompt-header">
      <span class="navigation-label">Prompt for this task</span>
      <button type="button" class="copy-button" data-copy="${index}" aria-describedby="${taskHeading}">Copy prompt</button>
    </div>
    <blockquote>${escapeText(report.workflows[index].prompt)}</blockquote>
  </div>`;
}

function legacyGuide(report) {
  const recommendations = report.tasks.map(([task, model, effort, cost, reason, alternative, confidence]) =>
    `<article class="recommendation"><h4>${escapeText(task)}</h4>
      <p class="byline">${model} · ${effort} · ${cost === 'Unrated' ? 'Cost unrated' : cost + ' cost'}</p>
      <p>${reason}</p><p><strong>Alternative</strong> · ${alternative}</p>
      <p class="note"><strong>Confidence</strong> · ${confidence}</p></article>`).join('');
  const workflows = report.workflows.map((workflow, index) =>
    `<article class="workflow"><h4 id="legacy-task-${index + 1}">${escapeText(workflow.title)}</h4>
      ${promptBlock(report, index, `legacy-task-${index + 1}`)}</article>`).join('');
  return `<section class="workflow-area" id="recommendations">
    <h3>Model recommendations</h3>${recommendations}${report.taskNotes}
    </section><section class="workflow-area" id="workflows"><h3>Tools &amp; workflows</h3>${workflows}</section>`;
}

function currentState(report) {
  if (!report.areas) {
    return section('current-state', 'Current State', legacyGuide(report));
  }
  const links = report.areas.map((area, index) =>
    `<a href="#area-${index + 1}">${escapeText(area.name)}</a>`).join('');
  const areas = report.areas.map((area, index) => {
    const taskLinks = area.tasks.length > 2 ? `<nav class="task-links"
      aria-label="Tasks in ${escapeText(area.name)}">${area.tasks.map((task, taskIndex) =>
        `<a href="#task-${index + 1}-${taskIndex + 1}">${escapeText(task.title)}</a>`).join('')}</nav>` : '';
    const tasks = area.tasks.map((task, taskIndex) => {
      const id = `task-${index + 1}-${taskIndex + 1}`;
      const heading = `${id}-heading`;
      return `<article class="workflow" id="${id}" aria-labelledby="${heading}">
        <p class="jump-context">Current State · <a href="#area-${index + 1}">${escapeText(area.name)}</a></p>
        <h4 id="${heading}">${escapeText(task.title)}</h4>
        ${task.model ? `<p class="byline"><strong>Model</strong> · ${task.model}</p>` : ''}
        ${task.content}
        ${task.confidence ? `<p class="note"><strong>Confidence</strong> · ${task.confidence}</p>` : ''}
        ${task.workflow === undefined ? '' : promptBlock(report, task.workflow, heading)}
      </article>`;
    }).join('');
    return `<section class="workflow-area" id="area-${index + 1}">
      <h3>${escapeText(area.name)}</h3>
      ${area.intro ? `<div class="area-intro">${area.intro}</div>` : ''}${taskLinks}${tasks}</section>`;
  }).join('');
  return section('current-state', 'Current State', `${report.guideIntro || '<p class="section-intro">Practical workflows to use now, with examples and checks for the results.</p>'}
    <nav class="area-links" aria-labelledby="workflow-nav-label">
      <span class="navigation-label" id="workflow-nav-label">Jump to a workflow area</span>
      ${links}
    </nav>
    <div id="recommendations"><div id="workflows">${areas}</div></div>`);
}

function worthYourTimeSection(report) {
  const groups = report.readingGroups ?? [];
  const note = report.promptNote ? `<aside class="prompt-note"><h3>Prompt note</h3>${report.promptNote}</aside>` : '';
  if (!groups.length) return section('worth-your-time', 'Worth Your Time', report.worthYourTime + note);
  const items = groups.flatMap(group => group.items.map(item => ({ ...item, kind: group.name })))
    .sort((a, b) => a.position - b.position);
  const content = items.map(item => `<article class="reading-item"><h3>${escapeText(item.title)}
    ${referenceLink(item.url, item.title)}</h3><p class="reading-kind">${escapeText(item.kind)}${item.credit ? ` · ${escapeText(item.credit)}` : ''}</p>
    <p>${item.description}</p></article>`).join('');
  return section('worth-your-time', 'Worth Your Time', content + note);
}

function issueSections(report) {
  const sections = [
    { id: 'overview', label: 'Overview', render: () => overviewSection(report) },
    { id: 'news', label: 'What’s New', render: () => newsSection(report) },
    { id: 'current-state', label: 'Current State', render: () => currentState(report) },
  ];
  if (report.prices.length) {
    sections.push({ id: 'pricing', label: 'Pricing & Value', render: () => priceSection(report) });
  }
  if (report.sources) {
    sections.push({ id: 'sources', label: 'Sources', render: () => section('sources', 'Sources', report.sources) });
  }
  if (report.worthYourTime || report.promptNote) {
    sections.push({
      id: 'worth-your-time',
      label: 'Worth Your Time',
      render: () => worthYourTimeSection(report),
    });
  }
  return sections;
}

function renderIssue(report, sections, active, hrefForSection, archived) {
  const index = sections.indexOf(active);
  const previous = sections[index - 1];
  const next = sections[index + 1];
  return `<article class="issue">
    <header class="issue-header">
      <p class="issue-meta">${archived ? '<a href="?archive=1">Archive</a> · ' : ''}<time datetime="${report.date}">${formatDate(report.date)}</time>
        <span id="reading-time"></span></p>
      <h1>${escapeText(report.title)}</h1>
      ${active.id === 'overview' && !report.headlines?.length ? `<div class="intro">${report.intro}</div>` : ''}
    </header>
    <nav class="contents" aria-labelledby="issue-contents-label" id="issue-contents">
      <span class="navigation-label" id="issue-contents-label">In this issue</span>
      ${sections.map(item => `<a href="${escapeText(hrefForSection(item.id))}"${item === active ?
        ' aria-current="page"' : ''}>${escapeText(item.label)}</a>`).join('')}
    </nav>
    ${active.render()}
    </article>
    <nav class="section-navigation" aria-label="Adjacent sections">
      ${previous ? `<a href="${escapeText(hrefForSection(previous.id))}">← ${escapeText(previous.label)}</a>` : ''}
      ${next ? `<a href="${escapeText(hrefForSection(next.id))}" class="next-section">${escapeText(next.label)} →</a>` : ''}
    </nav>`;
}

function filterProvider(news, provider) {
  const picker = news.querySelector('[data-provider-picker]');
  if (picker) picker.value = provider;
  let name = '';
  for (const option of news.querySelectorAll('[data-provider]')) {
    const selected = option.dataset.provider === provider;
    option.setAttribute('aria-pressed', String(selected));
    if (selected) name = option.textContent;
  }
  for (const stories of news.querySelectorAll('[data-news-provider]')) {
    stories.hidden = provider !== '-1' && provider !== stories.dataset.newsProvider;
  }
  return provider === '-1' ? 'Showing all providers.' : `Showing news for ${name}.`;
}
