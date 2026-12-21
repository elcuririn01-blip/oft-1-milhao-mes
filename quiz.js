'use strict';

const panel = document.querySelector('#quiz');
const values = [1000, 3000, 6000, 10000];
const money = n => 'R$ ' + n.toLocaleString('pt-BR');
const names = ['Lingerie', 'Vestidos', 'Camisolas', 'Alfaiataria', 'Moda longa', 'Plus size', 'Jeans', 'Fitness', 'Pijamas'];
const products = ['lingerie', 'vestido', 'camisola', 'alfaiataria', 'longos', 'plus', 'jeans', 'fitness', 'pijama'];
const photo = (id, alt, cls = '') => `<img class="photo ${cls}" src="./assets/${id}.webp" alt="${alt}">`;
const notes = (...items) => '<ul class="notes">' + items.map(item => '<li>' + item + '</li>').join('') + '</ul>';
const gallery = (ids, prices) => '<div class="gallery">' + ids.map((id, i) =>
  `<figure>${photo(products[id], '')}<figcaption>${names[id]}${prices ? '<strong>' + prices[i] + '</strong>' : ''}</figcaption></figure>`).join('') + '</div>';
const collage = (...ids) => `<div class="collage n${ids.length}">${ids.map(id => photo(id,'')).join('')}</div>`;
const comparison = () => '<div class="comparison">' +
  [['30,00','9,99'],['50,00','18,90'],['35,00','14,90']].map(([a,b], i) =>
    `<div class="line">${photo(products[i], '')}<div><h2>${names[i]}</h2><div class="prices"><div>Fornecedor<b>R$ ${a}</b></div><div>Fábrica<b>R$ ${b}</b></div></div></div></div>`
  ).join('') + '</div><small>Preços ilustrativos, sem frete.</small>';
const cover = () => '<figure class="before-after"><div>' + photo('abertura','A mesma revendedora compara quanto custa um vestido em dois lugares diferentes.') +
  '<span class="tag high"><i>R$</i>30</span><span class="tag low"><i>R$</i>15</span></div><figcaption>Exemplo de preços por peça</figcaption></figure>';
const bonusNames = ['Consultoria pelo WhatsApp','Vitrine de tendências','Álbum de fotos para divulgar','Guia de 10 peças para revender','Grupo de ofertas das fábricas'];
const looks = [
  [1,'Vestido floral','Você prefere esse vestido floral ou uma versão lisa?'],
  [6,'Jeans','Você prefere jeans de cintura alta ou média?'],
  [7,'Fitness','Qual cor você usaria nesse conjunto? Rosa ou preto?']
];
const picks = [
  [1,'Vestido floral','Confira se o vestido tem forro e peça a medida do busto.'],
  [6,'Calça jeans','Peça as medidas de cintura e quadril de cada número.'],
  [5,'Short de cintura alta','Confira a medida do gancho e se o cós tem elástico.'],
  [3,'Blazer','Pergunte se dá para levar o blazer separado da calça.'],
  [4,'Vestido longo','Peça o comprimento da peça do ombro até a barra.'],
  [7,'Conjunto fitness','Confira se a legging fica transparente quando estica.'],
  [8,'Pijama curto','Pergunte se a malha encolhe na primeira lavagem.'],
  [2,'Camisola','Confira se as alças têm regulagem e peça a tabela de medidas.'],
  [0,'Conjunto de lingerie','Veja se dá para combinar tamanhos diferentes de sutiã e calcinha.'],
  [3,'Calça de alfaiataria','Pergunte se o tecido tem elastano e peça a medida da barra.']
];
const picker = (items,type) => '<div class="pick '+type+'">'+items.map(([id,name],i)=>
  `<button type="button" data-pick="${i}" aria-pressed="${i===0}">${photo(products[id],'')}<span>${name}</span></button>`).join('')+'</div>'+
  `<p class="tip" aria-live="polite">${items[0].at(-1)}</p>`;
