function installSectionWheel({getStops,endOnly=false,footerStart=()=>null}){
 const reduced=matchMedia("(prefers-reduced-motion: reduce)");
let wheelFrame=0,wheelTarget=0,wheelY=0,wheelPosition=0,wheelTime=0;
let wheelStop=null,wheelStopPauses=false,holdUntil=0;
const sectionHold=endOnly?150:320;
let approachStart=0,approachFrom=0;
function resetWheel(){
 cancelAnimationFrame(wheelFrame);
 wheelFrame=0;
 wheelStop=null;
 holdUntil=0;
}
function advanceWheel(now){
 wheelFrame=0;
 if(reduced.matches||Math.abs(scrollY-wheelY)>1){
  wheelStop=null;
  return;
 }
 const distance=wheelTarget-wheelPosition;
 const elapsed=Math.min(now-wheelTime,34);
 wheelTime=now;
 // Bound the final approach so easing does not feel like a second pause.
 const t=Math.min(1,(now-approachStart)/260);
 const next=endOnly&&wheelStop!==null
  ? (t===1?wheelTarget:wheelTarget+(approachFrom-wheelTarget)*(1-t)**3)
  : Math.abs(distance)<1?wheelTarget:wheelPosition+distance*(1-Math.exp(-elapsed/(endOnly?85:130)));
 wheelPosition=next;
 scrollTo({top:next,behavior:'instant'});
 wheelY=scrollY;
 if(next!==wheelTarget)wheelFrame=requestAnimationFrame(advanceWheel);
 else if(wheelStop!==null){
  wheelStop=null;
  if(wheelStopPauses)holdUntil=now+sectionHold;
 }
}
addEventListener('wheel',event=>{
 if(reduced.matches||!event.cancelable||event.ctrlKey||event.shiftKey||
    Math.abs(event.deltaX)>=Math.abs(event.deltaY)||event.target.closest('.menu,.intro,select,textarea,[contenteditable]'))return;
 const limit=document.scrollingElement.scrollHeight-innerHeight;
 const unit=event.deltaMode===1?16:event.deltaMode===2?innerHeight:1;
 const down=event.deltaY>0;
 const now=performance.now();
 event.preventDefault();
 if(endOnly&&Math.abs(scrollY-wheelY)>1)resetWheel();
 if(!down||Math.abs(scrollY-wheelY)>1){
  wheelStop=null;
  holdUntil=0;
 }
 // A second downward gesture can continue through the last snap and its hold.
 const start=down?footerStart():null;
 const revealFooter=start!==null&&start>0&&limit>start&&
  (scrollY>=start-2||(wheelStop!==null&&Math.abs(wheelStop-start)<=2&&scrollY>=start-48));
 if(revealFooter){wheelStop=null;holdUntil=0;}
 if(down&&now<holdUntil)return;
 if(!wheelFrame||Math.abs(scrollY-wheelY)>1)wheelTarget=scrollY;
 if(wheelFrame&&Math.sign(wheelTarget-scrollY)!==Math.sign(event.deltaY))wheelTarget=scrollY;

 wheelTarget=revealFooter?limit:Math.min(limit,Math.max(0,wheelTarget+event.deltaY*unit));
 if(wheelStop!==null&&(down?wheelStop<scrollY-1:wheelStop>scrollY+1))wheelStop=null;
 if(!revealFooter&&wheelStop===null&&(!endOnly||down)){
   const {stops, edges}=getStops();
   const boundaries=edges.concat(stops).filter(top=>top>=0&&top<=limit).sort((a,b)=>down?a-b:b-a);
   const reach=endOnly?0:Math.min(64,innerHeight*.06);
   wheelStop=boundaries.find(top=>down?top>scrollY+1&&top<=wheelTarget+reach:top<scrollY-1&&top>=wheelTarget-reach)??null;
   if(endOnly&&wheelStop!==null){
    approachStart=now;
    approachFrom=scrollY;
   }
   wheelStopPauses=down&&stops.includes(wheelStop);
 }
 if(wheelStop!==null)wheelTarget=wheelStop;
 if(!wheelFrame){
  wheelPosition=wheelY=scrollY;
  wheelTime=now;
  wheelFrame=requestAnimationFrame(advanceWheel);
 }
},{passive:false});
return resetWheel;
}

