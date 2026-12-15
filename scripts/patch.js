(function () {
	const WORDS = {
		new:     ['new'],
		added:   ['added'],
		fixed:   ['fixed'],
		change: ['change'],
		removed: ['removed']
	};
	const MAP = {};
	for (const type in WORDS) WORDS[type].forEach(w => MAP[w] = type);
	document.querySelectorAll('.patch li').forEach(li => {
		const node = li.firstChild;
		if (!node || node.nodeType !== Node.TEXT_NODE) return;
		const m = node.nodeValue.match(/^\s*([A-Za-zÀ-ÿ]+)/);
		if (!m) return;
		const type = MAP[m[1].toLowerCase()];
		if (!type) return;
		const tag = document.createElement('span');
		tag.className = 'tag ' + type;
		tag.textContent = m[1];
		node.nodeValue = node.nodeValue.slice(m[0].length).replace(/^\s+/, '');
		li.insertBefore(tag, node);
	});
})();
(function () {
	const KEY = 'cubesia-patch-open';
	let saved = {};
	try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
	const seen = {};
	document.querySelectorAll('.patch details').forEach(d => {
		const name = d.querySelector('summary').textContent.trim();
		seen[name] = (seen[name] || 0) + 1;
		const id = d.id || (seen[name] > 1 ? name + ' #' + seen[name] : name);
		if (id in saved) d.open = saved[id];
		d.addEventListener('toggle', () => {
			saved[id] = d.open;
			try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
		});
  });
})();
(function () {
	function formatDate(iso) {
		const p = iso.split('-').map(Number);
		return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
	}
	const cards = [...document.querySelectorAll('.patch details')];
	cards.forEach(d => {
		const summary = d.querySelector('summary');
		const iso = d.dataset.date;
		if (!iso) return;
		const span = document.createElement('span');
		span.className = 'date';
		span.textContent = formatDate(iso);
		summary.appendChild(span);
	});
	const legend = document.querySelector('.patch .legend');
	if (!legend) return;
	const hint = document.createElement('p');
	hint.className = 'patch-hint';
	hint.textContent = 'Click a label to show only that type of change.';
	const tools = document.createElement('div');
	tools.className = 'patch-tools';
	tools.innerHTML = '<button type="button" data-act="open">Expand all</button><button type="button" data-act="close">Collapse all</button>';
	const empty = document.createElement('p');
	empty.className = 'patch-empty';
	empty.textContent = 'No change of this type.';
	empty.hidden = true;
	legend.after(hint, tools, empty);
	tools.addEventListener('click', e => {
		const b = e.target.closest('button');
		if (!b) return;
		cards.forEach(d => { if (!d.hidden) d.open = b.dataset.act === 'open'; });
	});
	const TYPES = ['new', 'added', 'fixed', 'change', 'removed'];
	const tags = [...legend.querySelectorAll('.tag')];
	const serverOf = d => d.dataset.server || 'survival';
	const serverButtons = [...document.querySelectorAll('.patch-servers [data-server]')];
	const serverEmpty = document.querySelector('.patch-server-empty');
	const SKEY = 'cubesia-patch-server';
	let server = 'survival';
	let current = null;
	let before = null;
	function applyFilter(type) {
		if (type && !before) before = new Map(cards.map(d => [d, d.open]));
		let shown = 0;
		cards.forEach(d => {
			if (serverOf(d) !== server) { d.hidden = true; return; }
			let any = false;
			d.querySelectorAll(':scope > ul > li').forEach(li => {
				const t = li.querySelector(':scope > .tag');
				const ok = !type || (t && t.classList.contains(type));
				li.hidden = !ok;
				if (ok) any = true;
			});
			d.querySelectorAll(':scope > ul > ul').forEach(sub => {
				const prev = sub.previousElementSibling;
				sub.hidden = !!type && !!prev && prev.hidden;
			});
			d.hidden = !!type && !any;
			if (!d.hidden) shown++;
			if (type && any) d.open = true;
		});
		if (!type && before) {
			cards.forEach(d => { if (serverOf(d) === server) d.open = before.get(d); });
			before = null;
		}
		const hasCards = cards.some(d => serverOf(d) === server);
		if (serverEmpty) serverEmpty.hidden = hasCards;
		tools.hidden = !hasCards;
		empty.hidden = !type || shown > 0 || !hasCards;
		tags.forEach(tag => {
			const on = !!type && tag.classList.contains(type);
			tag.classList.toggle('active', on);
			tag.classList.toggle('dim', !!type && !on);
			tag.setAttribute('aria-pressed', on ? 'true' : 'false');
		});
	}
	const FKEY = 'cubesia-patch-filter';
	const store = type => { try { type ? localStorage.setItem(FKEY, type) : localStorage.removeItem(FKEY); } catch (e) {} };
	tags.forEach(tag => {
		const type = TYPES.find(t => tag.classList.contains(t));
		tag.setAttribute('role', 'button');
		tag.setAttribute('tabindex', '0');
		tag.setAttribute('aria-pressed', 'false');
		const toggle = () => {
			current = current === type ? null : type;
			applyFilter(current);
			store(current);
		};
		tag.addEventListener('click', toggle);
		tag.addEventListener('keydown', e => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				toggle();
			}
		});
	});
	function setServer(id) {
		if (!serverButtons.some(b => b.dataset.server === id)) id = 'survival';
		server = id;
		try { localStorage.setItem(SKEY, id); } catch (e) {}
		serverButtons.forEach(b => {
			const on = b.dataset.server === id;
			b.classList.toggle('current', on);
			b.setAttribute('aria-pressed', String(on));
		});
		applyFilter(current);
	}
	window.cubesiaPatchServer = { get: () => server, set: setServer };
	serverButtons.forEach(b => b.addEventListener('click', () => {
		setServer(b.dataset.server);
		try { history.replaceState(null, '', '?server=' + b.dataset.server); } catch (e) {}
	}));
	let savedType = null;
	try { savedType = localStorage.getItem(FKEY); } catch (e) {}
	if (TYPES.includes(savedType)) current = savedType;
	let startServer = new URLSearchParams(location.search).get('server');
	if (!startServer) { try { startServer = localStorage.getItem(SKEY); } catch (e) {} }
	setServer(startServer || 'survival');
})();
(function () {
	function openFromHash() {
		const id = decodeURIComponent(location.hash.slice(1));
		const d = id && document.querySelector('.patch details[id="' + id + '"]');
		if (!d) return;
		const api = window.cubesiaPatchServer;
		if (api && (d.dataset.server || 'survival') !== api.get()) api.set(d.dataset.server || 'survival');
		d.hidden = false;
		d.open = true;
		setTimeout(() => d.scrollIntoView({ block: 'start' }), 50);
	}
	window.addEventListener('hashchange', openFromHash);
	window.addEventListener('load', openFromHash);
})();
