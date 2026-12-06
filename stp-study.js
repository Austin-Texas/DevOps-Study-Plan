function renderStpStudy() {
  const code = (commands) => `<div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">Cisco IOS / IOS XE</span><button class="copy-btn">Copy</button></div><pre>${escapeHtml(commands)}</pre></div>`;
  const feature = (name, badge, use, behavior, warning) => `<article class="stp-feature-card"><div class="stp-feature-icon">${badge}</div><div><h4>${name}</h4><p><strong>Use:</strong> ${use}</p><p><strong>Behavior:</strong> ${behavior}</p><p class="stp-warning"><strong>Important:</strong> ${warning}</p></div></article>`;
  return `
  <style>
    .stp-visual-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:14px;margin:14px 0}.stp-feature-card{display:flex;gap:14px;padding:16px;border:1px solid var(--border);border-radius:16px;background:var(--bg-card);box-shadow:var(--shadow-sm)}.stp-feature-icon{width:46px;height:46px;display:grid;place-items:center;flex:0 0 46px;border-radius:13px;background:var(--accent-light);font-size:23px}.stp-feature-card h4{font-size:16px;font-weight:800;margin-bottom:7px}.stp-feature-card p{font-size:13px;line-height:1.55;color:var(--txt-secondary);margin:4px 0}.stp-warning{border-left:3px solid var(--accent-orange);padding-left:9px}.stp-diagram{margin:14px 0;padding:14px;border:1px solid var(--border);border-radius:18px;background:linear-gradient(145deg,var(--bg-elevated),var(--bg-section));overflow:auto}.stp-diagram svg{display:block;width:100%;min-width:720px;height:auto}.stp-legend{display:flex;gap:14px;flex-wrap:wrap;font-size:12px;color:var(--txt-secondary);margin:10px 0}.stp-dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}.stp-callout{padding:13px 15px;border-radius:13px;background:var(--accent-light);border:1px solid var(--border);font-size:13px;line-height:1.55;margin:12px 0}.stp-compare{width:100%;border-collapse:collapse;font-size:13px}.stp-compare th,.stp-compare td{padding:11px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}.stp-compare th{background:var(--bg-section)}@media(max-width:600px){.stp-feature-card{display:block}.stp-feature-icon{margin-bottom:10px}}
  </style>
  <section class="tech-unified-panel" aria-labelledby="stp-title">
    <h2 id="stp-title" class="tech-unified-heading">Advanced Spanning Tree Toolkit</h2>
    <p>Use the protection feature that matches the port role. The diagrams below show where each feature belongs and what failure each feature prevents.</p>
    <div class="stp-legend"><span><i class="stp-dot" style="background:#22c55e"></i>Forwarding</span><span><i class="stp-dot" style="background:#2563eb"></i>Root port</span><span><i class="stp-dot" style="background:#f59e0b"></i>Protected edge</span><span><i class="stp-dot" style="background:#ef4444"></i>Blocked / inconsistent</span></div>
  </section>

  <section class="tech-unified-panel" id="stp-toolkit">
    <h3 class="tech-unified-heading">STP Toolkit quick reference</h3>
    <div class="stp-visual-grid">
      ${feature('PortFast','⚡','Verified ports connected to end hosts.','Immediately enters the forwarding state instead of waiting through classic listening and learning.','Do not use on an ordinary switch-to-switch link. Immediate forwarding can create a temporary Layer 2 loop.')}
      ${feature('BPDU Guard','🛡️','Host-facing edge ports where BPDUs should never arrive.','A received BPDU normally places the protected interface into err-disabled state.','Correct the connected switch, bridge, or cabling mistake before recovering the interface.')}
      ${feature('BPDU Filter','🚫','Rare, carefully designed edge cases.','Interface-level filtering stops the port from sending and processing BPDUs.','Forced filtering can hide a redundant path from STP and create a persistent loop. Avoid it on inter-switch links.')}
      ${feature('Root Guard','👑','A designated downlink where the downstream switch must never influence the root election.','A superior BPDU places the affected STP instance into root-inconsistent state.','Root Guard protects root placement. It does not err-disable the physical interface and automatically recovers when superior BPDUs stop.')}
      ${feature('Loop Guard','🔁','Root or alternate switch ports that are expected to keep receiving BPDUs.','If expected BPDUs disappear while the link remains up, the instance enters loop-inconsistent state.','Use it to protect against unidirectional or silent BPDU loss. Do not combine Root Guard and Loop Guard on one interface.')}
    </div>

    <div class="stp-diagram" role="img" aria-label="Network diagram showing correct placement of PortFast, BPDU Guard, Root Guard, and Loop Guard">
      <svg viewBox="0 0 1120 480" xmlns="http://<scrubbed-url-domain>/2000/svg">
        <defs><filter id="shadow"><feDropShadow dx="0" dy="4" stdDeviation="5" flood-opacity=".16"/></filter><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#2563eb"/></marker></defs>
        <rect x="20" y="20" width="1080" height="440" rx="24" fill="#f8fafc" stroke="#cbd5e1"/>
        <text x="560" y="54" text-anchor="middle" font-size="24" font-weight="800" fill="#0f172a">Where each STP protection feature belongs</text>
        <g filter="url(#shadow)"><rect x="450" y="80" width="220" height="86" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/><text x="560" y="115" text-anchor="middle" font-size="20" font-weight="800" fill="#1e3a8a">CORE-SW1</text><text x="560" y="143" text-anchor="middle" font-size="15" fill="#1e40af">Intended Root Bridge</text></g>
        <g filter="url(#shadow)"><rect x="175" y="245" width="220" height="86" rx="18" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/><text x="285" y="280" text-anchor="middle" font-size="20" font-weight="800" fill="#0c4a6e">ACCESS-SW1</text><text x="285" y="307" text-anchor="middle" font-size="14" fill="#075985">Root port toward core</text></g>
        <g filter="url(#shadow)"><rect x="725" y="245" width="220" height="86" rx="18" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/><text x="835" y="280" text-anchor="middle" font-size="20" font-weight="800" fill="#78350f">DOWNSTREAM-SW</text><text x="835" y="307" text-anchor="middle" font-size="14" fill="#92400e">Must not become root</text></g>
        <line x1="475" y1="166" x2="350" y2="245" stroke="#2563eb" stroke-width="6"/><text x="370" y="188" font-size="15" font-weight="700" fill="#2563eb">Root / alternate path</text><rect x="342" y="198" width="112" height="30" rx="15" fill="#fee2e2"/><text x="398" y="219" text-anchor="middle" font-size="14" font-weight="800" fill="#b91c1c">LOOP GUARD</text>
        <line x1="645" y1="166" x2="780" y2="245" stroke="#22c55e" stroke-width="6"/><text x="745" y="188" font-size="15" font-weight="700" fill="#166534">Designated downlink</text><rect x="685" y="198" width="112" height="30" rx="15" fill="#fef3c7"/><text x="741" y="219" text-anchor="middle" font-size="14" font-weight="800" fill="#92400e">ROOT GUARD</text>
        <g filter="url(#shadow)"><rect x="90" y="390" width="150" height="48" rx="14" fill="#dcfce7" stroke="#22c55e" stroke-width="2"/><text x="165" y="420" text-anchor="middle" font-size="17" font-weight="800" fill="#166534">WORKSTATION</text></g>
        <g filter="url(#shadow)"><rect x="330" y="390" width="150" height="48" rx="14" fill="#dcfce7" stroke="#22c55e" stroke-width="2"/><text x="405" y="420" text-anchor="middle" font-size="17" font-weight="800" fill="#166534">PRINTER</text></g>
        <line x1="245" y1="331" x2="172" y2="390" stroke="#f59e0b" stroke-width="5"/><line x1="325" y1="331" x2="400" y2="390" stroke="#f59e0b" stroke-width="5"/>
        <rect x="205" y="345" width="160" height="30" rx="15" fill="#ffedd5"/><text x="285" y="366" text-anchor="middle" font-size="14" font-weight="800" fill="#9a3412">PORTFAST + BPDU GUARD</text>
        <path d="M945 285 C1030 285 1030 120 680 120" fill="none" stroke="#ef4444" stroke-width="4" stroke-dasharray="10 8" marker-end="url(#arrow)"/><text x="960" y="210" text-anchor="middle" font-size="14" font-weight="800" fill="#b91c1c">Superior BPDU attempt blocked</text>
      </svg>
    </div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">Root Guard topology and port roles</h3>
    <p>In the stable topology, SW1 is the root. SW2 and SW3 use their links toward SW1 as root ports. The SW2 to SW3 segment has one designated port and one alternate/discarding port. Root Guard belongs on a designated port facing a switch that must not advertise a better root.</p>
    <div class="stp-diagram" role="img" aria-label="Three switch triangle showing designated, root, and alternate STP roles">
      <svg viewBox="0 0 1050 470" xmlns="http://<scrubbed-url-domain>/2000/svg">
        <rect x="15" y="15" width="1020" height="440" rx="24" fill="#f8fafc" stroke="#cbd5e1"/>
        <text x="525" y="52" text-anchor="middle" font-size="24" font-weight="800" fill="#0f172a">Stable STP topology with Root Guard</text>
        <rect x="415" y="78" width="220" height="85" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="525" y="112" text-anchor="middle" font-size="21" font-weight="800" fill="#1e3a8a">SW1 · ROOT</text><text x="525" y="140" text-anchor="middle" font-size="14" fill="#1e40af">Lowest Bridge ID</text>
        <rect x="155" y="310" width="220" height="85" rx="18" fill="#ecfeff" stroke="#0891b2" stroke-width="3"/><text x="265" y="345" text-anchor="middle" font-size="21" font-weight="800" fill="#164e63">SW2</text><text x="265" y="372" text-anchor="middle" font-size="14" fill="#155e75">Non-root switch</text>
        <rect x="675" y="310" width="220" height="85" rx="18" fill="#ecfeff" stroke="#0891b2" stroke-width="3"/><text x="785" y="345" text-anchor="middle" font-size="21" font-weight="800" fill="#164e63">SW3</text><text x="785" y="372" text-anchor="middle" font-size="14" fill="#155e75">Non-root switch</text>
        <line x1="445" y1="163" x2="330" y2="310" stroke="#22c55e" stroke-width="7"/><line x1="605" y1="163" x2="720" y2="310" stroke="#22c55e" stroke-width="7"/><line x1="375" y1="353" x2="675" y2="353" stroke="#ef4444" stroke-width="6" stroke-dasharray="13 9"/>
        <text x="360" y="205" font-size="16" font-weight="800" fill="#166534">D</text><text x="338" y="285" font-size="16" font-weight="800" fill="#2563eb">R</text><text x="680" y="205" font-size="16" font-weight="800" fill="#166534">D</text><text x="702" y="285" font-size="16" font-weight="800" fill="#2563eb">R</text>
        <text x="435" y="340" font-size="16" font-weight="800" fill="#166534">D</text><text x="610" y="340" font-size="16" font-weight="800" fill="#b91c1c">A / BLK</text>
        <rect x="405" y="382" width="240" height="40" rx="20" fill="#fef3c7" stroke="#f59e0b"/><text x="525" y="407" text-anchor="middle" font-size="15" font-weight="800" fill="#92400e">ROOT GUARD on designated edge</text>
        <text x="525" y="447" text-anchor="middle" font-size="13" fill="#475569">D = Designated · R = Root · A/BLK = Alternate / Discarding</text>
      </svg>
    </div>
    <div class="stp-callout"><strong>Correction to remember:</strong> Root Guard does not simply “disable a port.” A superior BPDU places the affected VLAN or STP instance into <code>root-inconsistent</code>. The physical link can remain up, and forwarding resumes automatically after superior BPDUs stop.</div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">What happens during each protection event?</h3>
    <div style="overflow-x:auto"><table class="stp-compare"><thead><tr><th>Feature</th><th>Trigger</th><th>Resulting state</th><th>Recovery</th></tr></thead><tbody>
      <tr><td><strong>BPDU Guard</strong></td><td>BPDU received on protected edge port</td><td><code>err-disabled</code></td><td>Remove the unexpected Layer 2 device, verify the cause, then recover the interface manually or through an approved err-disable policy.</td></tr>
      <tr><td><strong>Root Guard</strong></td><td>Superior BPDU received on a protected designated port</td><td><code>root-inconsistent</code></td><td>Automatic after superior BPDUs stop.</td></tr>
      <tr><td><strong>Loop Guard</strong></td><td>Expected BPDUs stop arriving on a root or alternate port while the link remains up</td><td><code>loop-inconsistent</code></td><td>Automatic when valid BPDUs return.</td></tr>
      <tr><td><strong>BPDU Filter</strong></td><td>Configured behavior, not a fault trigger</td><td>BPDUs suppressed at interface level</td><td>Remove filtering and verify the resulting STP topology.</td></tr>
    </tbody></table></div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">Configuration and verification</h3>
    ${code(`! Verified end-host access port
configure terminal
interface GigabitEthernet1/0/10
 switchport mode access
 spanning-tree portfast edge
 spanning-tree bpduguard enable
end

! Designated downlink that must not receive a superior BPDU
configure terminal
interface TenGigabitEthernet1/1/3
 spanning-tree guard root
end

! Root or alternate switch link expected to receive BPDUs
configure terminal
interface TenGigabitEthernet1/1/4
 spanning-tree guard loop
end

! Verify protection state and port roles
show spanning-tree summary
show spanning-tree vlan 102
show spanning-tree interface TenGigabitEthernet1/1/3 detail
show spanning-tree inconsistentports
show interfaces status err-disabled
show logging | include BPDUGUARD|ROOTGUARD|LOOPGUARD|SPANTREE`)}
    <div class="stp-callout"><strong>Safe workflow:</strong> confirm the interface role in every carried VLAN before selecting Root Guard or Loop Guard. Apply PortFast and BPDU Guard only after confirming the port is host-facing.</div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">Practice checks</h3>
    <details class="tech-command-category"><summary><span class="tech-arrow"></span>1. A user connects a small switch to a host port</summary><div style="padding:0 14px 14px"><p>Use PortFast with BPDU Guard. If the connected switch sends a BPDU, the protected access interface becomes err-disabled.</p></div></details>
    <details class="tech-command-category"><summary><span class="tech-arrow"></span>2. A downstream switch advertises a better root</summary><div style="padding:0 14px 14px"><p>Use Root Guard on the upstream designated downlink. The affected STP instance becomes root-inconsistent until superior BPDUs stop.</p></div></details>
    <details class="tech-command-category"><summary><span class="tech-arrow"></span>3. An alternate uplink silently stops receiving BPDUs</summary><div style="padding:0 14px 14px"><p>Loop Guard prevents the alternate port from incorrectly transitioning to forwarding and forming a loop.</p></div></details>
    <details class="tech-command-category"><summary><span class="tech-arrow"></span>4. Why is forced BPDU Filter dangerous?</summary><div style="padding:0 14px 14px"><p>Suppressing sent and received BPDUs can make STP unaware of a redundant Layer 2 path. Both paths may then forward and create a loop.</p></div></details>
  </section>`;
}
