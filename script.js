'use strict';
const header=document.querySelector('.site-header');
const menu=document.querySelector('#pages-menu');
const toggles=[...document.querySelectorAll('.menu-toggle,.all-pages')];
function setMenu(open){
  header.classList.toggle('menu-open',open);
  menu.hidden=!open;
  toggles.forEach(button=>button.setAttribute('aria-expanded',String(open)));
  const toggle=document.querySelector('.menu-toggle');
  toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
}
toggles.forEach(button=>button.addEventListener('click',()=>setMenu(menu.hidden)));
document.addEventListener('keydown',event=>{if(event.key==='Escape'){setMenu(false);}});
document.addEventListener('click',event=>{if(!header.contains(event.target))setMenu(false);});
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let scrollFrame=0;
function updateScroll(){
  header.classList.toggle('scrolled',window.scrollY>80);
  const statement=document.querySelector('.about-statement');
  if(statement&&!reducedMotion){
    const rect=statement.getBoundingClientRect();
    const progress=Math.max(0,Math.min(1,(innerHeight*.9-rect.top)/(innerHeight*.55)));
    const words=[...statement.children];
    words.forEach((word,index)=>word.style.color=index/words.length<progress?'#1b1b18':'#b6b1aa');
  }
  scrollFrame=0;
}
window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll);},{passive:true});
window.addEventListener('resize',()=>{setMenu(false);updateScroll();});
updateScroll();
// Count only once as the figures enter the viewport.
const stats=document.querySelector('.stats');
if(stats&&!reducedMotion){
  const observer=new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting)return;
    observer.disconnect();
    const started=performance.now();
    const counters=[...stats.querySelectorAll('[data-value]')];
    function tick(now){const t=Math.min(1,(now-started)/1400);const ease=1-Math.pow(1-t,3);counters.forEach(el=>{el.textContent=String(Math.round(Number(el.dataset.value)*ease)).padStart(2,'0')+el.dataset.suffix;});if(t<1)requestAnimationFrame(tick);}
    requestAnimationFrame(tick);
  },{threshold:.5});observer.observe(stats);
}
const steps=[...document.querySelectorAll('.step')];
const stepImages=['assets/ICWxNk0CfLMK5lphdiD2mhqf0F0.png','assets/zGFVyLcuptNLNJgOijzTPfvvrk.png','assets/uu1va5Q19kor9AKl7slVXroDw.png'];
steps.forEach((step,index)=>{
  step.querySelector('button').addEventListener('click',()=>{
    steps.forEach((other,otherIndex)=>{
      const active=otherIndex===index;
      other.classList.toggle('active',active);
      other.querySelector('button').setAttribute('aria-expanded',String(active));
      other.querySelector('.step-answer').hidden=!active;
    });
    const photo=document.querySelector('.process-image img');
    if(photo){photo.src=stepImages[index];photo.alt=['Choosing natural stone and materials','Developing an interior design concept','A finished contemporary interior'][index];}
  });
});
// Change the featured gallery image without adding dependencies.
const gallery=document.querySelector('.gallery');
if(gallery&&!reducedMotion){
 const frames=[...gallery.querySelectorAll('img')];
 setInterval(()=>{if(document.hidden)return;const first=frames[0].src;frames.forEach((frame,index)=>frame.src=index<frames.length-1?frames[index+1].src:first);},5000);
}
document.querySelectorAll('.testimonial-carousel').forEach(carousel=>{
  const track=carousel.querySelector('.testimonial-track');
  const slides=[...track.children];
  const controls=carousel.parentElement.querySelector('.carousel-controls');
  let index=0,timer,startX=0;
  function show(next){index=(next+slides.length)%slides.length;track.style.transform=`translateX(-${index*100}%)`;slides.forEach((slide,n)=>{slide.setAttribute('aria-hidden',String(n!==index));});}
  function stop(){clearInterval(timer);}
  function start(){stop();if(!reducedMotion)timer=setInterval(()=>{if(!document.hidden)show(index+1);},7000);}
  controls.querySelector('[aria-label="Previous testimonial"]').addEventListener('click',()=>{show(index-1);start();});
  controls.querySelector('[aria-label="Next testimonial"]').addEventListener('click',()=>{show(index+1);start();});
  carousel.addEventListener('mouseenter',stop);carousel.addEventListener('mouseleave',start);
  controls.addEventListener('focusin',stop);controls.addEventListener('focusout',start);
  carousel.addEventListener('touchstart',event=>{startX=event.changedTouches[0].clientX;stop();},{passive:true});
  carousel.addEventListener('touchend',event=>{const delta=event.changedTouches[0].clientX-startX;if(Math.abs(delta)>40)show(index+(delta<0?1:-1));start();},{passive:true});
  show(0);start();
});
const videoButton=document.querySelector('.play-video');
const studioVideo=document.querySelector('.studio-video');
if(videoButton&&studioVideo){
  videoButton.addEventListener('click',async()=>{
    if(studioVideo.paused){
      try{await studioVideo.play();videoButton.textContent='Ⅱ';videoButton.setAttribute('aria-label','Pause video');videoButton.classList.add('playing');}
      catch(error){videoButton.setAttribute('aria-label','Retry playing video');}
    }else{studioVideo.pause();videoButton.textContent='▶';videoButton.setAttribute('aria-label','Play video');videoButton.classList.remove('playing');}
  });
}
document.querySelectorAll('.contact-form').forEach(form=>{
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    form.querySelector('.form-status').textContent='Your details have been checked locally. No message was sent. Connect a form service to enable delivery.';
  });
});
if(!reducedMotion&&'IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');revealObserver.unobserve(entry.target);}});
  },{threshold:.08});
  document.querySelectorAll('main .section-title,main .project-card,main .service-card,main .process-image,main .blog-card').forEach(element=>{
    element.classList.add('reveal');revealObserver.observe(element);
  });
}
