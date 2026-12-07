# Evidências de validação - Fase 03

Atualização de publicação: após esta revisão, Mário autorizou publicar e enviar ao GitHub. A trava comercial foi liberada; ver PUBLICACAO.md e o mapa JSON atualizado. Os resultados abaixo preservam a fotografia da revisão local anterior à autorização.

Data de referência: 07/12/2026, America/Sao_Paulo. Branch local: codex/seo-comercial-fase3. Base: c1e7fbb9e115c6bb8a982693b8bc402cec832d01. Alterações desta fase sem commit, push ou deploy, conforme a solicitação de revisão prévia.

## Testes e build

- pnpm test: 124 testes aprovados, zero falhas.
- pnpm check: TypeScript sem erros.
- pnpm build: export estático aprovado, 42 documentos HTML e 40 caminhos RSC validados.
- python scripts/audit-seo.py --export out: 28 URLs no sitemap, cinco artigos PT, 41 destinos internos verificados, zero falhas.
- node scripts/audit-commercial-seo.mjs: duas páginas comerciais verificadas; títulos exatos, H1, canonical, dados estruturados, links HTML, noindex, sitemap e ausência de P2.
- git diff --check: sem erros de whitespace. Avisos de LF/CRLF do Git são próprios da configuração local.

## Produção existente

Auditoria pública: 28 URLs no sitemap, cinco artigos PT, 39 destinos internos, zero falhas. Home, contato, robots.txt e sitemap.xml responderam 200. Não foram feitos pedidos de indexação. O workflow SEO de push do commit-base concluiu com sucesso no GitHub (run 47831427427). O status combinado de commit retornou lista vazia; não há evidência do SHA do deploy no painel Cloudflare nesta etapa. A produção não recebeu as alterações da fase 3.

## Inspeção visual e acessibilidade

visual-accessibility.json registra dez rotas em desktop 1440×1000 e mobile 390×844: home, contato, os dois serviços, Eduardo Noronha, Amanda Araújo, Rooftop, artigo da Caixa, home EN e contato EN. As 20 capturas foram geradas do build final após percorrer a página para carregar imagens e ativar os reveals existentes. Reduced motion foi usado na inspeção, enquanto a performance preserva o movimento normal.

Todos os estados capturados responderam 200, com H1 único, sem overflow horizontal, sem erros de execução ou imagens quebradas observadas. Axe (WCAG 2 A/AA e 2.1 AA) não encontrou violações nesses estados. Uma falha inicial de contraste no aviso da newsletter indisponível foi corrigida e revalidada. O title duplicado da home EN também foi corrigido. As capturas não equivalem a uma auditoria manual completa de todas as tecnologias assistivas ou de todos os estados.

## Formulário e analytics

contact-analytics-validation.json registra teste de navegador com POST do Apps Script interceptado, sem envio real de e-mails e sem requests de teste ao GA4. Verificados: service_view único; CTA com preseleção de serviço; form_start único; generate_lead após resposta sent; repetição da mesma resposta sem duplicação; erro sem lead; seleção de serviço pelo teclado; blog_to_service; ausência de dados digitados nos eventos e dataLayer. Os testes unitários executam o contrato do backend em VM, com MailApp simulado, incluindo rejeição, duplicação e quota.

Limitações: não foi acessado o painel GA4/DebugView e não foi enviada mensagem real de teste para a caixa postal. Conferir medição otimizada de histórico e formulários antes da publicação. A deduplicação não é global entre dispositivos; sem armazenamento fica restrita ao formulário montado e ao backend. Detalhes em PLANO-DE-MEDICAO.md.

## Performance

performance-before.json: três execuções nas oito rotas existentes antes de alterar o código. performance-after.json: três execuções nessas rotas e nos dois serviços novos. Mesmos Chrome, viewport, throttling, contexto sem cache e janela de observação; execuções em série. Comparar medianas e intervalos no performance-summary.json e no PDF.

LCP e CLS são observados no browser. O campo tbt soma bloqueio de long tasks na janela e é um proxy de laboratório, não o cálculo do Lighthouse. Não há score Lighthouse, dados CrUX, alegação de melhora de ranking nem promessa de desempenho de campo. transfer e js somam recursos após a navegação; transfer não inclui o HTML principal. Os serviços novos não têm baseline anterior porque não existiam. Uma tentativa preliminar simultânea à captura visual foi descartada e substituída pela rodada serial final.

## Repetição local dos experimentos

scripts/review-commercial-seo.cjs e scripts/measure-commercial-seo.cjs usam o Playwright já disponível no runtime de trabalho; não há dependência nova no package.json. Se ele não estiver no caminho de resolução, definir PLAYWRIGHT_MODULE para o módulo instalado no runtime e CHROME_PATH para o Chrome local. Iniciar scripts/preview-export.mjs com PORT=3013; REVIEW_BASE_URL pode alterar o destino da revisão. Executar a revisão e as medições em série, sem concorrência de browsers de teste.

A medição recebe before ou after e a origem como argumentos, por exemplo: node scripts/measure-commercial-seo.cjs after http://127.0.0.1:3013. A baseline deve usar o export do commit anterior às mudanças; não sobrescrever os JSONs de evidência sem arquivar a rodada original. O script de revisão permite --events-only para repetir apenas o transporte interceptado e os eventos. Os controles locais de teste nunca são exportados com o site.

## Limites de publicação e escopo

As duas rotas comerciais permanecem noindex,follow e fora do sitemap com commercialSeoApproved=false. Novos serviços apenas em PT até tradução e revisão EN, sem hreflang incompleto. P2 está somente no briefing/dataset. Nenhum artigo, Lastro, Studio Editorial, configuração do Clube, backend de contato ou serviço pago foi alterado. As mudanças em acervos JSON e no manifest são regenerações do build atual, preservando os cinco artigos públicos e removendo referências geradas obsoletas ao demo removido na base remota; os Markdown dos artigos não foram modificados.
