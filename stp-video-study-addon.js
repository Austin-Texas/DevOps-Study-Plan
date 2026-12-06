/* Advanced STP video study playlist and RSTP expansion. */
(function(){
 if(typeof renderStpStudy!=='function') return;
 const videos=[
 ['Rapid Spanning Tree Protocol · Day 22','https://<scrubbed-url-domain>/watch?v=EpazNsLlPps'],
 ['STP Deep Dive','https://<scrubbed-url-domain>/watch?v=XoLPGH4awKc'],
 ['How STP Reacts to a Link Failure','https://<scrubbed-url-domain>/watch?v=XC862cha6Ek'],
 ['CCNA Network Devices · Day 1','https://<scrubbed-url-domain>/watch?v=H8W9oMNSuwo&list=PLxbwE86jKRgMpuZuLBivzlM8s2Dk5lXBQ'],
 ['Port Security · Day 49','https://<scrubbed-url-domain>/watch?v=sHN3jOJIido'],
 ['Rapid STP Lab · Day 22','https://<scrubbed-url-domain>/watch?v=YG7r4XHy2JU'],
 ['Configuring STP PVST+ Lab · Day 21','https://<scrubbed-url-domain>/watch?v=5rpaeJNig2o'],
 ['Loop Guard · STP Toolkit','https://<scrubbed-url-domain>/watch?v=uJ5_Klha0ig'],
 ['BPDU Guard and BPDU Filter · STP Toolkit','https://<scrubbed-url-domain>/watch?v=jfC_AeJnuhY'],
 ['DTP and VTP · Day 19','https://<scrubbed-url-domain>/watch?v=JtQV_0Sjszg'],
 ['CCNP ENCOR · STP Topology Changes','https://<scrubbed-url-domain>/watch?v=gJNwifyb52I'],
 ['PowerCert Animated Networking Videos','https://<scrubbed-url-domain>/@PowerCertAnimatedVideos/featured'],
 ['CCNP ENCOR · STP Algorithm','https://<scrubbed-url-domain>/watch?v=FcrTb43AkhI'],
 ['STP, RSTP, PVST and Rapid PVST','https://<scrubbed-url-domain>/watch?v=YpBeCVJNGJw'],
 ['Spanning Tree Protocol Part 2 · Day 21','https://<scrubbed-url-domain>/watch?v=nWpldCc8msY'],
 ['Spanning Tree Protocol · Cisco CCNA','https://<scrubbed-url-domain>/watch?v=xUeLpAgrVU0']
 ];
 const links=videos.map((v,i)=>`<a class="resource-card" href="${v[1]}" target="_blank" rel="noopener"><div class="resource-icon">▶</div><div><div class="r-title">${i+1}. ${v[0]}</div><div class="r-url">Video lesson</div></div><span class="resource-chevron">›</span></a>`).join('');
 const cli=`configure terminal
spanning-tree mode rapid-pvst
spanning-tree vlan 10 root primary
spanning-tree vlan 20 root secondary
spanning-tree portfast default
spanning-tree portfast bpduguard default
end
show spanning-tree summary
show spanning-tree root
show spanning-tree vlan 10 detail
show spanning-tree interface g0/1 detail
show spanning-tree inconsistentports`;
 const extra=`<details class="stp-lesson" id="rstp-advanced"><summary><span>12. Advanced RSTP convergence and synchronization</span><small>New study module</small></summary><div class="stp-body">
 <div class="stp-grid"><article class="stp-card good"><h4>Proposal and agreement</h4>On point-to-point links, neighboring switches synchronize their local topology before rapidly agreeing that a designated port can forward.</article><article class="stp-card"><h4>Edge port</h4>An edge port can enter forwarding immediately. If it receives a BPDU, it loses edge status; BPDU Guard should protect verified endpoint ports.</article><article class="stp-card warn"><h4>Alternate role</h4>An alternate port has a backup path toward the root and remains discarding until the active path fails.</article><article class="stp-card"><h4>Discarding state</h4>RSTP combines classic disabled, blocking and listening behavior into discarding. Learning and forwarding remain separate states.</article></div>
 <h3>Failure-event study sequence</h3><ol class="stp-steps"><li>Record the root bridge and every port role before failure.</li><li>Fail one forwarding link in an isolated lab.</li><li>Watch the alternate port transition and collect topology-change output.</li><li>Restore the link and verify the intended root, roles and path cost.</li><li>Repeat after adding Loop Guard, Root Guard or BPDU Guard in the correct location.</li></ol>
 <div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">Rapid PVST+ baseline and evidence</span><button class="copy-btn">Copy</button></div><pre>${escapeHtml(cli)}</pre></div>
 <div class="stp-callout"><b>Advanced comparison:</b> PVST+ runs a classic STP instance per VLAN, Rapid PVST+ applies RSTP behavior per VLAN, and MST maps VLANs into fewer instances. Root placement and protection must be intentional for every active instance.</div>
 </div></details>
 <details class="stp-lesson" id="stp-video-library"><summary><span>13. Complete STP video study library</span><small>${videos.length} saved resources</small></summary><div class="stp-body"><p>Watch in order, take notes on root election, roles, states, convergence, topology changes and protection features, then reproduce each behavior in the isolated lab.</p>${links}</div></details>
 <details class="stp-lesson" id="stp-study-plan"><summary><span>14. Five-session advanced STP study plan</span><small>Video → prediction → lab → verification</small></summary><div class="stp-body"><ol class="stp-steps"><li><b>Foundation:</b> bridge ID, root election, path cost, designated and blocked paths.</li><li><b>Classic STP:</b> timers, states, PVST+, topology-change processing and link failure.</li><li><b>RSTP:</b> roles, discarding/learning/forwarding, proposal/agreement and synchronization.</li><li><b>Protection:</b> PortFast, BPDU Guard, BPDU Filter, Root Guard, Loop Guard and UDLD comparison.</li><li><b>Troubleshooting:</b> wrong root, inconsistent ports, native VLAN mismatch, silent BPDU loss and evidence-first recovery.</li></ol></div></details>`;
 const original=renderStpStudy;
 renderStpStudy=function(){return original()+extra;};
})();
