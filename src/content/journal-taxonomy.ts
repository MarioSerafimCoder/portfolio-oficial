import type {JournalCategory, JournalPost} from './journal';

// Editorial readiness policy, not a Google minimum: avoid indexing near-empty
// filters that repeat the blog. New publications re-evaluate this at build time.
export const minimumCategoryArticles = 3;
export function categoryIsIndexable(posts: readonly JournalPost[], category: JournalCategory, locale: 'pt' | 'en' = 'pt') {
  return new Set(posts.filter(post => post.category === category && post.status === 'published' && !post.demo
    && (locale === 'pt' || post.translations?.en)).map(post => post.slug)).size >= minimumCategoryArticles;
}

export const categoryIntroductions: Record<'pt'|'en', Record<JournalCategory,string>> = {
  pt: {
    'identidade-visual': 'Uma identidade visual vai além do símbolo. Aqui reúno leituras sobre tipografia, cor, sistemas gráficos e as escolhas que ajudam uma marca a ser reconhecida nas suas diferentes aplicações.',
    branding: 'Como uma marca encontra sua voz e constrói significado? Estes textos discutem posicionamento, contexto cultural e decisões de identidade, com um olhar crítico para o que acontece antes e depois de criar um logo.',
    'direcao-de-arte': 'Direção de arte conecta conceito e linguagem visual. Estes textos exploram repertório, autoria e decisões criativas em imagens e campanhas, aproximando a prática do design das referências que formam nosso olhar.',
    processo: 'O trabalho criativo também acontece longe da tela. Aqui estão reflexões sobre pesquisa, perguntas, organização e critérios de decisão, da conversa inicial ao desenvolvimento de uma solução visual.',
    tecnologia: 'Ferramentas mudam o jeito de criar, mas não substituem critérios. Aqui discuto inteligência artificial, autoria e trabalho criativo, observando as possibilidades e os limites da tecnologia no design.',
    referencias: 'Repertório se constrói observando o mundo. Estes textos aproximam design, cultura visual e experiências locais, com atenção às ideias que aparecem fora das tendências e ajudam a encontrar caminhos próprios.',
  },
  en: {
    'identidade-visual': 'A visual identity goes beyond a symbol. These articles explore typography, colour, graphic systems and the choices that help a brand remain recognisable across different applications.',
    branding: 'How does a brand find its voice and build meaning? These articles discuss positioning, cultural context and identity decisions, looking critically at what happens before and after designing a logo.',
    'direcao-de-arte': 'Art direction connects concept and visual language. These articles explore references, authorship and creative decisions in images and campaigns, connecting design practice with the influences that shape our perspective.',
    processo: 'Creative work also happens away from the screen. Here are reflections on research, questions, organisation and decision criteria, from the first conversation to developing a visual solution.',
    tecnologia: 'Tools change how we create, but do not replace judgement. These articles discuss artificial intelligence, authorship and creative work, considering the possibilities and limits of technology in design.',
    referencias: 'Creative references grow from observing the world. These articles connect design, visual culture and local experiences, looking for ideas beyond trends that can help us find our own paths.',
  },
};
