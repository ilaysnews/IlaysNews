(async function(){
const {createClient}=window.supabase;
const client=createClient(window.ILAYS_SUPABASE_URL,window.ILAYS_SUPABASE_PUBLISHABLE_KEY);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const {data,error}=await client.from("articles").select("title,slug,summary,category,image_url,published_at,is_demo").eq("status","published").order("published_at",{ascending:false}).limit(30);
if(error){console.error("ILAYS News feed:",error.message);return}
const articles=data||[];
// Keep the original editorial demo content and photography until the first article is published.
if(articles.length===0){console.info("ILAYS NEWS: showing original homepage examples; no published Supabase articles yet.");return;}
const date=a=>a.published_at?new Date(a.published_at).toLocaleString("so-SO",{dateStyle:"medium",timeStyle:"short"}):"ILAYS NEWS";
const url=a=>"/article/"+encodeURIComponent(a.slug);
const demo=a=>a.is_demo?'<span class="demo-label">TUSALE</span>':"";
const image=(a,cls="")=>a.image_url?'<img class="'+cls+'" src="'+esc(a.image_url)+'" alt="'+esc(a.title)+'">':'<div class="'+cls+' news-placeholder" aria-hidden="true"></div>';
const lead=document.querySelector(".lead-story");
if(lead){
 if(articles.length){const a=articles[0];lead.innerHTML='<a class="lead-image image-overlay" href="'+url(a)+'">'+image(a)+'<span class="image-tag">'+(a.is_demo?'TUSALE · ':'')+esc(a.category)+'</span></a><div class="lead-copy"><div class="meta">'+demo(a)+'<span class="category">'+esc(a.category)+'</span><span>•</span><time>'+esc(date(a))+'</time></div><h1><a href="'+url(a)+'">'+esc(a.title)+'</a></h1><p>'+esc(a.summary)+'</p><a class="read-link" href="'+url(a)+'">Akhri warbixinta <span>→</span></a></div>'}
 else{lead.innerHTML='<div class="empty-news">Weli warar lama daabicin. Wararka cusub waxay halkan ka soo muuqan doonaan marka tifaftiruhu daabaco.</div>'}
}
const side=document.querySelector(".side-stories");
if(side){side.innerHTML=articles.slice(1,4).map(a=>'<article class="side-story"><a href="'+url(a)+'">'+image(a)+'</a><div><div class="meta">'+demo(a)+'<span class="category">'+esc(a.category)+'</span><time>'+esc(date(a))+'</time></div><h2><a href="'+url(a)+'">'+esc(a.title)+'</a></h2><a href="'+url(a)+'" class="small-arrow">Akhri <span>→</span></a></div></article>').join("")}
const grid=document.querySelector(".latest-grid");
if(grid){grid.innerHTML=articles.slice(0,9).map(a=>'<article class="news-card"><a href="'+url(a)+'">'+image(a)+'</a><div class="card-body"><div class="meta">'+demo(a)+'<span class="category">'+esc(a.category)+'</span><time>'+esc(date(a))+'</time></div><h3><a href="'+url(a)+'">'+esc(a.title)+'</a></h3><p>'+esc(a.summary)+'</p><a href="'+url(a)+'" class="read-more">Sii akhri →</a></div></article>').join("")||'<p class="empty-news">Weli warar lama daabicin. Fadlan mar kale booqo.</p>'}
const region=document.querySelector(".dark-band"),regionArticle=articles.find(a=>a.category==="Somaliland");
if(region){region.hidden=!regionArticle;if(regionArticle){const box=region.querySelector(".region-feature");box.innerHTML='<a class="region-feature-link" href="'+url(regionArticle)+'">'+image(regionArticle)+'<div>'+demo(regionArticle)+'<span class="category">'+esc(regionArticle.category)+'</span><h3>'+esc(regionArticle.title)+'</h3><span class="light-meta">'+esc(date(regionArticle))+'</span></div></a>'}}
const categorySection=document.querySelector(".category-sections");
const regional=articles.filter(a=>["Soomaaliya","Afrika","Dunida"].includes(a.category));
if(categorySection){categorySection.hidden=!regional.length;if(regional.length){const a=regional[0],wide=categorySection.querySelector(".wide-card");wide.innerHTML='<a href="'+url(a)+'">'+image(a)+'</a><div class="wide-copy">'+demo(a)+'<span class="category">'+esc(a.category)+'</span><h3><a href="'+url(a)+'">'+esc(a.title)+'</a></h3><p>'+esc(a.summary)+'</p><a href="'+url(a)+'" class="read-more">Sii akhri →</a></div>';categorySection.querySelector(".brief-list").innerHTML=regional.slice(1,4).map((item,i)=>'<article><span class="brief-number">'+String(i+1).padStart(2,"0")+'</span><div>'+demo(item)+'<span class="category">'+esc(item.category)+'</span><h3><a href="'+url(item)+'">'+esc(item.title)+'</a></h3><time>'+esc(date(item))+'</time></div></article>').join("")}}
const opinion=articles.find(a=>a.category==="Aragti"),opinionSection=document.querySelector(".opinion-section");
if(opinionSection){opinionSection.hidden=!opinion;if(opinion){const copy=opinionSection.querySelector(".opinion-grid > article");copy.innerHTML='<div class="quote-mark">“</div>'+demo(opinion)+'<span class="category">ARAGTI</span><h3><a href="'+url(opinion)+'">'+esc(opinion.title)+'</a></h3><p>'+esc(opinion.summary)+'</p><a class="read-more" href="'+url(opinion)+'">Sii akhri →</a>';const photo=opinionSection.querySelector(".opinion-image");photo.innerHTML=opinion.image_url?image(opinion):'<div class="news-placeholder"></div>'}}
})();