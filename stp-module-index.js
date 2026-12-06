/* Visible Advanced STP module index. Loaded after every STP content module. */
(function () {
  if (typeof renderStpStudy !== 'function') return;

  const modules = [
    ['method', '1', 'STP solving method', 'Root → root ports → designated ports → redundant paths → verification'],
    ['election', '2', 'Root election and Bridge ID', 'Priority, extended system ID, MAC address, cost, and tie-breakers'],
    ['roles', '3', 'Port roles and topology reading', 'Root, designated, alternate, and backup roles'],
    ['portfast', '4', 'PortFast and BPDU Guard', 'Endpoint edge behavior, edge trunks, output, and safe recovery'],
    ['guards', '5', 'STP protection toolkit', 'BPDU Guard, Root Guard, Loop Guard, and BPDU Filter'],
    ['rootcase', '6', 'Root Guard provider/customer case', 'Boundary placement, superior BPDUs, root-inconsistent, and recovery'],
    ['trouble', '7', 'Troubleshooting workflow', 'Evidence-first tickets, mistakes, corrections, and verification'],
    ['lab', '8', 'Guided labs', 'Root failover, Root Guard, and BPDU Guard incidents'],
    ['quiz', '9', 'Knowledge checks', 'Hidden-answer review questions'],
    ['rootguard-lifecycle', '10', 'Interactive Root Guard lifecycle', 'Normal, violation, and automatic-recovery states'],
    ['extra-stp-labs', '11', 'Additional troubleshooting labs', 'Root, loop, VLAN, cost, and guard fault tickets'],
    ['rstp-advanced', '12', 'Advanced RSTP convergence', 'Proposal/agreement, synchronization, edge, alternate, and discarding'],
    ['stp-video-library', '13', 'STP video study library', 'Saved lessons supporting the complete study path'],
    ['stp-study-plan', '14', 'Five-session study plan', 'Video → prediction → lab → verification']
  ];

  const original = renderStpStudy;
  renderStpStudy = function () {
    const cards = modules.map(([id, number, title, description]) => `
      <a class="stp-module-card" href="#${id}" data-stp-module-link="${id}">
        <span class="stp-module-number">${number}</span>
        <span><b>${title}</b><small>${description}</small></span>
        <span class="stp-module-arrow" aria-hidden="true">↓</span>
      </a>`).join('');

    return `<style>
      .stp-module-index{margin:12px 0 16px;padding:14px;border:1px solid var(--border);border-radius:16px;background:var(--bg-elevated);box-shadow:var(--shadow-card)}
      .stp-module-index-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px;flex-wrap:wrap}
      .stp-module-index h3{margin:0;font-size:18px;color:var(--txt-primary)}
      .stp-module-index p{margin:4px 0 0;font-size:12px;color:var(--txt-secondary);line-height:1.5}
      .stp-module-status{padding:5px 9px;border-radius:999px;background:#dcfce7;color:#166534;font-size:11px;font-weight:850;white-space:nowrap}
      .stp-module-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:8px}
      .stp-module-card{display:grid;grid-template-columns:30px minmax(0,1fr) 18px;align-items:center;gap:9px;padding:10px;border:1px solid var(--border);border-radius:12px;background:var(--bg-card);color:var(--txt-primary);text-decoration:none;min-width:0}
      .stp-module-card:hover,.stp-module-card:focus-visible{border-color:var(--accent);background:var(--accent-light);outline:none}
      .stp-module-number{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--accent);color:white;font-size:11px;font-weight:900}
      .stp-module-card b{display:block;font-size:12px;line-height:1.3}
      .stp-module-card small{display:block;margin-top:3px;color:var(--txt-muted);font-size:10px;line-height:1.35}
      .stp-module-arrow{color:var(--accent);font-weight:900;text-align:center}
      @media(max-width:600px){.stp-module-index{padding:11px}.stp-module-grid{grid-template-columns:1fr}}
    </style>
    <section class="stp-module-index" id="stp-module-index" aria-labelledby="stp-module-index-title">
      <div class="stp-module-index-head"><div><h3 id="stp-module-index-title">Advanced STP Module Index</h3><p>All modules are listed in study order. Select any module to jump directly to its expandable lesson.</p></div><span class="stp-module-status">14 modules loaded</span></div>
      <div class="stp-module-grid">${cards}</div>
    </section>` + original();
  };

  document.addEventListener('click', function (event) {
    const link = event.target.closest('[data-stp-module-link]');
    if (!link) return;
    const target = document.getElementById(link.dataset.stpModuleLink);
    if (!target) return;
    event.preventDefault();
    if (target.tagName === 'DETAILS') target.open = true;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (typeof target.focus === 'function') {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
})();
