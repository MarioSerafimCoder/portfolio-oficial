# Plano de medição - SEO comercial, fase 3

Referência: 07/12/2026. Implementação local para revisão; nenhum deploy autorizado nesta etapa.

Atualização posterior: Mário autorizou publicação e envio ao GitHub em 07/12/2026. A liberação das duas rotas está registrada em PUBLICACAO.md; as etapas de aprovação abaixo descrevem o protocolo da revisão original. As verificações pendentes do painel GA4 e do recebimento legítimo continuam aplicáveis.

## Arquitetura e consentimento

Reutiliza AnalyticsProvider e a tag GA4 configurável em NEXT_PUBLIC_GA4_ID (fallback público atual G-6TFWKHN6CG). Se NEXT_PUBLIC_PLAUSIBLE_DOMAIN estiver configurado, o GA4 fica desativado. Nenhum GTM, CRM, assinatura ou novo coletor foi adicionado. A tag e os eventos dependem da permissão analítica; armazenamento indisponível faz o envio dos eventos falhar fechado. As preferências essenciais existentes permanecem.

O page_view é manual, com send_page_view:false, URL sem query/fragmento e referrer vazio. Isso evita que os parâmetros do formulário sejam copiados para o evento. Antes da liberação, conferir no painel GA4 a medição otimizada: desativar mudanças de página por histórico e interações automáticas de formulário para não sobrepor eventos da aplicação. Conferir também a redação de dados, retenção, filtros internos e lista de eventos principais. O painel e a ingestão real no DebugView não foram acessados nesta revisão; testes locais usam a fila gtag com rede interceptada, sem contaminar a conta.

## Contrato de eventos

| Evento | Gatilho | Parâmetros | Interpretação |
| --- | --- | --- | --- |
| service_view | Entrada na página de um dos dois serviços; uma vez por visita à rota com consentimento | service, page_path | Exposição à oferta |
| contact_click | Clique em contato, âncora do formulário ou e-mail | page_path | Intenção de contato |
| whatsapp_click | Clique no WhatsApp existente | page com contexto estático do componente | Abertura de canal; nunca lead recebido |
| form_start | Primeira alteração pelo visitante em cada formulário montado | form_id=contact | Início de preenchimento; preseleção automática não conta |
| generate_lead | Mensagem sent do Apps Script, origem Google válida e token pendente correspondente | form_id=contact | Solicitação recebida pelo transporte, ainda sem qualificação |
| blog_to_service | Clique contextual do artigo para serviço | service, page_path | Ponte editorial para oferta |

contact_form_start e contact_form_submit foram preservados para compatibilidade, mas não são conversões. Eventos locais contact_form_view/success/error continuam diagnósticos. Não configurar cliques, abertura do formulário ou newsletter como leads comerciais confirmados.

Somente slugs fixos, caminhos sem query e identificadores constantes de formulário são usados nos novos eventos. Nome, e-mail, telefone, prazo, orçamento, descrição, área livre, digest do formulário e identificador técnico não são enviados ao GA4. O parâmetro antigo area do evento contact_form_submit foi removido.

## Recebimento, repetição e limites

O formulário mantém POST em iframe para o Apps Script existente. Editorial usa a categoria técnica já aceita pelo backend e preserva a solicitação editorial por extenso no corpo. Prazo e orçamento são opcionais e seguem no e-mail; nenhuma mudança no Apps Script ou em seus encaminhamentos foi realizada.

O token aleatório do transporte só é aceito enquanto pendente. A primeira resposta consome o token; erros não geram lead. O Apps Script executa em iframe Google aninhado, por isso a origem e o token são verificados sem comparar com o WindowProxy externo. O backend já possui cache de duplicatas por dez minutos. Na interface, um digest SHA-256 fica apenas no sessionStorage para reencontrar o mesmo ID aleatório por dez minutos; uma marca de confirmação impede contagem repetida após remontagem/reenvio nessa sessão. O estado do formulário também impede duplo clique. Sem armazenamento, a deduplicação fica limitada ao formulário montado e ao backend. Dispositivos, abas independentes, limpeza de armazenamento e janelas posteriores não permitem garantia global de unicidade analítica. Nenhum dado pessoal bruto é armazenado por essa deduplicação.

