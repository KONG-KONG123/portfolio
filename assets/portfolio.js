    const $=s=>document.querySelector(s); const app=$('#app');
    const isMobileViewport=matchMedia('(max-width:640px)').matches;
    const prefersReducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canRunHeavyEffects=!isMobileViewport&&!prefersReducedMotion;
    const {mediaKey}=PortfolioRuntime;
    const dialogs=PortfolioRuntime.createDialogs();
    if(isMobileViewport)document.body.classList.add('mobile-static-bg');
    const icon=n=> n==='arrow'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M9 7h8v8"/></svg>': n==='mail'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>':'✦';
    const escapeHTML=t=>String(t).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    const textfx=t=>(isMobileViewport||prefersReducedMotion)?escapeHTML(t):`<span class="magtext">${[...String(t)].map(ch=>ch===' '?' ':`<span class="char">${escapeHTML(ch)}</span>`).join('')}</span>`;
    const tags=a=>(a||[]).map(t=>`<span class="tag">${textfx(t)}</span>`).join('');
    const isVideo=src=>/\.(mp4|webm|mov)(\?|#|$)/i.test(src||'');
    const thumbnailFor=src=>('_thumbs/'+mediaKey(src).replace(/\.[^./]+$/,'.webp')).split('/').map(part=>encodeURIComponent(part).replace(/[!'()*]/g,ch=>'%'+ch.charCodeAt(0).toString(16))).join('/');
    const mediaInfo=src=>window.PORTFOLIO_MEDIA?.[mediaKey(src)]||{};
    const mediaDimensions=src=>{const m=mediaInfo(src);return m.width&&m.height?` width="${m.width}" height="${m.height}"`:''};
    function screenSet(src) {
      const info = mediaInfo(src);
      if (!info.screen) return '';
      const widths = info.wide ? [640,1280,1600,info.width] : [640,1280];
      return [...new Set(widths.map(w => Math.min(w,info.width)))]
        .map(w => 'media/display/' + info.screen + '-' + w + '.webp ' + w + 'w').join(', ');
    }
    function screenAttrs(src, sizes) {
      const candidates = screenSet(src);
      return candidates ? ` srcset="${candidates}" sizes="${sizes}"` : '';
    }
    const media=(src,alt,controls=false,position='',eager=false)=>{
      const pos=position?` style="object-position:${escapeHTML(position)}"`:'',info=mediaInfo(src);
      if(isVideo(src)&&controls)return `<video src="${escapeHTML(src)}" controls playsinline preload="none"${info.poster?` poster="${escapeHTML(info.poster)}"`:''}${mediaDimensions(src)} aria-label="${escapeHTML(alt)}"${pos}></video>`;
      if(isVideo(src)&&!info.poster)return `<video src="${escapeHTML(src)}" muted playsinline preload="none" aria-label="${escapeHTML(alt)}"${pos}></video>`;
      const still = info.poster || src;
      return `<img src="${escapeHTML(still)}"${screenAttrs(still,eager?'(max-width: 1100px) 96vw, 1060px':'auto, (max-width: 720px) 92vw, 960px')} alt="${escapeHTML(alt)}"${mediaDimensions(src)} loading="${eager?'eager':'lazy'}" decoding="async"${pos}>`;
    };
    const galleryItem=(src,alt,i)=>isVideo(src)?`<div class="gallery-item">${media(src,alt,true)}</div>`:`<button type="button" data-lightbox-src="${escapeHTML(src)}" aria-label="${escapeHTML(alt)} ${i+1}">${media(src,`${alt} ${i+1}`)}</button>`;
    const aigcHero=works.find(w=>w.title==='AIGC 鼠标概念')||works.find(w=>w.category==='AIGC')||works[8];
    const page=window.PortfolioPage;
    const openingArt = app.querySelector('[data-opening-art]');
    const renderOpeningArt = fallback => openingArt ? '<span data-opening-slot></span>' : fallback;
    const footerHTML=()=>`<footer id="contact" class="contact"><div class="contact-box reveal"><div style="width:42px;height:42px;margin:0 auto 24px;color:rgba(255,255,255,.6)">${icon('mail')}</div><h2 class="title no-mag">Let’s Create Something Impressive.</h2><p class="muted" style="max-width:680px;margin:24px auto 0">如果你对我的作品感兴趣，欢迎通过微信、邮箱、小红书、站酷或 Behance 联系我。</p><div class="contact-actions no-mag"><button class="btn" type="button" id="copyWechat"><span class="brand-logo"><img src="logo/weixin.svg" alt=""></span><span>WeChat QR</span>${icon('arrow')}</button><button class="btn" type="button" id="openEmail"><span class="brand-logo"><img src="logo/qqyouxiang.svg" alt=""></span><span>Send Email</span>${icon('arrow')}</button><a class="btn" target="_blank" href="${profile.xiaohongshu}"><span class="brand-logo"><img src="logo/xiaohongshu.svg" alt=""></span><span>Xiaohongshu</span></a><a class="btn" target="_blank" href="${profile.zcool}"><span class="brand-logo"><img src="logo/zhanku123.svg" alt=""></span><span>Zcool</span></a><a class="btn" target="_blank" href="${profile.behance}"><span class="brand-logo"><img src="logo/Behance.svg" alt=""></span><span>Behance</span></a></div></div></footer>`;
    app.innerHTML=page.render()+(page.footer ? page.footer() : footerHTML());
    if (openingArt) app.querySelector('[data-opening-slot]')?.replaceWith(openingArt);
    function keepMobileScrollUnlocked(){if(!isMobileViewport||document.body.classList.contains('modal-open'))return;document.documentElement.style.overflowY='auto';document.documentElement.style.overscrollBehavior='none';document.documentElement.style.overscrollBehaviorY='none';document.body.style.overflowY='auto';document.body.style.overscrollBehavior='none';document.body.style.overscrollBehaviorY='none';document.body.style.position='static';document.body.style.touchAction='pan-y pinch-zoom'}
    keepMobileScrollUnlocked();
    window.addEventListener('pageshow',keepMobileScrollUnlocked);
    requestAnimationFrame(keepMobileScrollUnlocked);
    function initBorderGlow(root=document){
      if(!canRunHeavyEffects)return;
      root.querySelectorAll('.core-card,.highlight-card,.wechat-card,.stat').forEach(card=>{
        if(card.dataset.borderGlowReady)return;
        card.dataset.borderGlowReady='1';card.classList.add('border-glow-card');
        let frame=0,pointer=null;
        const move=e=>{
          if(e.pointerType==='touch')return;
          pointer=e;if(frame)return;
          frame=requestAnimationFrame(()=>{
            frame=0;if(!card.isConnected)return;
            const rect=card.getBoundingClientRect(),x=pointer.clientX-rect.left,y=pointer.clientY-rect.top;
            const cx=rect.width/2,cy=rect.height/2,dx=x-cx,dy=y-cy;
            const kx=dx!==0?cx/Math.abs(dx):Infinity,ky=dy!==0?cy/Math.abs(dy):Infinity;
            const edge=Math.min(Math.max(1/Math.min(kx,ky),0),1),angle=(Math.atan2(dy,dx)*180/Math.PI+450)%360;
            card.style.setProperty('--edge-proximity',(edge*100).toFixed(3));
            card.style.setProperty('--cursor-angle',`${angle.toFixed(3)}deg`);
          });
        };
        const leave=()=>{cancelAnimationFrame(frame);frame=0;card.style.setProperty('--edge-proximity','0')};
        card.addEventListener('pointermove',move,{passive:true});card.addEventListener('pointerleave',leave);
      });
    }
    initBorderGlow();
    document.querySelectorAll('.work').forEach(el=>el.onclick=()=>openModal(works.find(w=>w.id==el.dataset.id)));
    let currentGallery=[],currentLightboxIndex=0;
    function openModal(w){if(!w)return;const heroSrc=w.detailCover||w.cover,videoHero=isVideo(heroSrc),heroPosition=w.detailCoverPosition||w.coverPosition||'',sourceImages=w.images||[w.cover];currentGallery=sourceImages.filter(src=>!isVideo(src));const galleryItems=sourceImages.filter(src=>mediaKey(src)!==mediaKey(heroSrc));const m=$('#modal');m.innerHTML=`<div class="modal-box"><button class="close" type="button" aria-label="关闭作品详情" onclick="closeModal()">✕</button><div class="modal-content"><div class="modal-hero ${videoHero?'is-video':''}">${media(heroSrc,w.title,videoHero,heroPosition,true)}<div class="modal-title"><p class="eyebrow">${w.category} · ${w.year}</p><h2>${w.title}</h2></div></div><div class="info-grid"><div class="panel"><p class="label">Project Info</p><p>项目类型：${w.type}</p><p>能力板块：${w.category}</p><div class="tag-row">${tags(w.tags)}</div></div><div><p class="muted">${w.desc}</p><div class="process">${(w.process||[]).map((p,i)=>`<div><small>0${i+1}</small><br>${p}</div>`).join('')}</div></div></div>${galleryItems.length?`<div class="gallery">${galleryItems.map((img,i)=>galleryItem(img,w.title,i)).join('')}</div>`:''}</div></div>`;dialogs.show(m,w.title)} window.closeModal=()=>{dialogs.close($('#modal'))}; $('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
    document.addEventListener('click',e=>{
      const button=e.target.closest('[data-lightbox-src]');
      if(button)openLightboxBySrc(button.dataset.lightboxSrc);
    });
    window.openLightboxBySrc=src=>{
      const i=currentGallery.indexOf(src);currentLightboxIndex=i>=0?i:0;renderLightbox();
    };
    function renderLightbox(){
      const l=$('#lightbox'),src=currentGallery[currentLightboxIndex];
      if(!src)return;
      if(!l.classList.contains('open')){
        l.innerHTML=`<button class="close" type="button" aria-label="关闭大图" style="position:absolute;right:28px;top:28px" onclick="closeLightbox()">&times;</button>${currentGallery.length>1?'<button class="lightbox-arrow lightbox-prev" type="button" aria-label="上一张" onclick="moveLightbox(-1)">&lsaquo;</button><button class="lightbox-arrow lightbox-next" type="button" aria-label="下一张" onclick="moveLightbox(1)">&rsaquo;</button><div class="lightbox-count" aria-live="polite" aria-atomic="true"></div>':''}<img alt="" decoding="async">`;
      }
      const img=l.querySelector('img');img.src=src;img.alt=`作品大图 ${currentLightboxIndex+1}`;
      const count=l.querySelector('.lightbox-count');
      if(count)count.textContent=`${currentLightboxIndex+1} / ${currentGallery.length}`;
      dialogs.show(l,'作品大图',e=>{
        if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveLightbox(e.key==='ArrowLeft'?-1:1)}
      });
    }
    window.moveLightbox=dir=>{
      if(!currentGallery.length)return;
      currentLightboxIndex=(currentLightboxIndex+dir+currentGallery.length)%currentGallery.length;renderLightbox();
    };
    window.closeLightbox=()=>dialogs.close($('#lightbox'));
    $('#lightbox').onclick=e=>{if(e.target.id==='lightbox')closeLightbox()};
    const wechatQR='作品集文件/wechat-qr.webp';
    window.openWechat=()=>{const m=$('#wechatModal');m.innerHTML=`<div class="wechat-card"><button class="wechat-close" type="button" aria-label="关闭联系方式" onclick="closeWechat()">&times;</button><p class="label">WeChat</p><h2 class="wechat-title">扫码联系我</h2><p class="wechat-text">打开微信扫一扫，添加后可以直接沟通项目合作、产品渲染与 AIGC 视觉需求。</p><div class="qr-frame"><img src="${wechatQR}" alt="微信二维码"${mediaDimensions(wechatQR)}></div><div class="wechat-id">WeChat <b>${profile.wechat}</b></div></div>`;initBorderGlow(m);dialogs.show(m,'微信联系')};
    window.closeWechat=()=>dialogs.close($('#wechatModal')); $('#wechatModal').onclick=e=>{if(e.target.id==='wechatModal')closeWechat()};
    window.openEmail=()=>{const m=$('#wechatModal');m.innerHTML=`<div class="wechat-card email-card"><button class="wechat-close" type="button" aria-label="关闭联系方式" onclick="closeWechat()">&times;</button><p class="label">Email</p><h2 class="wechat-title">邮箱联系</h2><p class="wechat-text">可以复制邮箱，或直接打开邮件客户端发送合作需求。</p><div class="qr-frame"><span class="email-address">${profile.email}</span></div><div class="email-actions"><button class="btn" type="button" onclick="navigator.clipboard.writeText(profile.email)">Copy Email</button><a class="btn" href="mailto:${profile.email}">Open Mail</a></div></div>`;initBorderGlow(m);dialogs.show(m,'邮箱联系')};
    $('#copyWechat').onclick=openWechat; $('#openEmail').onclick=openEmail;
    document.querySelectorAll('#eyeContacts a[data-eye-contact]').forEach(link=>{link.href=profile[link.dataset.eyeContact]});
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
    const clearMagnet=root=>(root||document).querySelectorAll('.char.hot,.char.warm,.char.soft').forEach(c=>c.classList.remove('hot','warm','soft'));
    document.addEventListener('pointerover',e=>{const ch=e.target.closest('.char');if(!ch)return;const group=ch.closest('.magtext');if(!group)return;clearMagnet(group);const chars=[...group.querySelectorAll('.char')];const i=chars.indexOf(ch);chars.forEach((c,idx)=>{const d=Math.abs(idx-i);if(d===0)c.classList.add('hot');else if(d===1)c.classList.add('warm');else if(d===2)c.classList.add('soft')})});
    document.addEventListener('pointerout',e=>{const group=e.target.closest('.magtext');if(group&&!group.contains(e.relatedTarget))clearMagnet(group)});
    const progress=$('#scrollProgress'),backToTop=$('#backToTop');
    const themeToggle=$('#themeToggle'),setTheme=t=>{document.body.classList.toggle('light',false);themeToggle.setAttribute('aria-label','Night theme locked');try{localStorage.setItem('portfolio-theme','night')}catch{}};setTheme('night');
    document.body.classList.add('terminal-zone');
    const updateScrollUI=()=>{
      const max=document.documentElement.scrollHeight-innerHeight;
      progress.style.width=`${max?scrollY/max*100:0}%`;
      backToTop.classList.toggle('show',scrollY>innerHeight*.55);
    };
    backToTop.onclick=()=>scrollTo({top:0,behavior:'smooth'});
    let scrollUIRAF=0;window.addEventListener('scroll',()=>{if(scrollUIRAF)return;scrollUIRAF=requestAnimationFrame(()=>{scrollUIRAF=0;updateScrollUI()})},{passive:true}); updateScrollUI();
    page.mount?.({root:app,dialogs,openProject:openModal,openFrames:(images,index)=>{
      if(!images[index])return;
      currentGallery=images;
      openLightboxBySrc(images[index]);
    }});
