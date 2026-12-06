/* Compact Advanced STP Root Guard lesson. Load after stp-study.js. */
function renderRootGuardLifecycleLesson(){
 const cli=`! Provider boundary ports
configure terminal
interface GigabitEthernet0/2
 description Customer-facing Layer-2 boundary
 spanning-tree guard root
end

! Verify the violation and recovery
show spanning-tree root
show spanning-tree inconsistentports
show spanning-tree interface GigabitEthernet0/2 detail
show logging | include ROOTGUARD|SPANTREE`;
 const stage=(name,title,left,center,right,note)=>`<section class="rg-view" data-rg-view="${name}" ${name==='normal'?'':'hidden'}><h4>${title}</h4><div class="rg-flow"><div class="rg-box provider">${left}</div><span class="rg-arrow">→</span><div class="rg-box ${name==='violation'?'blocked':'boundary'}">${center}</div><span class="rg-arrow">→</span><div class="rg-box customer">${right}</div></div><p>${note}</p></section>`;
 return `<details class="stp-lesson" id="rootguard-lifecycle"><summary><span>10. Root Guard lifecycle and design decisions</span><small>Interactive compact lesson</small></summary><div class="stp-body">
 <p><b>Design goal:</b> Keep the intended root bridge inside the provider-controlled LAN. Place Root Guard on designated boundary ports facing switches outside your control. Choose the root based on traffic flow, latency, congestion, stability, and reliability, not only the lowest possible priority.</p>
 <div class="rg-controls" role="group" aria-label="Root Guard lesson state"><button type="button" class="rg-btn active" data-rg-stage="normal">1. Normal</button><button type="button" class="rg-btn" data-rg-stage="violation">2. Violation</button><button type="button" class="rg-btn" data-rg-stage="recovery">3. Recovery</button></div>
 ${stage('normal','Normal operation','SW1<br><small>intended provider root</small>','SW2/SW3 G0/2<br><small>Root Guard enabled</small>','SW6<br><small>customer switch</small>','Provider boundary ports are designated and forwarding. SW1 remains the root.')}
 ${stage('violation','Superior BPDU violation','SW1<br><small>still intended root</small>','ROOT-INCONSISTENT<br><small>affected VLAN blocked</small>','SW6<br><small>advertises lower BID</small>','The physical interface may remain up. The affected VLAN or STP instance stops forwarding. This is not BPDU Guard err-disable.')}
 ${stage('recovery','Automatic recovery','SW1<br><small>provider root</small>','FORWARDING RESTORED<br><small>inconsistency cleared</small>','SW6 fixed<br><small>superior BPDU stopped</small>','After the superior BPDUs stop and valid STP information returns, Root Guard automatically restores the affected instance.')}
 <div class="stp-grid"><article class="stp-card good"><h4>Root selection</h4><p>Place the primary root near the traffic center. Configure a deliberate secondary root for predictable failure behavior.</p></article><article class="stp-card warn"><h4>Trigger</h4><p>A Root Guard-enabled designated port receives a superior BPDU claiming a better Bridge ID.</p></article><article class="stp-card bad"><h4>Result</h4><p>Cisco output can show BKN and ROOT_Inc. BKN means broken and ROOT_Inc means root-inconsistent.</p></article></div>
 <details class="stp-code"><summary>Configuration and verification commands</summary><div class="code-block-wrap"><div class="code-block-header"><span class="code-block-lang">Cisco IOS / IOS XE</span><button class="copy-btn">Copy</button></div><pre>${escapeHtml(cli)}</pre></div></details>
 <div class="stp-output">%SPANTREE-2-ROOTGUARD_BLOCK: Root guard blocking port GigabitEthernet0/2 on VLAN0010.
Gi0/2  Desg BKN*4  128.3  P2p *ROOT_Inc

%SPANTREE-2-ROOTGUARD_UNBLOCK: Root guard unblocking port GigabitEthernet0/2 on VLAN0010.
Gi0/2  Desg FWD 4   128.3  P2p</div>
 <div class="stp-callout"><b>Troubleshooting method:</b> Confirm the intended root, identify the switch advertising the superior BPDU, correct the external priority or cabling, then verify that the inconsistent-port entry clears automatically. Do not remove Root Guard simply to restore traffic.</div>
 <div class="stp-quiz"><b>Knowledge check: Why is setting every internal root priority to 0 not a complete design?</b><details><summary>Reveal answer</summary><p class="stp-answer">Root placement must also support optimal traffic flow and predictable redundancy. At an external Layer 2 boundary, Root Guard enforces that design when the neighboring switch is outside your administrative control.</p></details></div>
 </div></details>`;
}
function enhanceStpStudyWithRootGuard(){
 if(typeof renderStpStudy!=='function'||renderStpStudy.__rootGuardEnhanced)return;
 const original=renderStpStudy;
 renderStpStudy=function(){return original()+renderRootGuardLifecycleLesson();};
 renderStpStudy.__rootGuardEnhanced=true;
}
enhanceStpStudyWithRootGuard();
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-rg-stage]'); if(!button)return;
 const lesson=button.closest('#rootguard-lifecycle'); if(!lesson)return;
 const stage=button.dataset.rgStage;
 lesson.querySelectorAll('[data-rg-stage]').forEach(x=>x.classList.toggle('active',x===button));
 lesson.querySelectorAll('[data-rg-view]').forEach(x=>x.hidden=x.dataset.rgView!==stage);
});
(function addCompactStpStyles(){
 if(document.getElementById('stp-compact-global'))return;
 const style=document.createElement('style'); style.id='stp-compact-global'; style.textContent=`
 /* Global compact sizing for every visual in Advanced STP. */
 #content-area .stp-map,#content-area .stp-diagram,#content-area .rg-view{width:min(100%,620px)!important;max-width:620px!important;margin:10px auto!important;box-sizing:border-box!important;overflow:hidden!important}
 #content-area .stp-map img,#content-area .stp-diagram img,#content-area .stp-map svg,#content-area .stp-diagram svg,#content-area #rootguard-lifecycle svg{display:block!important;width:100%!important;max-width:620px!important;height:auto!important;max-height:310px!important;object-fit:contain!important;margin:auto!important}
 #content-area .stp-net{min-height:84px!important;gap:7px!important;padding:4px!important}
 #content-area .stp-switch{width:88px!important;min-height:52px!important;padding:7px!important;font-size:12px!important}
 #content-area .stp-link{width:38px!important}
 .rg-controls{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin:10px 0}.rg-btn{border:1px solid var(--border);background:var(--bg-elevated);color:var(--txt-primary);padding:7px 10px;border-radius:999px;font-size:12px;font-weight:800;cursor:pointer}.rg-btn.active{background:var(--accent);border-color:var(--accent);color:white}
 .rg-view{padding:10px;border:1px solid var(--border);border-radius:13px;background:var(--bg-section)}.rg-view[hidden]{display:none!important}.rg-view h4{text-align:center;margin:0 0 8px;color:var(--txt-primary)}.rg-view>p{font-size:12px;line-height:1.55;margin:8px 0 0;color:var(--txt-secondary)}
 .rg-flow{display:grid;grid-template-columns:minmax(0,1fr) 24px minmax(0,1fr) 24px minmax(0,1fr);align-items:center;gap:4px}.rg-box{padding:10px 6px;border:3px solid #2563eb;border-radius:12px;text-align:center;background:#dbeafe;color:#0f172a;font-size:12px;font-weight:850;min-width:0}.rg-box small{font-size:9px;font-weight:600}.rg-box.provider{border-color:#16a34a;background:#dcfce7}.rg-box.customer{border-color:#eab308;background:#fef9c3}.rg-box.blocked{border-color:#dc2626;background:#fee2e2}.rg-arrow{text-align:center;font-size:20px;font-weight:900;color:#64748b}
 @media(max-width:700px){#content-area .stp-map,#content-area .stp-diagram,#content-area .rg-view{max-width:100%!important}.rg-flow{grid-template-columns:1fr}.rg-arrow{transform:rotate(90deg)}#content-area .stp-switch{width:78px!important}.rg-box{padding:8px}}
 `; document.head.appendChild(style);
})();