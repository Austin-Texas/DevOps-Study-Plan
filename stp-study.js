const STP_SCENARIOS = [
  {
    title: 'Wrong root bridge or unexpected blocked uplink',
    symptom: 'A site switch becomes root, or traffic takes a slower uplink.',
    cause: 'Compare root ID first. A lower bridge ID explains a changed root. If the root is correct, compare received path cost plus local port cost, then the tie-breakers. Check link speed and manual costs.',
    checks: 'Both cores and affected site:\nshow spanning-tree vlan 102\nshow spanning-tree interface <uplink> detail\nshow interfaces <uplink>',
    fix: 'Set deliberate per-VLAN root and secondary priorities. Correct the link speed or cost only after confirming the desired path. Verify root ID and roles from both ends.'
  },
  {
    title: 'PVID inconsistency or native VLAN mismatch',
    symptom: 'Cisco logs a PVID error or a trunk shows an inconsistent port for one or more VLANs.',
    cause: 'A BPDU received in a different VLAN from the one it identifies strongly points to mismatched native VLANs, a trunk/access mismatch, or VLAN translation in the path.',
    checks: 'Both ends of the affected link:\nshow interfaces trunk\nshow interfaces <port> switchport\nshow spanning-tree inconsistentports\nshow logging | include SPANTREE|PVID',
    fix: 'Match operational trunk mode and native VLAN. Trace any intermediate transport or translation. Verify the port clears the inconsistent state and each affected VLAN forwards as designed.'
  },
  {
    title: 'One VLAN fails while other VLANs work',
    symptom: 'The trunk is up, but clients on one VLAN cannot reach peers or their gateway.',
    cause: 'Check whether the VLAN is allowed, locally active, forwarding, and unpruned at every hop. An alternate port can be normal if a working forwarding path exists.',
    checks: 'Both ends of every expected trunk:\nshow vlan brief\nshow interfaces trunk\nshow spanning-tree vlan 102\nshow mac address-table dynamic vlan 102',
    fix: 'Restore the missing VLAN or approved trunk allowance. If all switches forward and MAC learning is correct, inspect the gateway and ARP instead of changing STP.'
  },
  {
    title: 'Broadcast storm or repeating MAC moves',
    symptom: 'Connectivity degrades as a port comes up. Frame rates increase or many unrelated MAC addresses move between the same ports.',
    cause: 'An unintended Layer 2 loop is likely if broadcast rates and repeated MAC moves rise together. A single moving MAC can also be a roaming endpoint, teaming issue, or duplicate MAC.',
    checks: 'Access switch first, then upstream switch:\nshow logging | include MACFLAP|SPANTREE\nshow mac address-table dynamic vlan 102\nshow interfaces <port>\nshow spanning-tree vlan 102 detail',
    fix: 'Trace the moving MACs and physical cables. Isolate the confirmed redundant path, correct the wiring or channel configuration, then verify counters and MAC learning stabilize.'
  },
  {
    title: 'Repeated topology changes without a sustained storm',
    symptom: 'Short interruptions recur and STP topology-change counts keep rising.',
    cause: 'Flapping links and host-facing ports operating as non-edge ports are common suspects. The last-change interface is a direction to investigate, which may lead to another switch.',
    checks: 'Start at the VLAN root and follow the reported interface:\nshow spanning-tree vlan 102 detail\nshow interfaces <port>\nshow interfaces counters errors\nshow logging | include LINK|LINEPROTO|SPANTREE',
    fix: 'Repair the flapping path. Enable PortFast only on verified edge ports. Compare topology-change counter deltas after correction.'
  },
  {
    title: 'Root-inconsistent, loop-inconsistent, or err-disabled',
    symptom: 'A protection feature holds a port down or prevents forwarding.',
    cause: 'Root Guard indicates superior BPDUs. Loop Guard indicates expected BPDUs disappeared. BPDU Guard can err-disable an edge port that receives a BPDU. UDLD err-disable indicates a separate physical-link protection event.',
    checks: 'Switch reporting the event:\nshow spanning-tree inconsistentports\nshow spanning-tree interface <port> detail\nshow interfaces status err-disabled\nshow errdisable recovery\nshow udld\nshow logging',
    fix: 'Correct the unexpected bridge, BPDU loss, or physical link first. Root Guard and Loop Guard clear when their conditions recover. For err-disable, verify the logged cause is fixed before recovering the interface.'
  },
  {
    title: 'Fiber or KG failure with local links still up',
    symptom: 'The remote site loses service while the local interface remains up.',
    cause: 'Suspect a one-way link or an intermediate transport failure. Compare BPDU counters in both directions and per VLAN. End-to-end BPDU passage can differ by destination MAC and tagging.',
    checks: 'Both ends of the path, before and during the fault:\nshow spanning-tree interface <port> detail\nshow spanning-tree vlan 102\nshow interfaces <port>\nshow interfaces counters errors\nshow udld',
    fix: 'Validate transport behavior using captures at both ends if counters are inconclusive. Use approved link-fault signaling and applicable protections. Validate UDLD only on links where its frames and peer behavior are supported.'
  },
  {
    title: 'EtherChannel mismatch or suspended member',
    symptom: 'A member forwards independently, is suspended, or repeatedly leaves the bundle.',
    cause: 'Check LACP negotiation, partner identity, and consistency of member speed, port mode, and VLAN settings. A correctly formed Layer 2 bundle presents one logical port to STP.',
    checks: 'Both channel endpoints:\nshow etherchannel summary\nshow lacp neighbor\nshow interfaces port-channel <number> switchport\nshow spanning-tree interface port-channel <number> detail',
    fix: 'Match bundle membership and switchport parameters. Confirm members show bundled and STP sees the port-channel. Avoid forcing an incompatible static bundle.'
  },
  {
    title: 'MST boundary appears between intended region members',
    symptom: 'VLAN groups take unexpected paths or a port appears as a region boundary.',
    cause: 'Check the region name, revision, and VLAN-to-instance mapping. A mismatch in any of those creates separate regions. Also check for a PVST boundary with inconsistent root placement.',
    checks: 'Both ends of the boundary:\nshow spanning-tree summary\nshow spanning-tree mst configuration\nshow spanning-tree mst\nshow spanning-tree inconsistentports',
    fix: 'Align the intended region configuration and validate instance roots. For mixed-mode boundaries, verify the boundary design and any PVST simulation inconsistency before changing priorities.'
  },
  {
    title: 'HSRP active but clients lose off-subnet traffic',
    symptom: 'The gateway is active on one core, but client traffic is lost or crosses the inter-core link unexpectedly.',
    cause: 'A root and active gateway on different cores can create an indirect path. Two active gateways for the same group suggest lost peer communication or a configuration mismatch. A failed routed uplink can also leave HSRP active unless its reachability is tracked.',
    checks: 'Both cores and the affected site:\nshow standby brief\nshow standby vlan 102\nshow track\nshow spanning-tree vlan 102\nshow interfaces trunk',
    fix: 'Restore peer reachability, check group settings, and align the root and active gateway where practical. Validate upstream tracking and preemption against the intended failover policy.'
  }
];

