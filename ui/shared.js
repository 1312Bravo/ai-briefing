// Shared formatting and links. Loaded before issue.js and app.js.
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

