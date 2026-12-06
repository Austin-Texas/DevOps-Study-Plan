function renderStpStudy() {
  const code = (commands) => `<div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">Cisco IOS / IOS XE</span><button class="copy-btn">Copy</button></div><pre>${escapeHtml(commands)}</pre></div>`;
  const card = (title, body) => `<article class="stp-subject"><h4>${title}</h4><p>${body}</p></article>`;
  return `
  <style>
    .stp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px;margin:14px 0}.stp-subject{border:1px solid var(--border);border-radius:15px;padding:15px;background:var(--bg-card);box-shadow:var(--shadow-sm)}.stp-subject h4{font-size:15px;font-weight:800;margin-bottom:7px}.stp-subject p,.stp-list{font-size:13px;line-height:1.6;color:var(--txt-secondary)}.stp-list{padding-left:22px}.stp-note{padding:13px 15px;border:1px solid var(--border);border-left:4px solid var(--accent-orange);border-radius:12px;background:var(--accent-light);font-size:13px;line-height:1.6;margin:12px 0}.stp-diagram{margin:14px 0;padding:12px;border:1px solid var(--border);border-radius:18px;background:#f8fafc;overflow:auto}.stp-diagram svg{display:block;width:100%;min-width:760px;height:auto}.stp-table{width:100%;border-collapse:collapse;font-size:13px}.stp-table th,.stp-table td{padding:11px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}.stp-table th{background:var(--bg-section)}.stp-answer{color:#166534;font-weight:800}.stp-wrong{color:#b91c1c}.stp-quiz{border:1px solid var(--border);border-radius:14px;padding:14px;margin:12px 0;background:var(--bg-card)}.stp-quiz li{margin:7px 0}@media(max-width:600px){.stp-grid{grid-template-columns:1fr}}
  </style>

  <section class="tech-unified-panel">
    <h2 class="tech-unified-heading">Spanning Tree Protocol · Complete Study Section</h2>
    <p class="stp-list">This section combines STP modes, root election, path selection, PortFast, BPDU protections, Root Guard, Loop Guard, configuration, verification, failure states, and exam-style checks.</p>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">STP modes and root bridge election</h3>
    <div class="stp-grid">
      ${card('PVST+','Runs a separate classic spanning-tree instance for each VLAN. Configure with <code>spanning-tree mode pvst</code>.')}
      ${card('Rapid PVST+','Runs a rapid spanning-tree instance per VLAN and provides faster convergence. Configure with <code>spanning-tree mode rapid-pvst</code>.')}
      ${card('MST','Maps multiple VLANs to a smaller number of spanning-tree instances. Region name, revision, and VLAN mappings must match.')}
      ${card('Root bridge','The switch with the lowest Bridge ID becomes root. Bridge ID includes bridge priority, extended system ID, and MAC address.')}
    </div>
    ${code(`configure terminal
spanning-tree mode rapid-pvst
spanning-tree vlan 1 root primary
spanning-tree vlan 10,20 root secondary
end

show spanning-tree root
show spanning-tree vlan 1
show spanning-tree summary`)}
    <div class="stp-note"><strong>Priority display:</strong> VLAN 1 can display an effective priority such as <code>24577</code>. The configured bridge-priority component is 24576, and the extended system ID adds VLAN 1.</div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">Port roles, path cost, and port priority</h3>
    <div class="stp-grid">
      ${card('Root Port','Best path from a non-root switch toward the root bridge. Each non-root switch selects one root port per STP instance.')}
      ${card('Designated Port','Best port on a network segment. Designated ports forward traffic toward and away from the root.')}
      ${card('Alternate Port','Backup path that remains discarding to prevent a Layer 2 loop.')}
      ${card('Path Cost','Lower total root-path cost wins. Interface cost can be changed per VLAN to influence path selection.')}
      ${card('Port Priority','A downstream tie-breaker. Cisco values range from 0 through 224 in increments of 32; lower is preferred.')}
    </div>
    ${code(`configure terminal
interface GigabitEthernet0/1
 spanning-tree vlan 1 cost 200
 spanning-tree vlan 1 port-priority 32
end

show spanning-tree vlan 1
show spanning-tree interface GigabitEthernet0/1 detail`)}
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">PortFast</h3>
    <ul class="stp-list"><li>Allows a verified end-host port to enter forwarding immediately instead of waiting through classic Listening and Learning.</li><li><code>spanning-tree portfast default</code> enables PortFast on access ports, not trunk ports.</li><li>On modern Cisco software, the running configuration may display the <code>edge</code> keyword automatically.</li><li>PortFast does not disable STP. The port can still send and receive BPDUs unless another feature changes that behavior.</li><li>Do not use ordinary PortFast on switch-to-switch links because immediate forwarding can create a temporary Layer 2 loop.</li></ul>
    ${code(`! Per-interface access edge
configure terminal
interface GigabitEthernet0/2
 switchport mode access
 spanning-tree portfast
end

! Global default for access ports
configure terminal
spanning-tree portfast default
end

! Disable the global default on one access port
configure terminal
interface GigabitEthernet0/20
 spanning-tree portfast disable
end

! Verify the stored syntax and operational state
show running-config interface GigabitEthernet0/2
show spanning-tree interface GigabitEthernet0/2 detail`)}
    <div class="stp-note"><strong>Exam answer:</strong> After <code>spanning-tree portfast default</code>, <strong>all access ports</strong> use PortFast. Trunks are not affected by this command.</div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">PortFast on an endpoint trunk</h3>
    <p class="stp-list">Standard PortFast applies to access ports. Use trunk PortFast only when the trunk terminates on a single endpoint that requires multiple VLANs, such as a virtualization server or a router-on-a-stick. Do not apply it to a normal inter-switch trunk.</p>
    ${code(`configure terminal
interface GigabitEthernet0/3
 switchport mode trunk
 spanning-tree portfast trunk
end

show spanning-tree interface GigabitEthernet0/3 detail`)}
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">STP Toolkit</h3>
    <div class="stp-grid">
      ${card('PortFast','Immediately moves verified host-facing ports to forwarding, bypassing classic Listening and Learning delays.')}
      ${card('BPDU Guard','If a BPDU arrives on the protected edge, the interface enters <code>err-disabled</code>. This protects against a user connecting a switch or bridge.')}
      ${card('BPDU Filter','Suppresses BPDU behavior. Interface-level filtering can hide a redundant path from STP and create a persistent loop, so use only in deliberate designs.')}
      ${card('Root Guard','A superior BPDU on a protected designated port places the VLAN or STP instance into <code>root-inconsistent</code>, preserving the intended root.')}
      ${card('Loop Guard','If expected BPDUs disappear on a root or alternate port while the link remains up, the instance enters <code>loop-inconsistent</code> instead of forwarding.')}
    </div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">Where the protection features belong</h3>
    <div class="stp-diagram" role="img" aria-label="STP network diagram showing PortFast and BPDU Guard on host ports, Root Guard on a designated downlink, and Loop Guard on a redundant switch path">
      <svg viewBox="0 0 1120 520" xmlns="http://<scrubbed-url-domain>/2000/svg">
        <rect x="12" y="12" width="1096" height="496" rx="25" fill="#f8fafc" stroke="#cbd5e1"/>
        <text x="560" y="50" text-anchor="middle" font-size="25" font-weight="800" fill="#0f172a">STP protection placement</text>
        <rect x="445" y="80" width="230" height="88" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="560" y="116" text-anchor="middle" font-size="21" font-weight="800" fill="#1e3a8a">SW1 · ROOT</text><text x="560" y="145" text-anchor="middle" font-size="14" fill="#1e40af">Intended root bridge</text>
        <rect x="155" y="275" width="220" height="88" rx="18" fill="#ecfeff" stroke="#0891b2" stroke-width="3"/><text x="265" y="311" text-anchor="middle" font-size="21" font-weight="800" fill="#164e63">SW2</text><text x="265" y="340" text-anchor="middle" font-size="14" fill="#155e75">Access switch</text>
        <rect x="745" y="275" width="220" height="88" rx="18" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/><text x="855" y="311" text-anchor="middle" font-size="21" font-weight="800" fill="#78350f">SW3</text><text x="855" y="340" text-anchor="middle" font-size="14" fill="#92400e">Downstream switch</text>
        <line x1="470" y1="168" x2="330" y2="275" stroke="#22c55e" stroke-width="7"/><line x1="650" y1="168" x2="800" y2="275" stroke="#22c55e" stroke-width="7"/><line x1="375" y1="319" x2="745" y2="319" stroke="#ef4444" stroke-width="6" stroke-dasharray="13 9"/>
        <text x="360" y="210" font-size="15" font-weight="800" fill="#2563eb">Root port</text><rect x="326" y="225" width="126" height="30" rx="15" fill="#fee2e2"/><text x="389" y="246" text-anchor="middle" font-size="14" font-weight="800" fill="#b91c1c">LOOP GUARD</text>
        <text x="710" y="210" font-size="15" font-weight="800" fill="#166534">Designated downlink</text><rect x="700" y="225" width="126" height="30" rx="15" fill="#fef3c7"/><text x="763" y="246" text-anchor="middle" font-size="14" font-weight="800" fill="#92400e">ROOT GUARD</text>
        <rect x="70" y="430" width="170" height="52" rx="15" fill="#dcfce7" stroke="#22c55e" stroke-width="2"/><text x="155" y="462" text-anchor="middle" font-size="17" font-weight="800" fill="#166534">WORKSTATION</text>
        <rect x="320" y="430" width="170" height="52" rx="15" fill="#dcfce7" stroke="#22c55e" stroke-width="2"/><text x="405" y="462" text-anchor="middle" font-size="17" font-weight="800" fill="#166534">PRINTER</text>
        <line x1="220" y1="363" x2="155" y2="430" stroke="#f59e0b" stroke-width="5"/><line x1="310" y1="363" x2="405" y2="430" stroke="#f59e0b" stroke-width="5"/><rect x="170" y="382" width="230" height="32" rx="16" fill="#ffedd5"/><text x="285" y="404" text-anchor="middle" font-size="14" font-weight="800" fill="#9a3412">PORTFAST + BPDU GUARD</text>
        <text x="560" y="308" text-anchor="middle" font-size="14" font-weight="800" fill="#b91c1c">Alternate / discarding path</text><text x="560" y="342" text-anchor="middle" font-size="13" fill="#475569">One redundant path must not forward</text>
      </svg>
    </div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">BPDU Guard configuration, event, and recovery</h3>
    ${code(`! Per-interface configuration
configure terminal
interface GigabitEthernet0/2
 spanning-tree portfast
 spanning-tree bpduguard enable
end

! Global default: applies BPDU Guard to PortFast-enabled interfaces
configure terminal
spanning-tree portfast bpduguard default
end

! Verify and troubleshoot
show spanning-tree summary
show interfaces status err-disabled
show errdisable recovery
show logging | include BPDUGUARD|ERR_DISABLE|SPANTREE

! Recover only after removing the unexpected switch or bridge
configure terminal
interface GigabitEthernet0/2
 shutdown
 no shutdown
end`)}
    <div class="stp-note"><strong>Typical event:</strong> A received BPDU triggers a <code>SPANTREE-2-BLOCK_BPDUGUARD</code> message and places the interface into <code>err-disabled</code>. The exam-style question “Which feature prevents a loop when a user connects a switch to an access port?” is answered by <strong>BPDU Guard</strong>.</div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">Root Guard and Loop Guard</h3>
    <div style="overflow-x:auto"><table class="stp-table"><thead><tr><th>Feature</th><th>Apply to</th><th>Trigger</th><th>Result</th><th>Recovery</th></tr></thead><tbody><tr><td><strong>Root Guard</strong></td><td>Designated downlink</td><td>Superior BPDU received</td><td><code>root-inconsistent</code></td><td>Automatic after superior BPDUs stop</td></tr><tr><td><strong>Loop Guard</strong></td><td>Root or alternate port expected to receive BPDUs</td><td>Expected BPDUs stop arriving while link remains up</td><td><code>loop-inconsistent</code></td><td>Automatic when valid BPDUs return</td></tr></tbody></table></div>
    ${code(`configure terminal
interface TenGigabitEthernet1/1/3
 spanning-tree guard root
exit
interface TenGigabitEthernet1/1/4
 spanning-tree guard loop
end

show spanning-tree inconsistentports
show spanning-tree interface TenGigabitEthernet1/1/3 detail
show spanning-tree interface TenGigabitEthernet1/1/4 detail`)}
    <div class="stp-note"><strong>Accuracy note:</strong> Root Guard and Loop Guard do not normally administratively shut the physical interface. They block forwarding for the affected STP instance through an inconsistent state.</div>
  </section>

  <section class="tech-unified-panel">
    <h3 class="tech-unified-heading">Exam-style knowledge checks</h3>
    <div class="stp-quiz"><strong>1. Which ports use PortFast after <code>spanning-tree portfast default</code>?</strong><ol type="A" class="stp-list"><li>No ports</li><li>All trunk ports</li><li>All ports</li><li class="stp-answer">All access ports</li></ol><p class="stp-answer">Answer: D. The global default affects access ports; trunk ports require explicit trunk PortFast.</p></div>
    <div class="stp-quiz"><strong>2. Which optional feature protects a host-facing port if a user connects a switch?</strong><ol type="A" class="stp-list"><li>PortFast</li><li>Loop Guard</li><li>Root Guard</li><li class="stp-answer">BPDU Guard</li></ol><p class="stp-answer">Answer: D. A received BPDU causes the protected edge to become err-disabled.</p></div>
    <div class="stp-quiz"><strong>3. Which value is preferred during root election?</strong><p class="stp-answer">The lowest Bridge ID. Bridge priority is compared before the MAC-address portion.</p></div>
    <div class="stp-quiz"><strong>4. Which feature protects against silent BPDU loss on a root or alternate port?</strong><p class="stp-answer">Loop Guard. The instance enters loop-inconsistent instead of incorrectly transitioning to forwarding.</p></div>
  </section>`;
}