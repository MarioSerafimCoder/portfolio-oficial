import type {Metadata} from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {commercialServices, commercialSeoApproved, type CommercialServiceSlug} from '@/content/commercial-services';
import {projects} from '@/content/projects';
import {site} from '@/content/site';
import {siteOrigin} from '@/lib/site-origin';
import {QuietDisclosures} from '@/components/quiet-disclosures';
import {WhatsAppLink} from '@/components/whatsapp-link';
import {localizedMetadata} from '@/i18n/metadata';
import '@/app/services.css';

export function serviceMetadata(slug: CommercialServiceSlug): Metadata {
  const service = commercialServices[slug];
  const metadata = localizedMetadata({title: service.title, description: service.description, robots: {index: commercialSeoApproved, follow: true}}, `/servicos/${slug}`, 'pt');
  return {...metadata, title: {absolute: service.title}};
}

export default function ServicePage({slug}: {slug: CommercialServiceSlug}) {
  const service = commercialServices[slug];
  const path = `/servicos/${slug}`;
  const url = siteOrigin + path;
  const data = [
    {'@context': 'https://schema.org', '@type': 'Person', '@id': `${siteOrigin}/#person`, name: site.name, url: siteOrigin, jobTitle: 'Diretor de arte e designer gráfico', homeLocation: {'@type': 'City', name: 'Fortaleza'}, sameAs: [site.linkedin, site.instagram, site.behance]},
    {'@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url}#webpage`, url, name: service.title, description: service.description, inLanguage: 'pt-BR', about: {'@id': `${url}#service`}},
    {'@context': 'https://schema.org', '@type': 'Service', '@id': `${url}#service`, name: service.label, serviceType: service.label, url, description: service.description, provider: {'@id': `${siteOrigin}/#person`}, areaServed: [{'@type': 'City', name: 'Fortaleza'}, {'@type': 'Country', name: 'Brasil'}]},
    {'@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{name: 'Início', item: siteOrigin}, {name: service.label, item: url}].map((item, i) => ({'@type': 'ListItem', position: i + 1, ...item}))},
  ];
  return <main id="conteudo" className="commercial-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(data).replace(/</g, '\\u003c')}}/>
    <section className="section-wrap commercial-heading">
      <nav aria-label="Caminho da página"><Link href="/">Início</Link><span aria-hidden="true"> / </span><span>{service.label}</span></nav>
      <div className="commercial-kicker"><span className="eyebrow">Atuação / {service.number}</span><span>Fortaleza · Brasil</span></div>
      <h1>{service.h1}</h1><div className="commercial-intro"><p>{service.intro}</p><p>{service.lead}</p></div>
      <a className="text-link" href="#projetos-do-servico">Ver o trabalho de perto ↘</a>
    </section>
    <figure className="section-wrap commercial-feature"><Image src={service.image} alt={service.imageAlt} width={1600} height={900} sizes="(max-width:700px) 90vw, 88vw" style={{width:'100%',height:'auto'}}/><figcaption>{service.caption}</figcaption></figure>
    <div className="section-wrap commercial-story">{service.sections.map((section,i) => <section key={section.title}><span className="eyebrow">0{i+1}</span><div><h2>{section.title}</h2><p>{section.body}</p></div></section>)}</div>
    <section className="section-wrap commercial-deliverables"><h2>{service.detailTitle}</h2><dl>{service.details.map(([title,body]) => <div key={title}><dt>{title}</dt><dd>{body}</dd></div>)}</dl></section>
    <section id="projetos-do-servico" className="section-wrap commercial-projects"><span className="eyebrow">Projetos</span><h2>Do conceito ao uso.</h2><div>{service.projects.map(projectSlug => {
      const project = projects.find(p => p.slug === projectSlug)!;
      return <article key={projectSlug}><Link href={`/projetos/${projectSlug}`}><Image src={project.cover} alt={project.coverAlt} width={1000} height={700} sizes="(max-width:700px) 90vw, 42vw" style={{width:'100%',height:'auto'}}/><h3>{project.name} <span aria-hidden="true">↗</span></h3></Link><p>{project.nature}{projectSlug === 'rooftop' ? ' · Identidade e apresentação editorial' : ' · Aplicações exibidas em mockups'}</p></article>;
    })}</div></section>
    <section className="section-wrap commercial-faq"><span className="eyebrow">Perguntas</span><h2>Antes de começar.</h2><QuietDisclosures>{service.faq.map(([question,answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</QuietDisclosures></section>
    <section className="section-wrap commercial-next"><span className="eyebrow">{slug === 'design-editorial' ? 'Orçamento' : 'Próximo passo'}</span><h2>O que precisa ganhar forma?</h2><p>Me conte o contexto, o material que você precisa e o prazo pretendido. Escopo, revisões, formatos e disponibilidade são alinhados antes de começar.</p><div><Link className="pill filled" href={`/contato?servico=${slug}#contato`}>{service.cta} ↗</Link><WhatsAppLink className="text-link" context={`o serviço de ${service.label}`}/></div></section>
    <nav className="section-wrap commercial-related" aria-label="Continue explorando"><Link className="text-link" href={`/servicos/${service.next}`}>{commercialServices[service.next].label} ↗</Link>{service.article && <Link href={`/blog/${service.article}`}>{service.articleLabel} ↗</Link>}<Link href="/">Voltar ao portfólio ↗</Link></nav>
  </main>;
}