function renderStpStudy() {
  const code = (commands) => `<div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">Cisco IOS / IOS XE</span><button class="copy-btn">Copy</button></div><pre style="overflow-x:auto">${escapeHtml(commands)}</pre></div>`;
  const scenarios = STP_SCENARIOS.map(({ title, symptom, cause, checks, fix }) => `
    <details class="tech-command-category">
      <summary><span class="tech-arrow"></span><span>${escapeHtml(title)}</span></summary>
      <div style="padding:0 14px 14px">
        <p><strong>Symptom</strong> ${escapeHtml(symptom)}</p>
        <p><strong>Likely cause and evidence</strong> ${escapeHtml(cause)}</p>
        ${code(checks)}
        <p><strong>Correction and verification</strong> ${escapeHtml(fix)}</p>
      </div>
    </details>`).join('');

  return `
    <section class="tech-unified-panel" aria-labelledby="stp-title">
      <h2 id="stp-title" class="tech-unified-heading">Advanced Spanning Tree</h2>
      <p>Predict the forwarding topology, diagnose faults with IOS XE evidence, and verify convergence on a dual-core network.</p>
      <p><a href="#stp-agenda">Study agenda</a> · <a href="#stp-theory">Protocol and election</a> · <a href="#stp-path-cost">Path cost</a> · <a href="#stp-toolkit">Toolkit</a> · <a href="#stp-show-output">CLI output examples</a> · <a href="#stp-quiz">Practice quiz</a> · <a href="#stp-labs">Dual-core labs</a> · <a href="#stp-faults">Troubleshooting</a> · <a href="#stp-stack">Access stack case</a> · <a href="#stp-field">Field runbook</a></p>
    </section>
    <section class="tech-unified-panel" id="stp-agenda">
      <h3 class="tech-unified-heading">STP study agenda and demos</h3>
      <details class="tech-command-category">
        <summary>1. Introduction, port states, and convergence</summary>
        <p>Redundant Layer 2 paths can circulate broadcast and unknown-unicast frames and destabilize MAC learning. Switches exchange BPDUs to elect a root and keep a loop-free forwarding topology.</p>
        <p>Classic STP uses blocking, listening, learning, forwarding, and disabled. Listening processes BPDUs. Learning also learns source MAC addresses. RSTP combines blocking, listening, and disabled into discarding. A port's role describes its place in the topology. Its state controls learning and forwarding.</p>
        <p>Default classic timers are hello 2 s, max age 20 s, and forward delay 15 s. A directly detected failure can still require about 30 s when a backup must pass listening and learning. Loss of BPDUs while the link stays up can add up to 20 s of aging. Rapid modes can converge much faster on eligible point-to-point links, with actual recovery depending on failure detection and topology.</p>
        ${code(`show spanning-tree summary
show spanning-tree vlan 102 detail
show spanning-tree interface fastethernet0/1 detail
show logging | include SPANTREE|LINEPROTO|LINK`)}
        <p>Use the four-switch class exercise below. Mark each link's two port roles before checking the answer. Then compare the first successful ping after removing a site uplink in each mode.</p>
        <details><summary>Q&amp;A checkpoint</summary><p>Why can a link that stays electrically up take longer to recover? The switch may need to age out previously received BPDU information before changing roles.</p></details>
      </details>
      <details class="tech-command-category">
        <summary>2. CST and PVST+ theory, with a PVST+ demo</summary>
        <p>A Common Spanning Tree (CST) provides one topology across VLANs. PVST+ builds a separate tree per VLAN, allowing the same trunk to forward for VLAN 102 and block for VLAN 99. In MST, the CIST connects regions and legacy bridges into one common topology while instances optimize paths inside a region.</p>
        <p>After building the dual-core lab below, apply the mode on all four switches in an isolated lab. Keep Core A as VLAN 102 root and Core B as VLAN 99 root. Check both site uplinks and record VLAN 102 recovery after shutting Site 1 Fa0/1. Bring it back up before the next demo.</p>
        ${code(`configure terminal
spanning-tree mode pvst
end
show spanning-tree vlan 99
show spanning-tree vlan 102
show spanning-tree vlan 102 detail`)}
      </details>
      <details class="tech-command-category">
        <summary>3. MSTP theory and demo</summary>
        <p>MSTP maps VLAN groups to instances. Unmapped VLANs stay in instance 0, the Internal Spanning Tree within a region. The name, revision, and entire mapping must match. A revision number does not propagate configuration.</p>
        <p>Run this on all four switches in an isolated IOS XE lab that supports MST. Then use the two core priority blocks on their respective devices.</p>
        ${code(`configure terminal
spanning-tree mst configuration
 name CCNP-LAB
 revision 1
 instance 1 vlan 102
 instance 2 vlan 99
 exit
spanning-tree mode mst
end

! Core A
configure terminal
spanning-tree mst 1 priority 4096
spanning-tree mst 2 priority 8192
end

! Core B
configure terminal
spanning-tree mst 1 priority 8192
spanning-tree mst 2 priority 4096
end

! Verify on all four switches
show spanning-tree mst configuration
show spanning-tree mst 1
show spanning-tree mst 2
show spanning-tree mst interface fastethernet0/1`)}
        <p>Expect Core A to root instance 1 and Core B to root instance 2. Change Site 2's revision to 2 in MST configuration mode and inspect the resulting boundary. Restore revision 1, then restore the baseline mode on every switch with <code>spanning-tree mode rapid-pvst</code>.</p>
      </details>
      <details class="tech-command-category">
        <summary>4. Rapid PVST+ theory and demo</summary>
        <p>Rapid PVST+ runs RSTP per VLAN. Proposal and agreement can move eligible point-to-point links to forwarding quickly. An alternate port provides a backup path. A neighbor running classic STP can limit rapid behavior on that link.</p>
        <p>Set all four switches back to Rapid PVST+. Repeat the same Site 1 Fa0/1 failure from the PVST+ demo and compare packet loss and role changes. Restore the interface with <code>no shutdown</code>.</p>
        ${code(`configure terminal
spanning-tree mode rapid-pvst
end
show spanning-tree vlan 102
show spanning-tree interface fastethernet0/2 detail
show spanning-tree vlan 102 detail`)}
        <details><summary>Q&amp;A checkpoint</summary><p>Does Core A stop being root when only Site 1's direct uplink fails? No. It remains reachable through Core B, and the site selects a new root port.</p></details>
      </details>
      <details class="tech-command-category">
        <summary>5. PortFast, UplinkFast, BackboneFast, and BPDU protections</summary>
        <ul style="list-style:disc;padding-left:22px">
          <li><strong>PortFast</strong> moves a verified end-host edge port directly to forwarding.</li>
          <li><strong>UplinkFast</strong> is a legacy PVST+ feature for directly detected uplink failure on an access switch with a redundant path. It applies switch-wide and can alter bridge priority and port costs.</li>
          <li><strong>BackboneFast</strong> is a legacy PVST+ feature for indirect failures. It uses Root Link Query to avoid waiting for the full max-age interval in eligible cases. Test it only in a separate supported legacy topology, with the feature enabled throughout that topology.</li>
          <li><strong>BPDU Guard</strong> can err-disable an edge port receiving a BPDU. <strong>BPDU Filter</strong> changes BPDU handling. The global PortFast default reverts to normal STP behavior on receiving a BPDU. A forced interface filter suppresses sending and receiving BPDUs and can permit a loop. Keep forced filtering off redundant links and KG paths.</li>
          <li><strong>Root Guard</strong> reacts to superior BPDUs on a designated link. <strong>Loop Guard</strong> reacts when expected BPDUs stop arriving on a root or alternate path. See the protection commands and recovery checks in Troubleshooting.</li>
        </ul>
        ${code(`! Legacy PVST+ access switch only, where supported
spanning-tree uplinkfast
no spanning-tree uplinkfast

! Legacy PVST+ switches, where supported
spanning-tree backbonefast
no spanning-tree backbonefast

! BPDU Filter syntax reference, global configuration
spanning-tree portfast bpdufilter default
no spanning-tree portfast bpdufilter default

! Forced BPDU Filter syntax reference, interface configuration
spanning-tree bpdufilter enable
no spanning-tree bpdufilter

! Verification in privileged EXEC
show spanning-tree summary
show spanning-tree inconsistentports
show interfaces status err-disabled`)}
        <p>The paired commands show enable and rollback syntax. Use <code>spanning-tree ?</code> and <code>spanning-tree mode ?</code> to check the model. Rapid PVST+ and MSTP provide their own convergence mechanisms. Packet Tracer support for optional and legacy commands varies.</p>
        <p><a href="https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst3560/software/release/15-0_2_se/configuration/guide/scg3560/swstpopt.html" target="_blank" rel="noopener">Cisco optional spanning-tree features and legacy commands</a></p>
      </details>
    </section>
    <section class="tech-unified-panel" id="stp-theory">
      <h3 class="tech-unified-heading">Protocol and election</h3>
      <ol style="list-style:decimal;padding-left:22px">
        <li><strong>Start with the bridge ID.</strong> Lowest wins the root election. The ID includes configured priority, extended system ID, and MAC address. Within one VLAN, a lower configured priority wins, then the lowest MAC address. Extended system ID accounts for the VLAN number shown in Cisco output.</li>
        <li><strong>Calculate the candidate root path.</strong> Compare root ID, then the received root path cost plus the local receiving port cost. On a tie, compare sender bridge ID, sender port ID, then local receiving port ID. Lower values win. Port IDs combine port priority and port number.</li>
        <li><strong>Elect a designated port on each segment.</strong> The best advertised BPDU wins by root ID, advertised root cost, bridge ID, and port ID. In RSTP, an alternate port offers another path toward the root. A backup port backs up another port on the same switch attached to the same shared segment.</li>
        <li><strong>Read the BPDU.</strong> Inspect root ID, sender bridge and port IDs, path cost, message age, and timers. RSTP flags also convey role, proposal, agreement, and topology change. Compare short and long path-cost methods before calculating by hand.</li>
        <li><strong>Trace convergence.</strong> Classic STP uses blocking, listening, learning, and forwarding during transitions. RSTP uses discarding, learning, and forwarding. On eligible point-to-point links, proposal/agreement can establish a forwarding path quickly after synchronization. An edge port can forward immediately.</li>
        <li><strong>Follow topology changes.</strong> Classic STP signals a topology change toward the root. RSTP propagates topology change information in its BPDUs. Check the last change and counter deltas alongside MAC learning and packet loss.</li>
        <li><strong>Compare modes.</strong> PVST+ and Rapid PVST+ maintain a tree per VLAN. MST maps groups of VLANs to instances. MST region members need matching names, revisions, and VLAN-to-instance maps. Inspect the common tree and instance roots at region boundaries.</li>
      </ol>
    </section>
    <section class="tech-unified-panel" id="stp-path-cost">
      <h3 class="tech-unified-heading">STP path cost</h3>
      <p>These are default individual Ethernet port costs for the <strong>short</strong> path-cost method. Check the switch's method and interface cost before calculating a path. The long method uses a different scale.</p>
      <table style="width:100%;text-align:left">
        <caption style="text-align:left">Default STP short path costs by link speed</caption>
        <thead><tr><th scope="col">Link speed</th><th scope="col">Short cost</th></tr></thead>
        <tbody>
          <tr><th scope="row">10 Mbps</th><td>100</td></tr>
          <tr><th scope="row">100 Mbps</th><td>19</td></tr>
          <tr><th scope="row">1 Gbps</th><td>4</td></tr>
          <tr><th scope="row">10 Gbps</th><td>2</td></tr>
        </tbody>
      </table>
      <p><strong>Calculate each candidate path.</strong> Add the receiving port's cost to the root path cost advertised in the neighbor's BPDU. Compare paths to the same root. Lower total cost wins. If costs tie, compare sender bridge ID, sender port ID, then local receiving port ID.</p>
      <p><strong>VLAN 102 example.</strong> Core A is root. Site 1's direct 100 Mbps uplink to Core A costs 19. If both the Site 1 → Core B and Core B → Core A links are 1 Gbps, the path through Core B costs 4 + 4 = 8. Site 1 chooses its uplink to Core B as its root port.</p>
      ${code(`show spanning-tree summary
show spanning-tree vlan 102
show spanning-tree interface fastethernet0/1 detail`)}
      <h4>Find the path cost on Cisco IOS / IOS XE</h4>
      <p>On the downstream switch, run <code>show spanning-tree vlan 102</code>. Read <strong>Cost</strong> under <strong>Root ID</strong> for the total cost of the selected path to the root. Read <strong>Cost</strong> in the interface table for each local port's own cost. On the root bridge itself, the total cost is 0 and Cisco may omit that field.</p>
      <p>To calculate the candidate cost through an alternate port, run <code>show spanning-tree interface fastethernet0/2 detail</code> on the downstream switch. For VLAN 102, add <strong>designated path cost</strong> advertised by the neighbor to the local <strong>port path cost</strong>. Substitute your actual interface. For example, if the neighbor advertises 4 and the local port cost is 4, the candidate path costs 8.</p>
    </section>
    <section class="tech-unified-panel" id="stp-toolkit">
      <h3 class="tech-unified-heading">Spanning Tree Toolkit</h3>
      <div style="overflow-x:auto">
        <table style="width:100%;text-align:left">
          <caption style="text-align:left">STP feature quick reference</caption>
          <thead><tr><th scope="col">Feature</th><th scope="col">Where to use it</th><th scope="col">Behavior</th></tr></thead>
          <tbody>
            <tr><th scope="row">PortFast</th><td>Verified end-host port</td><td>Enters forwarding immediately, bypassing classic STP listening and learning.</td></tr>
            <tr><th scope="row">BPDU Guard</th><td>Host-facing port where BPDUs are unexpected</td><td>Receiving a BPDU typically puts the protected port into <code>err-disabled</code>.</td></tr>
            <tr><th scope="row">BPDU Filter</th><td>Special-purpose edge designs</td><td>Forced interface filtering suppresses sent and received BPDUs and can allow loops. The global PortFast filter behaves differently and reverts to normal STP if a BPDU arrives.</td></tr>
            <tr><th scope="row">Root Guard</th><td>Designated downlink that must never become a root port</td><td>A superior BPDU puts the affected STP instance into <code>root-inconsistent</code>. It recovers when superior BPDUs stop.</td></tr>
            <tr><th scope="row">Loop Guard</th><td>Switch link expected to receive BPDUs on a root or alternate port</td><td>Loss of expected BPDUs puts the affected STP instance into <code>loop-inconsistent</code>. It recovers when valid BPDUs return.</td></tr>
          </tbody>
        </table>
      </div>
      <p>Root Guard and Loop Guard block STP forwarding while the physical link can stay up. Check their states with <code>show spanning-tree inconsistentports</code>.</p>
      <details class="tech-command-category" open>
        <summary>Compare candidate root paths</summary>
        <p>Compare two ports receiving BPDUs for the same root in the same VLAN. Enter each local port cost and the designated path cost from the neighbor. Find both values with <code>show spanning-tree interface &lt;uplink&gt; detail</code>.</p>
        <form onsubmit="return false" oninput="updateStpPathComparison(this)">
          <fieldset>
            <legend>Path A</legend>
            <label>Neighbor cost <input type="number" name="neighborA" min="0" max="4294967295" step="1" required value="0"></label>
            <label>Local cost <input type="number" name="localA" min="1" max="200000000" step="1" required value="19"></label>
          </fieldset>
          <fieldset>
            <legend>Path B</legend>
            <label>Neighbor cost <input type="number" name="neighborB" min="0" max="4294967295" step="1" required value="4"></label>
            <label>Local cost <input type="number" name="localB" min="1" max="200000000" step="1" required value="4"></label>
          </fieldset>
          <output name="result" aria-live="polite">Path A costs 19. Path B costs 8 and wins on cost.</output>
        </form>
      </details>
      <details class="tech-command-category">
        <summary>Resolve a root-port tie</summary>
        <ol style="list-style:decimal;padding-left:22px">
          <li>Compare the advertised root IDs. The lower root ID wins.</li>
          <li>For the same root, compare the total path costs. The lower cost wins.</li>
          <li>If the costs tie, compare the sender bridge IDs.</li>
          <li>If the sender bridge IDs tie, compare the sender port IDs. Compare priority first, then STP port number.</li>
          <li>If still tied, compare the local receiving port IDs.</li>
        </ol>
        <p>On two equal-cost links from the same switch, sender <code>64.2</code> beats <code>128.1</code>. With equal priority, <code>128.1</code> beats <code>128.2</code>. Read those values in the upstream switch's <code>Prio.Nbr</code> column. A Layer 2 EtherChannel appears as one logical STP port.</p>
      </details>
      <details class="tech-command-category" open>
        <summary>PortFast · commands, examples, and verification</summary>
        <h4>PortFast quick summary</h4>
        <p>With default classic STP timers, a port can spend <strong>15 seconds listening plus 15 seconds learning</strong> before forwarding. PortFast lets a verified edge port enter forwarding at link-up. Rapid STP convergence follows different rules.</p>
        <div style="overflow-x:auto"><table style="width:100%;text-align:left">
          <thead><tr><th scope="col">Use case</th><th scope="col">Mode</th><th scope="col">Command</th></tr></thead>
          <tbody>
            <tr><td>One host-facing access port</td><td>Interface</td><td><code>spanning-tree portfast [edge]</code></td></tr>
            <tr><td>Default for eligible nontrunking Layer 2 ports</td><td>Global</td><td><code>spanning-tree portfast [edge] default</code></td></tr>
            <tr><td>Explicitly opt out on one port</td><td>Interface</td><td><code>spanning-tree portfast disable</code></td></tr>
            <tr><td>One verified endpoint trunk</td><td>Interface</td><td><code>spanning-tree portfast [edge] trunk</code></td></tr>
          </tbody>
        </table></div>
        <p>Brackets indicate syntax differences by release. Enter the supported form without brackets. Keep normal STP on inter-switch links, including links in access mode, because immediate forwarding can create a temporary Layer 2 loop. The global default applies to eligible access ports. Endpoint trunks require explicit per-port configuration.</p>
        <figure style="margin:12px 0">
          <div style="display:flex;align-items:center;gap:8px;text-align:center">
            <strong style="border:1px solid currentColor;border-radius:8px;padding:8px">SW1</strong>
            <span style="flex:1;border-bottom:2px solid currentColor;padding-bottom:4px">Gi0/1 · Access link</span>
            <strong style="border:1px solid currentColor;border-radius:8px;padding:8px">End host</strong>
          </div>
          <figcaption>Gi0/1 is a designated edge port. With PortFast, it enters forwarding at link-up without waiting through classic STP listening and learning.</figcaption>
        </figure>
        <h4>Enable PortFast on one interface</h4>
        ${code(`configure terminal
interface GigabitEthernet0/1
 spanning-tree portfast
end
show spanning-tree interface GigabitEthernet0/1 detail`)}
        <p>This applies to Gi0/1 only. On IOS XE releases that use explicit edge syntax, use <code>spanning-tree portfast edge</code> in interface configuration mode.</p>
        <div class="code-block-wrap"><pre style="overflow-x:auto">SW1(config)# interface g0/1
SW1(config-if)# spanning-tree portfast
%Warning: portfast should only be enabled on ports connected to a single
 host. Connecting hubs, concentrators, switches, bridges, etc... to this
 interface when portfast is enabled, can cause temporary bridging loops.
 Use with CAUTION</pre></div>
        <p><strong>Why IOS displays this warning.</strong> The CLI is reminding you to verify what is connected to Gi0/1. PortFast starts forwarding as soon as the link comes up. If that link connects to a switch or bridge and creates a redundant Layer 2 path, frames can loop before STP converges. Use PortFast on the verified host link shown above. Keep normal STP behavior on inter-switch links, even when they operate in access mode.</p>
        <h4>Verify operational PortFast on SW1 Gi0/1</h4>
        <div class="code-block-wrap"><pre style="overflow-x:auto">SW1# show spanning-tree interface g0/1 detail
 Port 2 (GigabitEthernet0/1) of VLAN0001 is designated forwarding
   Port path cost 4, Port priority 128, Port Identifier 128.2
   The port is in the portfast edge mode
   Link type is point-to-point by default
   BPDU: sent 1272, received 0</pre></div>
        <p>The edge-mode line confirms operational PortFast. Designated forwarding is the STP role and state. Point-to-point describes the link type, and the BPDU counters show that this edge port still sends BPDUs. The output above is an excerpt.</p>
        <p>IOS can accept plain <code>spanning-tree portfast</code> on a trunk and report that it takes effect only in nontrunking mode. Verify operational mode with <code>show interfaces g0/1 switchport</code>. Explicit edge-trunk configuration is a separate option for a verified end device that needs VLAN tags.</p>
        <p><strong>Edge mode</strong> gives host-facing ports immediate forwarding at link-up. <strong>Network mode</strong> is used for Bridge Assurance on supported switch-to-switch links. It does not give those links PortFast edge behavior.</p>
        <h4>PortFast on an endpoint trunk</h4>
        <p>Configure PortFast trunk explicitly on the switch interface when an endpoint needs multiple VLANs and cannot create a Layer 2 loop. Typical examples are a virtualization host with VMs in different VLANs and a router-on-a-stick using routed 802.1Q subinterfaces. Verify the hypervisor uplink design or router configuration for any bridging that could create another Layer 2 path. Keep normal STP on switch-to-switch trunks.</p>
        <table style="width:100%;text-align:left">
          <thead><tr><th scope="col">SW1 port</th><th scope="col">Connected device</th><th scope="col">Link</th></tr></thead>
          <tbody>
            <tr><td>Gi0/1</td><td>Router-on-a-stick</td><td>802.1Q edge trunk</td></tr>
            <tr><td>Gi0/2</td><td>Workstation</td><td>Access edge port</td></tr>
            <tr><td>Gi0/3</td><td>Virtualization host</td><td>802.1Q edge trunk</td></tr>
          </tbody>
        </table>
        <p>On SW1, assuming Gi0/1 is already configured as a trunk, use the interface command below. Some IOS XE releases use <code>spanning-tree portfast edge trunk</code>. Use the syntax your switch lists with <code>spanning-tree portfast ?</code>.</p>
        ${code(`configure terminal
interface GigabitEthernet0/1
 spanning-tree portfast trunk
end
show interfaces trunk
show spanning-tree interface g0/1 detail`)}
        <p>Look for <code>The port is in the portfast edge trunk mode</code> or the equivalent on your release. Verify Gi0/3 separately if configured. The global access-port default does not enable PortFast on operational trunks.</p>
        <h4>PortFast syntax in the running configuration</h4>
        <p>Some Catalyst IOS XE releases accept the older commands and display their explicit <code>edge</code> equivalents in the running configuration. Use CLI help to confirm which forms your switch supports.</p>
        <div style="overflow-x:auto"><table style="width:100%;text-align:left">
          <thead><tr><th scope="col">Configuration mode</th><th scope="col">Command entered</th><th scope="col">Explicit form you may see</th></tr></thead>
          <tbody>
            <tr><td>Interface</td><td><code>spanning-tree portfast</code></td><td><code>spanning-tree portfast edge</code></td></tr>
            <tr><td>Interface</td><td><code>spanning-tree portfast trunk</code></td><td><code>spanning-tree portfast edge trunk</code></td></tr>
            <tr><td>Global</td><td><code>spanning-tree portfast default</code></td><td><code>spanning-tree portfast edge default</code></td></tr>
          </tbody>
        </table></div>
        <p>For the per-interface opt-out, the lab uses <code>spanning-tree portfast disable</code> without the <code>edge</code> keyword.</p>
        ${code(`show running-config interface GigabitEthernet0/1
show spanning-tree interface GigabitEthernet0/1 detail`)}
        <p>The first command shows the configured syntax. The second verifies operational edge status. If the scoped running-config command is unavailable on your Packet Tracer switch, use <code>show running-config</code> and locate the interface stanza.</p>
        <h4>Enable PortFast globally</h4>
        <p>The screenshot uses <code>spanning-tree portfast default</code> in global configuration mode. The IOS XE example below uses the explicit edge syntax. End hosts commonly use access links, and switch links carrying several VLANs use trunks. An inter-switch link can also be configured as an access link, so check what is connected before relying on the global default.</p>
        <p>On Catalyst IOS XE, set the global PortFast edge default so eligible nontrunking Layer 2 ports inherit PortFast unless an interface overrides it. An operational trunk keeps normal STP behavior under this global default. An explicit interface-level PortFast trunk configuration is separate.</p>
        ${code(`configure terminal
spanning-tree portfast edge default
end
show spanning-tree summary
show spanning-tree interface Gi6/0/1 detail
show spanning-tree interface Te1/1/4 detail
show interfaces trunk`)}
        <p>Older IOS releases may use <code>spanning-tree portfast default</code>. Use <code>spanning-tree portfast ?</code> in global configuration mode to check your switch. In the example, substitute a confirmed host port for Gi6/0/1 and the actual trunk for Te1/1/4. Verify the global default in the summary, the edge status on the host port, and the operational trunk mode on the uplink.</p>
        <p>Use the global default on access switches where nontrunking ports connect to end devices. An inter-switch link configured as an access port can also inherit the default, so review those ports before enabling it. Pair PortFast with BPDU Guard on verified host-facing ports.</p>
        <h4>Compare access ports and trunks on two switches</h4>
        <table style="width:100%;text-align:left">
          <thead><tr><th scope="col">Port or link</th><th scope="col">Operational mode</th><th scope="col">Global PortFast result</th></tr></thead>
          <tbody>
            <tr><td>SW1 and SW2 Gi0/2 and Gi0/3 to hosts</td><td>Access</td><td>Inherit edge mode on each switch where the default is configured</td></tr>
            <tr><td>SW1 Gi0/0 ↔ SW2 Gi0/0</td><td>Trunk</td><td>Normal STP</td></tr>
            <tr><td>SW1 Gi0/1 ↔ SW2 Gi0/1</td><td>Trunk</td><td>Normal STP</td></tr>
          </tbody>
        </table>
        ${code(`show interfaces trunk
show spanning-tree interface gi0/2 detail
show spanning-tree interface gi0/1 detail
show spanning-tree vlan 1`)}
        <p>On SW1 Gi0/2, look for <code>The port is in the portfast edge mode by default</code>. That line confirms inheritance. The Gi0/1 trunk follows normal STP role and state selection. Its state can change as STP converges. Use the VLAN view to check which redundant trunk is forwarding and which is blocked in the stable topology.</p>
        <h4>Override the global default on one access port</h4>
        <p>If Gi0/3 leads to a bridge instead of an end host, explicitly disable inherited PortFast on that interface. This example uses the IOS syntax shown in the lab. Use interface CLI help to confirm the syntax supported by your release.</p>
        ${code(`configure terminal
interface GigabitEthernet0/3
 spanning-tree portfast disable
end
show spanning-tree interface gi0/3 detail`)}
        <p>To remove the IOS XE global default, use <code>no spanning-tree portfast edge default</code> in global configuration mode.</p>
      </details>
      <details class="tech-command-category" id="stp-bpdu-guard">
        <summary>BPDU Guard</summary>
        <p>BPDU Guard protects host-facing ports. If a protected port receives a BPDU, the switch typically puts the interface into err-disabled state. A BPDU on a host port can indicate a connected switch, an endpoint bridge, or a cabling mistake.</p>
        <h4>Enable it on a single host port</h4>
        <p>Use an actual host-facing interface in place of Gi6/0/1. Interface-level BPDU Guard applies even without PortFast. Keep this setting off inter-switch uplinks and trunks that are expected to receive BPDUs.</p>
        ${code(`configure terminal
interface GigabitEthernet6/0/1
 spanning-tree portfast edge
 spanning-tree bpduguard enable
end`)}
        <h4>Enable it by default on PortFast edge ports</h4>
        <p>The global setting protects ports operating in PortFast edge mode. It does not enable PortFast itself. On older IOS, check for <code>spanning-tree portfast bpduguard default</code>.</p>
        ${code(`configure terminal
spanning-tree portfast edge bpduguard default
end
show spanning-tree summary
show spanning-tree interface GigabitEthernet6/0/1 detail
show interfaces status err-disabled
show logging | include BPDUGUARD|BPDU|ERR_DISABLE
show errdisable recovery`)}
        <h4>CLI and log examples</h4>
        <p>These are two lab examples. The first configures BPDU Guard on SW1 Gi0/2. The second shows a separate event on Fa0/1.</p>
        ${code(`! Interface configuration example
configure terminal
interface GigabitEthernet0/2
 spanning-tree bpduguard enable
end`)}
        <p>For the global default on older IOS, run <code>spanning-tree portfast bpduguard default</code> in global configuration mode. This protects interfaces operating in PortFast mode. The explicit Gi0/2 configuration above protects that interface regardless of its PortFast setting.</p>
        <div class="code-block-wrap"><pre style="overflow-x:auto">%SPANTREE-2-BLOCK_BPDUGUARD: BPDU received on protected FastEthernet0/1
%PM-4-ERR_DISABLE: bpduguard detected on Fa0/1
%LINK-5-CHANGED: FastEthernet0/1 link state changed
%LINEPROTO-5-UPDOWN: FastEthernet0/1 line protocol went down</pre></div>
        <p>In this representative log sequence, <code>BLOCK_BPDUGUARD</code> identifies the trigger and <code>ERR_DISABLE</code> confirms why the interface stopped forwarding. The link and line-protocol messages report the resulting state change. Even if a link message says “administratively down,” use <code>show interfaces status err-disabled</code> and the BPDU Guard logs to confirm the cause.</p>
        <h4>Recover an affected port</h4>
        <p>Use the logs to identify the port and confirm the cause. Remove the unexpected bridge or correct the cabling before restoring the port. Then run the following on the affected switch and confirm that the interface returns to service without another BPDU Guard event.</p>
        ${code(`configure terminal
interface GigabitEthernet6/0/1
 shutdown
 no shutdown
end
show interfaces status err-disabled
show spanning-tree vlan 102`)}
        <p>In an isolated lab, attach a spare switch that sends BPDUs to the protected port. Predict the err-disabled state, confirm it with the commands above, disconnect the spare switch, and recover the port.</p>
        <p><a href="https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/26-x/command_reference/b_26x_9300_cr/layer_2_3_commands.html" target="_blank" rel="noopener">Cisco Catalyst 9300 Layer 2 command reference</a></p>
      </details>
      <details class="tech-command-category">
        <summary>Root Guard and Loop Guard</summary>
        <dl>
          <dt><strong>Root Guard</strong></dt>
          <dd>Use it on a designated downlink where you never want the downstream switch to become the path to the root. A superior BPDU puts the affected instance into <code>root-inconsistent</code>. Forwarding can resume automatically when superior BPDUs stop.</dd>
          <dt><strong>Loop Guard</strong></dt>
          <dd>Use it on point-to-point switch links where a root or alternate port should keep receiving BPDUs. If expected BPDUs stop while the link stays up, STP places the affected instance into <code>loop-inconsistent</code> to prevent it from starting to forward. It recovers automatically when valid BPDUs return.</dd>
        </dl>
        <p>These are STP forwarding blocks. The physical interface can stay up. In PVST+ and Rapid PVST+, check the affected VLAN. In MST, a boundary-port inconsistency can affect multiple instances. Apply only one of these guards per interface.</p>
        ${code(`! Core switch, designated downlink in this lab
configure terminal
interface TenGigabitEthernet1/1/3
 spanning-tree guard root
end

! Access switch, upstream root or alternate link in this lab
configure terminal
interface TenGigabitEthernet1/1/4
 spanning-tree guard loop
end

! Verify on each affected switch
show spanning-tree inconsistentports
show spanning-tree vlan 102
show logging | include ROOTGUARD|LOOPGUARD|SPANTREE`)}
        <p>Confirm the roles across the VLANs carried on each interface before choosing a guard. For Root Guard, trace the superior BPDU and check downstream root priorities. For Loop Guard, check BPDU reception, optics, and any intermediate Layer 2 transport. Verify that the inconsistent state clears after fixing the cause.</p>
      </details>
      <details class="tech-command-category">
        <summary>Discover and verify STP modes</summary>
        <p>Enter <code>spanning-tree mode ?</code> in global configuration mode to list the options supported by your switch or simulator.</p>
        <div class="code-block-wrap"><pre style="overflow-x:auto">SW1(config)#spanning-tree mode ?
  mst         Multiple spanning tree mode
  pvst        Per-VLAN spanning tree mode
  rapid-pvst  Per-VLAN rapid spanning tree mode</pre></div>
        <p>To select classic PVST+ in the lab, run the commands below. Choose <code>rapid-pvst</code> for Rapid PVST+, or <code>mst</code> for MSTP after planning the region settings. A mode change can reconverge spanning tree, so schedule it on a live network.</p>
        ${code(`configure terminal
spanning-tree mode pvst
end
show spanning-tree summary
show spanning-tree vlan 102`)}
        <p>For MST, verify with <code>show spanning-tree mst configuration</code> and <code>show spanning-tree mst</code>.</p>
      </details>
      <details class="tech-command-category" id="stp-interface-tuning">
        <summary>Per-VLAN interface cost and port priority</summary>
        <p>On a PVST+ or Rapid PVST+ trunk, enter <code>spanning-tree vlan 1 ?</code> in interface configuration mode to see the <code>cost</code> and <code>port-priority</code> options. Replace Gi0/1 and VLAN 1 with the interface and VLAN in your lab.</p>
        ${code(`configure terminal
interface GigabitEthernet0/1
 spanning-tree vlan 1 ?
end`)}
        <h4>SW2 interface-mode example</h4>
        <div class="code-block-wrap"><pre style="overflow-x:auto">SW2(config-if)#spanning-tree vlan 1 cost ?
  &lt;1-200000000&gt;  Per-VLAN path cost
SW2(config-if)#spanning-tree vlan 1 port-priority ?
  &lt;0-224&gt;        Port priority in increments of 32</pre></div>
        <p>These ranges are from the switch in the screenshot. Use <code>?</code> to confirm the valid values on your platform and software release.</p>
        ${code(`spanning-tree vlan 1 cost 200
spanning-tree vlan 1 port-priority 32
do show spanning-tree vlan 1`)}
        <p>Both settings apply to VLAN 1 on the selected interface. Cost 200 affects SW2's own candidate path through that port. Priority 32 changes the port ID SW2 advertises on the link. A neighbor considers that sender port ID only after the earlier tie-breakers tie.</p>
        <p><strong>Cost.</strong> The receiving switch adds the local port cost to the neighbor's advertised root path cost. On the downstream switch, try <code>spanning-tree vlan 1 cost 19</code> on one candidate uplink in a short-method lab and compare the total costs.</p>
        <p><strong>Port priority.</strong> On the upstream switch, try <code>spanning-tree vlan 1 port-priority 64</code> on the link you want the downstream switch to prefer when total costs and sender bridge IDs tie. The downstream switch compares the sender's priority first, then its STP port number.</p>
        ${code(`show spanning-tree vlan 1
show spanning-tree interface GigabitEthernet0/1 detail`)}
        <p>Check Cost and Prio.Nbr on the configured switch, then confirm Root FWD and Altn BLK on the downstream switch. Remove the respective override in interface mode with <code>no spanning-tree vlan 1 cost</code> or <code>no spanning-tree vlan 1 port-priority</code>.</p>
      </details>
      <details class="tech-command-category">
        <summary>Find the right command</summary>
        <dl>
          <dt><code>show spanning-tree summary</code></dt><dd>Find the active STP mode and path-cost method.</dd>
          <dt><code>show spanning-tree vlan 102</code></dt><dd>Find the root ID, selected root port, cumulative cost, and per-port roles and costs in PVST+ or Rapid PVST+.</dd>
          <dt><code>show spanning-tree interface &lt;uplink&gt; detail</code></dt><dd>Read local port cost, designated path cost, and BPDU counters on a candidate uplink.</dd>
          <dt><code>show spanning-tree inconsistentports</code></dt><dd>Check for inconsistent ports. For a PVID fault, compare <code>show interfaces trunk</code> on both link ends.</dd>
          <dt><code>show spanning-tree mst configuration</code></dt><dd>Find the MST instance for the affected VLAN, then run <code>show spanning-tree mst &lt;instance&gt;</code> to check its tree.</dd>
        </dl>
        <p><a href="#stp-field">Open the field runbook for logs, broadcast counters, and MAC flaps</a>.</p>
      </details>
    </section>
    <section class="tech-unified-panel" id="stp-show-output">
      <h3 class="tech-unified-heading">Read show spanning-tree output</h3>
      <p>These are representative IOS-style lab outputs. Use <code>show spanning-tree</code> for all active instances or add <code>vlan 1</code> to focus on one VLAN.</p>
      <details class="tech-command-category" open>
        <summary>Example 1 · SW1 is the VLAN 1 root</summary>
        <div class="code-block-wrap"><pre style="overflow-x:auto">SW1#show spanning-tree vlan 1

VLAN0001
  Spanning tree enabled protocol ieee
  Root ID    Priority    32769
             Address     aaaa.aaaa.aaaa
             This bridge is the root
             Hello Time  2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    32769  (priority 32768 sys-id-ext 1)
             Address     aaaa.aaaa.aaaa

Interface     Role Sts Cost      Prio.Nbr Type
------------- ---- --- --------- -------- ----
Gi0/0         Desg FWD 4         128.1    Shr
Gi0/1         Desg FWD 4         128.2    Shr</pre></div>
        <ul style="list-style:disc;padding-left:22px">
          <li><strong>Root ID and Bridge ID.</strong> The root and local bridge IDs match. The explicit root message confirms SW1 is root for VLAN 1. Displayed priority 32769 is base priority 32768 plus VLAN ID 1.</li>
          <li><strong>Timers.</strong> Hello is the interval between periodic BPDUs from the root in classic STP. Max Age controls how long stored BPDU information can remain valid. Forward Delay controls time spent in each of listening and learning in classic STP.</li>
          <li><strong>Port fields.</strong> Desg FWD means designated and forwarding. Cost 4 is the local port cost, consistent with a 1 Gbps link using the short method. Prio.Nbr 128.1 is port priority 128 and port number 1. Shr indicates shared link type. P2p means point-to-point.</li>
        </ul>
      </details>
      <details class="tech-command-category">
        <summary>Configure and verify a primary root for VLAN 1</summary>
        <p>On SW3 in the PVST+ lab, use the root-primary command, then check VLAN 1 with <code>do show</code> while still in configuration mode.</p>
        ${code(`configure terminal
spanning-tree vlan 1 root primary
do show spanning-tree vlan 1
end`)}
        <div class="code-block-wrap"><pre style="overflow-x:auto">VLAN0001
  Spanning tree enabled protocol ieee
  Root ID    Priority    24577
             Address     cccc.cccc.cccc
             This bridge is the root
  Bridge ID  Priority    24577 (priority 24576 sys-id-ext 1)
             Address     cccc.cccc.cccc</pre></div>
        <p>In this example, Cisco selected a base priority of <strong>24576</strong>. The display adds the VLAN ID, so <strong>24576 + 1 = 24577</strong>. Matching Root ID and Bridge ID plus <code>This bridge is the root</code> confirms SW3 won VLAN 1. Run <code>show spanning-tree vlan 1</code> on a neighboring switch to verify that it sees the same Root ID.</p>
        <h4>How Cisco chooses the root-primary priority</h4>
        <p><code>spanning-tree vlan &lt;vlan-id&gt; root primary</code> sets the base priority to <strong>24576</strong> when that value makes the switch root. If the current root already has a base priority below 24576, Cisco attempts to set this switch one priority step lower (<strong>4096</strong>). For example, if the current VLAN 1 root has base priority <strong>20480</strong>, the command selects <strong>16384</strong>, displayed as <strong>16385</strong>. If a lower valid priority is unavailable, the command can fail. Verify the election after applying it.</p>
        <p><a href="https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst3560/software/release/15-0_2_se/configuration/guide/scg3560/swstp.pdf#page=15" target="_blank" rel="noopener">Cisco STP root switch configuration</a></p>
      </details>
      <details class="tech-command-category">
        <summary>Example 2 · Site 1 has a primary and backup path for VLAN 102</summary>
        <div class="code-block-wrap"><pre style="overflow-x:auto">Site1#show spanning-tree vlan 102

VLAN0102
  Spanning tree enabled protocol rstp
  Root ID    Priority    4198
             Address     aaaa.aaaa.aaaa
             Cost        4
             Port        1 (GigabitEthernet0/0)
             Hello Time  2 sec  Max Age 20 sec  Forward Delay 15 sec

  Bridge ID  Priority    32870  (priority 32768 sys-id-ext 102)
             Address     cccc.cccc.cccc

Interface     Role Sts Cost      Prio.Nbr Type
------------- ---- --- --------- -------- ----
Gi0/0         Root FWD 4         128.1    P2p
Gi0/1         Altn BLK 4         128.2    P2p
Gi0/2         Desg FWD 4         128.3    P2p Edge</pre></div>
        <p>Core A wins with priority 4096 + 102 = 4198. Site 1 sends traffic toward the root through Gi0/0. Root ID Cost is cumulative. The interface table lists individual port costs. If Gi0/1 leads to Core B and Core B reaches Core A over another cost-4 link, the backup path costs 8 even though the Gi0/1 row shows 4. Altn BLK is the expected standby role here.</p>
        <details><summary>Predict what happens when Gi0/0 goes down</summary><p>If the backup path is healthy, Gi0/1 becomes Root FWD and the cumulative root path cost rises to 8. Core A stays root. Verify with <code>show spanning-tree vlan 102</code> after convergence.</p></details>
      </details>
    </section>
    <section class="tech-unified-panel" id="stp-quiz">
      <h3 class="tech-unified-heading">STP family practice quiz</h3>
      <p>For each topology, elect the root first, then choose one root port per nonroot switch and one designated port per segment. Assume stable point-to-point links and one STP instance unless specified.</p>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>1. Root election with a priority tie</strong></h4>
        <p>VLAN 102 has three switches. A and B have base priority 4096 and MACs 0011.0000.000a and 0011.0000.000b. C has priority 8192 and MAC 0000.0000.0001. Which switch wins and what priority will Cisco display?</p>
        <details><summary>Reveal answer</summary><p>A wins. A and B both advertise 4198 (4096 + 102), and A has the lower MAC. C loses at the priority comparison.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>2. Parallel links and sender port ID</strong></h4>
        <p>SW1 is root. Its Gi0/1 (port ID 128.1) connects to SW2 Gi0/9. Its Gi0/2 (128.2) connects to SW2 Gi0/8. Both links cost 4. Name all four port roles.</p>
        <details><summary>Reveal answer</summary><p>SW1 Gi0/1 and Gi0/2 are designated. SW2 Gi0/9 is root because it receives the lower sender port ID. SW2 Gi0/8 is alternate in RSTP and discards.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>3. Four-switch port-role exercise</strong></h4>
        <p>Links are A Gi0/1 ↔ B Gi0/1, A Gi0/2 ↔ C Gi0/1, B Gi0/2 ↔ D Gi0/1, and C Gi0/2 ↔ D Gi0/2. All links cost 4. Bridge IDs sort A &lt; B &lt; C &lt; D. Identify the root and role at both ends of every link.</p>
        <details><summary>Reveal answer</summary><p>A is root. A–B and A–C are designated at A and root at B and C. Both B and C advertise cost 4 toward D. D prefers B’s lower bridge ID, so D Gi0/1 is root and D Gi0/2 is alternate. B Gi0/2 and C Gi0/2 are designated.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>4. Mixed speeds and designated-port selection</strong></h4>
        <p>In a triangle, A is root. A–B costs 19, A–C costs 4, and C–B costs 4 using the short method. Name the roles at both ends of every link.</p>
        <details><summary>Reveal answer</summary><p>A is designated on both links. C’s port toward A is root. C is designated toward B, and B’s port toward C is root at cumulative cost 8. B’s direct port toward A is alternate because its cost is 19.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>5. Classic STP and RSTP states</strong></h4>
        <p>Which state learns source MAC addresses before forwarding? What RSTP state covers a blocked alternate port?</p>
        <details><summary>Reveal answer</summary><p>Learning learns source MAC addresses without forwarding user traffic. An RSTP alternate port is discarding. Cisco output can display Altn BLK.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>6. PVST+ and Rapid PVST+</strong></h4>
        <p>Can Core A be root for VLAN 102 and Core B for VLAN 99 in both modes? How do the modes differ?</p>
        <details><summary>Reveal answer</summary><p>Yes. Both run one tree per VLAN. Rapid PVST+ uses RSTP, including proposal/agreement on eligible point-to-point links, while PVST+ uses classic STP convergence.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>7. CST and MSTP</strong></h4>
        <p>A pair of switches matches MST region name and revision, but one maps VLAN 102 to instance 1 and the other maps it to instance 2. Are they in the same region? How does this differ from a common tree?</p>
        <details><summary>Reveal answer</summary><p>They are in different regions because the mappings differ. A common spanning tree supplies one shared topology. MSTP uses a common topology across regions and allows multiple instance topologies inside a region.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>8. PortFast default</strong></h4>
        <p>A switch has host-facing access ports and ordinary switch-to-switch trunks with no interface overrides. Which inherit the global spanning-tree portfast default setting? A. Access ports B. Trunks C. Both D. Neither</p>
        <details><summary>Reveal answer</summary>
          <p><strong>A. Access ports.</strong> With no interface overrides, eligible access ports inherit the global PortFast default. Operational trunks keep normal STP behavior.</p>
          <p>PortFast lets a host-facing port begin forwarding immediately. In classic STP, listening and learning normally take 15 seconds each with default timers, for a total of 30 seconds for those two stages. Rapid STP convergence follows different rules.</p>
          <p>Use PortFast on verified end-device ports, such as workstation or printer ports. A switch-to-switch link configured as an access port can also inherit the global default. Check how the port is used before enabling the default, and pair PortFast with BPDU Guard on host-facing ports.</p>
          <p>To verify the global setting, use <code>show spanning-tree summary</code>. Check a specific port with <code>show spanning-tree interface &lt;port&gt; detail</code> and confirm its operational switchport mode with <code>show interfaces &lt;port&gt; switchport</code>.</p>
        </details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>9. BPDU Guard, Root Guard, or Loop Guard</strong></h4>
        <p>Choose a feature for each case. A host port receives a BPDU. A designated downlink receives a superior BPDU. An alternate uplink stops receiving expected BPDUs while its link stays up.</p>
        <details><summary>Reveal answer</summary><p>Use BPDU Guard on the host port, Root Guard on the designated downlink, and Loop Guard on the alternate uplink. Check err-disable for BPDU Guard and inconsistent-port output for the latter two.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>10. BPDU Filter on a redundant link</strong></h4>
        <p>Why is forcing interface BPDU Filter on a redundant inter-switch trunk risky?</p>
        <details><summary>Reveal answer</summary><p>Suppressing received and transmitted BPDUs can prevent STP from seeing the redundant path and leave a forwarding loop.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>11. Legacy convergence features</strong></h4>
        <p>Which legacy PVST+ feature helps with a directly failed uplink and which helps with an indirect failure?</p>
        <details><summary>Reveal answer</summary><p>UplinkFast helps with directly detected uplink failure at an access switch. BackboneFast helps eligible indirect failures. Rapid PVST+ provides its own convergence mechanisms.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>12. Troubleshoot a PVID inconsistency</strong></h4>
        <p>Your copper trunk reports a VLAN 99 PVID inconsistency. Which two show commands do you run first and where?</p>
        <details><summary>Reveal answer</summary><p>Run show interfaces trunk and show spanning-tree inconsistentports on both ends of the stack-to-copper trunk. Compare the operational native VLANs and affected interface. Check mode and tagging next.</p></details>
      </article>
      <article class="tech-command-category" style="padding:12px">
        <h4><strong>13. Protect a host-facing port from an unexpected switch</strong></h4>
        <p>A user plugs a switch into a host-facing access port. Which optional STP feature shuts down that port if it receives a BPDU?</p>
        <ol type="A" style="list-style:upper-alpha;padding-left:22px">
          <li>PortFast</li><li>Loop Guard</li><li>Root Guard</li><li>BPDU Guard</li>
        </ol>
        <details><summary>Reveal answer</summary>
          <p><strong>D. BPDU Guard.</strong> A received BPDU triggers err-disable on a protected host port, taking that link out of service and helping prevent a Layer 2 loop. A device that sends no BPDU will not trigger this protection.</p>
          <ul style="list-style:disc;padding-left:22px">
            <li><strong>PortFast</strong> lets a host-facing port begin forwarding quickly.</li>
            <li><strong>Loop Guard</strong> reacts when a root or alternate port stops receiving expected BPDUs.</li>
            <li><strong>Root Guard</strong> reacts to a superior BPDU that could change the path to the root.</li>
          </ul>
          <p>On a confirmed host port, use <code>spanning-tree bpduguard enable</code> in interface configuration mode. Verify a trip with <code>show interfaces status err-disabled</code> and <code>show logging | include BPDUGUARD|ERR_DISABLE</code>.</p>
        </details>
      </article>
    </section>
    <section class="tech-unified-panel" id="stp-labs">
      <h3 class="tech-unified-heading">Dual-core lab</h3>
      <p>In Packet Tracer, use four switches and equal-speed links. Ports below assume a 2960 model with FastEthernet interfaces. Carry VLANs 99, 102, and 105 on all five trunks. Use VLAN 105 as native on both ends.</p>
      <ul style="list-style:disc;padding-left:22px">
        <li>Core A Fa0/1 ↔ Core B Fa0/1</li>
        <li>Core A Fa0/2 ↔ Site 1 Fa0/1</li>
        <li>Core B Fa0/2 ↔ Site 1 Fa0/2</li>
        <li>Core A Fa0/3 ↔ Site 2 Fa0/1</li>
        <li>Core B Fa0/3 ↔ Site 2 Fa0/2</li>
      </ul>
      <p>Apply the common configuration to each switch. Select Fa0/1–3 on the cores and Fa0/1–2 on the sites.</p>
      ${code(`configure terminal
spanning-tree mode rapid-pvst
vlan 99
exit
vlan 102
exit
vlan 105
exit
interface range fastethernet0/1 - 3
 switchport mode trunk
 switchport trunk native vlan 105
 switchport trunk allowed vlan 99,102,105
 no shutdown
end`)}
      <p>On Core A set priority 4096 for VLAN 102 and 8192 for VLAN 99. Reverse those priorities on Core B. Leave both sites at default priority.</p>
      ${code(`! Core A
configure terminal
spanning-tree vlan 102 priority 4096
spanning-tree vlan 99 priority 8192
end
! Core B
configure terminal
spanning-tree vlan 102 priority 8192
spanning-tree vlan 99 priority 4096
end
! On all four switches
show spanning-tree vlan 102
show spanning-tree vlan 99
show interfaces trunk`)}
      <details class="tech-command-category"><summary>Predict roles for VLANs 99 and 102, then reveal the answer</summary>
        <p>VLAN 102 has Core A as root. Both sites use Fa0/1 as root and Fa0/2 as alternate. Core B uses Fa0/1 as root and its site-facing links are designated. VLAN 99 mirrors this result with Core B as root, site Fa0/2 as root ports, and site Fa0/1 as alternate. The root has designated ports on all three lab links.</p>
      </details>
      <ol style="list-style:decimal;padding-left:22px">
        <li><strong>Test basic failover.</strong> Shut Site 1 Fa0/1. For VLAN 102, predict Site 1 → Core B → Core A. Restore with <code>no shutdown</code>. Then power off Core A. Core B should become VLAN 102 root. Restore the switch after recording the results.</li>
        <li><strong>Remove the direct core link.</strong> Shut Core A Fa0/1. For VLAN 102, Core B can reach Core A via either site. Equal costs make the lower advertising site bridge ID decisive. Verify which site is now carrying transit traffic. Restore with <code>no shutdown</code>.</li>
        <li><strong>Change path cost.</strong> Raise Site 1 Fa0/1 VLAN 102 cost above the total via Core B using <code>spanning-tree vlan 102 cost &lt;value&gt;</code>. The root stays Core A while Site 1 changes its root port. Remove the override with <code>no spanning-tree vlan 102 cost</code>.</li>
        <li><strong>Measure convergence.</strong> Put two hosts in VLAN 102 on opposite sites, configure addresses in the same subnet, and ping during each failure. Compare roles, loss, and topology-change counters. Repeat with all four switches in PVST+ mode, then restore Rapid PVST+.</li>
        <li><strong>Test trunk and edge faults.</strong> In the isolated lab, change one trunk end to native VLAN 99, compare both ends, and restore native VLAN 105. On a spare host-facing port, enable PortFast and BPDU Guard, attach a lab switch, then remove it and recover the port. Platform support for specific logs and protections varies.</li>
        <li><strong>Move MST and transport tests to a supported lab.</strong> Check <code>spanning-tree mode ?</code> on the simulated model. On supported IOS XE, map 102 to MST instance 1 and 99 to instance 2 on all switches. Set opposite instance roots and change one switch's revision to observe a boundary. Use physical hardware for optics, stack behavior, or actual KG BPDU tests.</li>
        <li><strong>Add HSRP.</strong> Use supported multilayer switches, with unique SVI addresses per core and a shared .3 virtual IP in each VLAN subnet. Align active gateways to the roots, then change one active gateway and trace the extra hop. Test a routed uplink failure separately from a core failure.</li>
      </ol>
    </section>
    <section class="tech-unified-panel" id="stp-faults">
      <h3 class="tech-unified-heading">Troubleshooting by symptom</h3>
      <p>Start with the affected VLAN and timestamp. Capture the topology from both ends of the suspected link. Use the listed evidence to rank likely causes.</p>
      ${scenarios}
      <h4 class="tech-unified-heading">Protection configuration examples</h4>
      <p>Apply each example on the interface with the specified role. Root Guard and Loop Guard are mutually exclusive on a port. Check supported syntax on your platform before applying the examples.</p>
      ${code(`! End-host access interface
spanning-tree portfast edge
spanning-tree bpduguard enable

! Designated downlink where a superior BPDU is unexpected
spanning-tree guard root

! Redundant switch link that can be root or alternate
spanning-tree guard loop

! Supported fiber link with UDLD at both ends
udld port aggressive

! Verification
show spanning-tree inconsistentports
show interfaces status err-disabled
show udld
show logging`)}
      <p>After correcting an err-disable cause, <code>shutdown</code> and <code>no shutdown</code> on the affected interface can restore it. Confirm the expected STP role and capture fresh counters.</p>
    </section>
    <section class="tech-unified-panel" id="stp-stack">
      <h3 class="tech-unified-heading">Access stack case</h3>
      <p>Enabling a VLAN 102 access port coincides with loss of VLAN 105 connectivity. A peer VLAN ID inconsistency for VLAN 99 appears on the stack-to-copper trunk. Compare these events by timestamp. The PVID message makes VLAN classification the first check. Repeated MAC moves and rising broadcast counters would move a loop higher on the list.</p>
      ${code(`! Core, stack, and copper switch
show clock
show interfaces trunk
show spanning-tree inconsistentports
show spanning-tree vlan 99
show spanning-tree vlan 102
show spanning-tree vlan 105
show logging | include SPANTREE|PVID|MACFLAP|LINK

! Core uplink, both stack uplinks, and copper uplink
show interfaces <trunk-port> switchport
show spanning-tree interface <trunk-port> detail

! Stack, including the member with the suspect access port
show switch
show switch stack-ports summary
show interfaces <suspect-port> switchport
show interfaces <suspect-port>
show mac address-table dynamic vlan 102
show spanning-tree vlan 105 detail

! Core, verify VLAN 105 gateway and Layer 3 reachability
show ip interface brief
show ip arp`)}
      <p><strong>Interpret the result.</strong> If the same trunk reports PVID inconsistency at the outage time, compare native VLAN and tagging directly. If multiple VLAN 102 MACs repeatedly move between the suspect access path and a trunk, trace the cables and check counters for a storm. If VLAN 105 stays forwarding and only routed traffic fails, check the SVI and ARP. A stable STP root does not rule out any of those faults.</p>
      <p>For an approved reproduction, capture these commands before enabling one suspect port, then immediately repeat them after it comes up. Restore its original state and confirm recovery. Record the exact local and peer VLAN IDs from the logs.</p>
    </section>
    <section class="tech-unified-panel" id="stp-field">
      <h3 class="tech-unified-heading">Field runbook · Core, nine-switch stack, and copper switch</h3>
      <p>Start with the VLAN 99 PVID event on the stack-to-copper trunk. Match its timestamp to the VLAN 105 outage. Then check whether enabling the suspect VLAN 102 port still interrupts VLAN 105 after the trunk is consistent.</p>
      <details class="tech-command-category"><summary>1. Identify the STP mode and compare both ends of each trunk</summary>
        <p>Start on core Te1/1/3 and stack Te1/1/4, then repeat on both ends of the stack-to-copper trunk. Substitute the actual local interface. Use the full trunk output to compare native VLAN and the allowed, active, and forwarding VLAN lists.</p>
        ${code(`show spanning-tree summary
show spanning-tree root
show spanning-tree vlan 99
show spanning-tree vlan 102
show spanning-tree vlan 105
show spanning-tree inconsistentports
show interfaces trunk
show interfaces Te1/1/4 switchport
show etherchannel summary`)}
        <p>PVST+ uses legacy convergence per VLAN, Rapid PVST+ uses rapid convergence per VLAN, and MSTP groups VLANs into instances. For MST, use <code>show spanning-tree mst configuration</code> and <code>show spanning-tree mst</code> to compare region settings and roles. Plan mode changes separately because they can trigger reconvergence.</p>
      </details>
      <details class="tech-command-category"><summary>2. Filter logs and configuration</summary>
        <p>Use <code>include</code> to keep matching lines, <code>exclude</code> to remove them, <code>begin</code> to start at the first match, and <code>section</code> to show matching configuration sections. Within the expression, the pipe means OR.</p>
        ${code(`show logging | include SPANTREE|PVID|NATIVE_VLAN
show logging | include MACFLAP|MAC_MOVE|STORM
show logging | include BPDUGUARD|LOOPGUARD|ROOTGUARD|ERR_DISABLE|UDLD
show logging | include LINK-|LINEPROTO-|STACKMGR|LACP|EC-
show logging | include Gi6/0/1|Te1/1/4|GigabitEthernet6/0/1|TenGigabitEthernet1/1/4
show logging | exclude SYS-5-CONFIG_I
show logging | begin SPANTREE
show spanning-tree vlan 105 detail | include topology change|last change|from
show running-config | section ^interface GigabitEthernet6/0/1$
show interfaces Te1/1/4 | include rate|broadcast|CRC|drops|reset
show interfaces status err-disabled`)}
        <p>Repeat STP detail for VLAN 102. A rising topology-change count and the reported incoming interface help trace an active change. On the stack, run <code>show switch</code> and <code>show switch stack-ports summary</code> and correlate member or stack-link events with the outage.</p>
      </details>
      <details class="tech-command-category"><summary>3. Measure broadcasts and trace MAC moves</summary>
        <p>On the stack, take two readings 5–10 seconds apart during the fault. Compare the increase in InBcastPkts on the suspect access port, the core uplink, and the copper trunk. Use Gi6/0/1 only if it is the isolated port.</p>
        ${code(`show interfaces counters
show interfaces counters errors
show interfaces Gi6/0/1 | include rate|broadcast|multicast|CRC|drops
show interfaces Te1/1/4 | include rate|broadcast|multicast|CRC|drops
show mac address-table dynamic vlan 102
show mac address-table dynamic vlan 105
show mac address-table address aaaa.bbbb.cccc
show logging | include MACFLAP|STORM|PVID
show ip igmp snooping vlan 102
show ip igmp snooping groups vlan 102`)}
        <ul style="list-style:disc;padding-left:22px">
          <li><strong>PVID event at the outage time.</strong> Check mode, native VLAN, tagging and, where applicable, BPDU handling over the Layer 2 transport.</li>
          <li><strong>Many MAC moves plus rising broadcasts.</strong> Trace both interfaces for a patch loop, downstream bridge, or redundant link outside the EtherChannel. Isolate the confirmed edge path first.</li>
          <li><strong>One MAC moves with steady broadcasts.</strong> Trace the logged MAC on each switch and check for a duplicate, endpoint bridge, or teaming issue.</li>
          <li><strong>Broadcasts rise on one edge with stable MAC learning.</strong> Inspect the attached device and baseline normal broadcast rates before setting storm control.</li>
          <li><strong>Topology changes align with link flaps or CRCs.</strong> Check the cable, optics, peer interface, and applicable stack links.</li>
          <li><strong>Multicast rises with stable broadcast levels.</strong> Check membership and querier operation. The interface command <code>no ip igmp snooping tcn flood</code> controls multicast flooding after topology changes.</li>
        </ul>
        <p>On the core, use <code>show ip interface brief | include Vlan99|Vlan102|Vlan105</code>. If the SVI remains up/up and counters and STP stay steady, check <code>show ip arp</code> and <code>show processes cpu sorted</code>. Compare ping to the local SVI with ping to a known VLAN 105 peer.</p>
      </details>
      <details class="tech-command-category"><summary>4. Prevent recurrence and verify recovery</summary>
        <p>Use the PortFast, BPDU Guard, Root Guard, Loop Guard, and UDLD examples above according to port role. On a confirmed host-facing port, use the following IOS XE syntax after measuring normal broadcast rates. Replace the threshold placeholders with measured values.</p>
        ${code(`! Host-facing interface configuration
storm-control broadcast level pps <rise-pps> <fall-pps>
storm-control action trap
! Verify in privileged EXEC
show storm-control Gi6/0/1 broadcast`)}
        <p>If one core should be root for all three VLANs, configure <code>spanning-tree vlan 99,102,105 priority 4096</code> on that core and use 8192 on the backup. Set competing access switches above 8192 for those VLANs. For a per-VLAN root design, set priorities separately on each core.</p>
        <p>After correcting an err-disable cause, use <code>shutdown</code> and <code>no shutdown</code> on the affected interface. Root Guard and Loop Guard normally clear when their triggering condition clears. Verify inconsistent ports, err-disable status, STP roles, broadcast counter deltas, and ping to a known VLAN 105 peer.</p>
      </details>
      <p><a href="https://www.cisco.com/c/en/us/support/docs/lan-switching/spanning-tree-protocol-stp-8021d/221722-troubleshoot-mac-flaps-loop-on-cisco-cat.html" target="_blank" rel="noopener">Cisco MAC flap and Layer 2 loop troubleshooting</a></p>
    </section>
    <section class="tech-unified-panel">
      <h3 class="tech-unified-heading">Reference</h3>
      <a href="https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-13/configuration_guide/lyr2/b_1713_lyr2_9300_cg.pdf" target="_blank" rel="noopener">Cisco Catalyst 9300 IOS XE Layer 2 Configuration Guide</a>
    </section>`;
}

function updateStpPathComparison(form) {
  const { neighborA, localA, neighborB, localB, result } = form.elements;
  if (![neighborA, localA, neighborB, localB].every(input => input.validity.valid)) {
    result.value = 'Enter a valid whole-number cost in each field.';
    return;
  }
  const costA = neighborA.valueAsNumber + localA.valueAsNumber;
  const costB = neighborB.valueAsNumber + localB.valueAsNumber;
  const decision = costA === costB
    ? 'Costs tie. Compare sender bridge IDs, then sender port IDs.'
    : (costA < costB ? 'Path A' : 'Path B') + ' wins on cost.';
  result.value = 'Path A costs ' + costA + '. Path B costs ' + costB + '. ' + decision;
}
