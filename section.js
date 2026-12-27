(async function(){
const $=id=>document.getElementById(id);
const type=new URLSearchParams(location.search).get("type")||"news";
const lang=window.ILAYS_LANG?.()||"so", en=lang==="en", locale=en?"en-US":"so-SO";
const copy={
breaking:{so:["WAR DEGDEG AH","War degdeg ah","Wararka ugu dambeeya ee u baahan in si degdeg ah loo ogaado.","Wararkii ugu dambeeyay"],en:["BREAKING NEWS","Breaking News","Urgent developments, verified updates and essential context.","Latest updates"]},
live:{so:["WARAR TOOS AH","Warar toos ah","La soco dhacdooyinka socda iyo warbixinnada waqtiga-dhabta ah.","Wararkii tooska ahaa"],en:["LIVE COVERAGE","Live Coverage","Follow developing events with timely updates and context.","Live updates"]},
investigation:{so:["BAADHITAAN","Baadhitaanno","Warbixinno qoto dheer oo ku dhisan caddayn, xog iyo dabagal.","Baadhitaannadii ugu dambeeyay"],en:["INVESTIGATIONS","Investigations","Original reporting built on evidence, documents and accountability.","Latest investigations"]},
analysis:{so:["FALANQAYN","Falanqayn","Macnaha ka dambeeya cinwaannada: xog, duruus iyo aragti khubaro.","Falanqayntii ugu dambeysay"],en:["IN-DEPTH ANALYSIS","In-depth Analysis","The context behind the headlines: evidence, insight and expert perspectives.","Latest analysis"]},
opinion:{so:["ARAGTI","Aragti","Fikrado, faallooyin iyo aragtiyo si cad uga duwan warbixinta tooska ah.","Aragtiyadii ugu dambeeyay"],en:["OPINION","Opinion","Commentary and perspectives, clearly distinguished from news reporting.","Latest opinion"]},
news:{so:["NEWSROOM","Wararka","Warbixinno la hubiyey, xog iyo aragti.","Wararkii ugu dambeeyay"],en:["NEWSROOM","News","Verified reporting, context and essential updates.","Latest news"]}
};
const c=(copy[type]||copy.news)[en?"en":"so"];
$("sectionKicker").textContent=c[0];$("sectionTitle").textContent=c[1];$("sectionDescription").textContent=c[2];$("sectionListTitle").textContent=c[3];$("sectionDate").textContent=new Intl.DateTimeFormat(locale,{dateStyle:"long"}).format(new Date());$("year").textContent=new Date().getFullYear();
document.title=c[1]+" — ILAYS NEWS";
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
const val=(a,f)=>(en&&a[f+"_en"])||a[f]||"";
const link=a=>"/article/"+encodeURIComponent(a.slug);
try{
const db=window.supabase.createClient(window.ILAYS_SUPABASE_URL,window.ILAYS_SUPABASE_PUBLISHABLE_KEY);
const {data,error}=await db.from("articles").select("*").eq("status","published").eq("editorial_type",type).eq("is_demo",true).order("published_at",{ascending:false,nullsFirst:false}).limit(30);
if(error)throw error;
const articles=(data||[]).filter(a=>a.slug&&a.title);
$("sectionCount").textContent=articles.length+" "+(en?"stories":"warbixinood");
if(!articles.length){$("sectionLead").append(make("p","empty-state",en?"No stories in this section yet.":"Weli qaybtaan warbixin laguma daabicin."));return}
const lead=articles[0], feature=make("article","editorial-lead");
if(lead.image_url){const a=make("a","editorial-lead-image");a.href=link(lead);const img=make("img","", "");img.src=lead.image_url;img.alt=val(lead,"title");img.loading="eager";a.append(img);feature.append(a)}
const body=make("div","editorial-lead-copy");body.append(make("span","editorial-type-label",c[0]));body.append(make("div","editorial-meta",(lead.author_name||lead.author||"ILAYS NEWS")+" · "+new Intl.DateTimeFormat(locale,{dateStyle:"medium"}).format(new Date(lead.published_at||lead.created_at))));
const h=make("h2","");const a=make("a","",val(lead,"title"));a.href=link(lead);h.append(a);body.append(h);if(val(lead,"summary"))body.append(make("p","",val(lead,"summary")));feature.append(body);$("sectionLead").append(feature);
articles.slice(1).forEach(article=>{const card=make("article","editorial-card");if(article.image_url){const a=make("a","editorial-card-image");a.href=link(article);const img=make("img","");img.src=article.image_url;img.alt=val(article,"title");img.loading="lazy";a.append(img);card.append(a)}const meta=make("div","editorial-meta",(article.author_name||article.author||"ILAYS NEWS")+" · "+new Intl.DateTimeFormat(locale,{dateStyle:"medium"}).format(new Date(article.published_at||article.created_at)));card.append(meta);const h=make("h3","");const a=make("a","",val(article,"title"));a.href=link(article);h.append(a);card.append(h);if(val(article,"summary"))card.append(make("p","",val(article,"summary")));$("sectionStories").append(card)});
}catch(e){console.error("ILAYS section load failed",e);$("sectionLead").append(make("p","empty-state",en?"Stories could not be loaded.":"Warbixinnada lama soo dejin karo."))}
})();