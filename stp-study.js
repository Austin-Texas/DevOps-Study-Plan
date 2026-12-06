function renderStpStudy() {
  const code = (commands) => `<div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">Cisco IOS / IOS XE</span><button class="copy-btn">Copy</button></div><pre>${escapeHtml(commands)}</pre></div>`;
  const lesson = (id,title,level,body) => `<details class="stp-lesson" id="${id}"><summary><span>${title}</span><small>${level}</small></summary><div class="stp-lesson-body">${body}</div></details>`;
  const card = (title,body,color='blue') => `<article class="stp-card ${color}"><h4>${title}</h4><p>${body}</p></article>`;
  return `
  <style>
    .stp-hero{padding:24px;border-radius:22px;background:linear-gradient(135deg,#0f172a,#123f66 58%,#0e7490);color:#fff;margin-bottom:16px}.stp-hero h2{font-size:clamp(24px,4vw,38px);margin:0 0 8px}.stp-hero p{max-width:850px;line-height:1.65;color:#dbeafe}.stp-index{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:16px 0}.stp-index a{padding:12px;border:1px solid var(--border);border-radius:13px;background:var(--bg-card);font-size:13px;font-weight:800;text-decoration:none;color:var(--txt-primary)}.stp-index a:hover{border-color:#0ea5e9;transform:translateY(-1px)}.stp-lesson{border:1px solid var(--border);border-radius:16px;background:var(--bg-card);margin:12px 0;overflow:hidden}.stp-lesson summary{cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:17px;font-weight:900}.stp-lesson summary small{color:#0369a1;background:#e0f2fe;padding:5px 9px;border-radius:999px}.stp-lesson-body{padding:0 17px 18px}.stp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;margin:14px 0}.stp-card{padding:15px;border-radius:15px;border:1px solid #bfdbfe;background:#eff6ff}.stp-card.green{border-color:#bbf7d0;background:#f0fdf4}.stp-card.orange{border-color:#fed7aa;background:#fff7ed}.stp-card.red{border-color:#fecaca;background:#fef2f2}.stp-card.purple{border-color:#ddd6fe;background:#f5f3ff}.stp-card h4{margin:0 0 7px;color:#0f172a}.stp-card p,.stp-text,.stp-list{font-size:13px;line-height:1.65;color:#334155}.stp-list{padding-left:22px}.stp-list li{margin:7px 0}.stp-callout{padding:13px 15px;border-left:5px solid #f59e0b;background:#fffbeb;border-radius:12px;margin:12px 0;font-size:13px;line-height:1.65;color:#3f2d0b}.stp-diagram{border:1px solid var(--border);border-radius:18px;background:#f8fafc;padding:12px;overflow:auto;margin:14px 0}.stp-diagram svg{display:block;width:100%;min-width:780px;height:auto}.stp-legend{display:flex;flex-wrap:wrap;gap:8px;margin:9px 0}.stp-tag{padding:5px 9px;border-radius:999px;font-size:12px;font-weight:800}.stp-tag.r{background:#dbeafe;color:#1d4ed8}.stp-tag.d{background:#dcfce7;color:#166534}.stp-tag.b{background:#fee2e2;color:#b91c1c}.stp-table-wrap{overflow:auto}.stp-table{width:100%;border-collapse:collapse;font-size:13px}.stp-table th,.stp-table td{padding:11px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top}.stp-table th{background:var(--bg-section)}.stp-quiz{padding:14px;border:1px solid var(--border);border-radius:14px;margin:10px 0}.stp-answer{color:#166534;font-weight:800}.stp-order{counter-reset:step}.stp-step{counter-increment:step;display:grid;grid-template-columns:36px 1fr;gap:10px;margin:13px 0}.stp-step:before{content:counter(step);display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#0ea5e9;color:#fff;font-weight:900}@media(prefers-color-scheme:dark){.stp-card h4{color:#e2e8f0}.stp-card p,.stp-text,.stp-list{color:#cbd5e1}.stp-card{background:#10233b}.stp-card.green{background:#10291d}.stp-card.orange{background:#302014}.stp-card.red{background:#32181a}.stp-card.purple{background:#241b3d}.stp-diagram{background:#e2e8f0}.stp-callout{background:#33270f;color:#fde68a}}@media(max-width:600px){.stp-grid{grid-template-columns:1fr}.stp-hero{padding:18px}}
  </style>

  <section class="stp-hero">
    <h2>Advanced Spanning Tree · Professor-Led Study Guide</h2>
    <p>Learn STP in the order an engineer troubleshoots it: elect the root, calculate the best path, assign port roles, understand convergence, place safeguards, then prove the result with Cisco CLI evidence. Open one lesson at a time and predict the answer before revealing it.</p>
  </section>

  <nav class="stp-index" aria-label="Advanced STP study index">
    <a href="#method">1 · Learning method</a><a href="#election">2 · Root election</a><a href="#roles">3 · Roles and costs</a><a href="#modes">4 · STP modes</a><a href="#portfast">5 · PortFast</a><a href="#toolkit">6 · Protection toolkit</a><a href="#rootguard">7 · Root Guard case</a><a href="#cli">8 · CLI workflow</a><a href="#quiz">9 · Knowledge checks</a><a href="#lab">10 · Guided lab</a>
  </nav>

  ${lesson('method','1. The professor method: solve every STP topology','Start here',`
    <div class="stp-order">
      <div class="stp-step"><div><strong>Find the root bridge.</strong><p class="stp-text">Lowest Bridge ID wins. Compare priority first, then MAC address. The displayed value includes the extended system ID.</p></div></div>
      <div class="stp-step"><div><strong>Choose one root port on every non-root switch.</strong><p class="stp-text">Lowest total path cost wins. If tied, compare upstream sender Bridge ID, sender Port ID, then local Port ID.</p></div></div>
      <div class="stp-step"><div><strong>Choose one designated port on each segment.</strong><p class="stp-text">The port advertising the best BPDU for that segment becomes designated.</p></div></div>
      <div class="stp-step"><div><strong>Mark the remaining redundant ports.</strong><p class="stp-text">Classic STP blocks them. RSTP normally calls the backup path an alternate port in discarding.</p></div></div>
      <div class="stp-step"><div><strong>Verify, never guess.</strong><p class="stp-text">Confirm root ID, cost, role, state, timers, and inconsistent ports with show commands.</p></div></div>
    </div>`)}

  ${lesson('election','2. Root bridge election and Bridge ID','Foundation',`
    <div class="stp-grid">${card('Root rule','The switch advertising the lowest Bridge ID becomes root. Every port on the root bridge is normally designated.')}${card('Extended system ID','Cisco output can show 32769 for VLAN 1: configured priority 32768 plus VLAN ID 1.','purple')}${card('Root primary','The root primary macro adjusts priority to make the switch a strong root candidate. Always verify the result.','green')}</div>
    ${code(`configure terminal
spanning-tree mode rapid-pvst
spanning-tree vlan 1 root primary
spanning-tree vlan 10,20 root secondary
end
show spanning-tree root
show spanning-tree vlan 1
show spanning-tree summary`)}
    <div class="stp-callout"><strong>Teacher check:</strong> A lower MAC address matters only after the priority portions tie.</div>`)}

  ${lesson('roles','3. Port roles, path cost, and tie-breakers','Core skill',`
    <div class="stp-grid">${card('Root Port','Best local path toward the root. One per non-root switch, per instance.','blue')}${card('Designated Port','Best BPDU sender on a segment. It forwards.','green')}${card('Alternate Port','RSTP backup path toward the root. It discards until needed.','orange')}${card('Backup Port','Backup to another port on the same switch attached to the same shared segment. Uncommon in modern switched links.','purple')}</div>
    <div class="stp-diagram"><svg viewBox="0 0 1000 390" xmlns="http://<scrubbed-url-domain>/2000/svg"><rect width="1000" height="390" rx="25" fill="#f8fafc"/><text x="500" y="38" text-anchor="middle" font-size="25" font-weight="800" fill="#0f172a">Read the topology from the root outward</text><g font-family="Arial"><rect x="390" y="65" width="220" height="80" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="500" y="100" text-anchor="middle" font-size="22" font-weight="800">SW1 · ROOT</text><text x="500" y="128" text-anchor="middle" fill="#1d4ed8">All ports designated</text><rect x="115" y="250" width="210" height="78" rx="18" fill="#ecfeff" stroke="#0891b2" stroke-width="3"/><text x="220" y="295" text-anchor="middle" font-size="22" font-weight="800">SW2</text><rect x="675" y="250" width="210" height="78" rx="18" fill="#fff7ed" stroke="#f59e0b" stroke-width="3"/><text x="780" y="295" text-anchor="middle" font-size="22" font-weight="800">SW3</text><line x1="420" y1="145" x2="270" y2="250" stroke="#22c55e" stroke-width="7"/><line x1="580" y1="145" x2="730" y2="250" stroke="#22c55e" stroke-width="7"/><line x1="325" y1="289" x2="675" y2="289" stroke="#ef4444" stroke-width="6" stroke-dasharray="14 10"/><text x="325" y="205" fill="#1d4ed8" font-weight="800">R · Root port</text><text x="620" y="205" fill="#166534" font-weight="800">D · Designated</text><text x="500" y="278" text-anchor="middle" fill="#b91c1c" font-weight="800">A · Alternate / discarding</text></g></svg></div>
    <div class="stp-legend"><span class="stp-tag r">R = Root port</span><span class="stp-tag d">D = Designated</span><span class="stp-tag b">A/N = Alternate or non-designated</span></div>
    ${code(`configure terminal
interface GigabitEthernet0/1
 spanning-tree vlan 1 cost 200
 spanning-tree vlan 1 port-priority 32
end
show spanning-tree vlan 1
show spanning-tree interface GigabitEthernet0/1 detail`)}
    <p class="stp-text"><strong>Port priority:</strong> Cisco uses values 0 through 224 in increments of 32. Lower is preferred, but port priority is a tie-breaker, not the first decision.</p>`)}

  ${lesson('modes','4. PVST+, Rapid PVST+, and MST','Compare',`
    <div class="stp-table-wrap"><table class="stp-table"><thead><tr><th>Mode</th><th>Tree design</th><th>States</th><th>Use in study</th></tr></thead><tbody><tr><td>PVST+</td><td>One classic STP instance per VLAN</td><td>Blocking, Listening, Learning, Forwarding, Disabled</td><td>Understand timers and legacy convergence</td></tr><tr><td>Rapid PVST+</td><td>One RSTP instance per VLAN</td><td>Discarding, Learning, Forwarding</td><td>Primary Cisco campus learning mode</td></tr><tr><td>MST</td><td>Maps VLAN groups to fewer instances</td><td>RSTP-derived behavior</td><td>Scale and deterministic load sharing</td></tr></tbody></table></div>
    ${code(`configure terminal
spanning-tree mode rapid-pvst
end
show spanning-tree summary
show spanning-tree vlan 1`)}
    <div class="stp-callout"><strong>MST region rule:</strong> Region name, revision number, and VLAN-to-instance mapping must match.</div>`)}

  ${lesson('portfast','5. PortFast and safe edge design','Beginner essential',`
    <ul class="stp-list"><li>PortFast allows a verified end-host port to enter forwarding immediately, bypassing classic Listening and Learning.</li><li><code>spanning-tree portfast default</code> affects access ports. It does not automatically enable PortFast on ordinary trunks.</li><li>PortFast does not turn STP off. Pair host-facing PortFast with BPDU Guard when BPDUs should never arrive.</li><li>Use <code>spanning-tree portfast trunk</code> only for a single endpoint that requires a trunk, such as a virtualization host. Never treat a regular switch interconnect as an edge.</li></ul>
    ${code(`configure terminal
spanning-tree portfast default
spanning-tree portfast bpduguard default
interface GigabitEthernet0/10
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
end
show spanning-tree interface GigabitEthernet0/10 detail`)}
    <div class="stp-callout"><strong>Exam rule:</strong> After <code>spanning-tree portfast default</code>, the best answer is <strong>all access ports</strong>.</div>`)}

  ${lesson('toolkit','6. STP protection toolkit: choose by failure','Must know',`
    <div class="stp-grid">${card('BPDU Guard','Trigger: any BPDU on a protected edge. Result: interface becomes err-disabled. Use on host-facing PortFast ports.','red')}${card('Root Guard','Trigger: superior BPDU on a protected designated port. Result: root-inconsistent for the affected STP instance.','orange')}${card('Loop Guard','Trigger: expected BPDUs disappear on a root or alternate port while the link stays up. Result: loop-inconsistent.','purple')}${card('BPDU Filter','Changes BPDU transmission/processing. Forced interface filtering can hide a loop from STP and is dangerous on redundant links.','red')}</div>
    <div class="stp-table-wrap"><table class="stp-table"><thead><tr><th>Question to ask</th><th>Feature</th><th>Operational result</th></tr></thead><tbody><tr><td>Should this host port ever receive a BPDU?</td><td>BPDU Guard</td><td>err-disabled</td></tr><tr><td>Must this downlink never advertise a better root?</td><td>Root Guard</td><td>root-inconsistent</td></tr><tr><td>Could a blocked path stop receiving BPDUs silently?</td><td>Loop Guard</td><td>loop-inconsistent</td></tr></tbody></table></div>
    ${code(`! Host-facing edge
interface GigabitEthernet0/10
 spanning-tree portfast
 spanning-tree bpduguard enable

! Designated boundary/downlink
interface GigabitEthernet0/20
 spanning-tree guard root

! Redundant root/alternate-capable link
interface GigabitEthernet0/21
 spanning-tree guard loop

show spanning-tree inconsistentports
show interfaces status err-disabled
show logging | include SPANTREE|BPDUGUARD|ERR_DISABLE`)}
    <div class="stp-callout"><strong>Important correction:</strong> Root Guard does not normally administratively shut the physical interface. A superior BPDU moves the affected instance to <code>root-inconsistent</code>, where user traffic is not forwarded. It recovers when superior BPDUs stop.</div>`)}

  ${lesson('rootguard','7. Root Guard case study: service provider and customer','Interactive scenario',`
    <p class="stp-text">A customer switch with a superior Bridge ID can become root and pull the provider's Layer 2 forwarding paths through the customer network. The engineering goal is to keep the provider root inside the provider-controlled domain.</p>
    <div class="stp-diagram"><svg viewBox="0 0 1200 510" xmlns="http://<scrubbed-url-domain>/2000/svg"><rect width="1200" height="510" rx="24" fill="#f8fafc"/><rect x="35" y="55" width="660" height="380" rx="35" fill="#ecfdf5" stroke="#86efac"/><rect x="735" y="55" width="430" height="380" rx="35" fill="#fff7d6" stroke="#fde68a"/><text x="365" y="42" text-anchor="middle" font-size="26" font-weight="900">Service Provider</text><text x="950" y="42" text-anchor="middle" font-size="26" font-weight="900">Customer</text><g font-family="Arial" font-weight="800"><rect x="100" y="115" width="145" height="70" rx="16" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="172" y="157" text-anchor="middle" font-size="20">SW1 ROOT</text><rect x="430" y="100" width="145" height="70" rx="16" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="502" y="143" text-anchor="middle" font-size="20">SW2</text><rect x="430" y="315" width="145" height="70" rx="16" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="502" y="358" text-anchor="middle" font-size="20">SW3</text><rect x="795" y="100" width="145" height="70" rx="16" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="867" y="143" text-anchor="middle" font-size="20">SW4</text><rect x="795" y="315" width="145" height="70" rx="16" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="867" y="358" text-anchor="middle" font-size="20">SW5</text><rect x="1000" y="205" width="145" height="70" rx="16" fill="#fef08a" stroke="#eab308" stroke-width="5"/><text x="1072" y="238" text-anchor="middle" font-size="20">SW6</text><text x="1072" y="260" text-anchor="middle" font-size="13" fill="#b91c1c">Superior BID</text></g><g stroke="#475569" stroke-width="4"><line x1="245" y1="150" x2="430" y2="135"/><line x1="245" y1="165" x2="430" y2="350"/><line x1="502" y1="170" x2="502" y2="315" stroke-dasharray="11 8"/><line x1="575" y1="135" x2="795" y2="135"/><line x1="575" y1="350" x2="795" y2="350"/><line x1="940" y1="135" x2="1000" y2="220"/><line x1="940" y1="350" x2="1000" y2="260"/><line x1="867" y1="170" x2="867" y2="315" stroke-dasharray="11 8"/></g><ellipse cx="610" cy="135" rx="47" ry="25" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/><text x="610" y="140" text-anchor="middle" font-size="13" font-weight="900" fill="#b91c1c">ROOT GUARD</text><ellipse cx="610" cy="350" rx="47" ry="25" fill="#fee2e2" stroke="#dc2626" stroke-width="3"/><text x="610" y="355" text-anchor="middle" font-size="13" font-weight="900" fill="#b91c1c">ROOT GUARD</text><path d="M1020 195 C900 25,650 40,575 105" fill="none" stroke="#ef4444" stroke-width="7" marker-end="url(#arrow)"/><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#ef4444"/></marker></defs><text x="770" y="86" text-anchor="middle" font-size="16" font-weight="900" fill="#dc2626">Superior BPDU is blocked at provider boundary</text><text x="600" y="475" text-anchor="middle" font-size="17" fill="#334155">Configure Root Guard on provider designated ports facing switches outside provider control.</text></svg></div>
    ${code(`configure terminal
interface GigabitEthernet0/2
 description Customer-facing Layer-2 boundary
 spanning-tree guard root
end
show spanning-tree inconsistentports
show spanning-tree interface GigabitEthernet0/2 detail
show logging | include ROOT|SPANTREE`)}
    <ul class="stp-list"><li><strong>Normal state:</strong> provider port remains designated and forwards.</li><li><strong>Superior BPDU arrives:</strong> affected VLAN/instance enters root-inconsistent and stops forwarding.</li><li><strong>Superior BPDU disappears:</strong> recovery is automatic after valid STP information is restored.</li><li><strong>Placement rule:</strong> protect the provider-facing designated boundary, not the root port that legitimately points toward the intended root.</li></ul>`)}

  ${lesson('cli','8. Cisco CLI evidence workflow','Troubleshooting',`
    <div class="stp-order"><div class="stp-step"><div><strong>Identify mode and root.</strong><p class="stp-text"><code>show spanning-tree summary</code> and <code>show spanning-tree root</code>.</p></div></div><div class="stp-step"><div><strong>Focus on one VLAN.</strong><p class="stp-text"><code>show spanning-tree vlan 10</code>.</p></div></div><div class="stp-step"><div><strong>Inspect both ends.</strong><p class="stp-text">Compare role, cost, Port ID, link type, and BPDU counters.</p></div></div><div class="stp-step"><div><strong>Check protection states and logs.</strong><p class="stp-text">Look for root-inconsistent, loop-inconsistent, err-disabled, PVID mismatch, and topology changes.</p></div></div></div>
    ${code(`show spanning-tree summary
show spanning-tree root
show spanning-tree vlan 10
show spanning-tree interface GigabitEthernet0/1 detail
show spanning-tree inconsistentports
show interfaces trunk
show interfaces status err-disabled
show logging | include SPANTREE|PVID|BPDUGUARD|MACFLAP`)}
    <div class="stp-callout"><strong>Engineer habit:</strong> Capture the same commands from both ends of a suspected trunk. A single-switch view can hide the actual mismatch.</div>`)}

  ${lesson('quiz','9. Knowledge checks','Practice',`
    <div class="stp-quiz"><strong>Q1. A user attaches a switch to a host-facing PortFast port. Which feature should stop the port after a BPDU arrives?</strong><details><summary>Reveal answer</summary><p class="stp-answer">BPDU Guard. The interface enters err-disabled.</p></details></div>
    <div class="stp-quiz"><strong>Q2. A customer switch advertises a better root on a provider-facing designated port. Which feature protects the intended root?</strong><details><summary>Reveal answer</summary><p class="stp-answer">Root Guard. The affected instance enters root-inconsistent.</p></details></div>
    <div class="stp-quiz"><strong>Q3. A blocked alternate link stays physically up but stops receiving BPDUs. Which feature prevents accidental forwarding?</strong><details><summary>Reveal answer</summary><p class="stp-answer">Loop Guard. The affected instance enters loop-inconsistent.</p></details></div>
    <div class="stp-quiz"><strong>Q4. Which ports inherit <code>spanning-tree portfast default</code>?</strong><details><summary>Reveal answer</summary><p class="stp-answer">Access ports. Normal trunks do not inherit that setting.</p></details></div>
    <div class="stp-quiz"><strong>Q5. Two candidate root paths have equal cost. What comes next?</strong><details><summary>Reveal answer</summary><p class="stp-answer">Compare the upstream sender Bridge ID, then sender Port ID, then local Port ID.</p></details></div>`)}

  ${lesson('lab','10. Guided beginner lab','Do it',`
    <ol class="stp-list"><li>Build three switches in a triangle and use equal-speed links.</li><li>Configure Rapid PVST+ and make SW1 root primary for VLAN 10.</li><li>Before running show commands, predict every root, designated, and alternate port.</li><li>Verify the result and record each port's cost and Port ID.</li><li>Add Root Guard to the SW2 designated downlink that represents an external/customer boundary.</li><li>Make the external switch advertise a superior Bridge ID and observe root-inconsistent.</li><li>Remove the superior condition and verify automatic recovery.</li><li>On a spare access port, enable PortFast plus BPDU Guard, attach a lab switch, and observe err-disabled.</li></ol>
    ${code(`! Baseline
configure terminal
spanning-tree mode rapid-pvst
spanning-tree vlan 10 root primary
end
show spanning-tree vlan 10

! Boundary protection
configure terminal
interface GigabitEthernet0/2
 spanning-tree guard root
end
show spanning-tree inconsistentports

! Safe edge
configure terminal
interface GigabitEthernet0/10
 switchport mode access
 spanning-tree portfast
 spanning-tree bpduguard enable
end
show interfaces status err-disabled`)}
    <div class="stp-callout"><strong>Lab safety:</strong> Perform root-priority, BPDU-filtering, and failure tests only in an isolated lab. Confirm platform syntax with <code>spanning-tree ?</code> before applying commands.</div>`)}
  `;
}