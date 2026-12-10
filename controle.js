/* ===== CONTROLE / JOYSTICK (Gamepad API: Xbox, PlayStation e genéricos) =====
   COLE ESTE BLOCO NO FINAL DO <script data-file="game.js">, logo antes do </script>. */
(function gamepad(){
  const st=document.createElement('style');st.textContent='.padf{outline:3px solid #22d6ff!important;outline-offset:3px}';document.head.appendChild(st);
  const HELP='CONTROLE (Xbox / PlayStation)\nAnalógico esq.: mover / dirigir · Analógico dir.: câmera\nRT/R2: atirar (a pé) · acelerar (carro) · motor + (avião)\nLT/L2: mirar (a pé) · freio/ré (carro) · motor − (avião)\nA/✕: pular · freio de mão · paraquedas · avançar diálogo\nB/○ ou L3: correr\nX/□: missão ou loja · Y/△: entrar/sair do veículo\nLB/RB (L1/R1): trocar arma · RB: canhão do tanque\nSelect/Share: mapa (A marca destino, B remove, Y centraliza, gatilhos = zoom)\nStart/Options: pausar · D-pad: cheats e navegar nos menus';
  {const d=document.createElement('details');d.onclick=e=>e.stopPropagation();d.innerHTML='<summary>🎮 Controle / joystick</summary><pre style="font-family:inherit;font-size:13px;line-height:1.6;color:#d6dbe6;white-space:pre-wrap;margin-top:8px"></pre>';
   d.querySelector('pre').textContent=HELP;const c=document.querySelector('#menu .card');c.insertBefore(d,c.querySelector('.btns'));
   $('howtxt').textContent+='\n\n'+HELP;const p=document.createElement('p');p.className='sb';p.style.marginTop='14px';p.textContent='🎮 Com controle: aperte A / ✕ ou Start para jogar';$('tmain').insertBefore(p,$('tmain').querySelector('.ver'))}

  let pb=[],held=new Set(),padLock=0,fi=-1,mPad=0,aPad=0,lastHp=100,lt=performance.now();
  const key=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c}));
  const pulse=c=>{key(c,1);key(c,0)};
  const shown=id=>getComputedStyle($(id)).display!='none';
  const setHeld=w=>{for(const c of held)if(!w.has(c))key(c,0);for(const c of w)if(!held.has(c))key(c,1);held=w};
  const clearF=()=>{document.querySelectorAll('.padf').forEach(e=>e.classList.remove('padf'));fi=-1};
  function resume(){for(const id of['title','credits','menu','intro'])$(id).style.display='none';
    if(!AC)initAudio();if(AC&&AC.state=='suspended')AC.resume();locked=true;padLock=1;clearF()}
  function pause(){if(document.pointerLockElement){document.exitPointerLock();return}
    locked=false;padLock=0;M=0;AIM=0;wheelOn=0;mapOn=0;$('bigmap').style.display='none';if(gn)gn.gain.value=0;if(eg)eg.gain.value=0;$('menu').style.display='flex';save()}
  function btns(){if(shopOpen)return[...document.querySelectorAll('#shlist .it:not(:disabled)'),$('shclose')];
    if(shown('credits'))return[$('cclose')];
    if(shown('title'))return[...document.querySelectorAll('#title .pg')].filter(p=>p.style.display!='none').flatMap(p=>[...p.querySelectorAll('button')]);
    if(!locked&&shown('menu'))return[$('btitle'),$('reset')];return[]}
  function focusMove(d){const b=btns();if(!b.length)return;const i=fi<0?0:(fi+d+b.length)%b.length;clearF();fi=i;b[i].classList.add('padf');b[i].focus();b[i].scrollIntoView({block:'nearest'})}
  function press(){const b=btns(),el=b[fi];
    if(el){if(el.id=='bplay')resume();else{el.click();const n=btns();if(fi>=n.length)fi=n.length-1;if(n[fi])n[fi].classList.add('padf')}return}
    if(shopOpen)return;if(shown('credits'))return $('cclose').click();
    if(shown('title')){if(document.querySelector('#tmain').style.display!='none')resume();else focusMove(0);return}
    resume()}

  addEventListener('gamepadconnected',e=>msg('🎮 Controle conectado',2500,'#7fd8ff'));
  addEventListener('gamepaddisconnected',()=>{if(padLock)pause()});

  (function poll(now){requestAnimationFrame(poll);const dt=Math.min(.05,(now-lt)/1000);lt=now;
    const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(p=>p&&p.connected);if(!g)return;
    const ax=i=>{const v=g.axes[i]||0;return Math.abs(v)<.18?0:v},bv=i=>g.buttons[i]?g.buttons[i].value:0,bp=i=>bv(i)>.35,ed=i=>bp(i)&&!pb[i];
    const lx=ax(0),ly=ax(1),rx=ax(2),ry=ax(3);
    if(locked&&padLock&&(shown('title')||shown('credits'))){locked=false;padLock=0}

    if(shown('intro')){if(ed(0)||ed(9))pulse('Enter')}
    else if(locked&&!shopOpen){
      const v=P.veh,pl=v&&v.t=='plane',want=new Set();
      if(lx<-.4)want.add('KeyA');if(lx>.4)want.add('KeyD');if(ly<-.4)want.add('KeyW');if(ly>.4)want.add('KeyS');
      if(mapOn){[12,13,14,15].forEach((b,i)=>bp(b)&&want.add(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][i]));
        mapS=clamp(mapS*(1+(bv(7)-bv(6))*1.6*dt),.08,2.2);
        if(ed(0))pulse('Enter');if(ed(1))pulse('KeyX');if(ed(3))pulse('KeyC');if(ed(8))pulse('KeyM');
        if(mPad){M=0;mPad=0}if(aPad){AIM=0;aPad=0}}
      else{
        if(v&&!pl){if(bp(7))want.add('KeyW');if(bp(6))want.add('KeyS')}
        if(pl){if(bp(7))want.add('ShiftLeft');if(bp(6))want.add('KeyC')}
        if(!v&&(bp(1)||bp(10)))want.add('ShiftLeft');
        if(bp(0))want.add('Space');
        [12,13,14,15].forEach((b,i)=>bp(b)&&want.add(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][i]));
        if(ed(3))pulse('KeyF');if(ed(2))pulse('KeyE');if(ed(8))pulse('KeyM');
        if(!v&&!wheelOn&&!dlgQ){if(ed(4))nextW(-1);if(ed(5))nextW(1)}
        const fire=v?(v.k=='tank'&&bp(5)):bp(7),aim=!v&&bp(6);
        if(fire!=mPad){M=fire?1:0;mPad=fire}if(aim!=aPad){AIM=aim?1:0;aPad=aim}
        if(!v&&!wheelOn&&!dlgQ&&(rx||ry)){const k=aimK>.5?(W[P.w].sc?.22:.6):1;cy-=rx*3.2*dt*k;cp=clamp(cp+ry*2.2*dt*k,-.7,1.2)}}
      setHeld(want);if(ed(9))pause()}
    else{setHeld(new Set());if(mPad){M=0;mPad=0}if(aPad){AIM=0;aPad=0}
      if(ed(12)||ed(14)||(ly<-.6&&!pb.u))focusMove(-1);if(ed(13)||ed(15)||(ly>.6&&!pb.d))focusMove(1);
      if(ed(0))press();
      if(ed(1)){if(shopOpen)closeShop();else if(shown('title')&&$('tmain').style.display=='none')$('bback').click();else if(!shown('title')&&!shown('credits'))resume()}
      if(ed(9)){if(shopOpen)closeShop();else if(!shown('credits'))resume()}}

    if(P.hp<lastHp-1&&g.vibrationActuator)g.vibrationActuator.playEffect('dual-rumble',{duration:160,strongMagnitude:.7,weakMagnitude:.4}).catch(()=>{});lastHp=P.hp;
    pb=g.buttons.map(b=>b.value>.35);pb.u=ly<-.6;pb.d=ly>.6})(lt);
})();