if (location.protocol === 'file:') {
 for (const link of document.querySelectorAll('a[href="index.html"],a[href^="index.html#"]')) {
  const hash = link.getAttribute('href').split('#')[1] || 'hero';
  link.href = '../../../outputs/AuraVibe-Fullscreen-Hero.html#' + hash;
 }
}
const nav = document.querySelector('.subpage-nav');
const toggle = nav.querySelector('.toggle');
const menu = nav.querySelector('.subpage-drop');
const globe = nav.querySelector('.subpage-lang');
const english = Object.fromEntries([...nav.querySelectorAll('[data-copy]')].map(node=>[node.dataset.copy,node.textContent]));
const chinese = {about:'关于我们',partners:'携手同行',faq:'常见问题',conduct:'行为准则',privacy:'隐私政策',coming:'近期活动',formats:'活动类型',apply:'申请',events:'活动',follow:'关注我们'};
function renderNavLanguage() {
 const zh = document.documentElement.lang === 'zh-CN';
 const labels = zh ? chinese : english;
 nav.querySelectorAll('[data-copy]').forEach(node=>{node.textContent=labels[node.dataset.copy];});
 nav.querySelectorAll('[data-link]').forEach(node=>{node.setAttribute('aria-label',labels[node.dataset.link]);});
 globe.querySelector('.lang-target').textContent = zh ? 'EN' : 'CN';
 globe.setAttribute('aria-label',zh ? '切换为英文' : 'Switch to Chinese');
 toggle.setAttribute('aria-label',zh ? '菜单' : 'Menu');
}
function setLanguage(language) {
 document.querySelector('.lang button[data-lang="'+language+'"]').click();
 renderNavLanguage();
}
renderNavLanguage();
document.querySelectorAll('.faqg details').forEach(item => { item.name = 'aura-faq'; });

if (window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const aboutPhotos = document.querySelector(".about-photos");
 if (aboutPhotos) [...aboutPhotos.children].forEach((photo,index)=>photo.style.setProperty("--order",index));
 const photos = document.querySelectorAll('.photo-strip .photo-img,.evhero>.ph .photo-img');
 const observer = new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting) continue;
   entry.target.dataset.photoEnter = 'visible';
   observer.unobserve(entry.target);
  }
 },{threshold:.15});
 if (aboutPhotos) { aboutPhotos.dataset.photoEnter = "pending"; observer.observe(aboutPhotos); }
 photos.forEach((photo,index)=>{
  photo.dataset.photoEnter = 'pending';
  photo.style.setProperty('--order',index);
  observer.observe(photo);
 });
}

const aboutStoryHeading = document.querySelector('.about-story-heading');
if (aboutStoryHeading && window.IntersectionObserver && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const mobileStory = matchMedia('(max-width:600px)');
 aboutStoryHeading.dataset.storyEnter = 'pending';
 const storyEntrance = new IntersectionObserver(([entry])=>{
  if(entry.intersectionRatio < (mobileStory.matches ? .5 : .76)) return;
  aboutStoryHeading.dataset.storyEnter = 'visible';
  storyEntrance.disconnect();
 },{threshold:[.5,.76]});
 storyEntrance.observe(aboutStoryHeading);
 const copy = aboutStoryHeading.nextElementSibling;
 copy.dataset.storyCopy = '';
 [...copy.children].forEach((paragraph,index)=>paragraph.style.setProperty('--story-copy-index',index));
 let copyFrame = 0;
 let previousCopyProgress;
 function revealStoryCopy() {
  copyFrame = 0;
  const distance = -aboutStoryHeading.getBoundingClientRect().top;
  const start = mobileStory.matches ? 42 : 24;
  const range = mobileStory.matches ? Math.min(240,innerHeight*.27) : Math.min(320,innerHeight*.43);
  const progress = Math.max(0,Math.min(1,(distance-start)/range));
  if(progress === previousCopyProgress) return;
  previousCopyProgress = progress;
  aboutStoryHeading.parentElement.style.setProperty('--story-copy-progress',progress);
 }
 function scheduleStoryCopy(){
  if(!copyFrame) copyFrame = requestAnimationFrame(revealStoryCopy);
 }
 addEventListener('scroll',scheduleStoryCopy,{passive:true});
 addEventListener('resize',scheduleStoryCopy);
 revealStoryCopy();
}

