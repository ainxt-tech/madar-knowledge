// A short attributed excerpt of a feed's own description, never the article body.
// No model, translation service, or paid API; never invent content from a title.
export function makeExcerpt(value,title=''){
 if(typeof value!=='string')return '';
 let text=value.replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/(?:script|style)>/gi,' ').replace(/<[^>]{0,2048}>/g,' ').replace(/https?:\/\/\S+/gi,' ').replace(/\s+/g,' ').trim();
 // Publisher credits, subscriptions and navigation are not article summaries.
 const promo=/(?:ScienceAlert stories are written|don't miss a story|subscribe to (?:our|the)|sign up (?:for|to)|read (?:the )?full (?:article|story)|continue reading|follow us on|اشترك في نشرتنا|تابعونا على|اقرأ المزيد|suscr[ií]bete|abonnez-vous)/iu;
 const marker=text.search(promo);if(marker>=0)text=text.slice(0,marker).trim();
 if(/^(?:these|this|that|it|you)\b/i.test(text)&&text.split(/\s+/).length<13)return '';
 if(text.length<36||/^(?:read more|continue reading|click here|اقرأ المزيد|تابع القراءة)\b/i.test(text))return '';
 const normalized=s=>s.normalize('NFKC').replace(/[\p{P}\p{S}\s]/gu,'').toLowerCase();
 if(normalized(text)===normalized(title)||normalized(text).startsWith(normalized(title))&&text.length<title.length+25)return '';
 let words=text.split(/\s+/);
 // 22 words and 205 Unicode code points. For languages without word spaces, enforce the character cap.
 let excerpt=words.slice(0,22).join(' '),clipped=words.length>22;
 if([...excerpt].length>205){excerpt=[...excerpt].slice(0,205).join('');const boundary=excerpt.lastIndexOf(' ');if(boundary>120)excerpt=excerpt.slice(0,boundary);clipped=true}
 excerpt=excerpt.replace(/[,:;،؛\s]+$/,'');
 return excerpt+(clipped?'…':'');
}
// Do not republish feed material that explicitly limits syndication to private use.
export const feedRestricted=xml=>/personal\s+use\s+only|(?:reuse|republication|redistribution)\s+(?:is\s+)?prohibited|not\s+for\s+republication|all\s+commercial\s+or\s+other\s+reuse\s+prohibited/i.test(String(xml).slice(0,12000));
