(()=> {
"use strict";
const $=id=>document.getElementById(id);
const LANG_KEY="royalWeddingLanguage";
let lang=window.RWLanguage?.get?.()||localStorage.getItem(LANG_KEY)||"en";
let draft={};let page=0;let audioContext=null;let audioReady=false;let transitionTimer=null;
const total=6;
const words={
 en:{your:"Your Name",partner:"Your Partner",family:"Family details will appear here",date:"Date to be announced",time:"Time to be announced",venue:"Venue details to be announced",open:"OPEN INVITATION",continue:"CONTINUE",finish:"FINISH ✦",back:"← BACK",groom:"THE GROOM",bride:"THE BRIDE",familyYour:"Your Family",familyPartner:"Partner's Family",noEvents:"Wedding event details will appear here.",contact:"Contact",stay:"Stay",parking:"Parking"},
 hi:{your:"आपका नाम",partner:"आपके पार्टनर",family:"परिवार की जानकारी यहाँ दिखाई देगी",date:"तारीख जल्द घोषित होगी",time:"समय जल्द घोषित होगा",venue:"वेन्यू की जानकारी जल्द दी जाएगी",open:"निमंत्रण खोलें",continue:"आगे बढ़ें",finish:"समाप्त ✦",back:"← वापस",groom:"दूल्हा",bride:"दुल्हन",familyYour:"आपका परिवार",familyPartner:"पार्टनर का परिवार",noEvents:"शादी के कार्यक्रमों की जानकारी यहाँ दिखाई देगी।",contact:"संपर्क",stay:"ठहरने की व्यवस्था",parking:"पार्किंग"}
};
const t=()=>words[lang]||words.en;
function readDraft(){
 try{
  const key=localStorage.getItem("rwActiveDraftKey");
  if(key){const value=JSON.parse(localStorage.getItem(key)||"null");if(value&&typeof value==="object")return value;}
  const keys=Object.keys(localStorage).filter(k=>k.startsWith("rwInvitationDraft:"));
  for(let i=keys.length-1;i>=0;i--){const value=JSON.parse(localStorage.getItem(keys[i])||"null");if(value&&value.yourName!==undefined)return value;}
 }catch(error){console.warn("Could not read invitation draft",error);}
 return null;
}
function setText(id,value){const el=$(id);if(el)el.textContent=value||"";}
function setImage(id,src){const el=$(id);if(!el)return;const placeholder=el.parentElement?.querySelector(".portrait-placeholder");if(src){el.src=src;el.hidden=false;if(placeholder)placeholder.hidden=true;}else{el.hidden=true;if(placeholder)placeholder.hidden=false;}}
function safeMapUrl(value){try{const url=new URL(value);return ["https:","http:"].includes(url.protocol)?url.href:"";}catch{return "";}}
function formatDate(value){if(!value)return t().date;const date=new Date(value+"T00:00:00");if(Number.isNaN(date.getTime()))return value;return date.toLocaleDateString(lang==="hi"?"hi-IN":"en-IN",{day:"numeric",month:"long",year:"numeric"});}
function appendFamilyLine(container,label,value){if(!value)return;const p=document.createElement("p");p.textContent=label?label+" · "+value:value;container.append(p);}
function render(){
 setImage("yourPhoto",draft.yourPhotoData);setImage("partnerPhoto",draft.partnerPhotoData);
 const couple=draft.couplePhotoData;if(couple){$("couplePhoto").src=couple;$("couplePhotoWrap").hidden=false;}else $("couplePhotoWrap").hidden=true;
 const yourName=draft.yourName||t().your,partnerName=draft.partnerName||t().partner;
 const groomName=draft.creatorRole==="bride"?partnerName:yourName;
 const brideName=draft.creatorRole==="bride"?yourName:partnerName;
 setText("frontGroomName",groomName);setText("frontBrideName",brideName);
 setText("yourName",yourName);setText("partnerName",partnerName);
 setText("yourRole",draft.creatorRole==="bride"?(lang==="hi"?"दुल्हन":t().bride):(lang==="hi"?"दूल्हा":t().groom));
 setText("partnerRole",draft.creatorRole==="bride"?(lang==="hi"?"दूल्हा":t().groom):(lang==="hi"?"दुल्हन":t().bride));
 const familySummary=prefix=>[draft[prefix+"Father"],draft[prefix+"Mother"],draft[prefix+"Grandfather"],draft[prefix+"Grandmother"]].filter(Boolean).join(" · ");
 setText("yourFamily",familySummary("your"));setText("partnerFamily",familySummary("partner"));
 setText("familyYourName",yourName);setText("familyPartnerName",partnerName);
 const familyFields=[["Father","पिता","Father"],["Mother","माता","Mother"],["Grandfather","दादा","Grandfather"],["Grandmother","दादी","Grandmother"]];
 const renderFamily=(id,prefix)=>{const box=$(id);box.replaceChildren();familyFields.forEach(([key,hi,en])=>appendFamilyLine(box,lang==="hi"?hi:en,draft[prefix+key]));if(!box.children.length)appendFamilyLine(box,"",t().family);};
 renderFamily("familyYourDetails","your");renderFamily("familyPartnerDetails","partner");
 const extras=$("familyExtraLines");extras.replaceChildren();(draft.familyRows||[]).forEach(row=>{const vals=(row||[]).filter(v=>v&&String(v).trim());if(vals.length)appendFamilyLine(extras,vals[0],vals.slice(1).join(" · "));});if(draft.yourChildren)appendFamilyLine(extras,lang==="hi"?"बच्चे":"Children",draft.yourChildren);$("familyExtra").hidden=!extras.children.length;
 setText("invitationMessage",draft.inviteMessage||(lang==="hi"?"परिवार की ओर से सादर आमंत्रण। हमें खुशी होगी यदि आप इस शुभ अवसर पर हमारे साथ शामिल हों।":"With the blessings of our family, we warmly invite you to join us in celebrating our special day."));
 setText("weddingDate",formatDate(draft.weddingDate));setText("weddingTime",draft.weddingTime||"");
 const events=$("eventsList");events.replaceChildren();const symbols=["✿","❀","♫","✧","♥","✦"];
 (draft.events||[]).forEach((row,index)=>{const vals=(row||[]).map(v=>(v||"").trim());if(!vals.some(Boolean))return;const card=document.createElement("article");card.className="event-card";const icon=document.createElement("div");icon.className="event-symbol";icon.textContent=symbols[index%symbols.length];const body=document.createElement("div");const h=document.createElement("h3");h.textContent=vals[0]||(lang==="hi"?"शादी का कार्यक्रम":"Wedding event");const p=document.createElement("p");p.textContent=vals.slice(1).filter(Boolean).join(" · ");body.append(h,p);card.append(icon,body);events.append(card);});
 if(!events.children.length){const p=document.createElement("p");p.className="empty-events";p.textContent=t().noEvents;events.append(p);}
 const reception=(draft.reception||"").trim();$("receptionPanel").hidden=!reception;setText("receptionText",reception);
 setText("venueName",draft.venueName||t().venue);setText("venueAddress",draft.venueAddress||"");
 const map=safeMapUrl(draft.mapLink||"");const link=$("mapLink");if(map){link.href=map;link.hidden=false;}else link.hidden=true;
 const contact=[draft.contactName,draft.contactPhone].filter(Boolean).join(" · ");$("contactCard").hidden=!contact;setText("contactText",contact);
 const stay=[draft.stayInfo,draft.parkingInfo].filter(Boolean);$("stayCard").hidden=!stay.length;setText("stayText",stay.join("\n"));
 const template=(draft.template||"").toLowerCase();const scene=$("experience");scene.classList.remove("theme-midnight","theme-blue","theme-floral","theme-garden");if(template.includes("midnight"))scene.classList.add("theme-midnight");else if(template.includes("blue"))scene.classList.add("theme-blue");else if(template.includes("floral"))scene.classList.add("theme-floral");else if(template.includes("garden"))scene.classList.add("theme-garden");
}
function buildRoyalScrollPages(){
 document.querySelectorAll('.page[data-page]:not([data-page="0"])').forEach(section=>{
  if(section.dataset.scrollBuilt==="1")return;
  const content=document.createElement('div');content.className='scroll-page-content';
  while(section.firstChild)content.appendChild(section.firstChild);
  const top=document.createElement('span');top.className='page-scroll-roller page-scroll-roller-top';top.setAttribute('aria-hidden','true');
  const bottom=document.createElement('span');bottom.className='page-scroll-roller page-scroll-roller-bottom';bottom.setAttribute('aria-hidden','true');
  section.append(content,top,bottom);section.dataset.scrollBuilt='1';
 });
}
function showPage(next){
 page=Math.max(0,Math.min(total-1,next));
 $('experience').classList.toggle('is-cover',page===0);
 document.querySelectorAll('.page[data-page]').forEach(section=>{
  const active=Number(section.dataset.page)===page;
  section.hidden=!active;section.classList.toggle('active',active);
  section.classList.remove('scroll-open');
  if(active&&page>0){requestAnimationFrame(()=>requestAnimationFrame(()=>section.classList.add('scroll-open')));}
 });
 $('stepCount').textContent=String(page+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
 $('progressFill').style.width=((page+1)/total*100)+'%';
 $('navigation').hidden=page===0;
 $('backButton').disabled=page===1;
 $('backButton').style.visibility=page===1?'hidden':'visible';
 $('nextLabel').textContent=page===total-1?(lang==='hi'?'समाप्त':'FINISH ✦'):(lang==='hi'?'अगला पेज':'NEXT PAGE');
 $('nextButton').querySelector('b').textContent=page===total-1?'✦':'→';
 $('pageFootnote').hidden=page===0;
 if(page>0){window.scrollTo({top:0,behavior:'smooth'});}
}
function getAudio(){
 if(audioContext)return audioContext;
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx)return null;
 try{audioContext=new AudioCtx();return audioContext;}catch{return null;}
}
function tone(freq,start,duration,type="sine",gain=.035,endFreq=null){
 const ctx=getAudio();if(!ctx)return;
 const osc=ctx.createOscillator(),amp=ctx.createGain();osc.type=type;osc.frequency.setValueAtTime(freq,ctx.currentTime+start);if(endFreq)osc.frequency.exponentialRampToValueAtTime(endFreq,ctx.currentTime+start+duration);
 amp.gain.setValueAtTime(.0001,ctx.currentTime+start);amp.gain.exponentialRampToValueAtTime(gain,ctx.currentTime+start+.035);amp.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+start+duration);
 osc.connect(amp);amp.connect(ctx.destination);osc.start(ctx.currentTime+start);osc.stop(ctx.currentTime+start+duration+.04);
}
function sound(kind){
 const ctx=getAudio();if(!ctx)return;
 if(ctx.state==="suspended")ctx.resume().catch(()=>{});
 if(kind==="open"){tone(110,.0,.75,"sawtooth",.018,62);tone(392,.25,.7,"sine",.025);tone(523,.48,.85,"sine",.025);tone(784,.72,1.1,"sine",.018);}
 else if(kind==="couple"){tone(523,0,.6,"sine",.025);tone(659,.16,.7,"sine",.022);tone(784,.34,.85,"sine",.018);}
 else if(kind==="page"){tone(659,0,.34,"sine",.018);tone(880,.13,.5,"sine",.018);}
 else if(kind==="finish"){tone(523,0,.5,"sine",.022);tone(659,.18,.55,"sine",.022);tone(784,.36,.65,"sine",.02);tone(1046,.55,.9,"sine",.016);}
}
function startInvitation(){
 const button=$('openInvitation');
 if(button.dataset.started==='1')return;
 button.dataset.started='1';button.disabled=true;
 const ctx=getAudio();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});
 sound('couple');
 $('mechanicalEnvelopeStage')?.classList.add('mechanism-active');
 button.querySelector('span').textContent=lang==='hi'?'शाही लिफाफा खुल रहा है…':'UNLOCKING THE ROYAL ENVELOPE…';
 window.setTimeout(()=>{sound('page');showPage(1);},2450);
}
function applyLanguage(){
 lang=window.RWLanguage?.get?.()||localStorage.getItem(LANG_KEY)||lang;
 document.querySelectorAll("[data-en][data-hi]").forEach(el=>{el.textContent=el.dataset[lang]||el.dataset.en;});
 document.querySelectorAll("[data-lang]").forEach(button=>button.classList.toggle("active",button.dataset.lang===lang));
 document.documentElement.lang=lang;
 $("stepCount").textContent=String(page+1).padStart(2,"0")+" / "+String(total).padStart(2,"0");
 $("nextLabel").textContent=page===total-1?(lang==="hi"?"समाप्त":"FINISH ✦"):(lang==="hi"?"अगला पेज":"NEXT PAGE");
 if(draft&&Object.keys(draft).length)render();
}
function goNext(){if(page<total-1){showPage(page+1);sound("page");}else{sound("finish");const edit=$("editDetails");edit.focus();edit.scrollIntoView({behavior:"smooth",block:"center"});}}
function goBack(){if(page>1){showPage(page-1);sound("page");}else if(page===1){showPage(0);sound("page");}}
draft=readDraft()||{};
if(!Object.keys(draft).length){$("loadError").hidden=false;$("loadError").textContent=lang==="hi"?"सेव किया हुआ ड्राफ्ट नहीं मिला। कृपया वापस जाकर जानकारी सेव करें।":"No saved draft was found. Please return to the creator and save your details.";}
else{try{render();}catch(error){console.error(error);$("loadError").hidden=false;$("loadError").textContent=lang==="hi"?"निमंत्रण की जानकारी दिखाने में समस्या आई।":"There was a problem displaying your invitation details.";}}
const particleHost=$("cinemaParticles");
if(particleHost){for(let i=0;i<34;i++){const particle=document.createElement("i");particle.className="cinema-particle";particle.style.left=((i*37)%100)+"%";particle.style.setProperty("--duration",(4.2+(i%7)*.55)+"s");particle.style.setProperty("--delay",(-((i%9)*.62))+"s");particle.style.setProperty("--drift",(((i%5)-2)*16)+"px");particleHost.append(particle);}}
$("openInvitation").addEventListener("click",startInvitation);
$("nextButton").addEventListener("click",goNext);
$("backButton").addEventListener("click",goBack);
$("editDetails").addEventListener("click",()=>location.href="invitation-creator.html"+(draft.template?"?template="+encodeURIComponent(draft.template):""));
window.addEventListener("rw-language-change",applyLanguage);
buildRoyalScrollPages();applyLanguage();showPage(0);
})();
