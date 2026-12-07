# SEO e desempenho - revisão de 07/12/2026

## Publicação e descoberta

O build continua derivando rotas, sitemap e feeds dos artigos publicados. O arquivo completo do blog mantém links no HTML inicial, inclusive além dos seis cards da primeira página. Rascunhos e demos não entram no sitemap nem nos feeds. As traduções continuam locais e revisadas; nenhum provedor de tradução é chamado pelo build.

As categorias atuais têm um ou dois artigos. Elas permanecem navegáveis, com canonical próprio, título e introdução específicos e `noindex,follow`. A política editorial em `src/content/journal-taxonomy.ts` permite indexação quando há três artigos públicos distintos naquela categoria e naquele idioma. Esse número é uma regra conservadora do projeto, não um mínimo publicado pelo Google. A elegibilidade e o sitemap são recalculados em cada build, sem pedidos manuais de indexação.

Essa mudança reduz o conjunto elegível de 33 para 28 URLs na data da revisão. As cinco categorias retiradas do sitemap não são erros nem artigos removidos. O estado de indexação observado anteriormente no Search Console não muda instantaneamente com o deploy.

## Caminho de carregamento

- Os controles compartilhados usam `journal-display.ts`, que não importa o acervo gerado. Assim, abrir a home ou o cabeçalho não exige enviar os dados de todos os artigos ao navegador.
- As listagens recebem os corpos completos para busca e tempo de leitura, mas não as árvores Markdown usadas exclusivamente pelo renderizador de artigos. Os artigos individuais continuam usando seu renderizador completo.
- Os links de marca, idioma e privacidade continuam funcionando com navegação do Next, sem antecipar páginas inteiras durante o primeiro carregamento.
- As imagens de `public/images` passam pela mesma geração local de variantes de `public/media`. Isso evita entregar imagens de 400 a 1182 pixels para miniaturas pequenas do biscoito. Capas continuam usando o caminho protegido contra indexação de imagens.
- Os tamanhos responsivos do blog usam valores que o navegador consegue interpretar no atributo HTML `sizes`, sem variáveis CSS.
- A cena 3D mantém geometria, material, frequência, câmera, interação e equações. Apenas os termos trigonométricos espaciais invariantes são calculados uma vez, reutilizando identidades trigonométricas equivalentes a cada quadro.

Foram experimentados CSS global embutido e uma mudança no início da transição de página. Esses experimentos não justificaram adoção; o código final mantém CSS externo e a transição original.

## Fontes

Aglet Sans e Instrument Serif mantêm seus desenhos e métricas. Os arquivos WOFF2 e os subconjuntos latinos foram gerados localmente com FontTools/Brotli, preservando recursos de layout e eixos variáveis. O build normal só copia os arquivos versionados; não instala Python nem depende de conversão remota.

`src/app/fonts.css` seleciona o subconjunto PT/EN e contém intervalos Unicode específicos para os caracteres adicionais das fontes completas. Não ampliar o intervalo da fonte completa para todos os caracteres: símbolos não suportados podem provocar downloads desnecessários antes do fallback do sistema. Ambos os documentos raiz antecipam somente Aglet normal e Instrument regular/itálico usados na primeira dobra; Aglet itálica continua sob demanda.

Ao substituir uma fonte, regenerar seus WOFF2/subconjuntos a partir do original, conferir cmap, métricas e eixos, atualizar os intervalos Unicode, e verificar a renderização PT/EN antes de publicar. Não substituir a tipografia por uma fonte de sistema para melhorar a nota.

## Semântica e posicionamento

A home explicita direção de arte e design gráfico em Fortaleza e o trabalho de identidade visual e branding para marcas no Brasil. O conteúdo mantém a apresentação autoral; não foram criadas páginas artificiais para cada cidade ou promessas de posicionamento.

O schema usa uma identidade `Person` compartilhada, `Service` com o catálogo real e `WebSite`. Não foi inventado endereço comercial para satisfazer requisitos de `LocalBusiness`. Os artigos mantêm `BlogPosting` e passam a apontar para a mesma identidade do autor. A categoria do artigo também é um link contextual navegável.

Prioridade comercial: diretor de arte em Fortaleza, designer gráfico em Fortaleza, identidade visual e branding em Fortaleza. No alcance nacional, priorizar casos reais e consultas específicas por serviço/segmento. Direção criativa é uma oportunidade editorial e de apresentação de trabalhos comprovados, não motivo para inventar um cargo ou substituir todos os títulos pelo mesmo conjunto de palavras.

Referências de critérios: [LCP](https://web.dev/articles/optimize-lcp), [fontes](https://web.dev/articles/optimize-webfont-loading), [títulos](https://developers.google.com/search/docs/appearance/title-link), [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing). Pesquisa qualitativa local: [Metro Design](https://metrodesign.com.br/) e [Rayssa Martins](https://rayssamartins.app/). Não foram estimados volumes de busca nem ganhos de tráfego a partir dessas referências.

## Verificação do Clube dos Gamers

O Search Console guardava, em 04/12/2026, um robots.txt de 16.780 bytes com HTML da aplicação após o bloco gerenciado pelo Cloudflare. O primeiro erro de sintaxe aparece na linha 131, depois de `<!doctype html>`. É diferente do aviso `Content-Signal` da linha 31.

Na verificação de 07/12, o endpoint público retornou HTTP 200, `text/plain`, 2.676 bytes, sem o HTML anexado. Foi enviada uma única solicitação de nova leitura do robots.txt, aceita pelo Search Console. A atualização do relatório depende do Google. Não houve deploy do Clube nem alteração no seu repositório, que continha trabalho em andamento de outra tarefa.

## Validação e custo

Executar `pnpm test`, `pnpm check`, `pnpm build` e `python scripts/audit-seo.py --export out`. Depois do deploy, executar `node scripts/build-posts.mjs` e `python scripts/audit-seo.py --agents`. O auditor também verifica que categorias fora do sitemap mantêm `noindex` e não bloqueiam os links dos artigos.

Para medições comparáveis, usar no mínimo três execuções por página no mesmo domínio, versão de Lighthouse, configuração mobile e método de throttling. Executar em série, sem build/testes simultâneos, guardar os JSONs e comparar mediana e intervalo. Um resultado isolado ou um teste local não comprova ganho em produção. Não misturar resultados de `simulate` com `devtools`, nem chamar os testes de laboratório de Core Web Vitals reais.

Nenhum serviço, cron, banco, binding, dependência de aplicação ou integração pago foi adicionado. Imagens e fontes são estáticas; a redução de bytes não amplia o consumo de D1/KV/R2. A publicação usa o projeto Pages e o CI existentes, dentro da política de custo zero. Não foram feitos novos pedidos repetidos de indexação de páginas.
