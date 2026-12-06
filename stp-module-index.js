/* Visible Advanced STP module index. Loaded after every STP content module. */
(function () {
  if (typeof renderStpStudy !== 'function' || renderStpStudy.__visibleModuleIndex) return;

  const modules = [
    ['method', '01', 'STP Solving Method', 'Root, root ports, designated ports, alternate paths, verification'],
    ['election', '02', 'Root Election and Bridge ID', 'Priority, extended system ID, MAC address, path cost, port priority'],
    ['roles', '03', 'Port Roles and States', 'Root, designated, alternate, backup, forwarding and discarding'],
    ['portfast', '04', 'PortFast and Edge Ports', 'Access edges, endpoint trunks, BPDU Guard and recovery'],
    ['guards', '05', 'STP Protection Toolkit', 'BPDU Guard, Root Guard, Loop Guard and BPDU Filter'],
    ['rootcase', '06', 'Root Guard Design Scenario', 'Provider and customer boundary placement with command output'],
    ['trouble', '07', 'Troubleshooting Workflow', 'Evidence collection, common mistakes and smallest safe fix'],
    ['lab', '08', 'Guided STP Labs', 'Root election, failover, Root Guard and BPDU Guard incidents'],
    ['quiz', '09', 'Knowledge Checks', 'Hidden answers for active recall'],
    ['rootguard-lifecycle', '10', 'Interactive Root Guard Lifecycle', 'Normal, violation and automatic recovery states'],
    ['extra-stp-labs', '11', 'Additional Troubleshooting Labs', 'Fault tickets, observed output, diagnosis and correction'],
    ['rstp-advanced', '12', 'Advanced RSTP Convergence', 'Proposal, agreement, synchronization and rapid failover'],
    ['stp-video-library', '13', 'STP Video Study Library', 'Linked lessons for STP, RSTP, guards, failures and labs'],
    ['stp-study-plan', '14', 'Five-Session Study Plan', 'Video, prediction, lab, verification and review workflow']
  ];

  function renderVisibleStpModuleIndex() {
    const cards = modules.map(([id, number, title, description]) => `
      <a class="stp-module-card" href="#${id}" data-stp-module-link="${id}">
        <span class="stp-module-number">${number}</span>
        <span class="stp-module-copy"><b>${title}</b><small>${description}</small></span>
        <span class="stp-module-open" aria-hidden="true">Open ›</span>
      </a>`).join('');

    return `<section class="stp-module-index" aria-labelledby="stp-module-index-title">
      <div class="stp-module-index-head">
        <div><p class="stp-module-kicker">ADVANCED STP COURSE MAP</p><h3 id="stp-module-index-title">Visible STP Module Index</h3></div>
        <span class="stp-module-count">${modules.length} modules</span>
      </div>
      <p class="stp-module-intro">Use this index as the course table of contents. Select any module to jump directly to the lesson. Nothing from the existing Advanced STP guide is removed.</p>
      <div class="stp-module-grid">${cards}</div>
    </section>`;
  }

  const style = document.createElement('style');
  style.id = 'stp-visible-module-index-styles';
  style.textContent = `
    .stp-module-index{margin:12px 0 16px;padding:14px;border:1px solid var(--border);border-radius:16px;background:var(--bg-elevated);box-shadow:var(--shadow-card)}
    .stp-module-index-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:6px}
    .stp-module-kicker{margin:0 0 3px;color:var(--accent);font-size:10px;font-weight:900;letter-spacing:.11em}
    .stp-module-index h3{margin:0;color:var(--txt-primary);font-size:19px;font-weight:900}
    .stp-module-count{white-space:nowrap;padding:5px 9px;border-radius:999px;background:var(--accent-light);color:var(--accent);font-size:11px;font-weight:850}
    .stp-module-intro{margin:0 0 12px;color:var(--txt-secondary);font-size:12px;line-height:1.55}
    .stp-module-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr));gap:8px}
    .stp-module-card{display:flex;align-items:center;gap:9px;min-width:0;padding:10px;border:1px solid var(--border);border-radius:12px;background:var(--bg-card);color:var(--txt-primary);text-decoration:none;transition:transform .15s ease,border-color .15s ease,background .15s ease}
    .stp-module-card:hover,.stp-module-card:focus-visible{transform:translateY(-1px);border-color:var(--accent);background:var(--accent-light);outline:none}
    .stp-module-number{display:grid;place-items:center;flex:0 0 30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#0369a1,#0d9488);color:#fff;font-size:11px;font-weight:900}
    .stp-module-copy{display:grid;gap:2px;min-width:0;flex:1}.stp-module-copy b{font-size:12px;line-height:1.25}.stp-module-copy small{color:var(--txt-muted);font-size:10px;line-height:1.35}
    .stp-module-open{color:var(--accent);font-size:10px;font-weight:850;white-space:nowrap}
    .stp-lesson.stp-module-highlight{outline:3px solid color-mix(in srgb,var(--accent) 45%,transparent);outline-offset:3px}
    @media(max-width:600px){.stp-module-index{padding:11px}.stp-module-grid{grid-template-columns:1fr}.stp-module-index-head{align-items:flex-start}.stp-module-open{display:none}}
  `;
  if (!document.getElementById(style.id)) document.head.appendChild(style);

  const original = renderStpStudy;
  renderStpStudy = function () {
    const rendered = original();
    const heroClose = rendered.indexOf('</section>');
    if (heroClose === -1) return renderVisibleStpModuleIndex() + rendered;
    const insertAt = heroClose + '</section>'.length;
    return rendered.slice(0, insertAt) + renderVisibleStpModuleIndex() + rendered.slice(insertAt);
  };
  renderStpStudy.__visibleModuleIndex = true;

  document.addEventListener('click', function (event) {
    const link = event.target.closest('[data-stp-module-link]');
    if (!link) return;
    const target = document.getElementById(link.dataset.stpModuleLink);
    if (!target) return;
    event.preventDefault();
    if (target.tagName === 'DETAILS') target.open = true;
    target.scrollIntoView({behavior: 'smooth', block: 'start'});
    target.classList.add('stp-module-highlight');
    window.setTimeout(() => target.classList.remove('stp-module-highlight'), 1400);
  });
})();
