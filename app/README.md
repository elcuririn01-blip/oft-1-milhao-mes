# Direto da Confecção

Na raiz do repositório, execute `python -m http.server 8000` e abra http://localhost:8000/app/. Mantenha a pasta assets ao lado de app.

## Operação

- Em config.js, preencha consultora com 55, DDD e número, só dígitos, e grupo com o convite https://chat.whatsapp.com/… Enquanto estiverem vazios, o planejador e os canais das marcas continuam disponíveis. Ative os dois canais próprios antes de vender os respectivos bônus.
- Em fabricas.js, revise periodicamente os contatos, convites e mínimos de pedido nas fontes indicadas por url. A pesquisa de canais comerciais públicos não comprova a qualidade das peças ou a entrega. Zero no mínimo ou no custo indica dado não informado.
- As fotos são ilustrativas. Use imagens autorizadas do estoque real para divulgar produtos. Favoritos e contagens ficam no navegador do aparelho.
- A versão estática é acessível a quem tiver os arquivos. Para restringir a compradores, retire os dados pagos do código público e sirva-os por um backend que valide login e pagamento. A diretiva noindex não protege os dados já publicados.

## Conferência

Teste a busca por cidade e categoria, favoritos após recarregar, orçamento com frete, comparação, votação manual e exportação do álbum. Confira os destinos de contato antes de ativar a oferta.

## Curadoria do atacado

A ficha aponta a fonte comercial. Nos registros novos, `maker` indica que a fonte menciona fabricação própria ou identifica a marca como fabricante. Ausência desse campo significa que a origem precisa ser confirmada. Os registros com prefixo `go-` vêm da Loja Virtual 44, os de prefixo `br-` do Guia dos Fornecedores e os de prefixo `direto-` dos catálogos das próprias marcas.

`low` e `high` indicam a referência anunciada em reais. Se só há um preço inicial, high é zero. Quando são iguais, veja na nota qual modelo ou kit tem esse valor. Os valores não incluem frete. O filtro de faixa completa requer um teto informado. `min` representa peças e `cost` representa o valor mínimo em reais.

Os contatos são comerciais e públicos. Não foram feitas compras nem testes de atendimento por mensagem. Antes de indicar um pedido, reconfirme preço, modelo, estoque, titularidade do número e condições de envio.

## Seleção até R$ 20

Abra `/app/#ate20` para combinar os critérios de fabricação informada, WhatsApp e pelo menos um preço anunciado até R$ 20. Cada resultado é uma referência comercial, não uma garantia de preço vigente, origem fabril de cada SKU ou entrega. A nota indica condições de lote, promoção ou kit quando disponíveis. Consulte o catálogo antes de fechar.

- `wa` contém um contato direto. `via: true` identifica os anúncios da Feira de Santa Cruz em que o portal aponta o fabricante e oferece contato por WhatsApp mediante formulário. Não inserir o telefone da feira no lugar do contato do fabricante. O filtro de número direto exclui esses anúncios.
- `url` aponta para o anúncio, catálogo ou guia e `proof`, quando presente, dá uma segunda fonte para a fabricação ou condições de revenda.
- Conferir a paginação com e sem filtros. A cada clique, os cartões anteriores permanecem no documento e o primeiro novo cartão recebe o foco. O último lote pode conter menos de 24 fichas.
