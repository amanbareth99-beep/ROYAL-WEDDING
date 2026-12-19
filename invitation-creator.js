(() => {
  const $ = id => document.getElementById(id);
  const client = window.supabase?.createClient(
    "https://yyeghzkmpznsifxgscvv.supabase.co",
    "sb_publishable_YctrISK6028QxRehRP56bw_pvFniK--", { persistSession:true, autoRefreshToken:true, detectSessionInUrl:true, storage:window.localStorage, storageKey:"royal-wedding-auth-v1" }
  );
  let accountKey = "guest";
  let currentLang = window.RWLanguage?.get?.() || "en";
  const words = {
    en:{saved:"Draft saved on this device for this account. Photo and video files must be selected again after reopening; secure cloud upload will be added in the next step.",need:"Please complete the required names and select both portrait photos before continuing.",ready:"Your invitation details are ready in this browser. Cloud saving, publishing and payment are not active yet.",remove:"Remove",relation:"Relationship (e.g. Uncle & Aunt)",names:"Name(s)",event:"Event name",date:"Date",time:"Time",place:"Location",your:"Your Name",partner:"Your Partner",family:"Family details",wedding:"Wedding Celebration",choose:"Choose a photo"},
    hi:{saved:"ड्राफ्ट इस डिवाइस पर आपके अकाउंट के लिए सेव हो गया। दोबारा खोलने पर फोटो और वीडियो फाइलें फिर चुननी होंगी; सुरक्षित क्लाउड अपलोड अगले चरण में जोड़ा जाएगा।",need:"आगे बढ़ने से पहले जरूरी नाम भरें और दोनों की पोर्ट्रेट फोटो चुनें।",ready:"आपकी निमंत्रण जानकारी इस ब्राउज़र में तैयार है। क्लाउड सेविंग, पब्लिश और पेमेंट अभी चालू नहीं हैं।",remove:"हटाएँ",relation:"रिश्ता (जैसे चाचा-चाची)",names:"नाम",event:"कार्यक्रम का नाम",date:"तारीख",time:"समय",place:"जगह",your:"आपका नाम",partner:"आपके पार्टनर",family:"परिवार की जानकारी",wedding:"शादी का समारोह",choose:"फोटो चुनें"}
  };
  const t = () => words[currentLang] || words.en;
  function notify(message,error=false){const n=$("notice");n.textContent=message;n.classList.toggle("error",error);n.classList.add("show");}
  function addFamilyRow(relation="",names=""){
    const row=document.createElement("div");row.className="family-row";
    const a=document.createElement("input");a.type="text";a.maxLength=60;a.placeholder=t().relation;a.value=relation; a.setAttribute("aria-label",t().relation);
    const b=document.createElement("input");b.type="text";b.maxLength=250;b.placeholder=t().names;b.value=names;b.setAttribute("aria-label",t().names);
    const remove=document.createElement("button");remove.type="button";remove.className="remove";remove.textContent="×";remove.title=t().remove;remove.setAttribute("aria-label",t().remove);remove.addEventListener("click",()=>row.remove());
    row.append(a,b,remove);$("yourFamilyRows").append(row);
  }
  function addEventRow(name="",date="",time="",place=""){
    const row=document.createElement("div");row.className="event-row";
    const a=document.createElement("input");a.placeholder=t().event;a.value=name; a.setAttribute("aria-label",t().event);
    const b=document.createElement("input");b.type="date";b.value=date;b.setAttribute("aria-label",t().date);
    const c=document.createElement("input");c.placeholder=t().time;c.value=time;c.setAttribute("aria-label",t().time);
    const d=document.createElement("input");d.placeholder=t().place;d.value=place;d.setAttribute("aria-label",t().place);
    const remove=document.createElement("button");remove.type="button";remove.className="remove";remove.textContent="×";remove.title=t().remove;remove.setAttribute("aria-label",t().remove);remove.addEventListener("click",()=>row.remove());
    row.append(a,b,c,d,remove);$("eventRows").append(row);
  }
  $("addYourFamily").addEventListener("click",()=>addFamilyRow());
  $("addEvent").addEventListener("click",()=>addEventRow());
  function previewFile(inputId,imgId,targetId){const input=$(inputId);input.addEventListener("change",()=>{const file=input.files?.[0];if(!file)return;const url=URL.createObjectURL(file);const img=$(imgId);img.src=url;img.hidden=false;if(targetId){const target=$(targetId);target.src=url;target.hidden=false;}});}
  previewFile("yourPhoto","yourPhotoPreview","previewYourPhoto");previewFile("partnerPhoto","partnerPhotoPreview","previewPartnerPhoto");previewFile("couplePhoto","couplePhotoPreview","previewCouplePhoto");
  function updatePreview(){
    $("previewYourName").textContent=$("yourName").value.trim()||t().your;
    $("previewPartnerName").textContent=$("partnerName").value.trim()||t().partner;
    const yourFam=[$("yourFather").value,$("yourMother").value,$("yourGrandfather").value,$("yourGrandmother").value].filter(Boolean).join(" · ");
    const partnerFam=[$("partnerFather").value,$("partnerMother").value,$("partnerGrandfather").value,$("partnerGrandmother").value].filter(Boolean).join(" · ");
    $("previewYourFamily").textContent=yourFam||t().family;$("previewPartnerFamily").textContent=partnerFam||t().family;
    $("previewMessage").textContent=$("inviteMessage").value.trim()|| (currentLang==="hi"?"परिवार की ओर से सादर आमंत्रण":"With the blessings of our family");
    const date=$("weddingDate").value;$("previewDate").textContent=date?new Date(date+"T00:00:00").toLocaleDateString(currentLang==="hi"?"hi-IN":"en-IN",{day:"numeric",month:"long",year:"numeric"}):t().wedding;
  }
  $("creatorForm").addEventListener("input",updatePreview);
  function collect(){
    const data={creatorRole:document.querySelector('[name="creatorRole"]:checked')?.value||"groom"};
    ["yourName","yourFather","yourMother","yourGrandfather","yourGrandmother","yourChildren","partnerName","partnerFather","partnerMother","partnerGrandfather","partnerGrandmother","inviteMessage","weddingDate","weddingTime","venueName","venueAddress","mapLink","reception","contactName","contactPhone","stayInfo","parkingInfo"].forEach(id=>data[id]=$(id).value);
    data.familyRows=[...$("yourFamilyRows").children].map(r=>[...r.querySelectorAll("input")].map(i=>i.value));
    data.events=[...$("eventRows").children].map(r=>[...r.querySelectorAll("input")].map(i=>i.value));
    data.rsvpEnabled=$("rsvpEnabled").checked;
    data.template=new URLSearchParams(location.search).get("template")||"";
    return data;
  }
  function imageAsData(inputId){return new Promise(resolve=>{const file=$(inputId).files?.[0];if(!file){resolve(null);return;}if(!file.type.startsWith("image/")){resolve(null);return;}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const max=1400,scale=Math.min(1,max/Math.max(img.width,img.height));const canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL("image/jpeg",0.82));};img.onerror=()=>resolve(null);img.src=reader.result;};reader.onerror=()=>resolve(null);reader.readAsDataURL(file);});}
  async function save(){try{const data=collect();for(const [input,key] of [["yourPhoto","yourPhotoData"],["partnerPhoto","partnerPhotoData"],["couplePhoto","couplePhotoData"]]){const image=await imageAsData(input);if(image)data[key]=image;else{const previous=JSON.parse(localStorage.getItem("rwInvitationDraft:"+accountKey)||"{}");if(previous[key])data[key]=previous[key];}}localStorage.setItem("rwInvitationDraft:"+accountKey,JSON.stringify(data));localStorage.setItem("rwActiveDraftKey","rwInvitationDraft:"+accountKey);return true;}catch(e){notify("Unable to save this draft in browser storage. Please try smaller photos.",true);return false;}}
  function restore(){try{const raw=localStorage.getItem("rwInvitationDraft:"+accountKey);if(!raw)return;const d=JSON.parse(raw);Object.entries(d).forEach(([id,value])=>{const el=$(id);if(el&&typeof value==="string"&&!id.endsWith("Data"))el.value=value;});[["yourPhotoData","yourPhotoPreview","previewYourPhoto"],["partnerPhotoData","partnerPhotoPreview","previewPartnerPhoto"],["couplePhotoData","couplePhotoPreview","previewCouplePhoto"]].forEach(([key,preview,target])=>{if(d[key]){if($(preview)){$(preview).src=d[key];$(preview).hidden=false;}if($(target)){$(target).src=d[key];$(target).hidden=false;}const input=key.replace("Data","");if($(input))$(input).required=false;}});if(d.creatorRole){const radio=document.querySelector(`[name="creatorRole"][value="${d.creatorRole}"]`);if(radio)radio.checked=true;}$("rsvpEnabled").checked=!!d.rsvpEnabled;$("yourFamilyRows").replaceChildren();(d.familyRows||[]).forEach(v=>addFamilyRow(v[0],v[1]));$("eventRows").replaceChildren();(d.events||[]).forEach(v=>addEventRow(...v));updatePreview();}catch(e){console.warn("Could not restore draft",e);}}
  async function init(){
    if(!client){location.replace("auth.html"+location.search);return;}
    const {data,error}=await client.auth.getSession();if(error||!data.session){location.replace("auth.html"+location.search);return;}
    accountKey=data.session.user.id||"account";restore();if(!$("yourFamilyRows").children.length)addFamilyRow();if(!$("eventRows").children.length)addEventRow();updatePreview();
  }
  $("customMusic").addEventListener("change",()=>{const hasSong=!!$("customMusic").files?.length;$("musicStatus").textContent=hasSong?(currentLang==="hi"?"♪ आपका म्यूजिक चुना गया · डिफॉल्ट बंद":"♪ Your music selected · default paused"):(currentLang==="hi"?"🔒 डिफॉल्ट ट्रैक सुरक्षित":"🔒 Default track reserved");});
  $("saveDraft").addEventListener("click",async()=>{if(await save())notify(t().saved);});
  $("creatorForm").addEventListener("submit",async e=>{e.preventDefault();if(!$("creatorForm").reportValidity()){notify(t().need,true);return;}const button=$("creatorForm").querySelector('button[type="submit"]');button.disabled=true;button.textContent=currentLang==="hi"?"सेव हो रहा है…":"Saving…";const ok=await save();if(ok)location.href="invitation-preview.html";else{button.disabled=false;button.textContent=currentLang==="hi"?"सेव करके आगे बढ़ें":"Save and continue";}});
  function applyLanguage(){currentLang=window.RWLanguage?.get?.()||currentLang;document.querySelectorAll("[data-en][data-hi]").forEach(el=>{el.textContent=el.dataset[currentLang];});document.querySelectorAll("[data-lang]").forEach(b=>b.classList.toggle("active",b.dataset.lang===currentLang));document.documentElement.lang=currentLang;document.title=currentLang==="hi"?"निमंत्रण बनाएँ | Royal Wedding":"Invitation Creator | Royal Wedding";updatePreview();}
  window.addEventListener("rw-language-change",applyLanguage);applyLanguage();init();
})();