const founderPanels = document.querySelectorAll('.founder-panel');
if (founderPanels.length && window.ResizeObserver) {
 const positionFounderPanel = panel => {
  panel.style.setProperty('--founder-pin', Math.min(0, innerHeight - panel.offsetHeight) + 'px');
 };
 const founderResize = new ResizeObserver(entries => entries.forEach(({target}) => positionFounderPanel(target)));
 founderPanels.forEach(panel => founderResize.observe(panel));
 addEventListener('resize', () => founderPanels.forEach(positionFounderPanel));
}

const foundersIntro = document.querySelector('.founders-intro');
if (foundersIntro && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
 const introMotion = foundersIntro.querySelector('.rules-intro-motion');
 const firstPortrait = foundersIntro.nextElementSibling;
 if (window.IntersectionObserver) {
  foundersIntro.dataset.awaiting = '';
  const entryObserver = new IntersectionObserver(([entry]) => {
   if (!entry.isIntersecting) return;
   delete foundersIntro.dataset.awaiting;
   foundersIntro.dataset.entered = '';
   entryObserver.disconnect();
  }, {threshold:.19});
  entryObserver.observe(introMotion);
 }
 let frame = 0;
 function updateFoundersIntro() {
  frame = 0;
  const progress = Math.max(0, Math.min(1, (innerHeight - firstPortrait.getBoundingClientRect().top) / innerHeight));
  foundersIntro.style.setProperty('--rules-title-y', -Math.min(24, innerHeight * .04) * progress + 'px');
 }
 function scheduleIntro() {
  if (!frame) frame = requestAnimationFrame(updateFoundersIntro);
 }
 addEventListener('scroll',scheduleIntro,{passive:true});
 addEventListener('resize',scheduleIntro);
 scheduleIntro();
}

