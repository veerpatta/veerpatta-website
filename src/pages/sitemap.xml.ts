import type { APIRoute } from 'astro';
import {site} from '../data/site';
// Every page lists its English and Hindi versions as alternates, so Google shows each family the page in their language.
// lastmod is the build date: the committed _site/ is rebuilt whenever the site changes.
export const GET:APIRoute=()=>{
 const pages=['','about','academics','admissions','admissions/pre-primary','admissions/class-11','beyond','digital','contact','faq','gallery','news','privacy'];
 const lastmod=new Date().toISOString().slice(0,10);
 const entry=(en:string,hi:string,self:string,def=en)=>`<url><loc>${self}</loc><lastmod>${lastmod}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="hi" href="${hi}"/><xhtml:link rel="alternate" hreflang="x-default" href="${def}"/></url>`;
 const urls:string[]=[];
 for(const p of pages){
  const en=`${site.url}/en/${p?p+'/':''}`, hi=`${site.url}/hi/${p?p+'/':''}`;
  // Matches SiteLayout: the two campaign landings default to Hindi.
  const def=p==='admissions/pre-primary'||p==='admissions/class-11'?hi:en;
  urls.push(entry(en,hi,en,def),entry(en,hi,hi,def));
 }
 const enNews=`${site.url}/news/2025-01-15-sports-day-en/`, hiNews=`${site.url}/news/2025-01-15-sports-day-hi/`;
 urls.push(entry(enNews,hiNews,enNews),entry(enNews,hiNews,hiNews));
 return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
};
