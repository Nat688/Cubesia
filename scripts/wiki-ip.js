(function () {
	document.querySelectorAll('[data-copy-ip]').forEach(btn => {
		const label = btn.querySelector('.ip-copy');
		btn.addEventListener('click', async () => {
			const ip = btn.dataset.copyIp;
			try {
				await navigator.clipboard.writeText(ip);
			} catch (e) {
				const t = document.createElement('textarea');
				t.value = ip;
				document.body.appendChild(t);
				t.select();
				try { document.execCommand('copy'); } catch (err) {}
				t.remove();
			}
			if (!label) return;
			label.textContent = 'Copied';
			setTimeout(() => { label.textContent = 'Copy'; }, 1500);
		});
	});
})();
