/* Beyond Games — optional, adult-only measurement. No game state or identity is sent. */
(() => {
  'use strict';
  const script=document.currentScript, game=script?.dataset.game;
  const games=['portal','business-adventure','gaji-challenge','mathquest-applied','sciencequest-applied','scam-shield','road-to-be-legend'];
  if(!games.includes(game)||window.BeyondAnalytics)return;
  const ID='G-X6N6TMSZ2H', KEY='beyond-games-analytics-consent-v1', DISABLE='ga-disable-'+ID;
  const titles={'portal':'Beyond Games','business-adventure':'Business Adventure','gaji-challenge':'Gaji Challenge','mathquest-applied':'MathQuest Applied','sciencequest-applied':'ScienceQuest Applied','scam-shield':'Scam Shield','road-to-be-legend':'Road to be Legend'};
  const events=['game_start','game_play','game_complete','game_milestone','challenge_complete'];
  let consent='off',loaded=false,played=false,prompt,settings;
  const live=location.origin==='https://grympha.github.io';
  function read(){try{return localStorage.getItem(KEY)||'unset'}catch{return 'off'}}
  function remember(v){try{localStorage.setItem(KEY,v);return localStorage.getItem(KEY)===v}catch{return false}}
  consent=read();window[DISABLE]=consent!=='adult-allow'||!live;
  const pageLocation=location.origin+location.pathname.replace(/index\.html$/,'');
  let ref='';try{ref=document.referrer?new URL(document.referrer).origin+'/':''}catch{}
  // Only use fixed campaign labels (not arbitrary URL input or identifiers).
  let source='';try{const q=new URLSearchParams(location.search),s=q.get('utm_source');if(['linkedin','facebook','instagram','tiktok','whatsapp','beyond-games'].includes(s))source=s}catch{}
  if(!source && /(^|\.)linkedin\.com$/i.test((()=>{try{return new URL(ref).hostname}catch{return ''}})()))source='linkedin';
  const metadata={game_id:game,page_location:pageLocation,page_title:titles[game],page_referrer:ref};
  if(source)metadata.campaign_source=source;
  function tag(){window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.gtag(...arguments)}
  function begin(){
    if(!live||consent!=='adult-allow'||loaded)return;
    loaded=true;window[DISABLE]=false;
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('set',{allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true,url_passthrough:false});
    tag('js',new Date());
    tag('config',ID,{send_page_view:false,...metadata,allow_google_signals:false,allow_ad_personalization_signals:false});
    tag('event','page_view',metadata);
    const js=document.createElement('script');js.async=true;js.src='https://www.googletagmanager.com/gtag/js?id='+ID;js.referrerPolicy='strict-origin';document.head.append(js);
  }
  function track(event){
    try{
      if(consent!=='adult-allow'||read()!=='adult-allow'||!live||!events.includes(event)||game==='portal')return;
      begin();
      if(!played){played=true;tag('event','game_play',metadata)}
      if(event!=='game_play')tag('event',event,metadata);
    }catch{/* Analytics must never interrupt play. */}
  }
  window.BeyondAnalytics=Object.freeze({track,preferences:()=>show()});
  function removeCookies(){
    // Same-origin GA cookies only. Never touch saved games, sign-in or other app storage.
    for(const raw of document.cookie.split(';')){
      const k=raw.trim().split('=')[0];
      if(k==='_ga'||k.startsWith('_ga_')){
        for(const suffix of ['', '; domain=grympha.github.io'])document.cookie=k+'=; Max-Age=0; path=/; SameSite=Lax'+suffix;
      }
    }
  }
  function apply(v){
    const old=consent;consent=remember(v)?v:'off';
    window[DISABLE]=consent!=='adult-allow'||!live;
    if(consent==='adult-allow'){
      if(loaded)tag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      else begin();
    }else{
      if(loaded)tag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      if(old==='adult-allow'||loaded)removeCookies();
    }
    close();updateSettings();
  }
  function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);return b}
  const ms=()=>document.documentElement.lang==='ms';
  function close(){prompt?.remove();prompt=null}
  function show(){
    if(prompt)return;
    const en=!ms();
    prompt=document.createElement('section');prompt.className='bg-analytics-prompt';prompt.setAttribute('aria-label',en?'Optional analytics':'Analitik pilihan');
    const heading=document.createElement('strong');heading.textContent=consent==='adult-allow'?(en?'Analytics is enabled':'Analitik diaktifkan'):consent==='off'?(en?'Analytics is off':'Analitik dimatikan'):(en?'Help improve Beyond Games?':'Bantu tambah baik Beyond Games?');
    const detail=document.createElement('p');detail.textContent=en?'Optional Google Analytics measures visits, play and completion with browser identifiers. No names, emails, answers or save data are sent by our tracking. No advertising. Only opt in if you are 18 or older.':'Google Analytics pilihan mengukur lawatan, permainan dan penyelesaian menggunakan pengecam pelayar. Nama, e-mel, jawapan dan simpanan tidak dihantar oleh penjejakan kami. Tiada iklan. Pilih benarkan hanya jika berumur 18 tahun ke atas.';
    const choices=document.createElement('div');choices.className='bg-analytics-actions';choices.append(button(en?'Allow analytics':'Benarkan analitik',()=>apply('adult-allow')),button(en?'No thanks':'Tidak, terima kasih',()=>apply('off')));
    const policy=document.createElement('a');policy.href='https://policies.google.com/privacy';policy.target='_blank';policy.rel='noopener noreferrer';policy.textContent=en?'Google privacy policy':'Dasar privasi Google';
    prompt.append(heading,detail,choices,policy);document.body.append(prompt);
  }
  function updateSettings(){if(settings)settings.textContent=ms()?'Privasi & analitik':'Privacy & analytics'}
  function init(){
    const style=document.createElement('style');style.textContent='.bg-analytics-prompt{position:fixed;bottom:12px;left:12px;z-index:2147483000;box-sizing:border-box;width:min(340px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;background:#142622;color:#f7faf8;border:1px solid #9fcabb;border-radius:12px;padding:13px;box-shadow:0 8px 26px #0005;font:14px/1.45 system-ui,sans-serif;text-align:left}.bg-analytics-prompt p{margin:7px 0;font:inherit;color:inherit}.bg-analytics-prompt strong{font-size:15px}.bg-analytics-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:9px 0}.bg-analytics-prompt button{box-sizing:border-box;display:block;width:100%;min-height:44px;padding:8px;background:#e8f3ea;color:#162b25;border:1px solid #9fcabb;border-radius:8px;font:600 13px/1.3 system-ui,sans-serif;text-align:center;cursor:pointer}.bg-analytics-prompt a{color:#c3e8d7;font-size:12px}.bg-analytics-settings{background:transparent!important;border:0!important;color:inherit!important;text-decoration:underline;font:inherit!important;padding:6px!important;min-height:32px!important;cursor:pointer}';document.head.append(style);
    if(game!=='road-to-be-legend'){
      settings=button('',show);settings.className='bg-analytics-settings';updateSettings();
      const host=document.querySelector('footer');const row=document.createElement('div');row.style.cssText='text-align:center;padding:4px 8px';row.append(settings);if(host)host.after(row);else document.body.append(row);
    }
    document.addEventListener('click',e=>{if(e.target.closest?.('[data-bg-privacy]'))show()});
    new MutationObserver(updateSettings).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    if(consent==='unset'&&live)show();
    else begin();
  }
  window.addEventListener('storage',e=>{if(e.key!==KEY&&e.key!==null)return;consent=read();window[DISABLE]=consent!=='adult-allow'||!live;if(consent==='adult-allow'){if(loaded)tag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});else begin()}else if(loaded){tag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});removeCookies()}close()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
