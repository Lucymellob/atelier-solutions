(function(){
  var d=document;
  /* Mobile nav */
  var tgl=d.querySelector('.nav-toggle'),links=d.getElementById('navLinks');
  if(tgl&&links){
    tgl.addEventListener('click',function(){
      var open=links.classList.toggle('open');
      tgl.setAttribute('aria-expanded',open?'true':'false');
      tgl.setAttribute('aria-label',open?'Close menu':'Open menu');
    });
    links.addEventListener('click',function(e){
      if(e.target.tagName==='A'){links.classList.remove('open');tgl.setAttribute('aria-expanded','false');}
    });
    d.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&links.classList.contains('open')){links.classList.remove('open');tgl.setAttribute('aria-expanded','false');tgl.focus();}
    });
  }

  /* Fade-in on scroll */
  var fades=d.querySelectorAll('.fade');
  if('IntersectionObserver' in window){
    var obs=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');obs.unobserve(x.target);}});},{threshold:.08});
    fades.forEach(function(el){obs.observe(el);});
  }else{fades.forEach(function(el){el.classList.add('in');});}

  /* Inquiry forms (Formspree) */
  d.querySelectorAll('form.inquiry-form').forEach(function(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var btn=form.querySelector('.form-btn'),original=btn.textContent;
      btn.textContent='Sending…';btn.disabled=true;
      fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}})
        .then(function(res){
          if(res.ok){btn.textContent='Message sent. Thank you.';form.reset();return;}
          return res.json().catch(function(){return {};}).then(function(data){
            btn.textContent=(data.errors&&data.errors[0]&&data.errors[0].message)||'Something went wrong. Try again.';
            btn.disabled=false;
            setTimeout(function(){btn.textContent=original;},4000);
          });
        })
        .catch(function(){
          btn.textContent='Network error. Please try again.';btn.disabled=false;
          setTimeout(function(){btn.textContent=original;},4000);
        });
    });
  });

  /* Menu tabs (section is hidden until reworked) */
  var tabs=d.querySelectorAll('.menu-tab'),track=d.querySelector('.menu-track'),panels=Array.prototype.slice.call(d.querySelectorAll('.menu-panel'));
  tabs.forEach(function(tab){
    tab.addEventListener('click',function(){
      var idx=panels.findIndex(function(p){return p.dataset.panel===tab.dataset.tab;});
      if(idx<0)return;
      tabs.forEach(function(t){t.classList.remove('active');});
      tab.classList.add('active');
      track.style.transform='translateX(-'+(idx*100)+'%)';
    });
  });

  /* Gallery carousel */
  var gTrack=d.getElementById('gTrack');
  if(gTrack){
    var gSlides=d.querySelectorAll('.g-slide'),gPrev=d.getElementById('gPrev'),gNext=d.getElementById('gNext'),gIndex=0;
    var visible=function(){var w=window.innerWidth;return w>=1024?4:w>=700?3:2;};
    var update=function(){
      var v=visible(),max=Math.max(0,gSlides.length-v);
      if(gIndex>max)gIndex=max;if(gIndex<0)gIndex=0;
      var sw=gSlides[0].getBoundingClientRect().width;
      gTrack.style.transform='translateX(-'+(gIndex*(sw+16))+'px)';
      gPrev.disabled=gIndex===0;gNext.disabled=gIndex>=max;
    };
    gPrev.addEventListener('click',function(){gIndex-=visible();update();});
    gNext.addEventListener('click',function(){gIndex+=visible();update();});
    window.addEventListener('resize',update);window.addEventListener('load',update);update();
  }
})();
