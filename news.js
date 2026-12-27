(async function(){
const $=id=>document.getElementById(id);
const lang=window.ILAYS_LANG?.()||"so", en=lang==="en", locale=en?"en-US":"so-SO";
const labels={top:en?"THE EDITOR'S PICK":"XULASHADA TIFAFTIRAHA",breaking:en?"BREAKING":"WAR DEGDEG AH",live:en?"LIVE":"TOOS",investigation:en?"INVESTIGATION":"BAADHITAAN",analysis:en?"ANALYSIS":"FALANQAYN",opinion:en?"OPINION":"ARAGTI",read:en?"Read story →":"Akhri warbixinta →"};
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const val=(a,k)=>(en&&a[k+"_en"])||a[k]||"";
const href=a=>"/article/"+encodeURIComponent(a.slug);
const date=a=>{const d=new Date(a.published_at||a.created_at);return Number.isNaN(d.getTime())?"":new Intl.DateTimeFormat(locale,{dateStyle:"medium"}).format(d)};
const meta=a=>make("div","front-meta",(a.author_name||a.author||"ILAYS NEWS")+" · "+date(a));
function card(a,kind="standard"){const n=make("article","front-card "+kind);if(a.image_url){const l=make("a","front-card-image");l.href=href(a);const im=make("img","");im.src=a.image_url;im.alt=val(a,"title");im.loading="lazy";l.append(im);n.append(l)}const c=make("div","front-card-copy");const tag=make("span","front-tag",labels[a.editorial_type]||val(a,"category"));c.append(tag,meta(a));const h=make("h3","");const l=make("a","",val(a,"title"));l.href=href(a);h.append(l);c.append(h);if(val(a,"summary"))c.append(make("p","",val(a,"summary")));n.append(c);return n}
function sectionStories(id,items,kind){const root=$(id);if(!root||!items.length)return;items.slice(0,3).forEach(a=>root.append(card(a,kind)));const section=root.closest("section");if(section)section.hidden=false}
const dateNode=$("todayDate");if(dateNode)dateNode.textContent=new Intl.DateTimeFormat(locale,{weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(new Date());
try{
if(!window.supabase?.createClient||!window.ILAYS_SUPABASE_URL||!window.ILAYS_SUPABASE_PUBLISHABLE_KEY)throw new Error("News service is not configured");
const db=window.supabase.createClient(window.ILAYS_SUPABASE_URL,window.ILAYS_SUPABASE_PUBLISHABLE_KEY);
const {data,error}=await db.from("articles").select("*").eq("status","published").eq("is_demo",true).order("published_at",{ascending:false,nullsFirst:false}).order("created_at",{ascending:false}).limit(80);
if(error)throw error;
const all=(data||[]).filter(a=>a.slug&&a.title);
const breaking=all.filter(a=>a.editorial_type==="breaking"),live=all.filter(a=>a.editorial_type==="live"),investigations=all.filter(a=>a.editorial_type==="investigation"),analysis=all.filter(a=>a.editorial_type==="analysis"),opinions=all.filter(a=>a.editorial_type==="opinion");
const general=all.filter(a=>!a.editorial_type||a.editorial_type==="news");
if(breaking.length){$("breakingSection").hidden=false;const a=make("a","",val(breaking[0],"title"));a.href=href(breaking[0]);$("breakingTicker").append(a)}
if(live.length){$("liveSection").hidden=false;live.slice(0,2).forEach(a=>$("liveStories").append(card(a,"live-card")))}
const lead=general[0]||all[0];
if(lead){const root=$("leadStory");if(lead.image_url){const l=make("a","lead-image-link");l.href=href(lead);const im=make("img","lead-image");im.src=lead.image_url;im.alt=val(lead,"title");im.loading="eager";l.append(im);root.append(l)}
const c=make("div","lead-copy");c.append(make("span","front-tag",val(lead,"category")||"ILAYS NEWS"),meta(lead));const h=make("h2","");const a=make("a","",val(lead,"title"));a.href=href(lead);h.append(a);c.append(h);if(val(lead,"summary"))c.append(make("p","",val(lead,"summary")));const more=make("a","lead-read",labels.read);more.href=href(lead);c.append(more);root.append(c);
general.filter(a=>a!==lead).slice(0,3).forEach(a=>$("storyGrid").append(card(a,"secondary-card")))}
sectionStories("investigationStories",investigations,"investigation-card");sectionStories("analysisStories",analysis,"analysis-card");sectionStories("opinionStories",opinions,"opinion-card");
const latest=general.filter(a=>a!==lead).slice(3,13);latest.forEach(a=>$("latestList").append(card(a,"latest-row")));
if(!all.length)$("leadStory").append(make("p","empty-state",en?"No published stories yet.":"Weli ma jiraan warar la daabacay."));
}catch(e){console.error("ILAYS frontpage load failed",e);$("leadStory").append(make("p","empty-state",en?"News could not be loaded.":"Wararka hadda lama soo dejin karo."))}
})();