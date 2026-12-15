// Same-origin asset on each site. No DOM serialization, input values, referrer URLs or keystrokes.
(() => {
  if (window.__hiraBehavior || navigator.globalPrivacyControl || navigator.doNotTrack==='1') return
  window.__hiraBehavior=true
  const paths = ["/", "/blog/", "/blog/analise-de-aceitacao-underwriting-saude-internacional/", "/blog/autorizacao-previa-internacao-seguro-saude-internacional/", "/blog/best-doctors-insurance-excelencia-em-saude-internacional-premium/", "/blog/brasileiros-vida-internacional-saude-rotina-fronteiras/", "/blog/check-up-internacional-beneficio-real-ou-marketing/", "/blog/cidadania-europeia-saude-viver-na-europa/", "/blog/cigna-seguro-saude-internacional-brasil/", "/blog/cobertura-maternidade-seguro-internacional/", "/blog/continuidade-familiar-protecao-medica-mudancas-de-vida/", "/blog/custo-invisivel-comparar-saude-apenas-pelo-preco/", "/blog/diferenca-entre-rede-direta-e-reembolso/", "/blog/documentos-apolice-saude-internacional-organizacao-familiar/", "/blog/doencas-cronicas-saude-internacional-avaliar-sem-falsas-expectativas/", "/blog/estrategia-de-saude-depende-da-sobrevivencia-de-um-cnpj/", "/blog/evacuacao-medica-repatriacao-seguro-internacional/", "/blog/ever-insurance-seguro-saude-internacional/", "/blog/familias-55-70-continuidade-saude-internacional/", "/blog/filho-25-anos-saiu-do-plano-e-agora/", "/blog/franquia-anual-seguro-saude-internacional-planejamento/", "/blog/franquia-reembolso-seguro-saude-internacional/", "/blog/geoblue-seguro-saude-internacional-americano/", "/blog/holding-familiar-saude-estrutura-patrimonial-acesso-medico/", "/blog/hospitais-de-referencia-lista-nao-conta-historia-inteira/", "/blog/liberdade-medica-saude-internacional-sem-promessas-exageradas/", "/blog/maternidade-internacional-planejamento-antes-da-gravidez/", "/blog/morar-parte-do-ano-fora-do-brasil-logica-de-saude/", "/blog/o-que-acontece-se-titular-falecer-continuidade-saude/", "/blog/o-que-e-seguro-saude-internacional-quando-faz-sentido/", "/blog/parto-nos-eua-quanto-custa-ter-filhos-no-exterior/", "/blog/plano-nacional-ou-seguro-internacional-comparando-modelos/", "/blog/pre-existencia-o-que-declarar-saude-internacional/", "/blog/quando-plano-nacional-pode-ser-melhor-escolha/", "/blog/quanto-custa-seguro-saude-internacional-cotacao/", "/blog/reajuste-plano-de-saude-sinal-para-rever-estrategia/", "/blog/rede-parceira-pagamento-direto-saude-internacional/", "/blog/reembolso-medico-internacional-documentos-prazos-limites/", "/blog/reembolso-problemas-seguro-saude/", "/blog/rh-c-level-saude-internacional-beneficio-executivo-retencao/", "/blog/saude-internacional-para-executivos-previsibilidade-beneficio/", "/blog/saude-internacional-para-medicos-autonomia-na-decisao/", "/blog/saude-mental-exterior-cobertura-teleconsulta-acompanhamento/", "/blog/saude-mental-seguro-internacional-cobertura-psicologo-psiquiatra/", "/blog/seguro-cartao-vs-saude-internacional/", "/blog/seguro-internacional-e-imposto-de-renda-posso-deduzir-no-irpf-ou-na-empresa/", "/blog/seguro-internacional-para-estudantes-e-intercambistas/", "/blog/seguro-internacional-vumi/", "/blog/seguro-saude-internacional-cidadania-europeia/", "/blog/seguro-saude-internacional-com-ou-sem-eua/", "/blog/seguro-saude-internacional-doencas-cronicas/", "/blog/seguro-saude-internacional-fora-do-brasil/", "/blog/seguro-saude-internacional-transferencia-executivos/", "/blog/seguro-viagem-cartao-credito-saude-internacional-diferencas/", "/blog/telemedicina-e-saude-digital-no-exterior-como-funciona-no-seguro-saude-internacional/", "/blog/tenho-bradesco-saude-faz-sentido-avaliar-internacional/", "/blog/tenho-sulamerica-o-que-muda-comparar-saude-internacional/", "/blog/viajar-com-remedios-de-uso-continuo-exterior/", "/inteligencia/estrategia-saude-depende-de-cnpj/", "/inteligencia/franquia-seguro-saude-internacional/", "/inteligencia/holding-familiar-e-saude/", "/inteligencia/pre-existencias-seguro-saude-internacional/", "/inteligencia/seguro-internacional-so-para-milionarios/", "/inteligencia/titular-falece-continuidade-familiar/"]
  const endpoint='https://gestao-sites-two.vercel.app/api/behavior'
  const choice='hira.ux.v1', key='hira.visit.v1'
  const container=document.createElement('div')
  container.id='hira-preferences'
  const ui=container.attachShadow({mode:'open'})
  const style=document.createElement('style')
  style.textContent=`
    :host {all:initial;display:block;font:13px/1.45 system-ui;color:#102d40;text-align:center}
    section {position:fixed;left:14px;bottom:14px;z-index:9000;width:min(360px,calc(100vw - 28px));box-sizing:border-box;padding:16px 18px;background:white;color:#102d40;border:1px solid #d4dfe5;border-radius:16px;text-align:left;box-shadow:0 8px 42px #08243a33}
    p {margin:6px 0 12px} strong {font-size:15px}
    div {display:flex;gap:10px}button {font:600 13px system-ui;flex:1;border:1px solid #315971;color:#123750;background:white;border-radius:8px;cursor:pointer;padding:10px}
    button:hover {background:#edf5f9} .pref {width:100%;border:0;text-decoration:underline;font:12px system-ui;color:#455e6b;background:#f3f6f7;border-radius:0}
    [hidden]{display:none}
    @media(max-width:550px){section{font-size:12px;bottom:9px;left:9px;width:calc(100vw - 18px);padding:12px 15px}}
  `
  const section=document.createElement('section')
  section.setAttribute('aria-label','Análise de navegação')
  section.innerHTML='<strong>Podemos analisar sua navegação?</strong><p>Com sua permissão, a Hirayama reproduz cliques, movimentos, rolagem e etapas do formulário por até 14 dias para melhorar o site. Não gravamos o que você digita. Altere sua escolha no rodapé.</p><div><button>Recusar</button><button>Permitir</button></div>'
  const pref=document.createElement('button')
  pref.className='pref';pref.textContent='Preferências de análise de navegação'
  ui.append(style,section,pref)
  document.body.append(container)
  const read=()=>{try{return localStorage.getItem(choice)}catch{return null}}
  let stop
  function configure(consent) {
    stop?.();stop=null
    section.hidden=consent==='yes'||consent==='no'
    if(consent==='yes')stop=start()
    else try{sessionStorage.removeItem(key)}catch{}
  }
  pref.onclick=()=>{section.hidden=false;section.querySelector('button').focus()}
  section.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
    const state=i?'yes':'no'
    try{localStorage.setItem(choice,state)}catch{}
    configure(state)
  })
  addEventListener('storage',e=>{if(e.key===choice)configure(read())})
  function start(){
    if(!crypto.randomUUID)return
    const controller=new AbortController()
    const on=(el,event,fn)=>el.addEventListener(event,fn,{capture:true,passive:true,signal:controller.signal})
    let sid=crypto.randomUUID(),visit,begin,seq,events=[],path,mode,formStarted,entered,lastMouse=0,lastScroll=0,lastClick=-10000,shapeAt=-10000
    try{const previous=JSON.parse(sessionStorage.getItem(key))
      if(previous && Date.now()-previous.at<1800000)sid=previous.sid
    }catch{}
    const origin=()=>{
      try{
        if(new URLSearchParams(location.search).has('utm_source'))return 'Campanha'
        const h=new URL(document.referrer).hostname
        if(h===location.hostname)return 'Interno'
        if(/(^|\.)google\.(com|com\.br)$/.test(h))return 'Google'
        if(/(^|\.)(instagram|facebook|linkedin|tiktok)\.com$/.test(h))return 'Social'
        return 'Outro site'
      }catch{return 'Direto ou desconhecido'}
    }
    const source=origin()
    function route(){
      try {const raw=decodeURI(location.pathname)
        return paths.find(p=>p.replace(/\/$/,'')===raw.replace(/\/$/,''))||''
      }catch{return ''}
    }
    function flush(){
      if(!path||!events.length||seq>=120)return
      const payload=JSON.stringify({path,visit,sid,source,seq:seq++,events})
      events=[]
      try{sessionStorage.setItem(key,JSON.stringify({sid,at:Date.now()}))}catch{}
      fetch(endpoint,{method:'POST',body:payload,credentials:'omit',keepalive:true,referrerPolicy:'no-referrer',signal:controller.signal}).catch(()=>{})
    }
    function reset(){
      flush();path=route();visit=crypto.randomUUID();begin=performance.now();seq=0;mode='inline';formStarted=false;entered=false;shapeAt=-10000
    }
    const clamp=n=>Math.max(0,Math.min(1000,Math.round(n)))
    const selector='[data-direct-quote-modal].open,[data-exit-popup].open,[data-quote-modal].open,#consultoria-lead-dialog[open],dialog[open],[role="dialog"][aria-modal="true"]:not([aria-hidden="true"])'
    const visibleModal=()=>[...document.querySelectorAll(selector)].find(el=>el.getClientRects().length&&getComputedStyle(el).visibility==='visible'&&!el.closest('[aria-hidden=true]'))
    // Geometry of visible blocks only. Values, labels, text, HTML, CSS, URL fragments and images never leave the browser.
    function shapes(){
      const result=[]
      const scope=visibleModal()||document
      for(const sel of ['input:not([type=hidden]),select,textarea','button,a.btn,[role=button]','h1,h2,h3','img','p','nav']){
        for(const el of scope.querySelectorAll(sel)){
          const r=el.getBoundingClientRect()
          if(el.closest('[aria-hidden=true],.diagnostic-choice,.folha-options,[aria-pressed],[role=radio]')||r.bottom<=0||r.top>=innerHeight||r.width<12||r.height<8||r.right<=0||r.left>=innerWidth||getComputedStyle(el).visibility==='hidden')continue
          const type=/INPUT|SELECT|TEXTAREA/.test(el.tagName)?1:el.matches('button,a,[role=button]')?2:el.matches('h1,h2,h3')?3:el.tagName==='IMG'?4:5
          result.push(type,clamp(r.x*1000/innerWidth),clamp(r.y*1000/innerHeight),clamp((r.right-Math.max(0,r.left))*1000/innerWidth),clamp((r.bottom-Math.max(0,r.top))*1000/innerHeight))
          if(result.length>=125)return result
        }
      }
      return result
    }
    function record(kind,point,field=''){
      if(!path||seq>=120||!innerWidth||!innerHeight)return
      const ms=Math.round(performance.now()-begin)
      if(ms>1800000)return
      const frame=['entry','open','back'].includes(kind)||(['scroll','click','field'].includes(kind)&&ms-shapeAt>850)
      if(frame)shapeAt=ms
      const e=[ms,kind,clamp((point?.clientX||0)*1000/innerWidth),clamp((point?.clientY||0)*1000/innerHeight),Math.max(0,Math.round(scrollY)),document.documentElement.scrollHeight,innerWidth,innerHeight,mode,field,frame?shapes():[]]
      events.push(e)
      if(events.length>=24||['ok','leave','error','close'].includes(kind))flush()
    }
    function sync(){
      if(route()!==path){reset();record('entry')}
      const modal=visibleModal()
      if(modal&&mode==='inline'){
        mode=modal.dataset.openKind==='exit'?'exit':modal.dataset.openKind==='click'||performance.now()-lastClick<1200?'click':'auto'
        formStarted=false;entered=false;record('open')
      }else if(!modal&&mode!=='inline'){
        record('close');mode='inline';entered=false;formStarted=false;record('back')
      }
    }
    const fieldOf=el=>({nome:'name',name:'name',telefone:'phone',phone:'phone',whatsapp:'phone',email:'email',empresa:'company',company:'company',servico:'service',message:'message',mensagem:'message'})[el.name?.toLowerCase()]||'other'
    function sensitive(el){
      return el.closest?.('input,textarea,select,option,label,[role=radio],[aria-pressed],.diagnostic-choice,.folha-options,[contenteditable],form button:not([type=submit])')
    }
    on(window,'hirayama:step',()=>{
      sync()
      if(!formStarted){formStarted=true;record('start')}
      record('field',null,'other')
    })
    function processField(ev,kind){
      const el=ev.target
      if(!el.matches?.('input,select,textarea')||el.type==='password'||el.closest('#hira-preferences'))return
      sync()
      const field=fieldOf(el)
      if(!formStarted&&kind==='field'){formStarted=true;record('start',null,field)}
      if(kind==='invalid'||entered!==field){entered=field;record(kind,null,field)}
    }
    reset();record('entry');sync()
    on(document,'pointermove',ev=>{
      if(sensitive(ev.target)||ev.target===container||ev.pointerType!=='mouse'||performance.now()-lastMouse<180)return
      lastMouse=performance.now();record('move',ev)
    })
    on(document,'click',ev=>{
      if(sensitive(ev.target)||ev.target===container||!ev.isTrusted)return
      lastClick=performance.now();sync();record('click',ev)
    })
    on(document,'scroll',()=>{if(performance.now()-lastScroll>160){record('scroll');lastScroll=performance.now()}})
    on(document,'scrollend',()=>record('scroll'))
    on(document,'input',ev=>processField(ev,'field'))
    on(document,'invalid',ev=>processField(ev,'invalid'))
    on(document,'submit',()=>{sync();record('attempt')})
    on(window,'hirayama:receipt',ev=>record(ev.detail==='ok'?'ok':'error'))
    on(window,'pagehide',()=>record('leave'))
    on(document,'visibilitychange',()=>{if(document.hidden)record('leave');else record('back')})
    const clock=setInterval(()=>{if(document.hidden)return;sync();if(performance.now()-begin>1800000){sid=crypto.randomUUID();reset();record('entry');sync()}},400)
    const timer=setInterval(flush,7000)
    return ()=>{controller.abort();clearInterval(clock);clearInterval(timer);events=[]}
  }
  configure(read())
})();