// Only major blocks stop. FAQ categories and article paragraphs are continuous.
const pageSections = [...document.querySelectorAll('main > :is(section,div):not(.sticky-cta,.founder-stack), main > .founder-stack > .founder-panel')];
const stickyAction = document.querySelector('main > .sticky-cta');
function sectionEnds() {
 const viewport = document.documentElement.clientHeight - (stickyAction?.offsetHeight || 0);
 const stops = [];
 for (const section of pageSections) {
  if (!section.offsetHeight) continue;
  // Sticky panels move visually after pinning. Use their normal flow bottom.
  const stack = section.closest('.founder-stack');
  const bottom = stack
   ? stack.getBoundingClientRect().top + section.offsetTop + section.offsetHeight
   : section.getBoundingClientRect().bottom;
  const end = Math.round(scrollY + bottom - viewport);
  if (end > 0) stops.push(end);
 }
 return {stops,edges:[]};
}
const applicationSection=document.querySelector('.closing-sections .application');
const closingSections=applicationSection?.parentElement;
const desktopClosing=matchMedia('(min-width:721px)');
const resetPageWheel=installSectionWheel({getStops(){
 const points=sectionEnds();
 if(closingSections)points.stops.push(Math.round(scrollY+closingSections.getBoundingClientRect().top));
 return points;
},endOnly:true,footerStart:()=>desktopClosing.matches&&closingSections?Math.round(scrollY+closingSections.getBoundingClientRect().top):null});
addEventListener('resize',resetPageWheel);
document.querySelector('main')?.addEventListener('toggle',resetPageWheel,true);
if (window.ResizeObserver) {
 const resetOnLayout = new ResizeObserver(resetPageWheel);
 pageSections.forEach(section=>resetOnLayout.observe(section));
}
addEventListener('hashchange',resetPageWheel);
document.querySelector('.footer-top')?.addEventListener('click',e=>{
 if(e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 resetPageWheel();
 scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
});

const aboutValues = document.querySelector('section[aria-labelledby="values-h"]');
const storySignoff = document.querySelector('.about-story-heading + .body > :last-child');
if (aboutValues && storySignoff) {
 let valuesFrame = 0;
 function updateValuesVisibility() {
  valuesFrame = 0;
  const bottom = storySignoff.getBoundingClientRect().bottom;
  const revealAt = Math.min(320, innerHeight * .36);
  const top = aboutValues.getBoundingClientRect().top;
  aboutValues.toggleAttribute('data-story-overlap', bottom > revealAt);
  aboutValues.style.setProperty('--values-parallax', -Math.min(56, Math.max(0, top * .14)) + 'px');
 }
 function scheduleValuesVisibility() {
  if (!valuesFrame) valuesFrame = requestAnimationFrame(updateValuesVisibility);
 }
 addEventListener('scroll',scheduleValuesVisibility,{passive:true});
 addEventListener('resize',scheduleValuesVisibility);
 if (window.ResizeObserver) {
  const storyResize=new ResizeObserver(scheduleValuesVisibility);
  storyResize.observe(storySignoff.parentElement);
 }
 updateValuesVisibility();
}

if(applicationSection){
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 let previousFooterProgress,previousApplicationProgress,frame;
 function updateClosing(){
  frame=0;
   const applicationTop=applicationSection.getBoundingClientRect().top;
 if(desktopClosing.matches){
  const closingTop=closingSections.getBoundingClientRect().top;
  const travel=closingSections.offsetHeight-innerHeight;
  const footerProgress=clamp(-closingTop/Math.max(1,travel),0,1);
  if(footerProgress!==previousFooterProgress){
   applicationSection.style.setProperty('--application-footer-progress',footerProgress);
   previousFooterProgress=footerProgress;
  }
 }
 const applicationProgress=clamp(1-applicationTop/innerHeight,0,1);
 if(applicationProgress===previousApplicationProgress)return;
 previousApplicationProgress=applicationProgress;
 applicationSection.style.setProperty('--application-title',clamp((applicationProgress-.51)/.21,0,1));
 applicationSection.style.setProperty('--application-labels',clamp((applicationProgress-.73)/.15,0,1));
 applicationSection.style.setProperty('--application-copy',clamp((applicationProgress-.79)/.15,0,1));
 applicationSection.style.setProperty('--application-button',clamp((applicationProgress-.88)/.12,0,1));
 applicationSection.style.setProperty('--application-action-events',applicationProgress>.9?'auto':'none');
 }
 function scheduleClosing(){if(!frame)frame=requestAnimationFrame(updateClosing)}
 addEventListener('scroll',scheduleClosing,{passive:true});
 addEventListener('resize',scheduleClosing);
 new ResizeObserver(scheduleClosing).observe(document.body);
 updateClosing();
}

{
 const main=document.querySelector('main.edition');
 if(main){
  const groups=[...main.querySelectorAll('.faqg')];
  if(groups.length){
   const questions=groups.flatMap(group=>[...group.querySelectorAll('summary')]);
   main.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const index=questions.indexOf(event.target);
    if(index<0)return;
    let target;
    switch(event.key){
     case 'ArrowDown': target=(index+1)%questions.length; break;
     case 'ArrowUp': target=(index+questions.length-1)%questions.length; break;
     case 'Home': target=0; break;
     case 'End': target=questions.length-1; break;
     default: return;
    }
    event.preventDefault();
    const question=questions[target];
    question.focus({preventScroll:true});
    const rect=question.getBoundingClientRect();
    if(rect.top<96||rect.bottom>innerHeight)question.scrollIntoView({block:'center',behavior:'instant'});
   });
   const links=document.createElement('nav');
   links.className='topics';
   groups.forEach((g,i)=>{
    g.id ||= 'topic-'+(i+1);
    const a=document.createElement('a');
    a.href='#'+g.id;
    const label=document.createElement('span');
    label.className='topic-label';
    label.innerHTML=g.querySelector('h2').innerHTML;
    a.append(label);
    links.append(a);
   });
   main.querySelector('.phero').append(links);
   links.setAttribute('aria-labelledby','faq-title');
   main.querySelector('.phero h1').id='faq-title';
   function markTopic(){
    const active=links.querySelector('a[href="#'+(groups.find(g=>'#'+g.id===location.hash)||groups[0]).id+'"]');
    for(const link of links.children){
     if(link===active)link.setAttribute('aria-current','location');
     else link.removeAttribute('aria-current');
    }
   }
   markTopic();
   addEventListener('hashchange',markTopic);
  }
  main.querySelectorAll('.btn > span[data-t]').forEach(s=>s.dataset.roll='');
 }
}

{
 const form=document.querySelector('#appform');
 if(form){
  const names={MBTI:'人格类型',Zodiac:'星座','Prompt 1':'话题一','Prompt 2':'话题二','Answer 1':'回答一','Answer 2':'回答二'};
  const labels=[...form.querySelectorAll('input[aria-label],select[aria-label],textarea[aria-label]')].map(el=>{
   const en=el.getAttribute('aria-label');
   return {el,en,zh:el.dataset.phZh||names[en]||en};
  });
  function syncApplyLanguage(){
   const lang=document.documentElement.dataset.lang;
   for(const label of labels)label.el.setAttribute('aria-label',label[lang]||label.en);
  }
  new MutationObserver(syncApplyLanguage).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang']});
  syncApplyLanguage();
 }
}

