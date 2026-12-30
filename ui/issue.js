// Issue rendering depends only on shared.js helpers and the supplied report.
function section(id, heading, content) {
  return `<section class="article-section" id="${id}"><h2>${heading}</h2>${content}</section>`;
}

function referenceLink(href, label) {
  return `<a class="reference-link" href="${escapeText(href)}" aria-label="${escapeText(label)}">[link]</a>`;
}

function articleDetail(content, label, title) {
  if (!content) return '';
  return `<details class="article-detail">
    <summary>${escapeText(label)}<span class="sr-only"> for ${escapeText(title)}</span></summary>
    <div class="article-detail-body">${content}</div>
    </details>`;
}

function providerFilterMenu(names) {
  const providers = [...names].sort((a, b) => a.localeCompare(b, 'en'));
  const button = name => `<button type="button" class="filter-option" data-provider-option="${escapeText(name)}"
    aria-pressed="${name === ''}">${escapeText(name || 'All providers')}</button>`;
  return `<details class="filter-menu">
    <summary>Provider · <span data-provider-selection>All providers</span></summary>
    <div class="filter-options">${button('')}${providers.map(button).join('')}</div>
    </details>`;
}

function priceSearches(report) {
  const count = report.prices.length;
  const field = (name, placeholder, labelAttribute = '') => `<div class="price-field" ${labelAttribute}>
    <label for="price-${name}">${name === 'provider' ? 'Provider' : 'Model'}</label>
    <div class="price-input-wrap">
      <input id="price-${name}" type="search" data-price-search="${name}" placeholder="${placeholder}"
        autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false"
        aria-controls="price-${name}-options" aria-describedby="pricing-search-hint">
      <button type="button" class="price-clear" data-price-clear="${name}" aria-label="Clear ${name} search" hidden>×</button>
    </div>
    <ul class="price-suggestions" id="price-${name}-options" role="listbox" aria-label="${name} suggestions" hidden></ul>
  </div>`;
  return `<div class="price-controls">
    ${providerFilterMenu(report.priceProviders)}
    <div class="price-searches" role="search" aria-label="Search pricing">
      ${field('provider', 'Any provider', 'data-provider-search-label')}
      ${field('model', 'Any model')}
      <span class="search-hint" id="pricing-search-hint">Separate alternatives with |.</span>
    </div>
    <span class="price-count" role="status" data-price-count>${count} ${count === 1 ? 'entry' : 'entries'}</span>
  </div>`;
}

function priceSection(report) {
  const rows = report.prices.map(({ provider, cells, tasks, details, taskOrders }, rowIndex) =>
    `<tbody data-price-row="${escapeText(provider)}" data-model="${escapeText(report.prices[rowIndex].model || '')}"
      data-general-order="${rowIndex}" data-task-orders="${escapeText(JSON.stringify(taskOrders || {}))}"
      data-tasks="${escapeText((tasks || []).join(','))}">
      <tr>${cells.map((cell, index) => index === (report.priceGuide ? 1 : 0)
        ? `<th scope="row">${cell}</th>` : `<td>${cell}</td>`).join('')}</tr>
      ${details ? `<tr class="model-details"><td colspan="6"><details>
        <summary>Sources &amp; notes<span class="sr-only"> for ${escapeText(report.prices[rowIndex].model)}</span></summary>
        <p>${details}</p></details></td></tr>` : ''}
      </tbody>`).join('');
  const taskFilters = report.priceGuide ? `<div class="guide-task-filters" role="group" aria-label="Filter by task">
    ${['All tasks', 'Writing', 'Coding', 'Research', 'Data', 'Everyday use'].map((task, index) =>
      `<button type="button" data-guide-task="${index ? escapeText(task) : ''}"
        aria-pressed="${index === 0}">${escapeText(task)}</button>`).join('')}
    </div><p class="note" data-guide-order-note>All tasks uses general capability order. Select a task to see its strength order where evidence is available.</p>` : '';
  return section('pricing', 'Pricing &amp; Value', `${report.priceIntro}
    <section class="pricing-table" id="full-pricing">
      <h3>${report.priceGuide ? 'Choose a model' : 'Full pricing table'}</h3>
      ${taskFilters}
      ${priceSearches(report)}
      <p class="table-scroll-hint note" data-table-scroll-hint hidden>Scroll to see more columns.</p>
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
    <div class="front-page-summary">${report.overview}</div>
    <h3 class="front-page-headlines-heading">Explore this issue</h3>
    <ul class="front-page-headlines">${headlines}</ul>` : report.overview;
  return section('overview', 'Overview', content);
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
        ${articleDetail(story.detail, 'Read more', story.title)}
        </article>`;
    }).join('');
    return `<section class="provider-stories" id="news-provider-${index + 1}" data-news-provider="${escapeText(group.name)}">
      <h3>${escapeText(group.name)}</h3>${group.content}${stories}</section>`;
  }).join('');
  return section('news', 'What’s New', report.news + (groups.length > 1 ? providerFilterMenu(groups.map(group => group.name)) : '') + providers);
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
        ${articleDetail(task.detail, 'See a worked example', task.title)}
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
      ${previous ? `<a data-section-direction="previous" href="${escapeText(hrefForSection(previous.id))}">← ${escapeText(previous.label)}</a>` : ''}
      ${next ? `<a data-section-direction="next" href="${escapeText(hrefForSection(next.id))}" class="next-section">${escapeText(next.label)} →</a>` : ''}
    </nav>`;
}
