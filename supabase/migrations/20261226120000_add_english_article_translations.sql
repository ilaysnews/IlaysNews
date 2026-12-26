-- Add optional English translations while preserving all existing Somali article content.
alter table public.articles
  add column if not exists title_en text,
  add column if not exists summary_en text,
  add column if not exists body_en text,
  add column if not exists category_en text;

update public.articles set
 title_en='Today’s top stories: the facts, events and what they mean',
 summary_en='This is the day’s lead story. Replace this sample with a verified report and a concise overview for readers.',
 body_en='This is a sample lead story for ILAYS NEWS. Replace it with verified reporting, reliable sources and accurate details before publication.',
 category_en='Top Stories'
where slug='lead-wararka-waaweyn';

update public.articles set title_en='Business and the economy: key points to know today',summary_en='A sample report about business and the economy.',body_en='This is a sample business report. Replace it with verified facts, reliable sources and accurate details before publication.',category_en='Business' where slug='ganacsiga-tusaale';
update public.articles set title_en='Global changes and their impact on the region',summary_en='A sample report about international developments.',body_en='This is a sample international report. Replace it with verified reporting and reliable sources before publication.',category_en='World' where slug='dunida-tusaale';
update public.articles set title_en='New technology innovations and the future of work',summary_en='A sample report about technology.',body_en='This is a sample technology report. Replace it with verified facts and reliable sources before publication.',category_en='Technology' where slug='tiknoolajiyada-tusaale';
update public.articles set title_en='New report on regional political affairs',summary_en='A brief explanation of the event and its impact.',body_en='This is a sample political report. Replace it with verified facts, reliable sources and accurate details before publication.',category_en='Politics' where slug='siyaasadda-tusaale';
update public.articles set title_en='Analysis: the economy and emerging business opportunities',summary_en='Key developments that businesses should follow.',body_en='This is a sample economic analysis. Replace it with verified data, figures and reliable sources before publication.',category_en='Business' where slug='falanqayn-dhaqaale-tusaale';
update public.articles set title_en='The latest local and international sports news',summary_en='Results, analysis and team news.',body_en='This is a sample sports report. Replace it with verified results and current reporting before publication.',category_en='Sports' where slug='ciyaaraha-tusaale';
update public.articles set title_en='Reports and events from cities across Somaliland',summary_en='A sample report about Hargeisa and other cities in Somaliland.',body_en='This is a sample Somaliland report. Replace it with a verified event, location, date and reliable sources before publication.',category_en='Somaliland' where slug='somaliland-magaalooyin-tusaale';
update public.articles set title_en='Regional news: politics, economy and social affairs',summary_en='Follow important developments across the Horn of Africa and the continent.',body_en='This is a sample report about Africa and the Horn of Africa. Replace it with verified reporting and reliable sources before publication.',category_en='Africa' where slug='afrika-tusaale';
update public.articles set title_en='News and developments from across the country',summary_en='A sample overview of news from Somalia.',body_en='This is a sample Somalia report. Replace it with verified information before publication.',category_en='Somalia' where slug='soomaaliya-tusaale';
update public.articles set title_en='Regional cooperation and East African affairs',summary_en='A sample overview of East African affairs.',body_en='This is a sample East Africa report. Replace it with verified information before publication.',category_en='East Africa' where slug='bariga-afrika-tusaale';
update public.articles set title_en='Major international developments',summary_en='A sample overview of global news.',body_en='This is a sample world news report. Replace it with verified information before publication.',category_en='World' where slug='dhacdooyinka-caalamka-tusaale';
update public.articles set title_en='Why is fact-checking essential in journalism?',summary_en='An editorial perspective on facts, impartiality and trust in the media.',body_en='This is a sample editorial. Replace it with an original opinion piece, clearly distinguished from news reporting, and verify all factual claims.',category_en='Opinion' where slug='aragti-xaqiiqooyinka-tusaale';
