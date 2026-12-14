import {localToday, matches} from './model.mjs';
const program = document.querySelector('#program');
const region = document.querySelector('#region');
const period = document.querySelector('#period');
const rows = Array.from(document.querySelectorAll('tbody tr'));
function filter() {
  for (const option of program.options) {
    option.disabled = Boolean(option.value && region.value && option.dataset.region !== 'CA' && option.dataset.region !== region.value);
  }
  if (program.selectedOptions[0]?.disabled) program.value = '';
  document.querySelector('#ccb-standard').hidden = program.value !== 'ccb';
  const today = localToday();
  const upcoming = [];
  for (const row of rows) {
    const relevant = matches(row.dataset, program.value, region.value, '');
    const past = row.dataset.date < today;
    row.hidden = !relevant || (period.value === 'upcoming' && past) || (period.value === 'past' && !past);
    const help = row.querySelector('.payment-help');
    if (row.hidden || !past) {
      help?.remove();
    } else if (!help) {
      const template = document.getElementById('help-' + row.dataset.program);
      if (template) row.cells[1].append(template.content.cloneNode(true));
    }
    if (relevant && row.dataset.date >= today) upcoming.push(row);
  }
  // Put recent payments first only in the past-only view.
  const body = document.querySelector('tbody');
  const reverse = period.value === 'past';
  if (body.dataset.reverse !== String(reverse)) {
    body.replaceChildren(...(reverse ? [...rows].reverse() : rows));
    body.dataset.reverse = String(reverse);
  }
  const soonest = upcoming[0];
  const next = document.querySelector('#next');
  if (soonest) {
    const due = upcoming.filter(row => row.dataset.date === soonest.dataset.date);
    next.textContent = soonest.cells[0].textContent + ' · ' + due.map(row => row.cells[1].querySelector('a').textContent).join(' · ');
  } else {
    next.textContent = 'No upcoming dates have been published for this selection. Choose “All published dates” to see past payments.';
  }
  const caption = document.querySelector('table caption');
  caption.textContent = !rows.some(row => !row.hidden)
    ? 'No dates in this view. Try All published dates.'
    : reverse ? 'Past dates · most recent first' : 'Published payment dates';
  document.querySelector('#asof').textContent = 'Your local calendar day is ' + today + '. For a missing payment, choose Past dates.';
  const feed = new URL('calendars/' + (program.value || (region.value && 'region-' + region.value) || 'all') + '.ics', import.meta.url);
  document.querySelector('#download').href = feed.href;
  document.querySelector('#subscribe').href = 'webcal://' + feed.host + feed.pathname;
}
document.querySelector('#filters').addEventListener('change', filter);
window.addEventListener('pageshow', filter);
filter();