// Reveal each form row once, including fields in initially hidden steps.
{
 const form=document.querySelector('#appform,#partnerform');
 if(form && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  const rows=form.querySelectorAll('.ftabs,.panel>.eyebrow,.ptitle,.pnote,.fields>.q,.fields>.two>.q,.slots>.q,.consents>.q,.box,.actions,.partner-submit');
  const observer=new IntersectionObserver(entries=>{
   let order=0;
   for(const {target,isIntersecting} of entries){
    if(!isIntersecting||!target.hasAttribute('data-form-entry'))continue;
    observer.unobserve(target);
    target.style.setProperty('--row-delay',Math.min(order++,5)*60+'ms');
    target.dataset.formEntry='visible';
   }
  },{threshold:0});
  function finish(row){
   observer.unobserve(row);
   delete row.dataset.formEntry;
   row.style.removeProperty('--row-delay');
  }
  form.addEventListener('animationend',event=>{
   if(event.animationName==='form-arrive')finish(event.target);
  });
  form.addEventListener('focusin',event=>{
   const row=event.target.closest('[data-form-entry]');
   if(row)finish(row);
  });
  for(const row of rows){
   row.dataset.formEntry='waiting';
   observer.observe(row);
  }
 }
}

let closeTimer,autoOpened=false;
function hideMenu(){clearTimeout(closeTimer);nav.dataset.open='false';toggle.setAttribute('aria-expanded','false');menu.inert=true;autoOpened=false;}
function showMenu(byHover=false){clearTimeout(closeTimer);nav.dataset.open='true';toggle.setAttribute('aria-expanded','true');menu.inert=false;autoOpened=byHover;}
nav.addEventListener('pointerenter',()=>clearTimeout(closeTimer));
toggle.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&menu.inert)showMenu(true);});
nav.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&!menu.matches(':focus-within'))closeTimer=setTimeout(hideMenu,300);});
toggle.addEventListener('click',()=>{if(menu.inert)showMenu();else if(autoOpened)autoOpened=false;else hideMenu();});
globe.addEventListener('click',()=>{hideMenu();setLanguage(document.documentElement.lang==='en'?'zh':'en');});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.inert){hideMenu();toggle.focus();}});
document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target))hideMenu();});
menu.addEventListener('click',e=>{if(e.target.closest('a'))hideMenu();});

{
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const sourceSet = document.querySelector("#footer-photo-source").content;
const footer=document.querySelector('.site-footer');
const footerCarousel=footer.querySelector('.footer-carousel');
const footerTrack=footerCarousel.querySelector('.footer-track');
const footerSet=document.createElement('div');
footerSet.className='footer-set';
const storyImages=[...sourceSet.querySelectorAll('img')];
const footerImages=[...storyImages.slice(3),...storyImages.slice(0,3)];
for(const image of footerImages.concat(footerImages)){
 footerSet.append(image.cloneNode());
}
footerTrack.append(footerSet,footerSet.cloneNode(true));
const footerRoll=footerTrack.animate(
 [{transform:'translateX(0)'},{transform:'translateX(-50%)'}],
 {duration:84000,iterations:Infinity}
);
footerRoll.pause();
let footerCarouselVisible=false;
function updateFooterRoll(){
 if(reduced.matches||!footerCarouselVisible)footerRoll.pause();
 else footerRoll.play();
}
new IntersectionObserver(([entry])=>{
 footerCarouselVisible=entry.isIntersecting;
 updateFooterRoll();
}).observe(footerCarousel);
footerCarousel.addEventListener('pointerenter',event=>{
 if(event.pointerType==='mouse')footerRoll.updatePlaybackRate(.28);
});
footerCarousel.addEventListener('pointerleave',()=>footerRoll.updatePlaybackRate(1));
reduced.addEventListener('change',updateFooterRoll);
const footerEntry=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.isIntersecting)continue;
  const part=entry.target;
  delete part.dataset.waiting;
  part.dataset.entered='';
  footerEntry.unobserve(part);
 }
},{threshold:.12});
footer.querySelectorAll('[data-footer-reveal]').forEach((part,index)=>{
 part.dataset.waiting='';
 part.style.setProperty('--footer-delay',`${index*75}ms`);
 footerEntry.observe(part);
});

}
