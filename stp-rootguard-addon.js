/* Advanced STP Root Guard lifecycle lesson.
   Load after stp-study.js, then call enhanceStpStudyWithRootGuard(). */
function renderRootGuardLifecycleLesson() {
  const cli = `configure terminal
interface GigabitEthernet0/2
 description Customer-facing Layer-2 boundary
 spanning-tree guard root
end

show spanning-tree inconsistentports
show spanning-tree interface GigabitEthernet0/2 detail
show logging | include ROOTGUARD|SPANTREE`;
  return `
  <details class="stp-lesson" id="rootguard-lifecycle" open>
    <summary><span>Root Guard lifecycle: normal, violation, and recovery</span><small>Interactive case</small></summary>
    <div class="stp-lesson-body">
      <p class="stp-text">Use the buttons to follow the same provider/customer topology through three stages. Root Guard belongs on the provider's designated ports facing switches outside the provider's control.</p>
      <div class="stp-legend"><span class="stp-tag d">Green = forwarding</span><span class="stp-tag r">Blue = intended root path</span><span class="stp-tag b">Red = root-inconsistent</span></div>
      <div class="rg-controls" role="group" aria-label="Root Guard diagram stage">
        <button type="button" class="rg-btn active" data-rg-stage="normal">1. Intended root</button>
        <button type="button" class="rg-btn" data-rg-stage="violation">2. Superior BPDU</button>
        <button type="button" class="rg-btn" data-rg-stage="recovery">3. Automatic recovery</button>
      </div>
      <div class="stp-diagram rg-stage" data-rg-view="normal">
        <svg viewBox="0 0 1100 430" aria-label="SW1 is the intended provider root and Root Guard is configured on SW2 and SW3 customer-facing ports">
          <rect width="1100" height="430" rx="24" fill="#f8fafc"/><rect x="35" y="55" width="600" height="320" rx="32" fill="#ecfdf5" stroke="#86efac"/><rect x="680" y="55" width="385" height="320" rx="32" fill="#fff7d6" stroke="#fde68a"/>
          <text x="335" y="38" text-anchor="middle" font-size="25" font-weight="900">Service Provider</text><text x="870" y="38" text-anchor="middle" font-size="25" font-weight="900">Customer</text>
          <g font-family="Arial" font-weight="800"><rect x="90" y="125" width="130" height="68" rx="15" fill="#dbeafe" stroke="#2563eb" stroke-width="5"/><text x="155" y="153" text-anchor="middle">SW1</text><text x="155" y="177" text-anchor="middle" fill="#166534">ROOT</text><rect x="410" y="90" width="130" height="68" rx="15" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="475" y="133" text-anchor="middle">SW2</text><rect x="410" y="285" width="130" height="68" rx="15" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="475" y="328" text-anchor="middle">SW3</text><rect x="735" y="90" width="130" height="68" rx="15" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="800" y="133" text-anchor="middle">SW4</text><rect x="735" y="285" width="130" height="68" rx="15" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="800" y="328" text-anchor="middle">SW5</text><rect x="900" y="185" width="130" height="68" rx="15" fill="#fef08a" stroke="#eab308" stroke-width="4"/><text x="965" y="228" text-anchor="middle">SW6</text></g>
          <g stroke="#475569" stroke-width="4"><line x1="220" y1="150" x2="410" y2="124"/><line x1="220" y1="180" x2="410" y2="319"/><line x1="475" y1="158" x2="475" y2="285" stroke-dasharray="10 8"/><line x1="540" y1="124" x2="735" y2="124"/><line x1="540" y1="319" x2="735" y2="319"/><line x1="865" y1="124" x2="900" y2="205"/><line x1="865" y1="319" x2="900" y2="235"/><line x1="800" y1="158" x2="800" y2="285" stroke-dasharray="10 8"/></g>
          <text x="635" y="110" text-anchor="end" font-weight="900" fill="#dc2626">Root Guard on SW2 G0/2</text><text x="635" y="306" text-anchor="end" font-weight="900" fill="#dc2626">Root Guard on SW3 G0/2</text><text x="550" y="406" text-anchor="middle" font-size="17" fill="#334155">SW1 remains the intended provider root. Customer-facing provider ports are designated and forwarding.</text>
        </svg>
      </div>
      <div class="stp-diagram rg-stage" data-rg-view="violation" hidden>
        <svg viewBox="0 0 1100 430" aria-label="SW6 advertises a superior BPDU and provider boundary ports enter root-inconsistent">
          <rect width="1100" height="430" rx="24" fill="#fff7ed"/><text x="550" y="42" text-anchor="middle" font-size="27" font-weight="900" fill="#b91c1c">Superior BPDU violation</text><rect x="80" y="105" width="210" height="110" rx="20" fill="#dcfce7" stroke="#16a34a" stroke-width="4"/><text x="185" y="150" text-anchor="middle" font-size="22" font-weight="900">Provider domain</text><text x="185" y="180" text-anchor="middle">SW1 is intended root</text><rect x="810" y="105" width="210" height="110" rx="20" fill="#fef08a" stroke="#eab308" stroke-width="4"/><text x="915" y="150" text-anchor="middle" font-size="22" font-weight="900">Customer SW6</text><text x="915" y="180" text-anchor="middle" fill="#b91c1c">advertises better BID</text><path d="M810 160 H605" stroke="#ef4444" stroke-width="8" marker-end="url(#rgArrow)"/><defs><marker id="rgArrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#ef4444"/></marker></defs><rect x="390" y="95" width="215" height="130" rx="22" fill="#fee2e2" stroke="#dc2626" stroke-width="5"/><text x="497" y="135" text-anchor="middle" font-size="20" font-weight="900" fill="#b91c1c">SW2/SW3 boundary</text><text x="497" y="170" text-anchor="middle" font-size="19" font-weight="900">ROOT-INCONSISTENT</text><text x="497" y="200" text-anchor="middle">No user traffic forwards</text><text x="550" y="285" text-anchor="middle" font-size="19" font-weight="800">The physical link may remain up. The affected VLAN or STP instance is blocked.</text><text x="550" y="325" text-anchor="middle" font-size="17">Root Guard does not accept SW6 as the provider root and does not normally err-disable the interface.</text><text x="550" y="370" text-anchor="middle" font-size="16" fill="#334155">Verify: show spanning-tree inconsistentports</text>
        </svg>
      </div>
      <div class="stp-diagram rg-stage" data-rg-view="recovery" hidden>
        <svg viewBox="0 0 1100 430" aria-label="Superior BPDUs stop and Root Guard automatically restores forwarding">
          <rect width="1100" height="430" rx="24" fill="#f0fdf4"/><text x="550" y="48" text-anchor="middle" font-size="28" font-weight="900" fill="#166534">Automatic recovery</text><circle cx="225" cy="195" r="85" fill="#dbeafe" stroke="#2563eb" stroke-width="5"/><text x="225" y="188" text-anchor="middle" font-size="22" font-weight="900">SW1</text><text x="225" y="216" text-anchor="middle">intended root</text><circle cx="875" cy="195" r="85" fill="#dcfce7" stroke="#16a34a" stroke-width="5"/><text x="875" y="188" text-anchor="middle" font-size="22" font-weight="900">SW6 fixed</text><text x="875" y="216" text-anchor="middle">inferior BPDU</text><line x1="310" y1="195" x2="790" y2="195" stroke="#22c55e" stroke-width="10"/><text x="550" y="170" text-anchor="middle" font-size="20" font-weight="900" fill="#166534">Provider boundary forwarding restored</text><text x="550" y="285" text-anchor="middle" font-size="18">Recovery occurs after superior BPDUs stop and valid STP information is restored.</text><text x="550" y="325" text-anchor="middle" font-size="17">Do not use shutdown/no shutdown as the first response. Correct the root cause and verify the intended root.</text><text x="550" y="370" text-anchor="middle" font-size="16" fill="#334155">Verify root ID, port role, logs, and inconsistent-port state.</text>
        </svg>
      </div>
      <div class="rg-explain" aria-live="polite"><strong>Stage 1:</strong> SW1 is the intended provider root. SW2 G0/2 and SW3 G0/2 are designated boundary ports protected by Root Guard.</div>
      <div class="stp-grid"><article class="stp-card orange"><h4>Trigger</h4><p>A superior BPDU claims a better root Bridge ID on a Root Guard-enabled designated port.</p></article><article class="stp-card red"><h4>Result</h4><p>The affected VLAN or STP instance enters root-inconsistent. Data frames do not forward across that instance.</p></article><article class="stp-card green"><h4>Recovery</h4><p>When superior BPDUs stop, the switch automatically restores the port for the affected instance after STP information is valid again.</p></article></div>
      <div class="stp-callout"><strong>Professor correction:</strong> Root Guard reacts to <em>superior</em> BPDUs, not every BPDU. The interface is not normally administratively shut down or placed into BPDU Guard-style err-disabled state.</div>
      <div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">Cisco IOS / IOS XE</span><button class="copy-btn">Copy</button></div><pre>${escapeHtml(cli)}</pre></div>
      <div class="stp-quiz"><strong>Check your understanding: Where should Root Guard be placed in this diagram?</strong><details><summary>Reveal answer</summary><p class="stp-answer">On SW2 G0/2 and SW3 G0/2, the provider-controlled designated ports facing the customer domain. Do not place Root Guard on a port that must legitimately become the root port toward the intended root.</p></details></div>
    </div>
  </details>`;
}

