import {journalCategories} from './journal-display';
import type {JournalCategory, JournalPost} from './journal';
import type {JournalLocale} from '@/components/journal-preferences';

export const journalCategoryLabels: Record<JournalLocale, Record<JournalCategory, string>> = {
  pt: journalCategories,
  en: {'identidade-visual':'Visual identity',branding:'Branding','direcao-de-arte':'Art direction',processo:'Process',tecnologia:'Technology',referencias:'References'},
};

export const journalCopy = {
  pt: {
    footerContactKicker: 'Vamos conversar',
    sidebarBack: 'Voltar ao blog',
    shareTitle: 'Compartilhar este artigo',
    shareDescription: 'Uma boa ideia merece circular.',
    shareTelegram: 'Compartilhar no Telegram',
    shareEmail: 'Compartilhar por e-mail',
    shareEmailLabel: 'E-mail',
    shareNewTab: 'abre em nova aba',
    shareLinkLabel: 'Endereço do artigo para copiar',
    search: 'Pesquisar textos', searchButton: 'Pesquisar', language: 'Mudar o idioma de Pausa do café para inglês', themeLight: 'Ativar tema claro', themeDark: 'Ativar tema escuro',
    eyebrow: 'BLOG', title: 'Pausa do café', intro: 'Entre uma arte e outra, compartilho reflexões, descobertas e umas provocações sobre o mundo criativo. Traz teu café e vem descobrir alguma coisa interessante por aqui.',
    index: 'Textos recentes', featured: 'Em destaque', empty: 'Ainda não publiquei nada por aqui. Estou preparando os primeiros textos.', noResults: 'Nenhum texto encontrado para esta busca.', clear: 'Limpar busca',
    location: '· FORTALEZA, BRASIL', archiveKicker: 'ARQUIVO DO BLOG', archiveTitle: 'Textos anteriores',
    preview: 'POST DE TESTE', read: 'Ler', reading: (n: number) => `${n} min de leitura`, back: '← Voltar à Pausa do café', backFull: '← Voltar à Pausa do café', demo: 'POST DE TESTE · Texto demonstrativo para avaliar o layout; não é um artigo publicado.', demoAuthor: 'Exemplo de layout', unavailable: 'Este texto está disponível apenas em português.', unavailableShort: 'Somente em português',
    reflectionLabel: 'Uma pausa', reflectionAria: 'Bloco de reflexão', toc: 'Neste texto', tocLabel: 'Índice do artigo', references: 'Referências', source: 'Fonte', related: 'Outras ideias para explorar', relatedEmpty: 'Ainda não há outros textos publicados para indicar. Volte à página do blog e continue explorando.', relatedLabel: 'Outras ideias para explorar', readArticle: 'Ler artigo', copy: 'Copiar link', copied: 'Link copiado!', copyError: 'Não foi possível copiar. Selecione e copie o endereço abaixo.', share: 'Compartilhar', shareEnd: 'Compartilhe este texto', newsletterConfirmed: 'Inscrição confirmada. Obrigado por acompanhar Pausa do café.',
    footerArticleTitle: 'Quer conversar sobre alguma ideia?', footerArticleText: 'Se alguma coisa daqui fez sentido para você, ou se tem um projeto em mente, meu contato está logo ali.', footerIndexTitle: 'Quer conversar sobre algum projeto?', footerIndexText: 'Se o assunto for identidade visual, direção de arte ou um projeto que você está começando, meu contato está por aqui.', contact: 'Entrar em contato ↗',
    categoryFilter:'Categoria',allCategories:'Todas',nextPage:'Próxima página',previousPage:'Página anterior',page:(current:number,total:number)=>`Página ${current} de ${total}`,shareLinkedIn:'Compartilhar no LinkedIn',shareWhatsApp:'Compartilhar no WhatsApp',authorKicker:'QUEM ESCREVE',publishedLabel:'Publicado em',readingLabel:'Leitura',readingValue:(minutes:number)=>String(minutes)+' min',authorRole:'Diretor de arte · Fortaleza, CE',authorBio:'Trabalho com ideias, imagens e as decisões por trás delas. Aqui compartilho o que aprendo, descubro e questiono sobre design, criatividade e tecnologia. Às vezes dá até pra tirar alguma conclusão.',authorPortfolio:'Portfólio',previewAuthorRole:'Prévia editorial',previewAuthorBio:'Este artigo demonstrativo apresenta a assinatura autoral usada nas páginas de Pausa do café.',newsletterEyebrow:'NEWSLETTER',newsletterBlogTitle:'Assine a newsletter',newsletterBlogDescription:'Receba os próximos textos e referências sobre design direto no seu e-mail.',newsletterBlogButton:'Assinar',newsletterTitle:'Pra você que é tão viciado em design quanto em café.',newsletterDescription:'Nem tudo cabe no blog. Então, se você, assim como os maias e os astecas, ainda usa e-mail, esse cafezinho é pra você. Por aqui, você recebe novidades do blog, uma curadoria de referências (porque eu sei como é chato garimpar coisa boa) e conteúdos exclusivos sobre design, criatividade e cultura visual. Tudo pra alimentar seu repertório sem precisar abrir 37 abas.',newsletterEmail:'Põe aqui o teu e-mail',newsletterConsent:'Aceito receber a newsletter Mais um Cafezinho por e-mail e estou ciente da',newsletterPrivacy:'Política de Privacidade',newsletterOnly:'Conteúdo selecionado, sem spam. Cancele quando quiser.',newsletterChecking:'Verificando disponibilidade…',newsletterUnavailable:'As inscrições estão temporariamente indisponíveis. Nenhum dado foi enviado.',newsletterButton:'Quero receber',newsletterSending:'Enviando…',newsletterPending:'Quase lá: enviamos um link de confirmação. Confira sua caixa de entrada e a pasta de spam.',newsletterError:'Não recebemos confirmação da inscrição. Tente novamente em alguns instantes.',newsletterDuplicate:'Este endereço não pôde ser adicionado. Se já estiver inscrito, confira o e-mail de confirmação; se não, tente outro endereço.',newsletterTryAnother:'Tentar outro endereço',newsletterInvalidEmail:'Digite um endereço de e-mail válido.',newsletterValidation:'Confirme o consentimento para continuar.',
  },
  en: {
    footerContactKicker: 'Let’s talk',
    sidebarBack: 'Back to blog',
    shareTitle: 'Share this article',
    shareDescription: 'A good idea deserves to be shared.',
    shareTelegram: 'Share on Telegram',
    shareEmail: 'Share by email',
    shareEmailLabel: 'Email',
    shareNewTab: 'opens in a new tab',
    shareLinkLabel: 'Article address to copy',
    search: 'Search articles', searchButton: 'Search', language: 'Switch Pausa do café to Portuguese', themeLight: 'Switch to light mode', themeDark: 'Switch to dark mode',
    eyebrow: 'BLOG', title: 'Pausa do café', intro: 'Between one piece of work and the next, I share reflections, discoveries and a few provocations about the creative world. Bring your coffee and see what you find here.',
    index: 'Latest articles', featured: 'Featured article', empty: 'I haven’t published anything here yet. The first articles are on their way.', noResults: 'No articles match this search.', clear: 'Clear search',
    location: '· FORTALEZA, BRAZIL', archiveKicker: 'FROM THE ARCHIVE', archiveTitle: 'Older articles',
    preview: 'TEST POST', read: 'Read', reading: (n: number) => `${n} min read`, back: '← Back to Pausa do café', backFull: '← Back to Pausa do café', demo: 'TEST POST · Sample text for reviewing the layout; this is not a published article.', demoAuthor: 'Layout example', unavailable: 'This article is currently available in Portuguese only.', unavailableShort: 'Portuguese only',
    reflectionLabel: 'A thought to keep', reflectionAria: 'Reflection note', toc: 'In this article', tocLabel: 'Article contents', references: 'References', source: 'Source', related: 'Other ideas to explore', relatedEmpty: 'There are no other published articles to recommend yet. Browse the journal to keep exploring.', relatedLabel: 'Other ideas to explore', readArticle: 'Read article', copy: 'Copy link', copied: 'Link copied!', copyError: 'Could not copy the link. Select and copy the address below.', share: 'Share', shareEnd: 'Share this article', newsletterConfirmed: 'Your subscription is confirmed. Thanks for following Pausa do café.',
    footerArticleTitle: 'Want to talk about an idea?', footerArticleText: 'If something here resonated with you, or if you have a project in mind, you can get in touch.', footerIndexTitle: 'Want to talk about a project?', footerIndexText: 'If it involves visual identity, art direction or a project you’re starting, you can get in touch.', contact: 'Get in touch ↗',
    categoryFilter:'Category',allCategories:'All',nextPage:'Next page',previousPage:'Previous page',page:(current:number,total:number)=>`Page ${current} of ${total}`,shareLinkedIn:'Share on LinkedIn',shareWhatsApp:'Share on WhatsApp',authorKicker:'BEHIND THE WORDS',publishedLabel:'Published',readingLabel:'Reading',readingValue:(minutes:number)=>String(minutes)+' min',authorRole:'Art director · Fortaleza, Brazil',authorBio:'I work with ideas, images and the choices behind them. Here I share what I learn, notice and question about design, creativity and technology. Every now and then, I even reach a conclusion.',authorPortfolio:'Portfolio',previewAuthorRole:'Editorial preview',previewAuthorBio:'This sample article previews the author signature used across Pausa do café.',newsletterEyebrow:'NEWSLETTER',newsletterBlogTitle:'Subscribe to the newsletter',newsletterBlogDescription:'Get new articles and design references straight to your inbox.',newsletterBlogButton:'Subscribe',newsletterTitle:'For anyone who is as into design as they are into coffee.',newsletterDescription:"Not everything fits in a blog. So if, like the Maya and the Aztecs, you still use email, this little coffee break is for you. You'll get blog updates, a handpicked set of references (because digging up good stuff can be a pain) and exclusive notes on design, creativity and visual culture. All without opening 37 tabs.",newsletterEmail:'Add your email here',newsletterConsent:'I agree to receive the Mais um Cafezinho newsletter by email and have read the',newsletterPrivacy:'Privacy Policy',newsletterOnly:'Handpicked content, no spam. Unsubscribe anytime.',newsletterChecking:'Checking availability…',newsletterUnavailable:'Sign-ups are temporarily unavailable while the service is being configured. No data was sent.',newsletterButton:'Sign me up',newsletterSending:'Sending…',newsletterPending:'Almost there: we sent a confirmation link. Check your inbox and spam folder.',newsletterError:'We did not receive confirmation of your sign-up. Please try again shortly.',newsletterDuplicate:'This address could not be added. If you are already subscribed, check your confirmation email; otherwise, try another address.',newsletterTryAnother:'Try another email',newsletterInvalidEmail:'Enter a valid email address.',newsletterValidation:'Please confirm your consent to continue.',
  },
} as const;

export function journalPostForLocale(post: JournalPost, locale: JournalLocale) {
  const translation = locale === 'en' ? post.translations?.en : undefined;
  return {title: translation?.title || post.title, summary: translation?.summary || post.summary, content: translation?.content || post.content, markdownTree:translation?.markdownTree||post.markdownTree,seo:translation?(translation.seo||{title:translation.title,description:translation.summary}):post.seo,coverAlt:translation?.coverAlt||post.cover?.alt,translated: locale === 'pt' || Boolean(translation)};
}

export function formatJournalDateLocale(date: string, locale: JournalLocale, compact = false) {
  const value = new Date(`${date}T12:00:00Z`);
  const formatter = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'pt-BR', {day: 'numeric', month: compact ? 'short' : 'long', year: 'numeric', timeZone: 'UTC'});
  if (locale === 'en' || !compact) return formatter.format(value);
  const parts = formatter.formatToParts(value);
  return ['day', 'month', 'year'].map(type => parts.find(part => part.type === type)?.value).join(' ');
}