const bonus = (title, intro, body, cta) => ({label:'E você ainda recebe',title,intro,body,cta});
function scenario(answers) {
  const target = values[answers.goal];
  const over = answers.goal === 3;
  const units = Math.ceil(target / 25) + (over ? 1 : 0);
  const amount = (over ? 'mais de ' : '') + money(target);
  return {
    title: `E se sobrassem <strong>${amount}</strong> por mês com a revenda de roupas?`,
    intro: 'Se cada peça deixar <b>R$ 25 de lucro</b> depois de todos os custos, a conta fica assim 👇🏽',
    body: collage('separando','contas') +
      `<div class="result"><b>${units} peças × R$ 25</b><strong>${money(units * 25)} por mês</strong></div><small>Simulação para a sua meta. Os resultados podem variar.</small>`,
    cta: 'Quero chegar nessa meta 🙏🏽'
  };
}

const steps = [
  {
    kind: 'cover',
    title: 'Conheça as <em>fábricas que<br> abastecem o Brás</em>',
    body: cover(),
    cta: '🟢 Ver as fábricas 🟢'
  },
  {
    key: 'profile', kind: 'profile',
    title: '<em>Você já vende roupas?</em>',
    choices: ['Já vendo, sim ✅', 'Quero começar 🙏🏽']
  },
  {
    key: 'source', kind: 'source', label: 'Você sabia que...',
    title: 'Tem fornecedor que compra da fábrica, <em>coloca a margem dele</em> e vende a peça <em>mais cara</em> pra você?',
    body: photo('ilustra','Da fábrica para o fornecedor e depois para você.'),
    choices: ['✅ Já sabia', '🚫 Não sabia']
  },
  {
    title: 'Olha a diferença de preço entre <span class="red">fornecedor</span> e <strong>fábrica</strong> 👇🏽',
    body: comparison(), cta: 'Continuar'
  },
  a => ({
    title: a.profile === 0 ? 'Já se sentiu assim por <em>pagar caro nas peças</em> que revende? 👇🏽' : 'É assim que muita gente se sente quando <em>não sabe onde comprar</em> pra revender 👇🏽',
    body: '<div class="concerns">' + photo('receio','Mulher preocupada ao conferir as peças') +
      '<span>E se eu não vender? 😟</span><span>Será que vale a pena?</span><span>Onde acho roupa boa?</span><span>Tenho medo de perder dinheiro.</span></div>',
    cta: 'Continuar'
  }),
  {
    title: 'Agora olha o que muda quando você compra <strong>direto da fábrica</strong> 👇🏽',
    body: '<div class="orders">' + ['pedido','blusas'].map((id,i) =>
      `<figure>${photo(id,'Caixa de roupas recebida em casa')}<figcaption>${i ? 'Direto da fábrica':'Com fornecedor'}</figcaption><b>${i?'10 peças a R$ 15':'5 peças a R$ 30'}</b></figure>`).join('') + '</div>' +
      '<p>Com os mesmos <b>R$ 150</b>, você levaria <strong>o dobro de peças</strong> pra revender.</p><small>Exemplo ilustrativo, sem frete.</small>',
    cta: 'Também quero comprar assim 🙏🏽'
  },
  {
    title: '<strong>Veja as vantagens</strong> de comprar roupas direto da fábrica 👇🏽',
    body: photo('separando','Revendedora separando peças de moda íntima em casa') +
      notes('Negocie o preço direto com quem produz','Consulte opções de compra com CPF','Compare o frete sem sair de casa','Confira se dá para pedir poucas peças'),
    cta: 'Amei! Também quero 😍'
  },
  {
    title: 'Olha só as peças que você pode encontrar <strong>nas confecções</strong> 👇🏽',
    body: gallery([0,1,2],['R$ 9,99','R$ 18,90','R$ 14,90']) + '<small>Modelos e preços ilustrativos.</small>' +
      notes('Moda íntima, vestidos e muito mais','Catálogos para escolher pelo celular','Contato direto para pedir um orçamento'),
    cta: 'Que lindas! Quero ver mais 😍'
  },
  {
    key: 'goal', kind: 'goal', title: 'Quanto você gostaria<br>de ganhar por mês? 💰',
    choices: ['R$ 1.000','R$ 3.000','R$ 6.000','Mais de R$ 10.000']
  },
  scenario,
  a=>({
    label: 'Você acredita que...',
    title: 'Pagando menos direto na fábrica, dá pra <em>lucrar mais com a mesma peça?</em>',
    body: photo('lojista','Lojista com um vestido em sua loja') +
      (a.source===1 ? '<p>Se o custo cai de R$ 30 para R$ 15 e o preço de venda continua igual, <strong>sobram R$ 15 a mais</strong> antes das outras despesas.</p>':''),
    cta: 'Com certeza 😍'
  }),
  a => ({
    title: 'Prazer, eu sou a<br><em>Renata!</em>',
    intro: a.profile === 0 ? 'Vou te mostrar como <b>comprar direto da fábrica</b> e aumentar sua margem sem subir o preço pra cliente.' : 'Vou te mostrar como <b>comprar direto da fábrica</b> pra sobrar mais dinheiro pra você em cada venda.',
    body: photo('apresentadora','Renata, guia virtual do Direto da Confecção','apresentadora') +
      '<p class="byline">Guia virtual do Direto da Confecção</p><p>Se você pagar R$ 15 em vez de R$ 30 no vestido, <strong>sobram R$ 15 a mais por venda</strong> com o mesmo preço de revenda e as mesmas despesas.</p>',
    cta: 'Quero encontrar as fábricas 🤩'
  }),
  {
    label: 'Veja o que separei pra você',
    title: 'Você recebe a <em>Lista Direto da Confecção</em>',
    intro: 'E se os mesmos R$ 150 comprassem <b>10 vestidos em vez de 5?</b>',
    body: '<div class="factory">'+collage('oficina','expedicao','lote')+'<b>Lista Direto da Confecção</b></div>'+
      '<div class="budget"><span>Com R$ 150</span><b>5 peças a R$ 30</b><strong>10 peças a R$ 15</strong></div><small>Exemplo de compra sem frete.</small>'+
      notes('Escolha a categoria que suas clientes procuram.','Peça o catálogo direto à fábrica pelo WhatsApp.','Compare o frete e o pedido mínimo antes de fechar.'),
    cta: 'Quero essa lista ✅'
  },
  {
    label: 'Por dentro da lista',
    title: 'Fábricas de roupas para <em>vários estilos</em>',
    body: collage('expedicao','pedido','blusas') + '<h2>Olha quantas opções pra <em>escolher e revender</em> 👇🏽</h2>' + gallery([3,4,5,6,7,8]),
    cta: 'Uau, quanta opção! 😍'
  },
  bonus('Sua consultora no <em>WhatsApp</em>', 'Diga quanto pode investir. Ela te ajuda a <b>escolher a fábrica e as peças</b> sem estourar seu orçamento.',
    photo('consultora','Consultora ao celular com peças de roupa na mesa') +
    '<div class="chat"><b>Exemplo de conversa</b><p>Tenho R$ 200. Dá pra pedir 10 vestidos de R$ 18?</p><p>Com R$ 30 de frete, dá R$ 210. Se a fábrica aceitar 9 vestidos, fica <b>R$ 192 com o frete.</b> Quer que eu te ajude a conferir o pedido mínimo?</p></div>',
    'Quero essa ajuda 🤗'),
  bonus('Vitrine de <em>tendências</em>', 'Descubra quais looks suas clientes querem usar <b>antes de gastar com estoque.</b>',
    photo('amigas','Três mulheres comparando modelos no celular')+'<h2>Qual look você colocaria no seu Status?</h2><p class="hint">Toque na foto pra ver uma pergunta pronta.</p>'+picker(looks,'poll'),
    'Gostei! Qual é o próximo bônus? 🥳'),
  bonus('Álbum de fotos prontas <em>pra divulgar</em>', 'Escolha a foto, coloque seu preço e mande no <b>WhatsApp das suas clientes</b>.',
    photo('fotografando','Foto de um vestido sendo preparada para divulgação') + gallery([1,5,7]),
    'Amei! O que mais vem junto?'),
  bonus('Guia de <em>10 peças pra revender</em>', 'Em dúvida sobre o que comprar? Escolha uma peça e veja <b>o que perguntar à fábrica</b> antes de fechar o pedido.',
    picker(picks,'catalog')+'<p>Comece pelas peças que suas clientes já pediram. Assim fica mais fácil decidir quais tamanhos levar.</p>',
    'Quero ver o próximo bônus 😍'),
  bonus('Grupo de <em>ofertas das fábricas</em>', 'Acompanhe as promoções e confira o preço por peça antes de fechar seu pedido.',
    collage('mensagens','expedicao') + '<p>Compare o valor do lote, o frete e a quantidade mínima no mesmo lugar.</p>',
    'Quero ver como funciona 🙏🏽'),
  {kind: 'vsl', title: 'Assista à apresentação'}
];