function enhanceStpStudyWithRootGuard() {
  if (typeof renderStpStudy !== 'function' || renderStpStudy.__rootGuardEnhanced) return;
  const original = renderStpStudy;
  const enhanced = function () {
    const html = original();
    const marker = "<a href=\"#cli\">8 · CLI workflow</a>";
    const indexed = html.replace(marker, "<a href=\"#rootguard-lifecycle\">8 · Root Guard lifecycle</a>" + marker.replace('8 ·','9 ·'));
    return indexed + renderRootGuardLifecycleLesson();
  };
  enhanced.__rootGuardEnhanced = true;
  renderStpStudy = enhanced;
}

enhanceStpStudyWithRootGuard();

document.addEventListener('click', function (event) {
  const button = event.target.closest('[data-rg-stage]');
  if (!button) return;
  const lesson = button.closest('#rootguard-lifecycle');
  if (!lesson) return;
  const stage = button.dataset.rgStage;
  lesson.querySelectorAll('[data-rg-stage]').forEach(item => item.classList.toggle('active', item === button));
  lesson.querySelectorAll('[data-rg-view]').forEach(view => { view.hidden = view.dataset.rgView !== stage; });
  const text = {
    normal: '<strong>Stage 1:</strong> SW1 is the intended provider root. SW2 G0/2 and SW3 G0/2 are designated boundary ports protected by Root Guard.',
    violation: '<strong>Stage 2:</strong> SW6 sends a superior BPDU. The protected provider VLAN or instance enters root-inconsistent and stops forwarding across the boundary.',
    recovery: '<strong>Stage 3:</strong> After SW6 stops advertising a superior root, Root Guard automatically allows the affected instance to return to normal STP operation.'
  };
  lesson.querySelector('.rg-explain').innerHTML = text[stage];
});

(function addRootGuardStyles(){
  if (document.getElementById('rg-addon-style')) return;
  const s=document.createElement('style');s.id='rg-addon-style';s.textContent='.rg-controls{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.rg-btn{border:1px solid var(--border);background:var(--bg-elevated);color:var(--txt-primary);padding:10px 13px;border-radius:999px;font-weight:800;cursor:pointer}.rg-btn.active{background:#0ea5e9;color:#fff;border-color:#0ea5e9}.rg-explain{padding:14px;border-radius:13px;background:var(--accent-light);color:var(--txt-secondary);line-height:1.6;margin:12px 0}.rg-stage[hidden]{display:none!important}';document.head.appendChild(s);
})();