Sem consentimento, o formulário continua funcionando e o evento não é enviado nem reproduzido retroativamente. Uma visita que aceita métricas depois de abrir o serviço passa a registrar service_view nessa página; não reconstrói ações anteriores.

## Validação

Executar pnpm test, pnpm check, pnpm build e python scripts/audit-seo.py --export out. Os testes verificam origem/token, repetição, cache local e bloqueio por consentimento; os testes do backend existente usam MailApp simulado e validam sucesso, rejeição e duplicatas. A revisão de navegador intercepta totalmente Apps Script e Analytics e verifica sucesso confirmado, repetição, erro sem lead, contexto do CTA e ausência de dados pessoais na fila. Esses testes não equivalem a uma nova entrega real na caixa postal.

Antes de publicar: revisar cópias/cases/escopo, conferir GA4 como acima, usar um contato legítimo do proprietário para validar recebimento real e DebugView sob consentimento, registrar evidência e remover tráfego interno dos relatórios comerciais. Não enviar contatos fictícios a terceiros. Após aprovação, remover a trava commercialSeoApproved=false, executar novamente os checks, revisar sitemap e traduções, então commit/push e confirmação do commit no Cloudflare Pages. Não forçar indexação repetidamente.

## Registro comercial privado

Usar a infraestrutura privada já existente ou um arquivo local de acesso restrito, sem nova plataforma. Campos sugeridos: ID aleatório, data, origem declarada ou desconhecida, página de entrada quando conhecida, segmento, serviço, região aproximada, prazo compatível/pendente, qualificação, motivo, proposta enviada, contratação, próxima ação. Identificação e meios de contato devem ficar separados, com acesso e retenção definidos pelo proprietário. Nenhuma informação de lead deve entrar no Git.

Lead qualificado: necessidade compatível, capacidade/prazo possíveis, ausência de conflito profissional e interesse em proposta. Orçamento desconhecido é pendência, não rejeição automática. Contato recebido, qualificado, proposta e contratação são etapas diferentes. Origem desconhecida continua desconhecida; não atribuir ao Google sem evidência. Qualificação e contratação são registradas manualmente, sem uploads de dados pessoais ao GA4.

## Janelas de avaliação

| Janela após publicação aprovada | Avaliar | Decisão possível |
| --- | --- | --- |
| 30 dias | Descoberta, canonical/robots, consultas e impressões GSC, funcionamento do contato, integridade de eventos e primeiros pedidos | Corrigir falhas; esclarecer oferta; não declarar demanda ausente com baixa exposição |
| 90 dias | Períodos comparáveis de impressões, visitas consentidas, contatos recebidos/qualificados e propostas por serviço | Aprofundar prova e escopo com sinais reais; resultado inconclusivo se a amostra for insuficiente |
| 180 dias | Contratações observadas, compatibilidade operacional, esforço e eventual recorrência | Expandir apenas com capacidade, direitos, intenção distinta e evidência comercial |

Calcular taxas somente com janela, numerador, denominador e definição estáveis. GA4 não cobre visitantes sem consentimento; GSC mede outra população e tem atraso. Não dividir contatos de todos os canais por sessões consentidas e chamar o resultado de taxa geral. Manter as métricas originais com fonte e período. Não há metas inventadas de tráfego, receita, ticket ou ranking.

## Condições de expansão

Direção de arte depende de confirmação de capacidade, colaboração, créditos e autorização comercial. Amazonita depende de direitos e conflitos da Granistone. As traduções dos novos serviços exigem revisão antes de novas rotas/hreflang. Arquitetura continua hipótese com estudo conceitual; não publicar páginas de cidades ou setores por simples troca de palavras. Lastro, Studio Editorial e Clube dos Gamers permanecem fora deste escopo.

Referências técnicas consultadas: [generate_lead](https://developers.google.com/analytics/devguides/collection/ga4/reference/events#generate_lead) e [pageviews e duplicação](https://developers.google.com/analytics/devguides/collection/ga4/views). As fontes estratégicas permanecem as duas pastas fornecidas, sem nova pesquisa de mercado.