const safety = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const profileFor = answers => oferta.perfis[answers.profile ?? 1];
function checkoutLink(answers) {
  const address = profileFor(answers).checkout;
  if (!address || [oferta.pix,oferta.parcela].some(x=>String(x).includes('XX'))) return '';
  try {
    const dest = new URL(address);
    if (dest.protocol !== 'https:') return '';
    for (const [key,value] of new URLSearchParams(location.search)) {
      if (/^(utm_(source|medium|campaign|term|content|id)|src|sck)$/.test(key)) dest.searchParams.set(key,value);
    }
    return dest.href;
  } catch {return '';}
}
const price = () => `<div class="price"><div>${oferta.parcelas}x de <b>R$ ${safety(oferta.parcela)}</b></div><span>ou R$ ${safety(oferta.pix)} no Pix</span></div>`;
const faq = [
  ['Como recebo a lista?',oferta.entrega + '.'],
  ['E se eu mudar de ideia?',`A proposta inclui ${oferta.garantiaDias} dias de garantia. O pedido de reembolso pode ser feito pelo canal de suporte informado na compra.`],
  ['Que tipo de roupa vou encontrar?', 'A seleção inclui moda íntima, vestidos, alfaiataria, jeans, moda fitness, plus size e pijamas. Os modelos disponíveis variam por coleção.'],
  ['As fábricas enviam para minha cidade?', 'Informe seu CEP à confecção para confirmar as opções de entrega e o prazo.'],
  ['O frete está incluído?', 'Cada fábrica define o valor do envio. Pergunte se há kits ou quantidades com frete grátis.'],
  ['Preciso de CNPJ ou de um pedido mínimo?', 'Depende da fábrica. Antes de pedir, confirme se ela vende para CPF e se aceita peças avulsas ou exige um lote.']
];
function checkoutPreview(answers) {
  return `<dialog aria-labelledby="titulo-pedido"><form method="dialog">
    <span class="label">Prévia do checkout</span>
    <h2 id="titulo-pedido">${safety(oferta.nome)}</h2>
    <p>${profileFor(answers).nome} · Lista e cinco bônus</p>${price()}
    <fieldset><legend>Adicionais opcionais</legend>${oferta.adicionais.map(item => `<label><input type="checkbox"><span>${safety(item.nome)}</span><b>R$ ${safety(item.preco)}</b></label>`).join('')}</fieldset>
    <p class="notice">Simulação sem cobrança. O checkout ainda não está conectado.</p>
    <button class="cta" type="submit">Voltar à oferta</button>
  </form></dialog>`;
}
function sales(answers) {
  const link = checkoutLink(answers);
  const buy = (stripe=true) => `<div class="purchase">
    <button type="button" data-buy class="cta">Quero minha lista de fábricas ✅</button>
    ${stripe?`<p>${oferta.garantiaDias} dias de garantia · Acesso pelo WhatsApp</p>`:''}</div>`;
  const catalog = `<div class="kit" aria-label="Prévia da lista e do catálogo digital">
    <div class="guide">${photo('oficina','')}<b>Lista Direto<br>da Confecção</b><span>Guia de fábricas</span></div>
    <div class="phone"><b>Escolha o modelo</b>${gallery([1,3,4,5,6,7])}</div>
  </div>`;
  return `<article id="oferta" class="sale" aria-label="Oferta da lista">
    ${link?'':'<div class="draft">Prévia da oferta · Sem cobrança</div>'}
    ${buy()}
    ${catalog}${price()}${buy()}
    <div class="label">Recapitulando</div>
    <h2>Veja tudo o que <em>vem junto</em> 👇🏽</h2>
    ${notes(oferta.nome,...bonusNames)}
    ${buy(false)}
    <h2>Quanto você paga hoje <em>por um vestido?</em></h2>
    ${cover()}
    <p>Se você revender a peça por <b>R$ 50</b>, veja a diferença antes de descontar o frete e as outras despesas.</p>
    <div class="versus"><p>Comprando a R$ 30<b>Sobram R$ 20</b></p><p>Comprando a R$ 15<b>Sobram R$ 35</b></p></div>
    ${price()}${buy()}
    <h2>${answers.profile === 0 ? 'Hora de repor o estoque?' : 'Como montar seu primeiro pedido?'}</h2>
    ${collage('blusas','lote')}
    <p>Escolha uma categoria, peça o catálogo e compare quanto cada peça vai custar já com o frete. <strong>Faça o pedido direto com a confecção.</strong></p>
    ${buy(false)}
    <div class="guarantee"><b>${oferta.garantiaDias} dias</b><h2>Para conhecer a lista com calma</h2>
    <p>Confira os contatos e os materiais. Se a lista não servir para você, solicite o reembolso dentro do prazo da garantia.</p></div>
    ${price()}${buy()}
    <h2 id="expert">Conheça a <em>Renata</em> 🩷</h2>
    ${photo('guia-oferta','Apresentadora do Direto da Confecção com colete branco','apresentadora')}
    <p>Sou sua guia no <b>Direto da Confecção</b>. Vou te mostrar como usar a lista para encontrar quem fabrica as peças que você quer revender.</p>
    <p>Minha dica para ${answers.profile === 0 ? 'repor o estoque' : 'o primeiro pedido'} é pedir a cotação do mesmo modelo a duas fábricas. Some o frete e divida pelo número de peças. Assim você compara <strong>quanto cada peça vai custar de verdade.</strong></p>
    ${buy(false)}
    <h2>O que perguntar <em>pelo WhatsApp?</em></h2>
    <div class="chat"><b>Mensagens para você usar</b><p>Oi! Estou montando um pedido de vestidos. Posso misturar cores e tamanhos?</p><p>Se eu levar dez peças, quanto fica cada uma com o frete para o meu CEP?</p></div>
    ${buy(false)}
    <h2>Perguntas frequentes</h2>
    <div class="faq">${faq.map(([q,a])=>`<details><summary>${safety(q)}</summary><p>${safety(a)}</p></details>`).join('')}</div>
    ${price()}${buy()}
    <footer>Direto da Confecção · Imagens e exemplos ilustrativos${oferta.email?'<br>'+safety(oferta.email):''}</footer>
    ${link?'':checkoutPreview(answers)}
  </article>`;
}
const saleAnchor = () => ['#oferta', '#expert'].includes(location.hash) ? location.hash : null;
const watchKey = 'direto-da-confeccao:renata-v3';
let watched = 0, completed = false;
try {
  const saved = sessionStorage.getItem(watchKey);
  completed = saved === 'ended';
  if (Number.isFinite(Number(saved))) watched = Math.max(0, Number(saved));
} catch {} // A reprodução também funciona com armazenamento bloqueado.
function saveWatch() {
  try { sessionStorage.setItem(watchKey, completed ? 'ended' : String(watched)); } catch {}
}
function drawVideo(answers) {
  document.title='Lista Direto da Confecção | Apresentação';
  const anchor = saleAnchor();
  // Permite revisar a oferta sem registrar a VSL como concluída apenas na simulação.
  const draft = oferta.perfis.every(profile => !profile.checkout);
  if (anchor && (completed || draft)) {
    document.title = 'Lista Direto da Confecção | Oferta';
    panel.innerHTML = sales(answers);
    panel.querySelector(anchor)?.scrollIntoView();
    return;
  }
  if (anchor) history.replaceState({quiz:state}, '', '#tela-' + steps.length);
  panel.innerHTML = `<section class="presentation">
    <div class="quiz-meter" role="progressbar" aria-label="Progresso do quiz" aria-valuenow="0">
      <span>Progresso do quiz</span><strong>0%</strong>
      <div><i></i></div>
    </div>
    <h1 tabindex="-1">Como comprar <em>direto da confecção</em></h1>
    <div class="player" data-mode="preview" role="group" aria-label="Apresentação de Renata">
      <video class="feature" playsinline preload="metadata" poster="./assets/vsl-poster.jpg"
        src="./assets/renata-v3.mp4" aria-label="Como comprar direto da confecção"></video>
      <video class="teaser" muted loop playsinline aria-hidden="true"
        src="./assets/previa-renata.mp4" poster="./assets/vsl-poster.jpg"></video>
      <button type="button" class="surface" aria-label="Assistir com som">
        <span class="invitation">
          <span class="sound-disc">
            <svg class="listen" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12h5l7-6v20l-7-6H4Z" fill="currentColor" stroke="none"/><path d="M20 11q5 5 0 10M24 7q9 9 0 18"/></svg>
            <svg class="triangle" viewBox="0 0 32 32" aria-hidden="true"><path d="M10 5 27 16 10 27Z" fill="currentColor"/></svg>
          </span>
          <span class="prompt">Toque para ouvir</span>
          <span class="subprompt">Assistir desde o início</span>
        </span>
      </button>
      <button type="button" class="restart">Ver desde o início</button>
      <div class="transport">
        <button type="button" class="toggle" aria-label="Pausar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M17 5v14" stroke-width="4"/></svg></button>
        <button type="button" class="volume" aria-label="Silenciar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="waves" d="M16 9q3 3 0 6M19 5q7 7 0 14"/><path class="cross" d="m16 10 5 5m0-5-5 5"/></svg>
        </button>
        <button type="button" class="expand" aria-label="Tela cheia"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg></button>
      </div>
      <div class="watch-track" role="progressbar" aria-label="Reprodução" aria-valuenow="0"><div></div></div>
    </div>
    <p id="aviso-video" role="status"></p>
    <div id="continuacao"></div></section>`;
  const player = panel.querySelector('.player');
  const video = player.querySelector('.feature');
  const teaser = player.querySelector('.teaser');
  const surface = player.querySelector('.surface');
  const restart = player.querySelector('.restart');
  const volume = player.querySelector('.volume');
  const expand = player.querySelector('.expand');
  const track = player.querySelector('.watch-track');
  const meter = panel.querySelector('.quiz-meter');
  const meterValue = meter.querySelector('strong');
  const notice = panel.querySelector('#aviso-video');
  const next = panel.querySelector('#continuacao');
  let started = false, hideControls, restartRequested = false;
  function mode(value, label, detail = '') {
    player.dataset.mode = value;
    surface.setAttribute('aria-label',label);
    player.querySelector('.prompt').textContent = label;
    player.querySelector('.subprompt').textContent = detail;
  }
  function showControls() {
    player.classList.add('active');
    clearTimeout(hideControls);
    hideControls = setTimeout(() => player.classList.remove('active'), 2300);
  }
  if (completed) mode('ended','Assistir novamente');
  else if (watched > 0) mode('resume','Retomar com som','Continue de onde parou');
  else if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    teaser.muted = true;
    teaser.play().catch(() => { teaser.hidden = true; });
  } else teaser.hidden = true;
  function play(fromStart = false) {
    if (fromStart) restartRequested = true;
    if (video.error) video.load();
    if (!started) {
      teaser.pause();
      teaser.hidden = true;
      video.muted = false;
      started = true;
    }
    if (fromStart || video.ended || completed && player.dataset.mode === 'ended') video.currentTime = 0;
    mode('loading','Carregando…');
    video.play().catch(() => {
      if (video.paused && player.isConnected) mode('paused','Tentar novamente');
    });
  }
  surface.onclick = () => {
    if (video.paused || video.ended) play();
    else video.pause();
  };
  restart.onclick = () => play(true);
  player.querySelector('.toggle').onclick = () => video.pause();
  player.addEventListener('pointermove', showControls);
  player.addEventListener('focusin', showControls);
  volume.onclick = () => { video.muted = !video.muted; showControls(); };
  video.onvolumechange = () => {
    volume.classList.toggle('muted',video.muted);
    volume.setAttribute('aria-label',video.muted ? 'Ativar som' : 'Silenciar');
  };
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (player.requestFullscreen && document.fullscreenEnabled) await player.requestFullscreen();
      else player.classList.toggle('immersive');
    } catch { player.classList.toggle('immersive'); }
    expand.setAttribute('aria-label', document.fullscreenElement || player.classList.contains('immersive') ? 'Sair da tela cheia' : 'Tela cheia');
    showControls();
  };
  player.onkeydown = event => {
    if (event.key === 'Escape') player.classList.remove('immersive');
  };
  video.onplaying = () => { mode('playing','Pausar vídeo'); showControls(); };
  video.onwaiting = () => { if (started && !video.paused) mode('loading','Carregando…'); };
  video.onpause = () => {
    if (started && !video.ended) mode('paused','Continuar assistindo');
  };
  function updateCounter() {
    if (!Number.isFinite(video.duration) || !video.duration) return;
    const done = video.ended || (completed && !started);
    const fraction = done ? 1 : video.currentTime / video.duration;
    const percent = done ? 100 : Math.min(99, Math.floor(100 * fraction));
    // A curva visual é independente dos intervalos assistidos e da liberação.
    const elapsed = video.currentTime;
    const fill = done || video.duration <= 10 ? fraction
      : elapsed <= 10 ? .8 * (elapsed / 10)
      : .8 + .2 * ((elapsed - 10) / (video.duration - 10));
    const quizPercent = done ? 100 : Math.min(99, Math.floor(fill * 100));
    meter.parentElement.style.setProperty('--watch-fill',fill);
    meterValue.textContent = quizPercent + '%';
    meter.setAttribute('aria-valuenow',quizPercent);
    track.setAttribute('aria-valuenow',percent);
  }
  video.ontimeupdate = updateCounter;
  function unlock() {
    notice.hidden = true;
    next.innerHTML = '<button type="button" class="cta">QUERO ACESSAR AGORA</button>';
    next.querySelector('button').onclick = () => {
      if (!completed) return;
      video.pause();
      history.pushState({quiz:state}, '', '#oferta');
      render(false);
      panel.querySelector('[data-buy]')?.focus({preventScroll:true});
    };
  }
  if (completed) unlock();
  // Só os intervalos reproduzidos em sequência contam, inclusive após retroceder.
  function progress() {
    if (completed || !video.isConnected) return;
    const played = video.played;
    const before = watched;
    for (let i = 0; i < played.length; i++) {
      if (played.start(i) > watched + .05) break;
      watched = Math.max(watched, played.end(i));
    }
    if (Math.floor(before) !== Math.floor(watched)) saveWatch();
  }
  video.addEventListener('loadedmetadata', () => {
    if (!restartRequested && !completed && watched > 0 && Number.isFinite(video.duration)) {
      watched = Math.min(watched, Math.max(0, video.duration - .3));
      video.currentTime = Math.max(0, watched - .25);
    }
    updateCounter();
  });
  video.addEventListener('timeupdate', progress);
  video.addEventListener('pause', progress);
  video.addEventListener('seeking', () => {
    progress();
    if (!completed && video.currentTime > watched + .05) video.currentTime = watched;
  });
  video.addEventListener('ended', () => {
    if (!video.isConnected || !video.ended) return;
    if (document.fullscreenElement === player) document.exitFullscreen().catch(()=>{});
    player.classList.remove('immersive');
    mode('ended','Assistir novamente');
    updateCounter();
    if (completed) return;
    progress();
    if (!(watched >= video.duration - .08)) {
      mode('paused','Continuar assistindo');
      video.currentTime = Math.max(0,watched - .25);
      notice.textContent = 'Continue do ponto em que parou para liberar a oferta.';
      return;
    }
    completed = true;
    saveWatch();
    unlock();
  });
  video.addEventListener('error', () => {
    notice.innerHTML = 'Não foi possível carregar o vídeo. <button type="button">Tentar novamente</button>';
    notice.querySelector('button').onclick = () => {
      notice.textContent = '';
      video.load();
    };
  });
  window.scrollTo(0,0);
}

