import {load} from 'cheerio';
export function renderPage(source,config){
 const $=load(source.replaceAll('ClearPath',config.brand).replaceAll('hello@world.com',config.email).replaceAll('hello@clearpath.com',config.email));
 $('a[href="https://framer.link/drukarov"]').attr('href',`https://wa.me/${config.whatsapp}`);
 const replace=value=>value.replace(/ClearPath|clear[—–-]path/g,config.brand).replace(/hello@(?:world|clearpath)\.com/g,config.email).replace(/\s+[—–]\s+/g,', ');
 $('title').text(config.displayName);
 $('meta[content]').each((i,e)=>$(e).attr('content',replace($(e).attr('content'))));
 $('*').contents().each((i,node)=>{if(node.type==='text'&&!['script','style'].includes(node.parent?.name))node.data=replace(node.data);});
 $('img[alt]').each((i,e)=>$(e).attr('alt',replace($(e).attr('alt'))));
 $('a[href^="mailto:"]').attr('href',`mailto:${config.email}`);
 $('.framer-azep56,.framer-e6kwu9-container,.framer-mjhimt-container,.framer-1fzbu87-container,#template-overlay,#__framer-badge-container').remove();
 $('.framer-1c0ypbu h2').empty().append('A Little Space<br>For Yourself.');
 $('.framer-1y1load p').text('Pause for a gentle breath. You do not need to have every answer to take the next step. There is space here for you.');
 const contact=$('<div class="shafaq-footer-contact"></div>');
 const address=$('<p><small>Visit the practice</small></p>').append($('<span>').text(config.address));
 const hours=$('<p><small>Opening hours</small></p>').append($('<span>').text(config.hours));
 contact.append(address,hours,$('<a>').attr('href',`mailto:${config.email}`).text(config.email),$('<a>').attr({href:`https://wa.me/${config.whatsapp}`,target:'_blank',rel:'noopener noreferrer'}).text(`WhatsApp ${config.phone}`));
 $('footer form').each((i,e)=>$(e).replaceWith(contact.clone()));$('footer .framer-1ilekqw').remove();
 $('.framer-1yegtnk').each((i,container)=>{
  const template=$(container).children('div').first().clone();if(!template.length)return;
  $(container).empty();for(const plan of config.pricing.plans){
   const card=template.clone().addClass('shafaq-plan-container');
   card.find('a').first().attr({href:`https://wa.me/${config.whatsapp}?text=${encodeURIComponent(`Hello Shafaq, I would like to enquire about ${plan.name}. Rate: PKR ${plan.price.toLocaleString('en-PK')} per ${plan.unit}. Please share availability and booking details.`)}`,'data-shafaq-unit':plan.unit,'data-shafaq-plan':plan.id}).prepend('<div class="shafaq-popular">MOST POPULAR</div>');
   card.find('.framer-1su8wzc h3').text(plan.name);card.find('.framer-2tjxst p').text(plan.description);
   const amounts=card.find('h2');amounts.first().text('₨');amounts.last().text(plan.price.toLocaleString('en-PK'));
   card.find('.framer-okkvn4 p').text(`/ ${plan.unit}`);
   ['framer-lr0pal','framer-17ex374','framer-1stcge','framer-1ei27sk'].forEach((cls,index)=>card.find('.'+cls+' p').text(plan.features[index]));
   $(container).append(card);
  }
 });
 // The customized Framer components render from configuration on the client.
 // Keep useful server markup, then mount without stale template hydration data.
 $('#main').removeAttr('data-framer-hydrate-v2');
 $('script[src="/forms.js"]').remove();
 $('head').append('<link rel="stylesheet" href="/site.css">');
 const serialized=JSON.stringify(config).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
 $('head').append(`<script>window.__SHAF_CONFIG__=${serialized};</script><script defer src="/site.js"></script>`);
 return $.html();
}
