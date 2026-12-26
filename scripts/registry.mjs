import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {filterNews} from '../web/assets/news-policy.mjs';
import {resolve} from 'node:path';
const web=resolve('web');
const read=async name=>readFile(resolve(web,name),'utf8');
const rows=s=>s.split(/\r?\n/).filter(x=>x.trim()&&!x.startsWith('#')).map(x=>x.split('|'));
const checkedUrl=s=>{const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password)throw Error('Unsafe url '+s);return u.href}
const catalog=rows(await read('catalog.txt')).map(([kind,topic,title,country,region,url,desc,language,access,deadline,eventDate],index)=>{if(!access)throw Error('Bad record: '+title);return {id:'resource-'+(index+1),kind,topic,title,country,region,url:checkedUrl(url),desc,language,access,deadline:deadline||null,eventDate:eventDate||null}});
const sources=rows(await read('sources.txt')).map(([country,region,language,title,url,topic],index)=>{if(!topic)throw Error('Bad source: '+title);return {id:'source-'+(index+1),kind:'source',topic,title,country,region,url:checkedUrl(url),desc:'جهة معرفية في '+country+'؛ '+topic+'. مصدر مرشح للاستكشاف والمتابعة.',language,access:'حسب المصدر'}});
const news=JSON.parse(await read('news.json'));

export const registry={catalog:[...catalog,...sources],news:filterNews(news.items).items,snapshot:news.snapshot};
export {sources};
