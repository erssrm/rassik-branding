// Rassik Native — generic Follow / Following toggle.
// Used standalone (Artist Details CTA) and nested inside a row link
// (Top Artists list), hence the optional event stop-propagation.
function toggleFollow(btn, evt) {
  if (evt) { evt.preventDefault(); evt.stopPropagation(); }
  const following = btn.getAttribute('data-following') === 'true';
  const next = !following;
  btn.setAttribute('data-following', String(next));
  btn.textContent = next ? 'Following' : 'Follow';

  btn.classList.toggle('bg-teal-glow', !next);
  btn.classList.toggle('text-ink', !next);
  btn.classList.toggle('bg-ink-raised', next);
  btn.classList.toggle('text-white', next);
  btn.classList.toggle('border', next);
  btn.classList.toggle('border-teal-glow/20', next);
}

// Lighter variant for a Follow button that sits next to an already-filled
// primary CTA (e.g. Artist Details' Play/Follow row) — swaps label + icon
// only, keeps the outline style constant so it stays visually secondary.
function toggleFollowLabel(btn) {
  const following = btn.getAttribute('data-following') === 'true';
  const next = !following;
  btn.setAttribute('data-following', String(next));
  const label = btn.querySelector('[data-follow-label]');
  const icon = btn.querySelector('[data-follow-icon]');
  if (label) label.textContent = next ? 'Following' : 'Follow';
  if (icon) icon.textContent = next ? 'check' : 'person_add';
}
