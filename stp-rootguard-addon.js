/* Advanced STP compact visuals, Root Guard lifecycle, outputs, and troubleshooting labs. */
function renderRootGuardLifecycleLesson(){
 const cli=`! Provider boundary port
configure terminal
interface GigabitEthernet0/2
 description Customer-facing Layer-2 boundary
 spanning-tree guard root
end

! Evidence and recovery verification
show spanning-tree root
show spanning-tree inconsistentports
show spanning-tree interface GigabitEthernet0/2 detail
show logging | include ROOTGUARD|SPANTREE`;
 const stage=(name,title,left,center,right,note)=>`<section class="rg-view" data-rg-view="${name}" ${name==='normal'?'':'hidden'}><h4>${title}</h4><div class="rg-flow"><div class="rg-box provider">${left}</div><span class="rg-arrow">→</span><div class="rg-box ${name==='violation'?'blocked':'boundary'}">${center}</div><span class="rg-arrow">→</span><div class="rg-box customer">${right}</div></div><p>${note}</p></section>`;
 return `<details class="stp-lesson" id="rootguard-lifecycle"><summary><span>10. Root Guard lifecycle, output, and automatic recovery</span><small>Interactive compact lesson</small></summary><div class="stp-body">
 <p><b>Design goal:</b> Keep the intended root bridge inside the provider-controlled LAN. Choose the root based on traffic flow, low latency, low congestion, stability, and reliability. Place Root Guard on designated boundary ports facing switches outside your control.</p>
 <div class="rg-controls" role="group" aria-label="Root Guard lesson state"><button type="button" class="rg-btn active" data-rg-stage="normal">1. Normal</button><button type="button" class="rg-btn" data-rg-stage="violation">2. Violation</button><button type="button" class="rg-btn" data-rg-stage="recovery">3. Recovery</button></div>
 ${stage('normal','Normal operation','SW1<br><small>intended provider root</small>','SW2/SW3 G0/2<br><small>Root Guard enabled</small>','SW6<br><small>customer switch</small>','Provider boundary ports are designated and forwarding. SW1 remains root.')}
 ${stage('violation','Superior BPDU violation','Provider domain<br><small>SW1 intended root</small>','ROOT-INCONSISTENT<br><small>affected VLAN blocked</small>','Customer SW6<br><small>advertises better BID</small>','The physical interface may remain up, but the affected VLAN or STP instance does not forward. This is not BPDU Guard err-disable.')}
 ${stage('recovery','Automatic recovery','SW1<br><small>provider root</small>','FORWARDING RESTORED<br><small>inconsistency cleared</small>','SW6 corrected<br><small>superior BPDU stopped</small>','After superior BPDUs stop and valid STP information returns, Root Guard automatically restores the affected instance.')}
 <div class="stp-grid"><article class="stp-card good"><h4>Correct placement</h4><p>Use Root Guard on provider-controlled designated ports toward an external/customer Layer 2 domain.</p></article><article class="stp-card warn"><h4>Trigger</h4><p>A superior BPDU claims a better root Bridge ID than the protected topology currently accepts.</p></article><article class="stp-card bad"><h4>Result</h4><p>Cisco output can show <b>BKN</b> and <b>ROOT_Inc</b>: broken/root-inconsistent for the affected STP instance.</p></article></div>
 <details class="stp-code"><summary>Configuration and verification commands</summary><div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">Cisco IOS / IOS XE</span><button class="copy-btn">Copy</button></div><pre>${escapeHtml(cli)}</pre></div></details>
 <div class="stp-output">%SPANTREE-2-ROOTGUARD_CONFIG_CHANGE: Root guard enabled on port GigabitEthernet0/2.
%SPANTREE-2-ROOTGUARD_BLOCK: Root guard blocking port GigabitEthernet0/2 on VLAN0001.
Gi0/2  Desg BKN*4  128.3  P2p *ROOT_Inc

%SPANTREE-2-ROOTGUARD_UNBLOCK: Root guard unblocking port GigabitEthernet0/2 on VLAN0001.
Gi0/2  Desg FWD 4   128.3  P2p</div>
 <div class="stp-callout"><b>Troubleshooting method:</b> Confirm the intended root, identify the device advertising the superior BPDU, correct the external priority or cabling, and verify that the inconsistent-port entry clears automatically. Do not remove Root Guard simply to restore traffic.</div>
 </div></details>`;
}
function renderExtraStpLabs(){
 const lab=(title,scenario,tasks,output,answer)=>`<details class="rg-lab"><summary>${title}</summary><div><p><b>Ticket:</b> ${scenario}</p><ol>${tasks.map(x=>`<li>${x}</li>`).join('')}</ol><details class="stp-code"><summary>Observed command output</summary><div class="stp-output">${output}</div></details><details class="rg-answer"><summary>Reveal diagnosis and fix</summary><p>${answer}</p></details></div></details>`;
 return `<details class="stp-lesson" id="extra-stp-labs"><summary><span>11. Additional troubleshooting labs</span><small>Fault → evidence → diagnosis → fix</small></summary><div class="stp-body"><p>For every lab, predict the expected root and port roles first. Save the output before changing configuration. Make one corrective change, then run the same verification commands again.</p>
 ${lab('Lab 4 · Root Guard blocks the customer boundary','Users behind SW4 and SW5 lose connectivity after SW6 priority is lowered, while the provider still expects SW1 to remain root.',['Verify the root for VLAN 1.','Find inconsistent ports.','Read the Root Guard log.','Correct the source of the superior BPDU.','Prove automatic recovery without bouncing the provider interface.'],`SW2# show spanning-tree inconsistentports
VLAN0001  Gi0/2  Root Inconsistent
SW2# show spanning-tree
Gi0/2  Desg BKN*4  128.3  P2p *ROOT_Inc`,`SW6 is advertising a superior BPDU. Restore the approved SW6 priority or remove the unintended advertisement. Keep Root Guard enabled. Confirm ROOTGUARD_UNBLOCK, Gi0/2 Desg FWD, and SW1 as root.`)}
 ${lab('Lab 5 · Root Guard does not recover','The customer says the priority was fixed, but Gi0/2 remains root-inconsistent.',['Check whether superior BPDUs are still arriving.','Compare the customer running configuration with the intended baseline.','Check for a second external switch advertising the same superior root.','Inspect logs and interface BPDU counters.'],`SW2# show spanning-tree inconsistentports
VLAN0010  Gi0/2  Root Inconsistent
SW2# show logging | include ROOTGUARD
%SPANTREE-2-ROOTGUARD_BLOCK: Root guard blocking port Gi0/2 on VLAN0010`,`Do not bounce the provider port as the first action. Find the continuing superior BPDU source. It may be another customer switch, an unchanged VLAN-specific priority, or the wrong device corrected. Recovery occurs after the superior information stops.`)}
 ${lab('Lab 6 · BPDU Guard mistaken for Root Guard','An endpoint port is err-disabled after a small unmanaged switch is connected.',['Check err-disabled status and logs.','Decide whether the port is an endpoint edge or a Layer 2 boundary.','Remove the unexpected switch or correct the cabling.','Recover the interface only after the cause is removed.'],`%SPANTREE-2-BLOCK_BPDUGUARD: Received BPDU on PortFast port
%PM-4-ERR_DISABLE: bpduguard error detected on Gi0/10
Gi0/10  err-disabled  bpduguard`,`This is BPDU Guard, not Root Guard. Root Guard produces root-inconsistent for an STP instance; BPDU Guard err-disables the interface. Keep BPDU Guard on a verified host edge, remove the BPDU source, then use shutdown/no shutdown or the reviewed recovery policy.`)}
 ${lab('Lab 7 · Loop Guard detects silent BPDU loss','A redundant trunk remains physically up, but the switch stops receiving expected BPDUs and reports loop-inconsistent.',['Check inconsistent ports and interface counters.','Inspect both ends for one-way fiber behavior.','Check optics, transceiver, UDLD, errors, and peer STP state.','Restore the BPDU path and verify automatic recovery.'],`SW3# show spanning-tree inconsistentports
VLAN0010  Gi0/1  Loop Inconsistent
SW3# show interfaces counters errors
Gi0/1  input-errors 147`,`Loop Guard is preventing a formerly blocked/alternate-capable path from incorrectly forwarding. Fix the one-way or BPDU-delivery fault. Do not disable STP or Loop Guard to force forwarding.`)}
 ${lab('Lab 8 · Wrong root bridge creates a traffic detour','An access switch becomes root after a replacement switch is installed with a lower Bridge ID.',['Run show spanning-tree root on several switches.','Compare root priority and MAC address for the affected VLAN.','Identify the intended primary and secondary roots.','Apply the design and confirm new roles.'],`Root ID Priority 4097
Address 0011.2233.4455
Cost 4
Port 1 (Gi0/1)`,`Configure deliberate primary and secondary roots on stable distribution/core switches. Verify the root per VLAN and confirm traffic no longer crosses an unintended access path. Do not randomly alter port priorities.`)}
 ${lab('Lab 9 · Native VLAN mismatch appears as an STP problem','A trunk reports PVID inconsistency and one VLAN stops forwarding after a change.',['Compare show interfaces trunk on both ends.','Check native VLAN and allowed VLAN lists.','Check logs for PVID/native mismatch.','Restore the approved matching trunk configuration.'],`%SPANTREE-2-RECV_PVID_ERR: Received BPDU with inconsistent peer vlan id
%SPANTREE-2-BLOCK_PVID_LOCAL: Blocking Gi0/1 on VLAN0099`,`The two trunk ends disagree about the native VLAN. Match the approved native VLAN and allowed list at both ends, then verify the inconsistency clears. Never disable STP as a workaround.`)}
 ${lab('Lab 10 · Cost change has no effect','A student changes port priority, expecting a different root port, but the original port still wins.',['Compare root-path cost first.','Check sender Bridge ID, sender Port ID, and local Port ID only if earlier values tie.','Change the variable that actually controls the decision in the isolated lab.'],`Gi0/1 Root FWD 4   128.1
Gi0/2 Altn BLK 19  32.2`,`Port priority is a late tie-breaker. Gi0/1 still has the lower path cost. Change STP cost if the design requires a different preferred path, then verify both topology and failure behavior.`)}
 <div class="stp-callout"><b>Student deliverable for each lab:</b> topology sketch, predicted root/roles, before output, diagnosis, exact correction, after output, and one sentence explaining why the fix is safer than disabling STP protection.</div></div></details>`;
}
function enhanceStpStudy(){
 if(typeof renderStpStudy!=='function'||renderStpStudy.__advancedEnhanced)return;
 const original=renderStpStudy;
 renderStpStudy=function(){return original()+renderRootGuardLifecycleLesson()+renderExtraStpLabs();};
 renderStpStudy.__advancedEnhanced=true;
}
enhanceStpStudy();
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-rg-stage]'); if(!button)return;
 const lesson=button.closest('#rootguard-lifecycle'); if(!lesson)return;
 const stage=button.dataset.rgStage;
 lesson.querySelectorAll('[data-rg-stage]').forEach(x=>x.classList.toggle('active',x===button));
 lesson.querySelectorAll('[data-rg-view]').forEach(x=>x.hidden=x.dataset.rgView!==stage);
});
(function addCompactGlobalStyles(){
 if(document.getElementById('compact-media-global'))return;
 const style=document.createElement('style'); style.id='compact-media-global'; style.textContent=`
 /* Global image/media rule: prevent screenshots and diagrams from taking over the page. */
 #content-area img,#content-area svg,#content-area canvas,#content-area video{display:block;max-width:min(100%,620px)!important;width:auto!important;height:auto!important;max-height:350px!important;object-fit:contain!important;margin:10px auto!important}
 #content-area figure{max-width:620px!important;margin:10px auto!important;overflow:hidden!important}
 #content-area .stp-map,#content-area .stp-diagram,#content-area .rg-view{width:min(100%,560px)!important;max-width:560px!important;margin:10px auto!important;box-sizing:border-box!important;overflow:hidden!important}
 #content-area .stp-net{min-height:76px!important;gap:6px!important;padding:4px!important}
 #content-area .stp-switch{width:82px!important;min-height:48px!important;padding:6px!important;font-size:11px!important}
 #content-area .stp-link{width:32px!important}
 .rg-controls{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin:10px 0}.rg-btn{border:1px solid var(--border);background:var(--bg-elevated);color:var(--txt-primary);padding:7px 10px;border-radius:999px;font-size:12px;font-weight:800;cursor:pointer}.rg-btn.active{background:var(--accent);border-color:var(--accent);color:white}
 .rg-view{padding:10px;border:1px solid var(--border);border-radius:13px;background:var(--bg-section)}.rg-view[hidden]{display:none!important}.rg-view h4{text-align:center;margin:0 0 8px;color:var(--txt-primary)}.rg-view>p{font-size:12px;line-height:1.55;margin:8px 0 0;color:var(--txt-secondary)}
 .rg-flow{display:grid;grid-template-columns:minmax(0,1fr) 22px minmax(0,1fr) 22px minmax(0,1fr);align-items:center;gap:3px}.rg-box{padding:8px 5px;border:2px solid #2563eb;border-radius:10px;text-align:center;background:#dbeafe;color:#0f172a;font-size:11px;font-weight:850;min-width:0}.rg-box small{font-size:8px;font-weight:600}.rg-box.provider{border-color:#16a34a;background:#dcfce7}.rg-box.customer{border-color:#eab308;background:#fef9c3}.rg-box.blocked{border-color:#dc2626;background:#fee2e2}.rg-arrow{text-align:center;font-size:17px;font-weight:900;color:#64748b}
 .rg-lab{border:1px solid var(--border);border-radius:12px;margin:9px 0;background:var(--bg-section);overflow:hidden}.rg-lab>summary{cursor:pointer;padding:12px;font-weight:850;color:var(--txt-primary)}.rg-lab>div{padding:0 12px 12px}.rg-lab ol{padding-left:20px;margin:8px 0}.rg-answer{margin-top:8px;border-left:4px solid #22c55e;padding:8px;background:#f0fdf4;color:#14532d}.rg-answer>summary{cursor:pointer;font-weight:800}
 @media(max-width:700px){#content-area img,#content-area svg,#content-area canvas,#content-area video,#content-area figure,#content-area .stp-map,#content-area .stp-diagram,#content-area .rg-view{max-width:100%!important}.rg-flow{grid-template-columns:1fr}.rg-arrow{transform:rotate(90deg)}#content-area .stp-switch{width:74px!important}.rg-box{padding:7px}}
 `; document.head.appendChild(style);
})();