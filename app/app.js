(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    main = $('#screen'),
    modal = $('dialog');
  const icons = {
    inicio: 'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
    fabricas: 'M3 21V4h4l1 10 6-5v5l7-5v12H3Zm4-4v1m5-1v1m5-1v1',
    vitrine: 'M5 8h14l2 13H3L5 8Zm4 1V6a3 3 0 0 1 6 0v3',
    contas:
      'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 6h8M8 11h.3m3.7 0h.3m3.7 0h.3M8 15h.3m3.7 0h.3m3.7 0v3M8 18h.3m3.7 0h.3',
    salvas: 'M12 21 3.5 12.5C-2 6 6 0 12 6.5 18 0 26 6 20.5 12.5Z',
    guia: 'M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14',
    album: 'M3 3h18v18H3zM3 17l5-5 4 4 4-5 5 5M9 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
    consultoria: 'M3 12a9 9 0 1 1 5 8l-6 2 2-6a9 9 0 0 1-1-4M8 10h8m-8 4h5',
    grupos: 'M2 3h9l11 11-8 8L2 10V3Zm5 4h.01M14 4l6 6',
    search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    back: 'M20 12H4m7-7-7 7 7 7',
    close: 'M5 5l14 14M5 19 19 5',
    external: 'M13 4h7v7m0-7L9 15M9 5H4v15h15v-5',
    down: 'M12 3v13m-6-6 6 6 6-6M3 17v4h18v-4',
    copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
  };
  const icon = (k) =>
    '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    icons[k] +
    '"/></svg>';
  const nav = {
    inicio: 'Início',
    fabricas: 'Fábricas',
    vitrine: 'Vitrine',
    contas: 'Comparar',
    salvas: 'Salvas',
  };
  const hasAdvisor = /^55\d{10,11}$/.test(canais.consultora);
  $('#help').hidden = !hasAdvisor;
  const shortcuts = {
    vitrine: 'Tendências',
    album: 'Álbum',
    guia: '10 peças',
    grupos: 'Ofertas',
    consultoria: hasAdvisor ? 'Consultoria' : 'Orçamento',
  };
  const esc = (t) =>
    String(t)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;');
  const norm = (t) =>
    t
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const rs = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
    tags = [...new Set(fabricas.flatMap((f) => f.tags))].sort();
  const read = (key, def) => {
    try {
      return JSON.parse(localStorage.getItem('dc-' + key)) ?? def;
    } catch {
      return def;
    }
  };
  const write = (k, v) => {
    try {
      localStorage.setItem('dc-' + k, JSON.stringify(v));
    } catch {
      toast('Não foi possível salvar neste navegador.');
    }
  };
  let saved = read('salvas', []),
    filters = {
      q: '',
      cat: '',
      min: '',
      cpf: false,
      uf: '',
      price: '',
      maker: false,
      whatsapp: false,
      direct: false,
    },
    suggestion = '',
    timer,
    screenName,
    selection = 0,
    custom = '',
    budget = read('pedido', [200, 18, 30, 1, 10]),
    quotes = read('cotacoes', [
      [10, 18, 30, 35],
      [10, 20, 5, 35],
    ]);
  const get = (id) => fabricas.find((f) => f.id === id);
  const external = (url, label, cls = 'btn') =>
    '<a target="_blank" rel="noopener noreferrer" class="' +
    cls +
    '" href="' +
    esc(url) +
    '">' +
    label +
    icon('external') +
    '</a>';
  const top = (title, copy) =>
    '<div class="pageTop"><a class="back" href="#inicio">' +
    icon('back') +
    'Início</a><h1>' +
    title +
    '</h1><p>' +
    copy +
    '</p></div>';
  function toast(msg) {
    let t = $('#toast');
    (modal.open ? $('#body') : document.body).append(t);
    t.textContent = msg;
    clearTimeout(timer);
    timer = setTimeout(() => (t.textContent = ''), 2700);
  }
  function popup(title, content) {
    document.body.append($('#toast'));
    $('#toast').textContent = '';
    $('#body').innerHTML =
      '<button class="close" aria-label="Fechar" data-close>' +
      icon('close') +
      '</button><h2>' +
      title +
      '</h2>' +
      content;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
  }
  modal.onclose = () => {
    document.body.append($('#toast'));
    $('#toast').textContent = '';
    if (custom) URL.revokeObjectURL(custom);
    custom = '';
  };
  modal.onclick = (e) => {
    if (e.target === modal) modal.close();
  };
  const detail = (a, b) => '<div class="row detail"><span>' + a + '</span><b>' + b + '</b></div>';
  const minText = (f) =>
    f.id === '8.0'
      ? '6 CNPJ ou 12 CPF'
      : (f.min ? f.min + (f.min === 1 ? ' peça' : ' peças') : '') +
          (f.cost ? (f.min ? ' ou ' : '') + rs(f.cost) : '') || 'Consultar';
  const caution =
    '<p class="notice">Preços de referência sem frete. Dados de sites comerciais e guias de atacado consultados em 21/12/2026. Cada marca responde pelo próprio atendimento. Confirme o CNPJ, o destinatário do Pix, o estoque e o frete antes de pagar. Não testamos pedidos nem a qualidade das peças.</p>';
  const fav = (f) =>
    '<button class="fav ' +
    (saved.includes(f.id) ? 'on' : '') +
    '" data-save="' +
    f.id +
    '" aria-pressed="' +
    saved.includes(f.id) +
    '" aria-label="Salvar ' +
    f.name +
    '">' +
    icon('salvas') +
    '</button>';
  function band(f) {
    return f.high === f.low
      ? rs(f.low)
      : f.high
        ? rs(f.low) + ' a ' + rs(f.high)
        : 'A partir de ' + rs(f.low);
  }
  function cards(list) {
    return (
      '<div class="grid">' +
      (list
        .map(
          (f, i) =>
            '<article class="card" style="--idx:' +
            Math.min(5, i) +
            '">' +
            fav(f) +
            '<div class="info"><span class="mon" style="--tint:' +
            ['#fae4e6', '#e3ebf3', '#ece7d9', '#e2ede5', '#f8e7d5'][fabricas.indexOf(f) % 5] +
            '">' +
            f.name
              .split(' ')
              .map((x) => x[0])
              .join('')
              .slice(0, 2)
              .toUpperCase() +
            '</span><div><h3>' +
            f.name +
            '</h3><p>' +
            f.place +
            '</p></div></div><div class="kind">' +
            f.tags.join(' · ') +
            (f.cpf ? ' · <b>Aceita CPF</b>' : '') +
            '</div><div class="range">' +
            (f.low
              ? '<b>' + band(f) + '</b>' + (f.id === 'direto-8' ? ' por peça no kit' : '')
              : 'Preço sob consulta') +
            '</div>' +
            (f.maker
              ? '<div class="origin">' +
                (f.via
                  ? 'Fabricante na feira · WhatsApp via formulário'
                  : 'Fabricação própria informada · WhatsApp direto') +
                '</div>'
              : '') +
            '<div class="row"><span>Mínimo <b>' +
            minText(f) +
            '</b></span><button aria-label="Ver ' +
            f.name +
            '" class="link" data-fab="' +
            f.id +
            '">Ver ficha ' +
            icon('arrow') +
            '</button></div></article>',
        )
        .join('') ||
        '<div class="empty"><h3>Nenhum contato nesta seleção</h3><button class="btn alt" data-reset>Ver todos os contatos</button></div>') +
      '</div>'
    );
  }
  const search = (v, home = false) =>
    '<form class="search" id="search">' +
    icon('search') +
    '<input type="search" id="term" aria-label="Buscar por nome, região ou peça" placeholder="Peça, marca ou cidade" value="' +
    esc(v) +
    '">' +
    (home ? '<button aria-label="Buscar">' + icon('arrow') + '</button>' : '') +
    '</form>';
  const opts = (a, v) =>
    a.map((x) => '<option ' + (v === x ? 'selected' : '') + '>' + esc(x) + '</option>').join('');
  function home() {
    return (
      '<section class="hero"><img src="/app/arara.webp" alt=""><h1>Encontre sua<br>confecção</h1><p>' +
      fabricas.length +
      ' marcas e confecções no atacado</p>' +
      search('', true) +
      '</section><div class="tools">' +
      Object.entries(shortcuts)
        .map(([k, n]) => '<a href="#' + k + '">' + icon(k === 'consultoria' && !hasAdvisor ? 'contas' : k) + n + '</a>')
        .join('') +
      '</div><div class="head"><h2>Achados até R$ 20</h2><button type="button" class="link" data-budgetlist>Ver seleção ' +
      icon('arrow') +
      '</button></div>' +
      cards(['loja-beamodas', 'loja-joolylingerie', 'direto-11'].map(get)) +
      '<div class="head"><h2>Ideias para a vitrine</h2><a class="link" href="#vitrine">Ver looks ' +
      icon('arrow') +
      '</a></div>' +
      photos([0, 1, 3, 4, 5], true) +
      caution
    );
  }
  const picks = fabricas.filter((f) => f.maker && (f.wa || f.via) && f.low > 0 && f.low <= 20);
  function directory(only) {
    let states = [...new Set(fabricas.map((f) => f.place.split(' · ')[1]).filter(Boolean))].sort();
    return (
      top(
        only ? 'Fábricas salvas' : 'Fábricas e atacadistas',
        only
          ? 'Os corações ficam guardados neste navegador.'
          : 'O preço inicial pode depender do modelo, do lote ou do Pix. Confira a ficha antes de comprar.',
      ) +
      (only && !saved.length
        ? '<div class="empty"><p>Toque no coração de uma fábrica para guardar aqui.</p><a class="btn" href="#fabricas">Explorar fábricas</a></div>'
        : (only
            ? ''
            : '<div class="finds"><div><strong>' +
              picks.length +
              ' fábricas com peças até R$ 20</strong><p>' +
              picks.filter((f) => f.wa).length +
              ' com WhatsApp direto · ' +
              picks.filter((f) => f.via).length +
              ' pelo formulário da feira</p></div><button class="btn" type="button" data-budgetlist>Ver seleção</button></div>') +
          '<div class="filters">' +
          search(filters.q) +
          '<select id="cat" aria-label="Categoria"><option value="">Categorias</option>' +
          opts(tags, filters.cat) +
          '</select><select id="uf" aria-label="Estado"><option value="">Estados</option>' +
          opts(states, filters.uf) +
          '</select><select id="min" aria-label="Pedido mínimo"><option value="">Pedido mínimo</option>' +
          opts(['Até 6 peças', 'Até 12 peças', 'Até R$ 300', 'Até R$ 500'], filters.min) +
          '</select><select id="price" aria-label="Preço inicial"><option value="">Preço inicial</option>' +
          opts(
            ['Até R$ 10', 'Até R$ 15', 'Até R$ 20', 'Faixa toda até R$ 20', 'Sob consulta'],
            filters.price,
          ) +
          '</select><label><input type="checkbox" id="maker" ' +
          (filters.maker ? 'checked' : '') +
          '>Fabricação própria</label>' +
          '<label><input type="checkbox" id="whatsapp" ' +
          (filters.whatsapp ? 'checked' : '') +
          '>WhatsApp</label>' +
          '<label><input type="checkbox" id="direct" ' +
          (filters.direct ? 'checked' : '') +
          '>Só número direto</label>' +
          '<label><input type="checkbox" id="cpf" ' +
          (filters.cpf ? 'checked' : '') +
          '>Aceita CPF</label><button class="link" data-reset>Limpar filtros</button></div><div id="results"></div>' +
          caution)
    );
  }
  const synonyms = {
    Alfaiataria: 'blazer calça social conjunto',
    Jeans: 'calça denim',
    Básicos: 'blusa camiseta',
    Pijamas: 'pijama dormir',
    Fitness: 'legging top academia conjunto',
    Lingerie: 'sutiã calcinha íntima',
    Camisolas: 'noite',
    Vestidos: 'vestido floral longo midi',
    'Plus size': 'plus grande',
    Praia: 'biquíni maiô',
  };
  let limit = 24;
  function results(more = false) {
    if (!more) limit = 24;
    if (!$('#results')) return;
    const { q, cat, cpf, min, uf } = filters;
    let list = fabricas.filter(
      (f) =>
        (screenName !== 'salvas' || saved.includes(f.id)) &&
        (!cpf || f.cpf) &&
        (!filters.maker || f.maker) &&
        (!filters.whatsapp || f.wa || f.via) &&
        (!filters.direct || f.wa) &&
        (!filters.price ||
          (filters.price === 'Sob consulta'
            ? !f.low
            : filters.price.startsWith('Faixa')
              ? f.high && f.high <= 20
              : f.low && f.low <= Number(filters.price.slice(-2)))) &&
        (!uf || f.place.endsWith('· ' + uf)) &&
        (!cat || f.tags.includes(cat)) &&
        (!min ||
          (min.includes('peças')
            ? f.min && (cpf && f.id === '8.0' ? 12 : f.min) <= parseInt(min.split(' ')[1])
            : f.cost && f.cost <= Number(min.slice(-3)))) &&
        norm(q.trim())
          .split(/\s+/)
          .every((word) =>
            norm(
              [f.name, f.place, ...f.tags, ...f.tags.map((t) => synonyms[t] || ''), f.note].join(' '),
            ).includes(word.length > 3 ? word.replace(/s$/, '') : word),
          ),
    );
    list.sort(
      (a, b) =>
        (a.low || Infinity) - (b.low || Infinity) ||
        Number(!!b.maker) - Number(!!a.maker) ||
        a.name.localeCompare(b.name, 'pt-BR'),
    );
    const root = $('#results');
    if (!more) {
      root.innerHTML =
        '<p class="count" role="status"></p>' +
        cards(list.slice(0, limit)) +
        '<div class="next-page"></div>';
    }
    const grid = root.querySelector('.grid');
    const previous = grid.childElementCount;
    if (more) {
      const batch = document.createElement('template');
      batch.innerHTML = cards(list.slice(previous, limit));
      grid.append(...batch.content.firstElementChild.children);
    }
    const shown = Math.min(limit, list.length);
    root.querySelector('.count').textContent =
      shown +
      ' de ' +
      list.length +
      (list.length === 1 ? ' contato' : ' contatos') +
      (list.some((f) => f.low) ? ' · Menor preço primeiro' : '');
    root.querySelector('.next-page').innerHTML =
      list.length > limit
        ? '<button type="button" class="btn alt more" data-more>Ver mais ' +
          Math.min(24, list.length - limit) +
          ' contatos</button>'
        : '';
    if (more) {
      const first = grid.children[previous];
      first.querySelector('.link').focus({ preventScroll: true });
      first.scrollIntoView({ block: 'start', behavior: 'instant' });
      toast('Mostrando ' + shown + ' de ' + list.length + ' contatos');
    }
  }
  function factory(f) {
    let q =
      suggestion ||
      (f.low
        ? 'Vi a referência de ' +
          band(f) +
          (f.id === 'direto-8' ? ' por peça no kit' : '') +
          '. Quais modelos estão disponíveis nessa faixa hoje?'
        : 'Quais são as peças mais baratas disponíveis hoje?');
    if (!f.maker) q += ' Quais são de fabricação própria?';
    const msg =
      'Olá, ' +
      f.name +
      '! Quero comprar para revenda. ' +
      q +
      ' Podem me enviar o catálogo de atacado, pedido mínimo, tamanhos, prazo e condições de frete?';
    const numeric = /^\d{11}$/.test(f.wa);
    const contact = numeric
      ? 'https://wa.me/55' + f.wa + '?text=' + encodeURIComponent(msg)
      : f.wa
        ? 'https://wa.me/message/' + f.wa
        : f.url;
    popup(
      f.name,
      '<p>' +
        f.place +
        ' • ' +
        f.tags.join(' · ') +
        '</p>' +
        (f.low ? detail(f.id === 'direto-8' ? 'Por peça no kit' : 'Preço anunciado', band(f)) : '') +
        detail('Pedido mínimo', minText(f)) +
        detail(
          'Fabricação própria',
          f.via ? 'Segundo a feira' : f.maker ? 'Informada na fonte' : 'A confirmar',
        ) +
        (f.via ? detail('WhatsApp', 'Via formulário da feira') : '') +
        detail('Compra com CPF', f.cpf ? 'Aceita' : 'Confirmar com a marca') +
        (numeric ? detail('WhatsApp', f.wa.replace(/^(..)(.....)(....)$/, '($1) $2-$3')) : '') +
        '<p>' +
        f.note +
        '</p><div class="quote" id="msg">' +
        esc(msg) +
        '</div><div class="actions"><button class="btn alt" data-copy="msg">' +
        icon('copy') +
        ' Copiar</button>' +
        external(
          contact,
          f.via ? 'Abrir anúncio na feira' : f.wa ? 'Abrir WhatsApp' : 'Solicitar no site',
        ) +
        '</div><div class="actions"><button class="btn alt" data-go="contas">Comparar preços</button><button class="btn alt" data-save="' +
        f.id +
        '">' +
        (saved.includes(f.id) ? 'Remover das salvas' : 'Salvar fábrica') +
        '</button></div>' +
        (f.via
          ? ''
          : external(
              f.url,
              f.id.startsWith('br-')
                ? 'Ver no Guia dos Fornecedores'
                : f.id.startsWith('go-')
                  ? 'Ver na Loja Virtual 44'
                  : 'Consultar site da marca',
              'foot',
            )) +
        (f.proof && f.proof !== f.url
          ? external(f.proof, 'Consultar fabricação e atacado', 'foot')
          : '') +
        (f.ig ? external(f.ig, 'Instagram da loja', 'foot') : '') +
        caution,
    );
  }
  const items = [
    [
      'Vestido floral',
      'vestido',
      'Vestidos',
      'O vestido tem forro? Qual é a medida do busto em cada tamanho?',
      'Floral ou liso para o fim de semana?',
      'Estampa leve, sandália neutra e bolsa de palha. Teste a preferência pela estampa antes de escolher as cores.',
    ],
    [
      'Calça jeans',
      'jeans',
      'Jeans',
      'Qual é a medida da cintura e do quadril por número? O jeans tem elastano?',
      'Cintura alta ou média?',
      'Combine a lavagem clara com uma camiseta de cor forte. Compare duas alturas de cintura com suas clientes.',
    ],
    [
      'Short de cintura alta',
      'plus',
      'Shorts',
      'O cós tem elástico? Qual é a altura do gancho e a largura da coxa?',
      'Qual cor você usaria com camisa branca?',
      'O short de tom terroso funciona com camisas claras. Consulte as medidas da peça antes de oferecer o tamanho.',
    ],
    [
      'Blazer claro',
      'alfaiataria',
      'Alfaiataria',
      'Posso comprar o blazer separado da calça? Ele é forrado?',
      'Você usaria com jeans ou com alfaiataria?',
      'Mostre uma combinação para trabalho e outra para sair. Pergunte se a cliente compraria só o blazer.',
    ],
    [
      'Vestido longo',
      'longos',
      'Vestidos',
      'Qual é o comprimento do ombro até a barra? O tecido encolhe?',
      'Você prefere manga curta ou alças?',
      'Use um acessório na cor da estampa. Consulte a altura das interessadas para avaliar a barra.',
    ],
    [
      'Conjunto fitness',
      'fitness',
      'Fitness',
      'O tecido tem proteção contra transparência? Posso misturar os tamanhos do top e da legging?',
      'Qual cor combina mais com seu treino, vinho ou preto?',
      'O conjunto monocromático facilita a combinação. Compare a procura por legging e bermuda.',
    ],
    [
      'Pijama curto',
      'pijama',
      'Pijamas',
      'Qual é a composição da malha? Ela encolhe na lavagem?',
      'Pijama liso ou estampado?',
      'Cores suaves combinam com uma proposta de presente. Confira quais tamanhos podem ser trocados.',
    ],
    [
      'Camisola',
      'camisola',
      'Camisolas',
      'As alças têm regulagem? Qual é a composição e a medida do busto?',
      'Azul-marinho ou preto para a linha noite?',
      'Detalhes em renda aparecem melhor em fundo claro. Peça um vídeo do acabamento.',
    ],
    [
      'Conjunto de lingerie',
      'lingerie',
      'Lingerie',
      'Posso combinar tamanhos diferentes de sutiã e calcinha? Quais são as medidas da base?',
      'Qual modelo você quer ver, com ou sem bojo?',
      'Compare os acabamentos de renda e microfibra. Convide a cliente a responder no privado.',
    ],
    [
      'Calça de alfaiataria',
      'calca',
      'Alfaiataria',
      'O tecido tem elastano? Quais são as medidas de entreperna e boca da calça?',
      'Você usaria uma pantalona vinho ou bege?',
      'Uma regata clara destaca o corte da pantalona. Verifique a procura por comprimentos diferentes.',
    ],
  ];
  const asset = (i) => (items[i][1] === 'calca' ? '/app/calca.webp' : '../assets/' + items[i][1] + '.webp');
  function photos(ids, home = false) {
    return (
      '<div class="photos ' +
      (home ? 'homeLooks' : '') +
      '">' +
      ids
        .map(
          (i) =>
            '<button class="look" data-look="' +
            i +
            '"><img src="' +
            asset(i) +
            '" alt=""><b>' +
            items[i][0] +
            '</b><small>' +
            (screenName === 'album' ? 'Personalizar foto' : items[i][4]) +
            '</small></button>',
        )
        .join('') +
      '</div>'
    );
  }
  function guide() {
    return (
      top(
        '10 peças para revender',
        'Escolha uma peça, copie a pergunta e confira quais marcas trabalham com essa categoria.',
      ) +
      '<div class="guide">' +
      items
        .map(
          ([n, , c, q], i) =>
            '<article class="box"><div class="info"><img src="' +
            asset(i) +
            '" alt=""><div><small>' +
            String(i + 1).padStart(2, '0') +
            ' / 10</small><h3>' +
            n +
            '</h3><p id="pergunta' +
            i +
            '">' +
            q +
            '</p></div></div><div class="actions"><button class="btn alt" data-copy="pergunta' +
            i +
            '">Copiar pergunta</button><button class="btn" data-match="' +
            i +
            '">Ver fábricas</button></div></article>',
        )
        .join('') +
      '</div>'
    );
  }
  const votes = read('interesse', {});
  function ranking() {
    const ranked = items
      .map((it, i) => [it[0], votes[i] || 0])
      .filter((x) => x[1] > 0)
      .sort((a, b) => b[1] - a[1]);
    return (
      '<details class="quote"><summary>Interesse das minhas clientes</summary><p>Registre no look quantas pessoas demonstraram interesse. Os números ficam neste navegador.</p>' +
      (ranked.map(([n, v]) => detail(n, v + ' ' + (v === 1 ? 'pessoa' : 'pessoas'))).join('') ||
        '<p>Nenhuma resposta registrada ainda.</p>') +
      '</details>'
    );
  }
  function collection(album) {
    return (
      top(
        album ? 'Álbum para divulgar' : 'Vitrine de tendências',
        album
          ? 'Escolha uma foto e adicione o preço. Use as imagens ilustrativas em enquetes ou envie uma foto autorizada da peça que você vai vender.'
          : 'Seleção editorial para testar a procura antes de investir. Toque em um look para ver a combinação e compartilhar uma enquete.',
      ) +
      (!album ? '<div id="ranking">' + ranking() + '</div>' : '') +
      (album
        ? '<details class="quote"><summary>Onde consigo as fotos reais das peças?</summary><p>A Revid informa que envia as mídias da coleção comprada por e-mail. A Alanis oferece material para lojistas. Confirme com cada marca quais fotos você pode publicar.</p><div class="actions">' +
          external(get('4.4').url, 'Revid Pijama', 'foot') +
          external(get('12.0').url, 'Alanis', 'foot') +
          '</div></details>'
        : '') +
      '<div class="actions" style="max-width:400px;margin-bottom:20px"><a class="btn alt" href="#' +
      (album ? 'vitrine' : 'album') +
      '">' +
      (album ? 'Ver tendências' : 'Abrir álbum') +
      '</a><a class="btn alt" href="#guia">Guia de 10 peças</a></div>' +
      photos([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    );
  }
  function look(i) {
    selection = i;
    const [name, , , , poll, tip] = items[i];
    popup(
      name,
      '<img class="detailPhoto" src="' +
        asset(i) +
        '" alt="' +
        name +
        '"><p>' +
        tip +
        '</p><div id="poll" class="quote">' +
        poll +
        '</div><div class="actions"><button class="btn alt" data-copy="poll">Copiar enquete</button>' +
        external('https://wa.me/?text=' + encodeURIComponent(name + ' • ' + poll), 'WhatsApp') +
        '</div><div class="actions"><button class="btn alt" data-match="' +
        i +
        '">Ver fábricas</button><button class="btn" data-edit="' +
        i +
        '">Criar foto</button></div><div class="row detail"><span>Interessadas</span><div class="inline"><button aria-label="Diminuir interesse" class="round" data-vote="-1">−</button><b id="votes" aria-live="polite">' +
        (votes[i] || 0) +
        '</b><button aria-label="Aumentar interesse" class="round" data-vote="1">+</button></div></div>',
    );
  }
  function editor(i) {
    selection = i;
    popup(
      'Foto para o Status',
      '<canvas id="poster" width="1080" height="1920" style="max-height:36svh;max-width:100%;display:block;margin:auto;border-radius:12px"></canvas><div class="fields"><label>Nome da peça<input id="name" maxlength="28" value="' +
        items[i][0] +
        '"></label><label>Preço em reais<input id="value" type="number" min=".01" max="99999" step=".01" placeholder="Opcional"></label></div><label>Usar minha foto<input id="upload" type="file" accept="image/jpeg,image/png,image/webp"></label><p class="sm">A foto fica neste aparelho. Publique somente imagens autorizadas e preços confirmados.</p><div class="actions"><button class="btn" id="savePic" disabled>' +
        icon('down') +
        'Baixar foto</button><button class="btn alt" id="sharePic" hidden>Compartilhar</button></div>',
    );
    const c = $('#poster'),
      ctx = c.getContext('2d'),
      img = new Image(),
      dl = $('#savePic'),
      share = $('#sharePic'),
      name = $('#name'),
      amount = $('#value');
    function paint() {
      if (!img.naturalWidth) return;
      ctx.fillStyle = '#fff7ee';
      ctx.fillRect(0, 0, 1080, 1920);
      let scale = Math.min(1080 / img.width, 1160 / img.height),
        w = img.width * scale,
        h = img.height * scale;
      ctx.drawImage(img, (1080 - w) / 2, 760 - h / 2, w, h);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#44192a';
      ctx.font = '50px Georgia';
      ctx.fillText(custom ? 'Coleção da loja' : 'Inspiração de look', 540, 134);
      ctx.font = '80px Georgia';
      ctx.fillText(name.value.trim() || items[i][0], 540, 1470, 988);
      ctx.fillStyle = '#9c1748';
      ctx.font = '600 78px Inter, sans-serif';
      ctx.fillText(+amount.value > 0 ? rs(+amount.value) : 'Você usaria?', 540, 1610, 990);
      ctx.font = '40px Inter, sans-serif';
      ctx.fillStyle = '#412635';
      ctx.fillText('Me chama para saber mais', 540, 1750);
      if (!custom) {
        ctx.font = '30px Inter, sans-serif';
        ctx.fillText('Imagem ilustrativa', 540, 1820);
      }
      dl.disabled = false;
    }
    img.onload = paint;
    img.onerror = () => {
      dl.disabled = true;
      toast('Escolha uma imagem JPG, PNG ou WebP válida.');
    };
    img.src = asset(i);
    name.oninput = amount.oninput = paint;
    $('#upload').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (custom) URL.revokeObjectURL(custom);
      custom = URL.createObjectURL(file);
      dl.disabled = true;
      img.src = custom;
    };
    function exportPic(send) {
      if (!amount.reportValidity() || dl.disabled) return;
      c.toBlob(
        async (blob) => {
          if (!blob) return toast('Não foi possível criar a foto.');
          const file = new File([blob], 'look-' + (i + 1) + '.jpg', { type: 'image/jpeg' });
          if (send && navigator.canShare?.({ files: [file] })) {
            try {
              await navigator.share({ files: [file] });
              return;
            } catch (e) {
              if (e.name === 'AbortError') return;
            }
          }
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = file.name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        },
        'image/jpeg',
        0.94,
      );
    }
    dl.onclick = () => exportPic(false);
    share.hidden = !navigator.canShare;
    share.onclick = () => exportPic(true);
  }
  const groups = [
    ['4.4', 'Pijamas · escolha um grupo VIP no perfil', 'https://linktr.ee/Lojarevid'],
    ['6.3', 'Alfaiataria', 'https://chat.whatsapp.com/Jjo6RZiyWQ14EtmlhUoqrE?mode=gi_t'],
    ['14.1', 'Moda modesta', 'https://chat.whatsapp.com/CiOiYRYDIQk4uUZyo0oJNg'],
    ['17.2', 'Vestidos e plus size', 'https://chat.whatsapp.com/Cq8g9b4chbbA4o81Am7vdF?mode=gi_t'],
    ['12.1', 'Moda feminina', 'https://www.whatsapp.com/channel/0029Vb8xiBQBPzjUUpdMMd0x'],
  ];
  function offers() {
    return (
      top(
        'Ofertas das fábricas',
        'Acompanhe os canais publicados pelas marcas. Os convites podem mudar. Se um deles expirar, abra a página da marca para consultar o novo link.',
      ) +
      (/^https:\/\/chat\.whatsapp\.com\//.test(canais.grupo)
        ? '<div class="box"><h3>Direto da Confecção</h3>' +
          external(canais.grupo, 'Entrar no nosso grupo') +
          '</div><br>'
        : '') +
      '<div class="split">' +
      groups
        .map(
          ([id, desc, url]) =>
            '<article class="box"><h3>' +
            get(id).name +
            '</h3><p>' +
            desc +
            ' · Mínimo ' +
            minText(get(id)) +
            '</p>' +
            external(
              url,
              id === '4.4'
                ? 'Ver grupos da Revid'
                : url.includes('channel')
                  ? 'Ver canal no WhatsApp'
                  : 'Ver grupo no WhatsApp',
            ) +
            '<div class="actions">' +
            external(get(id).url, 'Página da marca', 'link') +
            '<button class="link" data-fab="' +
            id +
            '">Ver ficha ' +
            icon('arrow') +
            '</button></div></article>',
        )
        .join('') +
      '</div><p class="notice">Os grupos são administrados pelas marcas. Seu número pode ficar visível aos participantes ao entrar. Confira o custo por peça com o frete antes de reservar.</p><div class="actions"><a class="btn alt" href="#contas">Comparar dois lotes</a></div>'
    );
  }
  const fields = (values, names, idx, ints = []) =>
    '<div class="fields">' +
    names
      .map(
        (label, j) =>
          '<label>' +
          label +
          '<input required type="number" inputmode="' +
          (ints.includes(j) ? 'numeric' : 'decimal') +
          '" min="' +
          (ints.includes(j) ? 1 : label.startsWith('Frete') ? 0 : 0.01) +
          '" max="999999" step="' +
          (ints.includes(j) ? 1 : 0.01) +
          '" data-field="' +
          idx +
          '" data-j="' +
          j +
          '" value="' +
          values[j] +
          '"></label>',
      )
      .join('') +
    '</div>';
  function compare() {
    return (
      top(
        'Compare dois pedidos',
        'Use os valores das suas cotações. Comece com o exemplo e ajuste cada campo. Os cálculos incluem o frete de compra.',
      ) +
      '<div class="split">' +
      quotes
        .map(
          (v, i) =>
            '<section class="box"><h3>Pedido ' +
            (i ? 'B' : 'A') +
            '</h3>' +
            fields(
              v,
              ['Quantidade', 'Preço por peça (R$)', 'Frete do lote (R$)', 'Revenda por peça (R$)'],
              i,
              [0],
            ) +
            '<div id="out' +
            i +
            '"></div></section>',
        )
        .join('') +
      '</div><div class="quote" id="winner" aria-live="polite"></div><p class="sm">A sobra estimada considera todas as peças vendidas. Desconte ainda impostos, taxas, embalagem, devoluções e outras despesas.</p><div class="actions"><button class="btn alt" data-clear>Restaurar exemplo</button><a class="btn" href="#consultoria">Conferir meu orçamento</a></div>'
    );
  }
  function calculate() {
    let data = quotes.map(([n, u, f, r], i) => {
      if (!valid(i)) {
        $('#out' + i).textContent = 'Confira os campos do pedido.';
        return null;
      }
      let total = Math.round(n * Math.round(u * 100) + Math.round(f * 100)) / 100,
        unit = total / n;
      $('#out' + i).innerHTML =
        detail('Custo do lote', rs(total)) +
        detail('Custo por peça', rs(unit)) +
        detail('Sobra por peça', rs(r - unit)) +
        detail('Sobra no lote', rs(n * r - total));
      return unit;
    });
    let [a, b] = data;
    $('#winner').textContent = data.includes(null)
      ? 'Complete os dois pedidos para comparar.'
      : Math.round(a * 100) === Math.round(b * 100)
        ? 'Mesmo custo por peça, arredondado em centavos.'
        : 'O pedido ' +
          (a < b ? 'A' : 'B') +
          ' custa ' +
          rs(Math.abs(a - b)) +
          ' a menos por peça, já com o frete.';
    if (!data.includes(null)) write('cotacoes', quotes);
  }
  const valid = (i) =>
    [...document.querySelectorAll('[data-field="' + i + '"]')].every((el) => el.validity.valid);
  function advice() {
    return (
      top(
        'Planeje seu pedido',
        hasAdvisor
          ? 'Confira quantas peças cabem no orçamento e leve a conta para uma consultora. Os valores iniciais são um exemplo.'
          : 'Confira quantas peças cabem no orçamento. Os valores iniciais são um exemplo.',
      ) +
      '<div class="split"><div class="box"><h3>Orçamento de compra</h3>' +
      fields(
        budget,
        [
          'Orçamento (R$)',
          'Preço por peça (R$)',
          'Frete do lote (R$)',
          'Mínimo em peças',
          'Quantidade desejada',
        ],
        'budget',
        [3, 4],
      ) +
      '<label>Categoria<select id="topic">' +
      opts(tags, 'Vestidos') +
      '</select></label><div id="plan" class="result" aria-live="polite"></div></div><div class="box"><h3>' + (hasAdvisor ? 'Peça orientação' : 'Consulte a marca') + '</h3><p id="advisor"></p><div id="recommend"></div></div></div><p class="notice">Esta conta é automática. Quando o mínimo da marca for em reais, confirme se o valor dos produtos, sem frete, atinge o pedido exigido.</p>'
    );
  }
  function planner() {
    const out = $('#plan'),
      contact = $('#recommend');
    if (!valid('budget')) {
      out.textContent = 'Confira o orçamento, o frete e as quantidades.';
      contact.innerHTML = '';
      $('#advisor').textContent = '';
      return;
    }
    write('pedido', budget);
    const [b, u, f, m, n] = budget,
      cat = $('#topic').value,
      cap = Math.max(0, Math.floor((Math.round(b * 100) - Math.round(f * 100)) / Math.round(u * 100))),
      total = Math.round((n * u + f) * 100) / 100;
    out.textContent =
      'Seu pedido dá ' +
      rs(total) +
      '. ' +
      (cap < m
        ? 'O mínimo de ' + m + ' peças passa do orçamento. Negocie um lote menor.'
        : n < m
          ? 'O mínimo é de ' + m + ' peças. Cabem até ' + cap + '.'
          : n > cap
            ? 'Cabem ' + cap + ' peças por ' + rs(cap * u + f) + '.'
            : 'Cabe no orçamento. Restam ' + rs(b - total) + '.');
    const msg =
      'Olá! Quero revender na categoria ' +
      cat +
      '. Tenho ' +
      rs(b) +
      ' e pensei em ' +
      n +
      ' peças de ' +
      rs(u) +
      ' com ' +
      rs(f) +
      ' de frete. O mínimo informado é de ' +
      m +
      ' peças. Quais modelos e tamanhos você recomenda?';
    const direct = hasAdvisor;
    $('#advisor').textContent = direct
      ? 'Envie seu plano à consultora do Direto da Confecção.'
      : 'Use esta mensagem com o atendimento comercial das marcas.';
    const options = fabricas
      .filter((x) => x.tags.includes(cat))
      .sort((a, z) => Number(!a.wa) - Number(!z.wa));
    contact.innerHTML =
      '<div id="question" class="quote">' +
      esc(msg) +
      '</div><button class="link" data-copy="question">' +
      icon('copy') +
      'Copiar mensagem</button>' +
      (direct
        ? external(
            'https://wa.me/' + canais.consultora + '?text=' + encodeURIComponent(msg),
            'Falar com a consultora',
          )
        : '') +
      '<label style="margin-top:16px">Atendimento da marca<select id="chosen">' +
      options
        .map((x) => '<option value="' + x.id + '">' + x.name + ' · ' + minText(x) + '</option>')
        .join('') +
      '</select></label><div id="chatLink"></div>';
    function contactFor() {
      let f = get($('#chosen').value);
      $('#chatLink').innerHTML = f.wa
        ? external(
            'https://wa.me/' +
              (/^\d+$/.test(f.wa)
                ? '55' + f.wa + '?text=' + encodeURIComponent(msg)
                : 'message/' + f.wa),
            'WhatsApp da ' + f.name,
          )
        : external(f.url, f.via ? 'WhatsApp via formulário da feira' : 'Contato no site da ' + f.name);
    }
    $('#chosen').onchange = contactFor;
    contactFor();
  }
  function render() {
    if (modal.open) modal.close();
    const pages = {
      inicio: home,
      fabricas: () => directory(false),
      salvas: () => directory(true),
      vitrine: () => collection(false),
      album: () => collection(true),
      guia: guide,
      grupos: offers,
      contas: compare,
      consultoria: advice,
    };
    screenName = location.hash.slice(1);
    if (screenName === 'ate20') {
      reset();
      Object.assign(filters, { maker: true, whatsapp: true, price: 'Até R$ 20' });
      screenName = 'fabricas';
    }
    if (!Object.hasOwn(pages, screenName)) screenName = 'inicio';
    document.title = (nav[screenName] || shortcuts[screenName]) + ' | Direto da Confecção';
    $('nav').innerHTML = Object.entries(nav)
      .map(
        ([k, t]) =>
          '<a href="#' +
          k +
          '" ' +
          (k === screenName ? 'class="active" aria-current="page"' : '') +
          '>' +
          icon(k) +
          t +
          '</a>',
      )
      .join('');
    main.classList.remove('enter');
    main.innerHTML = pages[screenName]();
    void main.offsetWidth;
    main.classList.add('enter');
    window.scrollTo(0, 0);
    if ($('#search'))
      $('#search').onsubmit = (e) => {
        e.preventDefault();
        if (screenName === 'inicio') {
          reset();
          filters.q = $('#term').value;
          location.hash = 'fabricas';
        } else results();
      };
    if ($('#results')) results();
    if ($('#plan')) planner();
    if ($('#winner')) calculate();
  }
  function reset() {
    filters = {
      q: '',
      cat: '',
      min: '',
      cpf: false,
      uf: '',
      price: '',
      maker: false,
      whatsapp: false,
      direct: false,
    };
    suggestion = '';
  }
  document.addEventListener('input', (e) => {
    const el = e.target,
      idx = el.dataset.field;
    if (idx !== undefined) {
      (idx === 'budget' ? budget : quotes[+idx])[+el.dataset.j] = +el.value;
      idx === 'budget' ? planner() : calculate();
    }
    if (el.id === 'topic') planner();
    if (el.closest('.filters')) {
      if (location.hash === '#ate20') history.replaceState(null, '', '#fabricas');
      filters[el.id === 'term' ? 'q' : el.id] = el.type === 'checkbox' ? el.checked : el.value;
      suggestion = '';
      results();
    }
  });
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('a');
    if (a && ['#salvas', '#fabricas', '#inicio'].includes(a.hash) && a.origin === location.origin) {
      reset();
      if (a.hash === location.hash) render();
    }
    const b = e.target.closest('button');
    if (!b) return;
    let d = b.dataset;
    if ('close' in d) modal.close();
    if (d.vote) {
      votes[selection] = Math.max(0, (votes[selection] || 0) + Number(d.vote));
      write('interesse', votes);
      $('#votes').textContent = votes[selection];
      if ($('#ranking')) $('#ranking').innerHTML = ranking();
    }
    if (d.go) {
      modal.close();
      location.hash = d.go;
    }
    if ('budgetlist' in d) {
      reset();
      filters.maker = true;
      filters.whatsapp = true;
      filters.price = 'Até R$ 20';
      if (location.hash !== '#ate20') history.pushState(null, '', '#ate20');
      render();
      return;
    }
    if ('more' in d) {
      e.preventDefault();
      limit += 24;
      results(true);
      return;
    }
    if (d.fab) factory(get(d.fab));
    if (d.save) {
      let id = d.save;
      saved = saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id];
      write('salvas', saved);
      const on = saved.includes(id);
      document.querySelectorAll('[data-save="' + id + '"]').forEach((el) => {
        if (el.classList.contains('fav')) {
          el.classList.toggle('on', on);
          el.setAttribute('aria-pressed', on);
        } else el.textContent = on ? 'Remover das salvas' : 'Salvar fábrica';
      });
      if (screenName === 'salvas' && !on) results();
      toast(on ? 'Fábrica salva' : 'Fábrica removida');
    }
    if ('reset' in d) {
      reset();
      if (location.hash === '#ate20') history.replaceState(null, '', '#fabricas');
      if (screenName === 'salvas' && !saved.length) location.hash = 'fabricas';
      else render();
    }
    if ('clear' in d) {
      quotes = [
        [10, 18, 30, 35],
        [10, 20, 5, 35],
      ];
      render();
    }
    if (d.look !== undefined) screenName === 'album' ? editor(+d.look) : look(+d.look);
    if (d.edit !== undefined) editor(+d.edit);
    if (d.match !== undefined) {
      modal.close();
      reset();
      filters.cat = items[d.match][2];
      suggestion = items[d.match][3];
      location.hash = 'fabricas';
    }
    if (d.copy) {
      let node = document.getElementById(d.copy);
      try {
        await navigator.clipboard.writeText(node.innerText);
        toast('Texto copiado');
      } catch {
        let range = document.createRange();
        range.selectNodeContents(node);
        let s = getSelection();
        s.removeAllRanges();
        s.addRange(range);
        toast('Texto selecionado para copiar');
      }
    }
  });
  window.addEventListener('hashchange', render);
  render();
})();
