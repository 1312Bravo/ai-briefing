function section(id, heading, content) {
  return `<section class="article-section" id="${id}"><h2>${heading}</h2>${content}</section>`;
}

function priceSection(report) {
  if (!report.prices.length) return '';
  const headings = ['Provider', 'Model', 'Input / output', 'Where to check access'];
  return `<section class="workflow-area" id="pricing"><h3>Pricing &amp; value</h3>
    ${report.priceIntro ?? ''}
    <div class="table-scroll" role="region" aria-label="Public API prices" tabindex="0">
      <table><caption>Public API prices</caption><thead><tr>${headings.map(heading =>
        `<th scope="col">${heading}</th>`).join('')}</tr></thead><tbody>${report.prices.map(row =>
        `<tr>${row.map((cell, index) => index === 0
          ? `<th scope="row">${cell}</th>` : `<td>${cell}</td>`).join('')}</tr>`).join('')}
      </tbody></table>
    </div>${report.priceNotes}</section>`;
}

function overviewSection(report) {
  const headlines = (report.headlines ?? []).map(item => {
    const page = item.target.startsWith('story-') ? 'news' : 'current-state';
    const href = escapeText(issueLink(report, page, item.target));
    const label = page === 'news' ? 'What’s New' : 'Current State';
    return `<li><span class="navigation-label">${label}</span>
      <h3><a href="${href}">${escapeText(item.title)}</a></h3>
      <p>${item.summary}</p></li>`;
  }).join('');
  const content = headlines ? `<ul class="front-page-headlines">${headlines}</ul>
    <div class="front-page-note">${report.overview}${report.intro}</div>` : report.overview;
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
      const href = escapeText(issueLink(report, 'news', id));
      return `<article class="news-story" id="${id}" aria-labelledby="${id}-heading">
        <p class="jump-context">What’s New · <a href="#news-provider-${index + 1}">${escapeText(group.name)}</a></p>
        <h4 id="${id}-heading"><a href="${href}">${escapeText(story.title)}</a></h4>
        ${story.content}
        </article>`;
    }).join('');
    return `<section class="provider-stories" id="news-provider-${index + 1}" data-news-provider="${index}">
      <h3>${escapeText(group.name)}</h3>${group.content}${stories}</section>`;
  }).join('');
  return section('news', 'What’s New', report.news + providerControls(groups) + providers);
}

function promptBlock(report, index, taskHeading) {
  return `<div class="workflow-prompt" id="workflow-${index + 1}">
    <div class="prompt-header">
      <span class="navigation-label">Example prompt</span>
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
    return section('current-state', 'Current State', legacyGuide(report) + priceSection(report));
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
  return section('current-state', 'Current State', `${report.guideIntro}
    <nav class="area-links" aria-labelledby="workflow-nav-label">
      <span class="navigation-label" id="workflow-nav-label">Jump to a workflow area</span>
      ${links}${report.prices.length ? '<a href="#pricing">Pricing &amp; value</a>' : ''}
    </nav>
    <div id="recommendations"><div id="workflows">${areas}</div></div>${priceSection(report)}`);
}

function issueSections(report) {
  const sections = [
    { id: 'overview', label: 'Overview', render: () => overviewSection(report) },
    { id: 'news', label: 'What’s New', render: () => newsSection(report) },
    { id: 'current-state', label: 'Current State', render: () => currentState(report) },
  ];
  if (report.sources) {
    sections.push({ id: 'sources', label: 'Sources', render: () => section('sources', 'Sources', report.sources) });
  }
  if (report.worthYourTime) {
    sections.push({
      id: 'worth-your-time',
      label: 'Worth Your Time',
      render: () => section('worth-your-time', 'Worth Your Time', report.worthYourTime),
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
        ' aria-current="page"' : ''}>${item.label}</a>`).join('')}
    </nav>
    ${active.render()}
    </article>
    <nav class="section-navigation" aria-label="Adjacent sections">
      ${previous ? `<a href="${escapeText(hrefForSection(previous.id))}">← ${previous.label}</a>` : ''}
      ${next ? `<a href="${escapeText(hrefForSection(next.id))}" class="next-section">${next.label} →</a>` : ''}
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
