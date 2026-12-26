(async function(){
const {createClient}=window.supabase;
const db=createClient(window.ILAYS_SUPABASE_URL,window.ILAYS_SUPABASE_PUBLISHABLE_KEY);
const {data,error}=await db.from("articles").select("title,title_en,slug,summary,summary_en,category,category_en,image_url,published_at").eq("status","published").eq("is_demo",true);
if(error){console.error("ILAYS NEWS CMS:",error.message);return;}
const stories=Object.fromEntries((data||[]).map(a=>[a.slug,a]));
const english=window.ILAYS_LANG&&window.ILAYS_LANG()==="en";
const value=(a,field)=>english&&a[field+"_en"]?a[field+"_en"]:a[field];
const txt=(el,v)=>{if(el&&v!=null)el.textContent=v;};
const img=(el,a)=>{if(el&&a&&a.image_url){el.src=a.image_url;el.alt=value(a,"title")||el.alt;}};
const href=(el,a)=>{if(el&&a)el.href="/article/"+encodeURIComponent(a.slug);};
const lead=stories["lead-wararka-waaweyn"],lr=document.querySelector(".lead-story");
if(lead&&lr){img(lr.querySelector(".lead-image img"),lead);txt(lr.querySelector(".lead-copy h1"),value(lead,"title"));txt(lr.querySelector(".lead-copy p"),value(lead,"summary"));txt(lr.querySelector(".lead-copy .category"),value(lead,"category"));href(lr.querySelector(".read-link"),lead);href(lr.querySelector(".lead-image"),lead);}
["ganacsiga-tusaale","dunida-tusaale","tiknoolajiyada-tusaale"].forEach((s,i)=>{const a=stories[s],r=document.querySelectorAll(".side-story")[i];if(!a||!r)return;img(r.querySelector("img"),a);txt(r.querySelector("h2"),value(a,"title"));txt(r.querySelector(".category"),value(a,"category"));href(r.querySelector(".small-arrow"),a);});
["siyaasadda-tusaale","falanqayn-dhaqaale-tusaale","ciyaaraha-tusaale"].forEach((s,i)=>{const a=stories[s],r=document.querySelectorAll(".news-card")[i];if(!a||!r)return;img(r.querySelector(":scope > img"),a);txt(r.querySelector("h3"),value(a,"title"));txt(r.querySelector(".card-body p"),value(a,"summary"));txt(r.querySelector(".category"),value(a,"category"));href(r.querySelector(".read-more"),a);});
const region=stories["somaliland-magaalooyin-tusaale"],rr=document.querySelector(".region-feature");
if(region&&rr){img(rr.querySelector("img"),region);txt(rr.querySelector("h3"),value(region,"title"));href(rr,region);}
const africa=stories["afrika-tusaale"],wide=document.querySelector(".wide-card");
if(africa&&wide){img(wide.querySelector("img"),africa);txt(wide.querySelector("h3"),value(africa,"title"));txt(wide.querySelector("p"),value(africa,"summary"));href(wide.querySelector(".read-more"),africa);}
["soomaaliya-tusaale","bariga-afrika-tusaale","dhacdooyinka-caalamka-tusaale"].forEach((s,i)=>{const a=stories[s],r=document.querySelectorAll(".brief-list article")[i];if(!a||!r)return;txt(r.querySelector("h3"),value(a,"title"));txt(r.querySelector(".category"),value(a,"category"));href(r,a);});
const op=stories["aragti-xaqiiqooyinka-tusaale"],or=document.querySelector(".opinion-grid > article");
if(op&&or){txt(or.querySelector("h3"),value(op,"title"));txt(or.querySelector("p"),value(op,"summary"));img(document.querySelector(".opinion-image img"),op);href(or,op);}
})();