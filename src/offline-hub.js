import "./offline-hub.css";

const KEY = "JOGHD_OFFLINE_HUB_V1";
const LANGS = [
  ["en","English","🇬🇧"],["de","Deutsch","🇩🇪"],["fr","Français","🇫🇷"],
  ["es","Español","🇪🇸"],["it","Italiano","🇮🇹"],["tr","Türkçe","🇹🇷"],
  ["ja","日本語","🇯🇵"],["ar","العربية","🇸🇦"]
];
const UI_LANGS = [["fa","فارسی"],["en","English"],["de","Deutsch"],["fr","Français"],["es","Español"],["tr","Türkçe"],["ar","العربية"]];
const TXT = {
  fa:{hub:"مرکز آفلاین جغد",close:"بستن",settings:"تنظیمات یادگیری",ui:"زبان برنامه",learn:"زبان آموزشی",home:"خانه",subjects:"مهارت‌های دیگر",math:"ریاضی",music:"موسیقی",chess:"شطرنج",goal:"هدف روزانه (دقیقه)",save:"ذخیره",offline:"همه اطلاعات فقط روی همین دستگاه ذخیره می‌شود.",xp:"امتیاز تجربه",streak:"روز پیاپی",start:"شروع تمرین",question:"حاصل این عبارت چیست؟",check:"بررسی",correct:"آفرین! پاسخ درست بود.",wrong:"دوباره تلاش کن.",next:"سؤال بعدی",back:"بازگشت",notes:"نت‌های موسیقی",chessHint:"صفحهٔ تمرینی شطرنج — مهره‌ها را برای آشنایی انتخاب کن.",select:"انتخاب زبان"},
  en:{hub:"JOGHD Offline Hub",close:"Close",settings:"Learning settings",ui:"App language",learn:"Learning language",home:"Home",subjects:"More skills",math:"Math",music:"Music",chess:"Chess",goal:"Daily goal (minutes)",save:"Save",offline:"Your data stays on this device.",xp:"XP",streak:"Day streak",start:"Start practice",question:"Solve this:",check:"Check",correct:"Great! Correct answer.",wrong:"Try again.",next:"Next question",back:"Back",notes:"Music notes",chessHint:"Chess practice board — select a square to explore.",select:"Choose language"}
};
let data = load();
function load(){try{return {...{ui:"fa",learn:"en",goal:10,mathDone:0,musicDone:0,streak:0,lastDay:""},...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return {ui:"fa",learn:"en",goal:10,mathDone:0,musicDone:0,streak:0,lastDay:""}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function t(k){return (TXT[data.ui]||TXT.fa)[k]||TXT.fa[k]||k}
function el(tag,attrs={},html=""){const n=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));n.innerHTML=html;return n}
let overlay=null, mode="home", mathN=0, mathAnswer=null, selectedSquare=null;
function appState(){try{return JSON.parse(localStorage.getItem("JOGHD_APP_STATE_V1")||"{}")}catch{return {}}}
function open(){if(overlay)return;overlay=el("section",{class:"joghd-hub-overlay","aria-modal":"true","role":"dialog"});document.body.append(overlay);render();document.addEventListener("keydown",esc)}
function esc(e){if(e.key==="Escape")close()}
function close(){overlay?.remove();overlay=null;document.removeEventListener("keydown",esc)}
function btn(label,fn,cls=""){const b=el("button",{class:"jh-btn "+cls},label);b.addEventListener("click",fn);return b}
function select(label,options,value,onchange){const wrap=el("label",{class:"jh-field"},label);const s=el("select",{},options.map(o=>'<option value="'+o[0]+'" '+(o[0]===value?'selected':'')+'>'+o[1]+'</option>').join(""));s.addEventListener("change",()=>onchange(s.value));wrap.append(s);return wrap}
function render(){
 if(!overlay)return;
 const lang=LANGS.find(x=>x[0]===data.learn)||LANGS[0], base=appState();
 overlay.innerHTML="";
 const card=el("div",{class:"jh-card"});
 const head=el("header",{class:"jh-head"},'<div><small>JOGHD • OFFLINE</small><h2>'+t("hub")+'</h2></div>');
 head.append(btn("✕ "+t("close"),close,"jh-close"));card.append(head);
 if(mode==="home"){
   const xp=Number(base.xp||0),streak=Number(base.streak||data.streak||0),hearts=base.hearts??5;
   card.append(el("div",{class:"jh-stats"},'<div><b>'+xp+'</b><small>'+t("xp")+'</small></div><div><b>'+streak+'</b><small>'+t("streak")+'</small></div><div><b>'+hearts+' ♥</b><small>Hearts</small></div>'));
   card.append(el("p",{class:"jh-note"},t("offline")));
   card.append(el("h3",{},t("settings")));
   card.append(select(t("ui"),UI_LANGS,data.ui,v=>{data.ui=v;save();render()}));
   card.append(select(t("learn"),LANGS.map(x=>[x[0],x[2]+" "+x[1]]),data.learn,v=>{data.learn=v;save();render()}));
   const goal=el("input",{type:"number",min:"5",max:"120",step:"5",value:String(data.goal)});const gf=el("label",{class:"jh-field"},t("goal"));gf.append(goal);card.append(gf);
   card.append(btn(t("save"),()=>{data.goal=Math.max(5,Math.min(120,Number(goal.value)||10));save();render()},"jh-primary"));
   card.append(el("h3",{},t("subjects")));
   const grid=el("div",{class:"jh-grid"});
   grid.append(btn("➗ "+t("math"),()=>{mode="math";mathN=0;render()}));
   grid.append(btn("🎵 "+t("music"),()=>{mode="music";render()}));
   grid.append(btn("♟ "+t("chess"),()=>{mode="chess";render()}));
   card.append(grid);
   card.append(el("p",{class:"jh-foot"},t("select")+": "+lang[1]+" • A0–C2 مسیر اصلی در بخش دوره‌ها"));
 } else if(mode==="math"){
   const a=3+mathN%7,b=2+(mathN*3)%8,ans=a*b;
   card.append(el("h3",{},t("math")));
   card.append(el("p",{class:"jh-question"},a+" × "+b+" = ?"));
   const choices=[ans,ans+2,Math.max(0,ans-3),ans+5].sort(()=>Math.random()-.5);
   const area=el("div",{class:"jh-grid"});
   choices.forEach(v=>area.append(btn(String(v),()=>{const ok=v===ans;if(ok){data.mathDone++;data.xp=(Number(data.xp)||0)+5;save()}result.innerHTML=ok?t("correct"):t("wrong");})));
   card.append(area);const result=el("p",{class:"jh-result"});card.append(result);
   card.append(btn(t("next"),()=>{mathN++;render()},"jh-primary"));
   card.append(btn(t("back"),()=>{mode="home";render()}));
 } else if(mode==="music"){
   card.append(el("h3",{},t("music")));
   card.append(el("p",{},t("notes")));
   const notes=["دو • C","ر • D","می • E","فا • F","سل • G","لا • A","سی • B"];
   const grid=el("div",{class:"jh-grid"});
   notes.forEach((n,i)=>grid.append(btn("🎹 "+n,()=>{try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=261.63*Math.pow(2,i/12);osc.connect(gain);gain.connect(ctx.destination);gain.gain.setValueAtTime(.12,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.45);osc.start();osc.stop(ctx.currentTime+.46);data.musicDone++;data.xp=(Number(data.xp)||0)+1;save()}catch{}})));
   card.append(grid);card.append(btn(t("back"),()=>{mode="home";render()}));
 } else if(mode==="chess"){
   card.append(el("h3",{},t("chess")));card.append(el("p",{},t("chessHint")));
   const board=el("div",{class:"jh-board"});
   const pieces=["♜","♞","♝","♛","♚","♝","♞","♜","♟","♟","♟","♟","♟","♟","♟","♟","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","","♙","♙","♙","♙","♙","♙","♙","♙","♖","♘","♗","♕","♔","♗","♘","♖"];
   for(let i=0;i<64;i++){const sq=btn(pieces[i]||" ",()=>{selectedSquare=i;board.querySelectorAll("button").forEach((x,j)=>x.classList.toggle("jh-selected",j===i))},"jh-square "+(((Math.floor(i/8)+i%8)%2)?"dark":"light"));sq.setAttribute("aria-label","square "+i);board.append(sq)}
   card.append(board);card.append(btn(t("back"),()=>{mode="home";render()}));
 }
 overlay.append(card);
}
function mount(){
 if(!document.getElementById("joghd-offline-launcher")){
  const b=el("button",{id:"joghd-offline-launcher",type:"button","aria-label":"JOGHD Offline Hub"},"☷");
  b.addEventListener("click",open);document.body.append(b);
 }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});
