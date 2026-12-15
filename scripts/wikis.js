(function () {
	if (location.hash.length > 1 && !document.getElementById(location.hash.slice(1))) { location.replace('wiki-survival.html' + location.hash); return; }
	if (window.lucide) lucide.createIcons();
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	document.querySelectorAll('.sc-count').forEach(el => {
		const d = new Date(el.dataset.date + 'T00:00:00');
		const days = Math.round((d - today) / 864e5);
		const closing = el.dataset.status === 'closing';
		let text;
		if (days > 1) text = (closing ? 'Closes in ' : 'Opens in ') + days + ' days';
		else if (days === 1) text = closing ? 'Closes tomorrow' : 'Opens tomorrow';
		else if (days === 0) text = closing ? 'Closes today' : 'Opens today';
		else text = closing ? 'Closed' : 'Open now';
		el.textContent = text;
	});
	const grid = document.getElementById('wikisGrid');
	const buttons = document.querySelectorAll('.wikis-filter button');
	if (!grid || !buttons.length) return;
	const empty = document.getElementById('wikisEmpty');
	buttons.forEach(b => b.addEventListener('click', () => {
		let shown = 0;
		buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
		grid.querySelectorAll('.server-card').forEach(card => {
			const ok = b.dataset.filter === 'all' || card.dataset.status === b.dataset.filter;
			card.hidden = !ok;
			if (ok) shown++;
		});
		empty.hidden = shown > 0;
	}));
})();