let state = {index: 0, answers: {}};
let timer;
let busy = false;
function render(focus = true) {
  clearTimeout(timer);
  busy = false;
  const current = steps[state.index];
  const page = typeof current === 'function' ? current(state.answers) : current;
  const kind = page.kind || 'info';
  panel.className = kind;
  if (kind === 'vsl') {
    drawVideo(state.answers);
    if (focus) panel.querySelector('h1')?.focus({preventScroll:true});
    return;
  }
  const buttons = page.choices ? '<div class="choices">' + page.choices.map((label, i) =>
    `<button type="button" class="choice" data-index="${i}" aria-pressed="${state.answers[page.key] === i}"><span></span>${label}</button>`).join('') + '</div>' :
    page.cta ? '<div class="action"><button type="button" class="cta">' + page.cta + '</button></div>' : '';
  panel.innerHTML = '<section>' + (page.label ? '<div class="label">' + page.label + '</div>' : '') +
    '<h1 tabindex="-1">' + page.title + '</h1>' +
    (page.intro ? '<p>' + page.intro + '</p>' : '') + (page.body || '') + buttons + '</section>';
  if (focus) panel.querySelector('h1').focus({preventScroll:true});
  window.scrollTo(0,0);
  document.title = panel.querySelector('h1').innerText.replace(/\s+/g,' ') + ' | Direto da Confecção';
}
function record(replace) {
  const method = replace ? 'replaceState':'pushState';
  if (/^#tela-\d+$/.test(location.hash)) history[method]({quiz:state}, '', '#tela-' + (state.index + 1));
  else history[method]({quiz:state}, '');
}
panel.addEventListener('click', event => {
  const button = event.target.closest('button');
  if(button?.hasAttribute('data-pick')){
    const group=button.closest('.pick');
    const items=group.classList.contains('poll')?looks:picks;
    group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    group.nextElementSibling.textContent=items[Number(button.dataset.pick)].at(-1);
    return;
  }
  if (button?.hasAttribute('data-buy')) {
    const url = checkoutLink(state.answers);
    if (url) location.assign(url);
    else panel.querySelector('dialog').showModal();
    return;
  }
  if (!button || busy || state.index >= steps.length - 1) return;
  busy = true;
  const key = steps[state.index].key;
  if (key) {
    state.answers[key] = Number(button.dataset.index);
    panel.querySelectorAll('.choice').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    record(true);
  }
  timer = setTimeout(() => {
    state = {index:state.index + 1, answers:{...state.answers}};
    record(false);
    render();
  }, key ? 180 : 60);
});
window.addEventListener('popstate', event => {
  if (event.state?.quiz) {state = event.state.quiz; render();}
});
const direct = () => {
  const match = /^#tela-(\d+)$/.exec(location.hash);
  const index = saleAnchor() ? steps.length - 1 : match ? Number(match[1])-1 : -1;
  if (!steps[index]) return null;
  const profile = new URLSearchParams(location.search).get('perfil') === 'revenda' ? 0 : 1;
  return {index,answers:{profile,source:1,goal:1}};
};
if (history.state?.quiz && steps[history.state.quiz.index]) state=history.state.quiz;
else {state=direct() || state;record(true);}
window.addEventListener('hashchange',()=>{
  if (history.state?.quiz) return;
  state=direct() || {index:0,answers:{}};
  record(true);
  render();
});
history.scrollRestoration = 'manual';
render(false);
