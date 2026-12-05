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
      <p><a href="#stp-theory">Protocol and election</a> · <a href="#stp-labs">Dual-core labs</a> · <a href="#stp-faults">Troubleshooting</a> · <a href="#stp-stack">Access stack case</a></p>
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
    <section class="tech-unified-panel">
      <h3 class="tech-unified-heading">Reference</h3>
      <a href="https://www.cisco.com/c/en/us/td/docs/switches/lan/catalyst9300/software/release/17-13/configuration_guide/lyr2/b_1713_lyr2_9300_cg.pdf" target="_blank" rel="noopener">Cisco Catalyst 9300 IOS XE Layer 2 Configuration Guide</a>
    </section>`;
}
