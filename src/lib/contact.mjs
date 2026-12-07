export function briefingText({name,email,type,description,budget='',whatsapp='',industry='',deadline=''},locale='pt') {
  if(locale==='en')return `Hi, Mário!\n\nMy name is ${name}.\nReply email: ${email}\nProject type: ${englishProjectType(type)}\nIndustry: ${industry || 'Not provided'}\nEstimated investment: ${budget || 'Not provided'}\nPreferred deadline: ${deadline || 'To be agreed'}\nWhatsApp: ${whatsapp || 'Not provided'}\n\n${description || "I'd rather discuss the details."}\n\nSent from Mário Serafim's portfolio.`;
  return `Olá, Mário!\n\nMeu nome é ${name}.\nE-mail de retorno: ${email}\nTipo de projeto: ${type}\nÁrea de atuação: ${industry || 'Não informada'}\nInvestimento previsto: ${budget || 'Não informado'}\nPrazo pretendido: ${deadline || 'A combinar'}\nWhatsApp: ${whatsapp || 'Não informado'}\n\n${description || 'Prefiro conversar sobre os detalhes.'}\n\nEnviado a partir do portfólio Mário Serafim.`;
}
// Preserve the contract of the deployed Apps Script, including its type allowlist
// and minimum description length. Optional fields travel in the email body.
export function deliveryPayload(data, origin, submittedAt = new Date().toISOString()) {
  const types = {'Site ou experiência digital':'Experiência digital','Ainda não tenho certeza':'Quero entender as possibilidades','Design editorial, catálogo ou apresentação':'Quero entender as possibilidades'};
  const context = [`Solicitação: ${data.type}`, `Área de atuação: ${(data.industry || 'Não informada').slice(0,100)}`, `Investimento previsto: ${(data.budget || 'Não informado').slice(0,80)}`, `Prazo pretendido: ${(data.deadline || 'A combinar').slice(0,80)}`, `WhatsApp: ${(data.whatsapp || 'Não informado').slice(0,25)}`, ''].join('\n');
  const provenance = ['' , `Data do contato: ${submittedAt}`, `Origem: ${origin}`].join('\n');
  const description = (data.description.trim() || 'Prefiro conversar sobre os detalhes.').slice(0, Math.max(0, 1198 - context.length - provenance.length));
  return {whatsapp:(data.whatsapp || '').slice(0,25), industry:(data.industry || '').slice(0,100), budget:(data.budget || '').slice(0,100), summary:(data.description || 'Prefiro conversar sobre os detalhes.').trim().slice(0,750), name:data.name.trim(), email:data.email.trim(), type:types[data.type] || data.type,
    description: [context, description, provenance].join('\n')};
}
const englishProjectType=type=>({'Design editorial, catálogo ou apresentação':'Editorial design, catalogue or presentation','Identidade visual':'Visual identity','Branding':'Branding','Direção de arte':'Art direction','Site ou experiência digital':'Website or digital experience','Ainda não tenho certeza':"I'm not sure yet"}[type]||type);
export function mailtoDraft(data, recipient,locale='pt') {
  return `mailto:${recipient}?subject=${encodeURIComponent(locale==='en'?`New project — ${englishProjectType(data.type)}`:`Novo projeto — ${data.type}`)}&body=${encodeURIComponent(briefingText(data,locale))}`;
}
export function emlDraft(data,recipient,locale='pt') {
  const subject = locale==='en'?`New project - ${englishProjectType(data.type)}`:`Novo projeto - ${data.type}`;
  return `To: ${recipient}\r\nSubject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=\r\nX-Unsent: 1\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n${briefingText(data,locale).replace(/\n/g,'\r\n')}`;
}
