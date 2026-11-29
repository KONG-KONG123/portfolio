    const $=s=>document.querySelector(s); const app=$('#app');
    const isMobileViewport=matchMedia('(max-width:640px)').matches;
    const prefersReducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canRunHeavyEffects=!isMobileViewport&&!prefersReducedMotion;
    const runWhenIdle=(fn,timeout=900)=>('requestIdleCallback'in window?requestIdleCallback(fn,{timeout}):setTimeout(fn,timeout));
    const {watchVisibility,mediaKey}=PortfolioRuntime;
    const dialogs=PortfolioRuntime.createDialogs();
    if(isMobileViewport){document.body.classList.add('mobile-static-bg');document.getElementById('pixelBlastBg')?.remove();}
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
    const card=w=>`<button class="work reveal" data-id="${w.id}"><div class="work-img">${media(w.cover,w.title,false,w.coverPosition)}<span class="external">${icon('arrow')}</span><div class="work-body"><div class="mb">${(w.tags||[]).map(t=>`<span class="tag">${textfx(t)}</span>`).join('')}</div><h3>${textfx(w.title)}</h3><div class="work-type">${textfx(w.type)}</div></div></div></button>`;
    const portfolioCarouselHTML=()=>isMobileViewport?'':`<div class="dome-gallery no-mag" data-fit="0.65" data-fit-basis="auto" data-min-radius="700" data-max-vertical-rotation="0" data-segments="32" data-drag-sensitivity="20" data-drag-dampening="2.2" data-grayscale="true"><main class="dome-gallery-main"><div class="dome-stage"><div class="dome-sphere"></div></div><div class="dome-overlay"></div><div class="dome-edge"></div></main></div>`;
    const aigcHero=works.find(w=>w.title==='AIGC 鼠标概念')||works.find(w=>w.category==='AIGC')||works[8];
    const pageURL=category=>PortfolioRuntime.pageHref({Rendering:'keyboards',AIGC:'aigc',Motion:'motion'}[category]);
    const flowingMenuHTML=()=>isMobileViewport?`<nav class="mobile-section-links">${sections.map(s=>`<a href="${pageURL(s.key)}">${escapeHTML(s.title)}</a>`).join('')}</nav>`:`<div class="flowing-menu-wrap no-mag"><nav class="flowing-menu">${sections.map(s=>{const allImages=works.filter(w=>!isVideo(w.cover));const pool=works.filter(w=>w.category===s.key&&!isVideo(w.cover));const images=[...pool,...allImages.filter(w=>w.category!==s.key)].slice(0,8);const parts=Array.from({length:8},(_,i)=>{const preview=images[i%images.length];return `<div class="flowing-part"><span>${escapeHTML(s.title)}</span><div class="flowing-img" style="background-image:url('${preview?.cover?thumbnailFor(preview.cover):''}')"></div></div>`}).join('');return `<div class="flowing-menu-item" data-flowing-item><a class="flowing-menu-link" href="${pageURL(s.key)}">${escapeHTML(s.title)}</a><div class="flowing-marquee"><div class="flowing-marquee-inner" style="--flow-speed:18s">${parts}</div></div></div>`}).join('')}</nav></div>`;
    const page=window.PortfolioPage;
    const openingArt = app.querySelector('[data-opening-art]');
    const renderOpeningArt = fallback => openingArt ? '<span data-opening-slot></span>' : fallback;
    const footerHTML=()=>`<footer id="contact" class="contact"><div class="contact-box reveal"><div style="width:42px;height:42px;margin:0 auto 24px;color:rgba(255,255,255,.6)">${icon('mail')}</div><h2 class="title no-mag">Let’s Create Something Impressive.</h2><p class="muted" style="max-width:680px;margin:24px auto 0">如果你对我的作品感兴趣，欢迎通过微信、邮箱、小红书、站酷或 Behance 联系我。</p><div class="contact-actions no-mag"><button class="btn" type="button" id="copyWechat"><span class="brand-logo"><img src="logo/weixin.svg" alt=""></span><span>WeChat QR</span>${icon('arrow')}</button><button class="btn" type="button" id="openEmail"><span class="brand-logo"><img src="logo/qqyouxiang.svg" alt=""></span><span>Send Email</span>${icon('arrow')}</button><a class="btn" target="_blank" href="${profile.xiaohongshu}"><span class="brand-logo"><img src="logo/xiaohongshu.svg" alt=""></span><span>Xiaohongshu</span></a><a class="btn" target="_blank" href="${profile.zcool}"><span class="brand-logo"><img src="logo/zhanku123.svg" alt=""></span><span>Zcool</span></a><a class="btn" target="_blank" href="${profile.behance}"><span class="brand-logo"><img src="logo/Behance.svg" alt=""></span><span>Behance</span></a></div></div></footer>`;
    app.innerHTML=page.render()+(page.footer ? page.footer() : footerHTML());
    if (openingArt) app.querySelector('[data-opening-slot]')?.replaceWith(openingArt);
    const hero=$('.hero');
    if(isMobileViewport){document.getElementById('heroDither')?.remove();document.querySelector('.lanyard-wrapper')?.remove();}
    function initTextPressure(root=document){
      root.querySelectorAll('[data-text-pressure]').forEach(container=>{
        if(container.dataset.textPressureReady)return;
        container.dataset.textPressureReady='1';
        const title=container.querySelector('.text-pressure-title');
        if(!title)return;
        const chars=[...(container.dataset.textPressure||'VISUALREEL')];
        title.innerHTML=chars.map(ch=>`<span aria-hidden="true">${ch===' '?'&nbsp;':escapeHTML(ch)}</span>`).join('');
        title.setAttribute('aria-label',chars.join(''));
        const spans=[...title.children],mouse={x:0,y:0},cursor={x:0,y:0};
        let raf=0,needsMeasure=true,centers=[],maxDist=1,lifecycle=null;
        const request=()=>{if(lifecycle?.active&&!raf)raf=requestAnimationFrame(animate)};
        const resize=()=>{
          const r=container.getBoundingClientRect();
          title.style.fontSize=`${Math.max(r.width/(chars.length/2),Number(container.dataset.minFontSize)||36)}px`;
          title.style.lineHeight='1';title.style.transform='scale(1,1)';
          mouse.x=cursor.x=r.left+r.width/2+scrollX;mouse.y=cursor.y=r.top+r.height/2+scrollY;
          needsMeasure=true;request();
        };
        function animate(){
          raf=0;if(!lifecycle?.active)return;
          if(needsMeasure){
            // Cache layout before any font writes; pointer frames only update styles.
            const tr=title.getBoundingClientRect(),rects=spans.map(span=>span.getBoundingClientRect());
            maxDist=Math.max(1,tr.width/2);
            centers=rects.map(r=>({x:r.left+r.width/2+scrollX,y:r.top+r.height/2+scrollY}));
            needsMeasure=false;
          }
          mouse.x+=(cursor.x-mouse.x)/15;mouse.y+=(cursor.y-mouse.y)/15;
          const attr=(d,min,max)=>Math.min(max,Math.max(min,max-max*d/maxDist+min));
          spans.forEach((span,i)=>{
            const d=Math.hypot(mouse.x-centers[i].x,mouse.y-centers[i].y);
            const value=`'wght' ${Math.floor(attr(d,100,900))}, 'wdth' ${Math.floor(attr(d,5,200))}, 'ital' ${attr(d,0,1).toFixed(2)}`;
            if(span.style.fontVariationSettings!==value)span.style.fontVariationSettings=value;
          });
          if(Math.hypot(cursor.x-mouse.x,cursor.y-mouse.y)>.5)request();
        }
        resize();addEventListener('resize',resize,{passive:true});document.fonts?.ready.then(resize);
        if(!canRunHeavyEffects){spans.forEach(span=>span.style.fontVariationSettings="'wght' 700, 'wdth' 100, 'ital' 0");return}
        const move=e=>{if(!lifecycle.active)return;cursor.x=e.pageX;cursor.y=e.pageY;request()};
        addEventListener('pointermove',move,{passive:true});
        lifecycle=watchVisibility(container,active=>{
          if(active){needsMeasure=true;request()}else{cancelAnimationFrame(raf);raf=0}
        });
        container._textPressureDestroy=()=>{lifecycle.destroy();removeEventListener('pointermove',move);removeEventListener('resize',resize)};
      });
    }
    if(hero)initTextPressure(hero);
    hero?.querySelector('.intro')?.classList.add('no-mag');
    function keepMobileScrollUnlocked(){if(!isMobileViewport||document.body.classList.contains('modal-open'))return;document.documentElement.style.overflowY='auto';document.documentElement.style.overscrollBehavior='none';document.documentElement.style.overscrollBehaviorY='none';document.body.style.overflowY='auto';document.body.style.overscrollBehavior='none';document.body.style.overscrollBehaviorY='none';document.body.style.position='static';document.body.style.touchAction='pan-y pinch-zoom'}
    keepMobileScrollUnlocked();
    window.addEventListener('pageshow',keepMobileScrollUnlocked);
    requestAnimationFrame(keepMobileScrollUnlocked);
    async function initLanyard(){
      const wrap=document.querySelector('.lanyard-wrapper'),canvas=wrap?.querySelector('.lanyard-canvas'),hint=wrap?.querySelector('.lanyard-hint');
      if(!wrap||!canvas)return;
      if(!window.THREE){
        await new Promise((resolve,reject)=>{
          const s=document.createElement('script');
          s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
          s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
        }).catch(()=>null);
      }
      const THREE=window.THREE;if(!THREE)return;

      const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
      renderer.outputEncoding=THREE.sRGBEncoding;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.18;
      renderer.physicallyCorrectLights=true;
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      renderer.setClearColor(0x000000,0);

      const scene=new THREE.Scene();
      scene.background=null;
      function positionLanyardScene(){
        scene.position.x=THREE.MathUtils.clamp(camera.aspect*2.25,3.15,4.8);
        scene.position.y=0.55;
      }

      function applyStudioEnvironment(){
        const pmrem=new THREE.PMREMGenerator(renderer);
        if(pmrem.compileCubemapShader)pmrem.compileCubemapShader();
        const envScene=new THREE.Scene();
        envScene.add(new THREE.Mesh(new THREE.SphereGeometry(18,32,16),new THREE.MeshBasicMaterial({color:0x10111d,side:THREE.BackSide})));
        function addPanel(color,sx,sy,x,y,z,rx,ry,rz){
          const panel=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color}));
          panel.scale.set(sx,sy,1);panel.position.set(x,y,z);panel.rotation.set(rx,ry,rz);envScene.add(panel);
        }
        addPanel(0xffffff,4.8,2.6,0,5.4,7.5,-0.65,0,0);
        addPanel(0x7c83ff,3.2,2.8,-6.5,0.8,3.5,0,1.15,0);
        addPanel(0xbfc4ff,2.8,2.2,5.5,-2.0,4.2,0.25,-1.05,0);
        addPanel(0x202436,5.0,3.0,0,-5.5,5.0,0.8,0,0);
        scene.environment=pmrem.fromScene(envScene,0.04).texture;pmrem.dispose();
      }
      applyStudioEnvironment();

      const camera=new THREE.PerspectiveCamera(22,1,0.1,1000);
      camera.position.set(0,0,22);
      positionLanyardScene();

      scene.add(new THREE.AmbientLight(0xffffff,0.78));
      scene.add(new THREE.HemisphereLight(0xcfd6ff,0x050508,0.32));
      const keyLight=new THREE.DirectionalLight(0xffffff,2.45);keyLight.position.set(5,10,8);scene.add(keyLight);
      const fillLight=new THREE.DirectionalLight(0x6366f1,1.9);fillLight.position.set(-5,-3,6);scene.add(fillLight);
      const rimLight=new THREE.DirectionalLight(0xa5b4fc,0.95);rimLight.position.set(0,-8,4);scene.add(rimLight);

      const GRAVITY=-21.5,DAMPING=0.972,CARD_ENDPOINT_DAMPING=0.986,CARD_GRAVITY_SCALE=2.45,CARD_FALL_BOOST_SCALE=1.35,DAMPING_ANGULAR=0.70;
      const ROPE_SEGS=30,ROPE_LEN=3.65,SEG_LEN=ROPE_LEN/ROPE_SEGS,ITERATIONS=34,BEND_SMOOTHING=0.022,ANCHOR_Y=4.5;
      const CARD_W=1.4,CARD_H=2.0,CARD_D=0.06,FIXED_DT=1/120,MAX_FRAME_DT=0.045,MAX_STEPS_PER_FRAME=7,DRAG_FOLLOW_RATE=40,ROPE_VISUAL_RATE=32;
      const ROPE_MAX_STRETCH=1.075,ROPE_STRETCH_IN_RATE=28,ROPE_STRETCH_OUT_RATE=16,THROW_POWER=1.05,FLIP_POWER=0.082,FLIP_MAX_SPEED=5.6,FLIP_SETTLE=0.035,FLIP_DAMPING=0.982;
      const CARD_ANCHOR_LOCAL_Y=CARD_H/2+0.27,CARD_ANCHOR_LOCAL_Z=CARD_D/2+0.075,LANYARD_UNDERLAY_RENDER_ORDER=-100;

      class Particle{constructor(x,y,z,fixed=false){this.pos=new THREE.Vector3(x,y,z);this.prev=new THREE.Vector3(x,y,z);this.fixed=fixed}}
      const particles=[];
      for(let i=0;i<=ROPE_SEGS;i++){const t=i/ROPE_SEGS;particles.push(new Particle(0,ANCHOR_Y-t*ROPE_LEN,0,i===0))}
      const renderRopePoints=particles.map(p=>p.pos.clone()),constraints=[];
      for(let i=0;i<particles.length-1;i++)constraints.push({a:particles[i],b:particles[i+1],len:SEG_LEN});
      let ropeStretch=1,ropeStretchTarget=1;

      function solveConstraint({a,b,len}){
        const dx=b.pos.x-a.pos.x,dy=b.pos.y-a.pos.y,dz=b.pos.z-a.pos.z,distSq=dx*dx+dy*dy+dz*dz;if(distSq<1e-8)return;
        const dist=Math.sqrt(distSq),targetLen=len*ropeStretch,offset=(dist-targetLen)/dist*0.5,ox=dx*offset,oy=dy*offset,oz=dz*offset;
        if(!a.fixed){a.pos.x+=ox;a.pos.y+=oy;a.pos.z+=oz}if(!b.fixed){b.pos.x-=ox;b.pos.y-=oy;b.pos.z-=oz}
      }
      function smoothRopeBends(pinnedEnd){
        const last=particles.length-1;
        for(let i=1;i<last;i++){const p=particles[i],prev=particles[i-1].pos,next=particles[i+1].pos;p.pos.x+=((prev.x+next.x)*0.5-p.pos.x)*BEND_SMOOTHING;p.pos.y+=((prev.y+next.y)*0.5-p.pos.y)*BEND_SMOOTHING;p.pos.z+=((prev.z+next.z)*0.5-p.pos.z)*BEND_SMOOTHING}
        particles[0].pos.set(0,ANCHOR_Y,0);if(pinnedEnd)particles[last].pos.copy(pinnedEnd);
      }

      function drawTrackingText(ctx,text,x,y,spacing){
        const chars=Array.from(text),width=chars.reduce((sum,ch)=>sum+ctx.measureText(ch).width,0)+spacing*Math.max(chars.length-1,0);let cursor=x-width/2;
        for(const ch of chars){ctx.fillText(ch,cursor,y);cursor+=ctx.measureText(ch).width+spacing}
      }
      const brandLogoPath='M20,21.888888888061047 L21,222.88888888806105 L74,223.88888888806105 L71.77777099609375,138 Q116,173.88888888806105 134.77777099609375,224 L190,222.88888888806105 Q176,171.88888888806105 114.77777099609375,122 Q152,97.88888888806105 174.77777099609375,58 L224.77777099609375,58 L164.77777099609375,122 Q216,171.88888888806105 245,222.88888888806105 L301,222.88888888806105 Q277,172.88888888806105 220.77777099609375,122 Q276,82.88888888806105 301.77777099609375,20 L135.77777099609375,20 Q113,74.88888888806105 72.77777099609375,107 L73.77777099609375,21 L20,21.888888888061047 Z';
      const brandLogoShape=typeof Path2D!=='undefined'?new Path2D(brandLogoPath):null;
      function drawBrandLogo(ctx,cx,cy,width,fill){
        ctx.save();
        const logoW=282,logoH=204,scale=width/logoW;
        ctx.translate(cx-logoW*scale/2,cy-logoH*scale/2);
        ctx.scale(scale,scale);
        ctx.fillStyle=fill;
        if(brandLogoShape)ctx.fill(brandLogoShape);
        ctx.restore();
      }
      function makeBadgeTexture(inverted=false){
        const c=document.createElement('canvas');c.width=560;c.height=800;const ctx=c.getContext('2d');
        const bg=inverted?'#f5f7ff':'#0d0d18',fg=inverted?'#10121c':'#f4f6ff',muted=inverted?'#555a72':'#aeb5d6',line=inverted?'#c9cee4':'#343852',accent=inverted?'#171a2b':'#dfe4ff',holeOuter=inverted?'#c6cbde':'#363a58',holeInner=inverted?'#8990b3':'#eef1ff';
        ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);
        const verticalSheen=ctx.createLinearGradient(0,0,0,c.height);
        verticalSheen.addColorStop(0,inverted?'rgba(255,255,255,0.28)':'rgba(255,255,255,0.055)');verticalSheen.addColorStop(0.42,'rgba(255,255,255,0)');verticalSheen.addColorStop(1,inverted?'rgba(0,0,0,0.045)':'rgba(0,0,0,0.16)');ctx.fillStyle=verticalSheen;ctx.fillRect(0,0,c.width,c.height);
        ctx.fillStyle=fg;ctx.fillRect(0,0,560,6);
        ctx.fillStyle=bg;ctx.beginPath();ctx.arc(280,52,22,0,Math.PI*2);ctx.fill();ctx.strokeStyle=holeOuter;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=holeInner;ctx.beginPath();ctx.arc(280,52,12,0,Math.PI*2);ctx.fill();
        drawBrandLogo(ctx,280,342,inverted?205:245,accent);
        ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillStyle=fg;ctx.font='800 50px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';ctx.fillText('空空 Studio',280,548);
        ctx.fillStyle=muted;ctx.font='300 24px system-ui, -apple-system, BlinkMacSystemFont, sans-serif';drawTrackingText(ctx,'PRODUCT VISUAL DESIGNER',280,592,2.4);
        ctx.strokeStyle=line;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(80,630);ctx.lineTo(480,630);ctx.stroke();
        ctx.fillStyle=muted;ctx.font='21px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';ctx.fillText(inverted?'WECHAT · KONGKONGC4D':'RENDERING · AIGC · MOTION',280,680);
        const barX=140,barY=720,barH=28,barWidths=[3,2,4,2,3,1,4,2,2,3,1,4,2,3,2,4,1,3,2,4,3,2,1,3,4,2,3];let bx=barX;
        for(let i=0;i<barWidths.length;i++){ctx.fillStyle=i%2===0?fg:bg;const w=barWidths[i]*3;ctx.fillRect(bx,barY,w,barH);bx+=w}
        ctx.fillStyle=fg;ctx.fillRect(0,794,560,6);
        const texture=new THREE.CanvasTexture(c);texture.encoding=THREE.sRGBEncoding;texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);return texture;
      }

      const BAND_W=0.225,BAND_T=0.01,BAND_DIVS=180,BAND_TEXTURE_W=128,BAND_TEXTURE_H=768,BAND_TEXTURE_ASPECT=BAND_TEXTURE_H/BAND_TEXTURE_W;
      const bandCurve=new THREE.CatmullRomCurve3(renderRopePoints.map(p=>p.clone()),false,'centripetal');bandCurve.arcLengthDivisions=BAND_DIVS*2;
      const BAND_TEXTURE_REPEAT_Y=ROPE_LEN/(BAND_W*BAND_TEXTURE_ASPECT),bandSamples=Array.from({length:BAND_DIVS+1},()=>new THREE.Vector3());
      function createBandGeometry(){
        const vertexCount=(BAND_DIVS+1)*4,positions=new Float32Array(vertexCount*3),uvs=new Float32Array(vertexCount*2),indices=[];
        for(let i=0;i<=BAND_DIVS;i++){const u=i/BAND_DIVS;uvs.set([1,u,0,u,0,u,1,u],i*8)}
        for(let i=0;i<BAND_DIVS;i++){const base=i*4;for(let s=0;s<4;s++){const a=base+s,b=base+(s+1)%4,c=base+4+(s+1)%4,d=base+4+s;indices.push(a,b,c,a,c,d)}}
        indices.push(0,1,2,0,2,3);const endBase=BAND_DIVS*4;indices.push(endBase,endBase+2,endBase+1,endBase,endBase+3,endBase+2);
        const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));geometry.setAttribute('uv',new THREE.BufferAttribute(uvs,2));geometry.setIndex(indices);return geometry;
      }
      function sampleBandPoint(t,target){return bandCurve.getPointAt(THREE.MathUtils.clamp(t,0,1),target)}
      function updateRenderRope(dt){const alpha=1-Math.exp(-dt*ROPE_VISUAL_RATE),last=particles.length-1;renderRopePoints[0].copy(particles[0].pos);renderRopePoints[last].copy(particles[last].pos);for(let i=1;i<last;i++)renderRopePoints[i].lerp(particles[i].pos,alpha)}
      function updateBandGeometry(geometry,dt){
        updateRenderRope(dt);for(let i=0;i<renderRopePoints.length;i++)bandCurve.points[i].copy(renderRopePoints[i]);bandCurve.updateArcLengths();
        const position=geometry.attributes.position,posArr=position.array,halfW=BAND_W/2,halfT=BAND_T/2,inv=1/BAND_DIVS;
        for(let i=0;i<=BAND_DIVS;i++)sampleBandPoint(i*inv,bandSamples[i]);
        for(let i=0;i<=BAND_DIVS;i++){
          const p=bandSamples[i],prev=bandSamples[Math.max(0,i-1)],next=bandSamples[Math.min(BAND_DIVS,i+1)],tx=next.x-prev.x,ty=next.y-prev.y,len=Math.hypot(tx,ty)||1,nx=-ty/len,ny=tx/len,basePos=i*12;
          posArr[basePos]=p.x+nx*halfW;posArr[basePos+1]=p.y+ny*halfW;posArr[basePos+2]=p.z+halfT;posArr[basePos+3]=p.x-nx*halfW;posArr[basePos+4]=p.y-ny*halfW;posArr[basePos+5]=p.z+halfT;posArr[basePos+6]=p.x-nx*halfW;posArr[basePos+7]=p.y-ny*halfW;posArr[basePos+8]=p.z-halfT;posArr[basePos+9]=p.x+nx*halfW;posArr[basePos+10]=p.y+ny*halfW;posArr[basePos+11]=p.z-halfT;
        }
        position.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
      }
      function makeBandTexture(){
        const c=document.createElement('canvas');c.width=BAND_TEXTURE_W;c.height=BAND_TEXTURE_H;const ctx=c.getContext('2d');
        ctx.fillStyle='#111111';ctx.fillRect(0,0,BAND_TEXTURE_W,BAND_TEXTURE_H);
        const grad=ctx.createLinearGradient(0,0,BAND_TEXTURE_W,0);grad.addColorStop(0,'rgba(255,255,255,0.09)');grad.addColorStop(0.5,'rgba(255,255,255,0.018)');grad.addColorStop(1,'rgba(255,255,255,0.1)');ctx.fillStyle=grad;ctx.fillRect(0,0,BAND_TEXTURE_W,BAND_TEXTURE_H);
        ctx.globalAlpha=0.16;ctx.strokeStyle='#ffffff';ctx.lineWidth=1;for(let y=0;y<BAND_TEXTURE_H;y+=6){ctx.beginPath();ctx.moveTo(0,y+0.5);ctx.lineTo(BAND_TEXTURE_W,y+0.5);ctx.stroke()}ctx.globalAlpha=1;
        ctx.strokeStyle='rgba(255,255,255,0.24)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(7,BAND_TEXTURE_H);ctx.moveTo(BAND_TEXTURE_W-7,0);ctx.lineTo(BAND_TEXTURE_W-7,BAND_TEXTURE_H);ctx.stroke();
        function drawBandLogo(y){ctx.save();ctx.translate(BAND_TEXTURE_W/2,y);ctx.scale(1,-1);drawBrandLogo(ctx,0,0,BAND_TEXTURE_W*0.66,'rgba(255,255,255,0.9)');ctx.restore()}
        drawBandLogo(BAND_TEXTURE_H*0.25);drawBandLogo(BAND_TEXTURE_H*0.75);
        const texture=new THREE.CanvasTexture(c);texture.encoding=THREE.sRGBEncoding;texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(1,BAND_TEXTURE_REPEAT_Y);texture.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);texture.minFilter=THREE.LinearMipMapLinearFilter;texture.magFilter=THREE.LinearFilter;return texture;
      }
      function makeNoiseTexture(size=256,base=188,spread=34,repeatX=2,repeatY=3){
        const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d'),img=ctx.createImageData(size,size);
        for(let i=0;i<img.data.length;i+=4){const v=THREE.MathUtils.clamp(base+(Math.random()-0.5)*spread,0,255);img.data[i]=v;img.data[i+1]=v;img.data[i+2]=v;img.data[i+3]=255}ctx.putImageData(img,0,0);
        const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeatX,repeatY);tex.minFilter=THREE.LinearMipMapLinearFilter;tex.magFilter=THREE.LinearFilter;return tex;
      }
      function makeWeaveBumpTexture(){
        const c=document.createElement('canvas');c.width=128;c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#808080';ctx.fillRect(0,0,c.width,c.height);
        for(let y=0;y<c.height;y+=4){ctx.fillStyle=y%8===0?'#9a9a9a':'#6f6f6f';ctx.fillRect(0,y,c.width,1)}for(let x=0;x<c.width;x+=7){ctx.fillStyle=x%14===0?'rgba(255,255,255,0.16)':'rgba(0,0,0,0.16)';ctx.fillRect(x,0,1,c.height)}
        const tex=new THREE.CanvasTexture(c);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(1,BAND_TEXTURE_REPEAT_Y*2.5);tex.minFilter=THREE.LinearMipMapLinearFilter;tex.magFilter=THREE.LinearFilter;return tex;
      }

      const bandTex=makeBandTexture(),bandBumpTex=makeWeaveBumpTexture();
      const bandMat=new THREE.MeshPhysicalMaterial({map:bandTex,bumpMap:bandBumpTex,bumpScale:0.006,side:THREE.DoubleSide,metalness:0,roughness:0.92,clearcoat:0.025,clearcoatRoughness:0.9,reflectivity:0.16,envMapIntensity:0.35,depthTest:false,depthWrite:false});
      const bandGeo=createBandGeometry();updateBandGeometry(bandGeo,1/60);const bandMesh=new THREE.Mesh(bandGeo,bandMat);bandMesh.frustumCulled=false;bandMesh.renderOrder=LANYARD_UNDERLAY_RENDER_ORDER;scene.add(bandMesh);

      const pin=new THREE.Mesh(new THREE.SphereGeometry(0.09,24,18),new THREE.MeshPhysicalMaterial({color:0xc7c9d8,metalness:1,roughness:0.24,clearcoat:0.45,clearcoatRoughness:0.18,envMapIntensity:1.25}));pin.position.set(0,ANCHOR_Y,0);scene.add(pin);
      const anchorBar=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.015,0.5,12),new THREE.MeshPhysicalMaterial({color:0x8f92a6,metalness:1,roughness:0.3,clearcoat:0.35,clearcoatRoughness:0.22,envMapIntensity:1.1}));anchorBar.position.set(0,ANCHOR_Y+0.25,0);scene.add(anchorBar);
      const cardGroup=new THREE.Group();scene.add(cardGroup);
      const badgeTexFront=makeBadgeTexture(false),badgeTexBack=makeBadgeTexture(true),cardNoiseTex=makeNoiseTexture(256,190,26,1.6,2.4),printRoughnessTex=makeNoiseTexture(256,218,18,1.2,1.7);
      const cardEdgeMat=new THREE.MeshPhysicalMaterial({color:0x151929,metalness:0,roughness:0.58,roughnessMap:cardNoiseTex,bumpMap:cardNoiseTex,bumpScale:0.0018,clearcoat:0.18,clearcoatRoughness:0.5,reflectivity:0.22,envMapIntensity:0.55});
      const cardBodyMat=new THREE.MeshPhysicalMaterial({color:0x0b0d18,metalness:0,roughness:0.52,roughnessMap:cardNoiseTex,bumpMap:cardNoiseTex,bumpScale:0.002,clearcoat:0.24,clearcoatRoughness:0.42,reflectivity:0.28,envMapIntensity:0.65});
      const frontPrintMat=new THREE.MeshPhysicalMaterial({map:badgeTexFront,roughness:0.24,roughnessMap:printRoughnessTex,metalness:0,clearcoat:0.78,clearcoatRoughness:0.18,reflectivity:0.32,envMapIntensity:0.72,polygonOffset:true,polygonOffsetFactor:-1});
      const backPrintMat=new THREE.MeshPhysicalMaterial({map:badgeTexBack,roughness:0.25,roughnessMap:printRoughnessTex,metalness:0,clearcoat:0.72,clearcoatRoughness:0.2,reflectivity:0.32,envMapIntensity:0.72,polygonOffset:true,polygonOffsetFactor:-1});
      const cardMesh=new THREE.Mesh(new THREE.BoxGeometry(CARD_W,CARD_H,CARD_D),[cardEdgeMat,cardEdgeMat,cardEdgeMat,cardEdgeMat,cardBodyMat,cardBodyMat]);cardMesh.castShadow=true;cardMesh.receiveShadow=true;cardGroup.add(cardMesh);
      const printGeo=new THREE.PlaneGeometry(CARD_W*0.985,CARD_H*0.985),frontPrint=new THREE.Mesh(printGeo,frontPrintMat);frontPrint.position.z=CARD_D/2+0.0035;frontPrint.renderOrder=2;cardGroup.add(frontPrint);
      const backPrint=new THREE.Mesh(printGeo.clone(),backPrintMat);backPrint.rotation.y=Math.PI;backPrint.position.z=-CARD_D/2-0.0035;backPrint.renderOrder=2;cardGroup.add(backPrint);
      const frontLaminate=new THREE.Mesh(new THREE.PlaneGeometry(CARD_W*0.965,CARD_H*0.965),new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:0.045,roughness:0.08,metalness:0,clearcoat:1,clearcoatRoughness:0.04,envMapIntensity:0.95,depthWrite:false}));frontLaminate.position.z=CARD_D/2+0.006;frontLaminate.renderOrder=3;cardGroup.add(frontLaminate);
      const backLaminate=frontLaminate.clone();backLaminate.rotation.y=Math.PI;backLaminate.position.z=-CARD_D/2-0.006;cardGroup.add(backLaminate);
      const clipMat=new THREE.MeshPhysicalMaterial({color:0xc8cad8,metalness:1,roughness:0.27,clearcoat:0.5,clearcoatRoughness:0.18,reflectivity:0.62,envMapIntensity:1.35});
      const clipBack=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.16,0.045),clipMat);clipBack.position.set(0,CARD_H/2+0.08,0.012);clipBack.renderOrder=5;cardGroup.add(clipBack);
      const clip=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.17,0.032),clipMat);clip.position.set(0,CARD_H/2+0.08,CARD_D/2+0.086);clip.renderOrder=6;cardGroup.add(clip);
      const holeMesh=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.055,0.12,16),new THREE.MeshPhysicalMaterial({color:0x07070b,metalness:0,roughness:0.58,clearcoat:0.12,clearcoatRoughness:0.5,envMapIntensity:0.35}));holeMesh.rotation.x=Math.PI/2;holeMesh.position.set(0,CARD_H/2+0.08,CARD_D/2+0.104);holeMesh.renderOrder=7;cardGroup.add(holeMesh);
      const tailMat=new THREE.MeshPhysicalMaterial({color:0x141423,metalness:0,roughness:0.9,bumpMap:bandBumpTex,bumpScale:0.005,clearcoat:0.02,clearcoatRoughness:0.92,envMapIntensity:0.28,depthTest:false,depthWrite:false});
      const strapTail=new THREE.Mesh(new THREE.BoxGeometry(BAND_W*0.78,0.34,BAND_T*2.2),tailMat);strapTail.position.set(0,CARD_H/2+0.235,CARD_D/2+0.074);strapTail.renderOrder=LANYARD_UNDERLAY_RENDER_ORDER+1;cardGroup.add(strapTail);
      const holeRing=new THREE.Mesh(new THREE.TorusGeometry(0.078,0.008,10,28),clipMat);holeRing.position.set(0,CARD_H/2+0.08,CARD_D/2+0.122);holeRing.renderOrder=8;cardGroup.add(holeRing);
      const strapCap=new THREE.Mesh(new THREE.SphereGeometry(0.034,16,12),clipMat);strapCap.position.set(0,CARD_H/2+0.235,CARD_D/2+0.118);strapCap.renderOrder=9;cardGroup.add(strapCap);

      const raycaster=new THREE.Raycaster(),pointerNDC=new THREE.Vector2(),worldPoint=new THREE.Vector3(),worldDir=new THREE.Vector3(),dragOffset=new THREE.Vector3(),nextCardPos=new THREE.Vector3(),dragTarget=new THREE.Vector3(),dragVelocity=new THREE.Vector3(),rawDragVelocity=new THREE.Vector3(),cardTop=new THREE.Vector3(),cardAnchorLocal=new THREE.Vector3(0,CARD_ANCHOR_LOCAL_Y,CARD_ANCHOR_LOCAL_Z),cardAnchorOffset=new THREE.Vector3(),cardQuat=new THREE.Quaternion();
      const cardPos=new THREE.Vector3(0,ANCHOR_Y-ROPE_LEN-CARD_ANCHOR_LOCAL_Y,-CARD_ANCHOR_LOCAL_Z),cardRot=new THREE.Euler(0,0,0),cardAngVel=new THREE.Vector3(),lastP=particles[particles.length-1];dragTarget.copy(cardPos);
      let cardDragged=false,activePointerId=null,lastDragTime=performance.now();
      function getPointerNDC(event,target=pointerNDC){const rect=canvas.getBoundingClientRect();target.x=((event.clientX-rect.left)/rect.width)*2-1;target.y=-((event.clientY-rect.top)/rect.height)*2+1;return target}
      function ndcToWorldOnZ(ndc,z,target=worldPoint){target.set(ndc.x,ndc.y,0.5).unproject(camera);worldDir.copy(target).sub(camera.position).normalize();const t=(z-camera.position.z)/worldDir.z;return target.copy(camera.position).addScaledVector(worldDir,t)}
      function getCardAnchorOffset(target=cardAnchorOffset){cardQuat.setFromEuler(cardRot);return target.copy(cardAnchorLocal).applyQuaternion(cardQuat)}
      function setCardTopFromCard(target=cardTop){return target.copy(getCardAnchorOffset()).add(cardPos)}
      function setCardPositionFromAnchor(anchorWorld){cardPos.copy(anchorWorld).sub(getCardAnchorOffset());return cardPos}
      function beginDrag(event){getPointerNDC(event);raycaster.setFromCamera(pointerNDC,camera);const hits=raycaster.intersectObject(cardMesh,false);if(!hits.length)return;cardDragged=true;activePointerId=event.pointerId;lastDragTime=performance.now();dragVelocity.set(0,0,0);rawDragVelocity.set(0,0,0);dragTarget.copy(cardPos);canvas.setPointerCapture(activePointerId);canvas.style.cursor='grabbing';hint?.classList.add('hide');ndcToWorldOnZ(pointerNDC,cardPos.z,worldPoint);dragOffset.copy(worldPoint).sub(scene.position).sub(cardPos)}
      function moveDrag(event){if(activePointerId!==event.pointerId)return;getPointerNDC(event);ndcToWorldOnZ(pointerNDC,cardPos.z,worldPoint);nextCardPos.copy(worldPoint).sub(scene.position).sub(dragOffset);const now=performance.now(),dt=Math.max((now-lastDragTime)/1000,1/120);rawDragVelocity.copy(nextCardPos).sub(dragTarget).multiplyScalar(1/dt);dragVelocity.lerp(rawDragVelocity,0.32);dragTarget.copy(nextCardPos);lastDragTime=now}
      function endDrag(event){if(activePointerId!==event.pointerId)return;setCardTopFromCard(cardTop);lastP.pos.copy(cardTop);lastP.prev.copy(cardTop).addScaledVector(dragVelocity,-FIXED_DT*THROW_POWER);ropeStretch=Math.max(ropeStretch,THREE.MathUtils.clamp(1+dragVelocity.length()*0.002,1,ROPE_MAX_STRETCH));ropeStretchTarget=Math.max(ropeStretchTarget,ropeStretch);cardAngVel.y+=THREE.MathUtils.clamp(-dragVelocity.x*FLIP_POWER,-FLIP_MAX_SPEED,FLIP_MAX_SPEED);cardDragged=false;activePointerId=null;canvas.style.cursor='default';try{canvas.releasePointerCapture(event.pointerId)}catch(_){}}
      function updateHover(event){if(cardDragged||event.pointerType==='touch')return;getPointerNDC(event);raycaster.setFromCamera(pointerNDC,camera);canvas.style.cursor=raycaster.intersectObject(cardMesh,false).length?'grab':'default'}
      canvas.addEventListener('pointerdown',beginDrag);canvas.addEventListener('pointermove',event=>{if(cardDragged)moveDrag(event);else updateHover(event)});canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);canvas.addEventListener('pointerleave',updateHover);

      function integrateParticle(p,dt,gravityScale=1,damping=DAMPING){const vx=(p.pos.x-p.prev.x)*damping,vy=(p.pos.y-p.prev.y)*damping,vz=(p.pos.z-p.prev.z)*damping;p.prev.copy(p.pos);p.pos.x+=vx;p.pos.y+=vy+GRAVITY*gravityScale*dt*dt;p.pos.z+=vz}
      function solveRope(pinnedEnd){const last=particles.length-1;for(let iter=0;iter<ITERATIONS;iter++){for(let i=0;i<constraints.length;i++)solveConstraint(constraints[i]);particles[0].pos.set(0,ANCHOR_Y,0);if(pinnedEnd)particles[last].pos.copy(pinnedEnd);if(iter%2===1)smoothRopeBends(pinnedEnd)}}
      function updateRopeStretch(dt,pinnedEnd){if(pinnedEnd){const dx=pinnedEnd.x-particles[0].pos.x,dy=pinnedEnd.y-particles[0].pos.y,dz=pinnedEnd.z-particles[0].pos.z,neededStretch=Math.sqrt(dx*dx+dy*dy+dz*dz)/ROPE_LEN,speedStretch=Math.min(0.022,dragVelocity.length()*0.0012);ropeStretchTarget=THREE.MathUtils.clamp(Math.max(1,neededStretch*1.0+speedStretch),1,ROPE_MAX_STRETCH)}else ropeStretchTarget=1;const rate=pinnedEnd?ROPE_STRETCH_IN_RATE:ROPE_STRETCH_OUT_RATE;ropeStretch+=(ropeStretchTarget-ropeStretch)*(1-Math.exp(-dt*rate))}
      function simulate(dt){
        if(cardDragged){
          const follow=1-Math.exp(-dt*DRAG_FOLLOW_RATE);cardPos.lerp(dragTarget,follow);setCardTopFromCard(cardTop);updateRopeStretch(dt,cardTop);lastP.pos.copy(cardTop);lastP.prev.copy(cardTop);for(let i=1;i<particles.length-1;i++)integrateParticle(particles[i],dt);solveRope(cardTop);lastP.pos.copy(cardTop);
          const flipBase=Math.round(cardRot.y/Math.PI)*Math.PI,twistTarget=flipBase+THREE.MathUtils.clamp(dragVelocity.x*-0.014,-0.9,0.9),tiltTarget=THREE.MathUtils.clamp(dragVelocity.x*0.006,-0.2,0.2);cardRot.y+=(twistTarget-cardRot.y)*0.055;cardRot.z+=(tiltTarget-cardRot.z)*0.06;if(dragVelocity.length()>5)cardAngVel.y+=THREE.MathUtils.clamp(-dragVelocity.x*0.0008,-0.055,0.055);cardAngVel.y*=0.96;
        }else{
          updateRopeStretch(dt,null);const restCardY=ANCHOR_Y-ROPE_LEN-CARD_ANCHOR_LOCAL_Y,fallBoost=cardPos.y>restCardY?CARD_FALL_BOOST_SCALE:1,lastIndex=particles.length-1;for(let i=1;i<lastIndex;i++)integrateParticle(particles[i],dt);integrateParticle(lastP,dt,CARD_GRAVITY_SCALE*fallBoost,CARD_ENDPOINT_DAMPING);solveRope();setCardPositionFromAnchor(lastP.pos);dragTarget.copy(cardPos);
          const secondLast=particles[particles.length-2],dx=lastP.pos.x-secondLast.pos.x,dy=lastP.pos.y-secondLast.pos.y,targetZ=Math.atan2(dx,-dy)*0.62,rotEase=1-Math.exp(-dt*10);cardRot.z+=(targetZ-cardRot.z)*rotEase;const nearestFlip=Math.round(cardRot.y/Math.PI)*Math.PI;cardAngVel.y+=(nearestFlip-cardRot.y)*FLIP_SETTLE;cardAngVel.y*=FLIP_DAMPING;cardRot.y+=cardAngVel.y*dt*24;setCardPositionFromAnchor(lastP.pos);dragTarget.copy(cardPos);
        }
        cardRot.x*=0.93;if(cardDragged){setCardTopFromCard(cardTop);lastP.pos.copy(cardTop);lastP.prev.copy(cardTop)}else{setCardPositionFromAnchor(lastP.pos);setCardTopFromCard(cardTop);lastP.pos.copy(cardTop);dragTarget.copy(cardPos)}
      }
      let lastTime=performance.now(),accumulator=0,animationRAF=0;
      function animate(now){animationRAF=requestAnimationFrame(animate);const frameDt=Math.min((now-lastTime)/1000,MAX_FRAME_DT);lastTime=now;accumulator+=frameDt;let steps=0;while(accumulator>=FIXED_DT&&steps<MAX_STEPS_PER_FRAME){simulate(FIXED_DT);accumulator-=FIXED_DT;steps++}if(steps===MAX_STEPS_PER_FRAME)accumulator=0;updateBandGeometry(bandGeo,frameDt);cardGroup.position.copy(cardPos);cardGroup.rotation.set(cardRot.x,cardRot.y,cardRot.z);renderer.render(scene,camera)}
      watchVisibility(wrap,active=>{
        if(active){lastTime=performance.now();accumulator=0;animationRAF=requestAnimationFrame(animate)}
        else{cancelAnimationFrame(animationRAF);animationRAF=0;if(cardDragged)endDrag({pointerId:activePointerId})}
      });
      function resize(){const rect=wrap.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height);camera.aspect=w/h;camera.updateProjectionMatrix();positionLanyardScene();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(w,h,false)}
      window.addEventListener('resize',resize);new ResizeObserver(resize).observe(wrap);resize();
    }
    if(hero&&canRunHeavyEffects)runWhenIdle(()=>initLanyard(),1200);else document.querySelector('.lanyard-wrapper')?.remove();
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
    function initFlowingMenu(root=document){root.querySelectorAll('[data-flowing-item]').forEach(item=>{if(item.dataset.flowingReady)return;item.dataset.flowingReady='1';const inner=item.querySelector('.flowing-marquee-inner'),part=item.querySelector('.flowing-part');const setDistance=()=>{if(part)inner?.style.setProperty('--flow-distance',`${part.offsetWidth}px`)};setDistance();addEventListener('resize',setDistance);const closestEdge=e=>{const r=item.getBoundingClientRect(),y=e.clientY-r.top;return y<r.height/2?'top':'bottom'};item.addEventListener('pointerenter',e=>{item.classList.toggle('from-top',closestEdge(e)==='top');item.classList.add('is-active')});item.addEventListener('pointerleave',e=>{item.classList.toggle('from-top',closestEdge(e)==='top');item.classList.remove('is-active')})})}
    if(canRunHeavyEffects){initFlowingMenu();const menu=document.querySelector('.flowing-menu-wrap');if(menu)watchVisibility(menu,()=>{})}
    function sectionHTML(s){const sw=works.filter(w=>w.category===s.key);const ut=[...new Set(sw.flatMap(w=>w.tags||[]))];const glow=s.key==='Rendering'?'rgba(86,124,255,.2)':s.key==='AIGC'?'rgba(182,104,255,.22)':'rgba(255,146,77,.2)';const heroWork=s.key==='AIGC'?aigcHero:sw[0],heroCover=s.sectionHeroCover||heroWork?.cover,heroPosition=s.sectionHeroPosition||heroWork?.coverPosition||'';return `<section id="${s.key.toLowerCase()}" class="portfolio-section reveal" style="--glow:${glow}"><div class="section-shell"><div class="section-hero">${heroCover?media(heroCover,s.title,false,heroPosition):''}<div class="section-head"><p class="label">${s.subtitle}</p><div class="section-head-grid"><div><h1 class="title">${textfx(s.title)}</h1><p class="muted">${s.text}</p></div><div class="stats"><div class="stat"><small>Projects</small><b>${String(sw.length).padStart(2,'0')}</b></div><div class="stat"><small>Tags</small><b>${String(ut.length).padStart(2,'0')}</b></div><div class="stat"><small>Focus</small><b style="font-size:20px">${s.title}</b></div></div></div></div></div><div class="tag-row">${tags(ut.slice(0,10))}</div><div class="work-grid">${sw.map(card).join('')}</div></div></section>`}
    document.querySelectorAll('.work,.hero-shot').forEach(el=>el.onclick=()=>openModal(works.find(w=>w.id==el.dataset.id)));
    function domeImagePool(){const byKey=new Map(),clean=src=>{try{return decodeURIComponent(src||'').split('/').pop().replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ')}catch(e){return String(src||'').split('/').pop().replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ')}},thumbFor=thumbnailFor,keyFor=src=>{let s=String(src||'').trim();try{s=decodeURIComponent(s)}catch(e){}return s.replace(/\\/g,'/').replace(/^\.\//,'').replace(/%20/g,' ').replace(/\s+/g,' ').toLowerCase()},push=(src,title='',category='',position='')=>{if(!src||isVideo(src)||/wechat|qr/i.test(src))return;const key=keyFor(src),item={src,thumb:thumbFor(src),title:title||clean(src),category:category||'Portfolio',position,key};const old=byKey.get(key);if(!old||old.category==='Folder'&&item.category!=='Folder'||(!old.position&&item.position))byKey.set(key,item)};works.forEach(w=>{push(w.cover,w.title,w.category,w.coverPosition);push(w.detailCover,w.title,w.category,w.detailCoverPosition||w.coverPosition);(w.images||[]).forEach(img=>push(img,w.title,w.category,''))});(typeof folderImageAssets==='undefined'?[]:folderImageAssets).forEach(src=>push(src,clean(src),'Folder',''));const list=[...byKey.values()],hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};return list.map((item,i)=>({...item,shuffle:hash(`${item.key}|${i}`)})).sort((a,b)=>a.shuffle-b.shuffle).map(({shuffle,key,...item})=>item)}
    function buildDomeItems(pool,preferredCols=32){const images=pool.length?pool:domeImagePool(),cols=Math.max(24,preferredCols),rowOffsets=[-3,-2,-1,0,1,2];return{cols,rows:rowOffsets.length,items:Array.from({length:cols*rowOffsets.length},(_,i)=>({slot:i,col:i%cols,row:Math.floor(i/cols),rowOffset:rowOffsets[Math.floor(i/cols)],image:images[i%images.length]}))}}
    function initDomeGallery(root){
      if(!root||root.dataset.ready==='true')return;
      root.dataset.ready='true';
      const sphere=root.querySelector('.dome-sphere'),preferredSegments=Number(root.dataset.segments)||32,fit=Number(root.dataset.fit)||.65,fitBasis=root.dataset.fitBasis||'auto',minRadius=Number(root.dataset.minRadius)||700,maxVertical=Number(root.dataset.maxVerticalRotation)||0,dragSensitivity=Number(root.dataset.dragSensitivity)||20,dragDampening=Number(root.dataset.dragDampening)||2.2,pool=domeImagePool(),layoutItems=buildDomeItems(pool,preferredSegments),items=layoutItems.items,cols=layoutItems.cols,rows=layoutItems.rows,gallerySources=pool.map(item=>item.src);
      root.style.setProperty('--segments-x',cols);
      root.style.setProperty('--segments-y',Math.max(rows,preferredSegments));
      root.style.setProperty('--dome-filter',root.dataset.grayscale==='true'?'grayscale(1)':'none');
      sphere.innerHTML=items.map((it,i)=>`<div class="dome-item" data-slot="${it.slot}" data-col="${it.col}" data-row-offset="${it.rowOffset}" data-src="${it.image.src}"><button class="dome-item-image" type="button" aria-label="Open ${escapeHTML(it.image.title)}"><img src="${it.image.thumb||it.image.src}" alt="${escapeHTML(it.image.title)}" loading="${i<8?'eager':'lazy'}" decoding="async" draggable="false" onerror="this.onerror=null;this.src=this.closest('.dome-item').dataset.src"${it.image.position?` style="object-position:${escapeHTML(it.image.position)}"`:''}></button></div>`).join('');
      const els=[...sphere.querySelectorAll('.dome-item')];
      const columnItems=Array.from({length:cols},(_,col)=>els.filter(el=>Number(el.dataset.col)===col));
      let running=false,dragRAF=0,pointerId=null,radius=minRadius,rot={x:0,y:0},start={x:0,y:0,rx:0,ry:0},dragging=false,moved=false,raf=null,lastTime=0,autoRAF=null,autoLast=0,nextPoolIndex=items.length%Math.max(1,pool.length),velocity={x:0,y:0};
      const clamp=(v,min,max)=>Math.min(Math.max(v,min),max),wrap=d=>{const a=(((d+180)%360)+360)%360;return a-180};
      const recycledCols=new Set();
      const setSlotImage=(el,image)=>{const img=el.querySelector('img'),btn=el.querySelector('.dome-item-image'),thumb=image.thumb||image.src;el.dataset.src=image.src;if(btn)btn.setAttribute('aria-label',`Open ${image.title}`);if(img&&img.getAttribute('src')!==thumb){img.onerror=()=>{img.onerror=null;img.src=el.dataset.src};img.src=thumb;img.alt=image.title;if(image.position)img.style.objectPosition=image.position;else img.style.objectPosition=''}};
      const recycleColumn=col=>{if(!pool.length)return;columnItems[col].forEach(el=>{setSlotImage(el,pool[nextPoolIndex%pool.length]);nextPoolIndex++})};
      const updateFacing=()=>{els.forEach(el=>{const baseY=Number(el.dataset.baseY)||0,col=Number(el.dataset.col)||0,facing=Math.abs(wrap(baseY+rot.y)),isBack=facing>82;if(el.classList.contains('is-back')!==isBack){el.classList.toggle('is-back',isBack);el.querySelector('button').tabIndex=isBack?-1:0;el.setAttribute('aria-hidden',String(isBack))}if(facing>154&&!recycledCols.has(col)){recycledCols.add(col);recycleColumn(col)}else if(facing<126){recycledCols.delete(col)}})};
      const apply=()=>{sphere.style.transform=`translateZ(${-radius}px) rotateX(${rot.x}deg) rotateY(${rot.y}deg)`;updateFacing()};
      const layout=()=>{const r=root.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),minDim=Math.min(w,h),maxDim=Math.max(w,h),aspect=w/h,styles=getComputedStyle(root),tileW=parseFloat(styles.getPropertyValue('--dome-tile-width'))||218,tileH=parseFloat(styles.getPropertyValue('--dome-tile-height'))||122,gap=parseFloat(styles.getPropertyValue('--dome-tile-gap'))||34;const contentHeight=Math.ceil(rows*tileH+(rows-1)*gap+Math.max(180,minDim*.16));root.style.setProperty('--dome-content-height',`${contentHeight}px`);let basis;if(fitBasis==='min')basis=minDim;else if(fitBasis==='max')basis=maxDim;else if(fitBasis==='width')basis=w;else if(fitBasis==='height')basis=contentHeight;else basis=aspect>=1.3?w:minDim;const fitRadius=basis*fit,slotRadius=Math.ceil(cols*(tileW+gap)/(Math.PI*2));radius=Math.max(minRadius,fitRadius,slotRadius);root.style.setProperty('--radius',`${Math.round(radius)}px`);const stepY=(tileW+gap)/radius*180/Math.PI,stepX=(tileH+gap)/radius*180/Math.PI,colCenter=(cols-1)/2;els.forEach(el=>{const col=Number(el.dataset.col)||0,rowOffset=Number(el.dataset.rowOffset)||0,stagger=(Math.abs(rowOffset)%2===1?.5:0),rotateY=(col-colCenter+stagger)*stepY,rotateX=rowOffset*stepX;el.dataset.baseY=rotateY;el.style.transform=`rotateY(${rotateY}deg) rotateX(${rotateX}deg) translateZ(${radius}px)`});apply()};
      new ResizeObserver(layout).observe(root);
      layout();
      const stopInertia=()=>{if(raf)cancelAnimationFrame(raf);raf=null};
      const inertia=t=>{if(!lastTime)lastTime=t;const dt=Math.min(.04,(t-lastTime)/1000);lastTime=t;const friction=Math.exp(-dragDampening*dt);velocity.x*=friction;velocity.y=0;if(Math.abs(velocity.x)<.018){raf=null;lastTime=0;return}rot.y=wrap(rot.y+velocity.x*dt);rot.x=0;apply();raf=requestAnimationFrame(inertia)};
      const autoSlide=t=>{if(!autoLast)autoLast=t;const dt=Math.min(.04,(t-autoLast)/1000);autoLast=t;if(!dragging&&!raf&&!root.contains(document.activeElement)){rot.y=wrap(rot.y-2.4*dt);rot.x=0;apply()}autoRAF=requestAnimationFrame(autoSlide)};
      const openDomeImage=item=>{const src=item?.dataset.src;if(!src)return;currentGallery=gallerySources;currentLightboxIndex=Math.max(0,gallerySources.indexOf(src));renderLightbox()};
      const domeButtons=[...sphere.querySelectorAll('.dome-item-image')];
      let activeDomeButton=null;
      const setDomeColor=(btn,strength=0)=>{const item=btn?.closest('.dome-item');if(!btn||!item)return;const amount=Math.max(0,Math.min(1,Number(strength)||0));const value=amount.toFixed(3);if(item.dataset.colorStrength===value)return;item.dataset.colorStrength=value;btn.classList.toggle('is-hovered',amount>.18);item.classList.toggle('is-color',amount>.18);item.style.setProperty('--color-strength',value)};
      const clearDomeColor=()=>domeButtons.forEach(btn=>setDomeColor(btn,0));
      const spreadDomeColor=anchor=>{
        if(!anchor){clearDomeColor();return}
        const ar=anchor.getBoundingClientRect(),ax=ar.left+ar.width/2,ay=ar.top+ar.height/2;
        const range=Math.max(360,Math.min(620,root.clientWidth*.34));
        const strengths=domeButtons.map(btn=>{
          if(btn.closest('.dome-item').classList.contains('is-back'))return 0;
          const r=btn.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-ax,r.top+r.height/2-ay);
          return Math.pow(Math.max(0,1-d/range),1.15);
        });
        domeButtons.forEach((btn,i)=>setDomeColor(btn,strengths[i]));
      };
      const hitDomeButton=e=>{const direct=e.target.closest?.('.dome-item-image');if(direct&&root.contains(direct))return direct;let best=null,bestScore=Infinity;domeButtons.forEach(btn=>{const item=btn.closest('.dome-item');if(item?.classList.contains('is-back'))return;const r=btn.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return;const cx=r.left+r.width/2,cy=r.top+r.height/2,score=Math.hypot(e.clientX-cx,e.clientY-cy);if(score<bestScore){bestScore=score;best=btn}});return best};
      domeButtons.forEach(btn=>{
        btn.addEventListener('focus',()=>spreadDomeColor(btn));
        btn.addEventListener('blur',()=>spreadDomeColor(activeDomeButton));
        btn.addEventListener('click',e=>{
          if(e.detail===0){e.preventDefault();openDomeImage(btn.closest('.dome-item'))}
        });
      });
      let hoverRAF=0,lastPointerEvent=null,tapCandidate=null;
      root.addEventListener('pointermove',e=>{
        if(!running||dragging)return;
        lastPointerEvent=e;
        if(hoverRAF)return;
        hoverRAF=requestAnimationFrame(()=>{
          hoverRAF=0;
          const btn=hitDomeButton(lastPointerEvent);
          if(btn!==activeDomeButton){activeDomeButton=btn;spreadDomeColor(btn)}
        });
      });
      root.addEventListener('pointerleave',()=>{
        cancelAnimationFrame(hoverRAF);hoverRAF=0;activeDomeButton=null;clearDomeColor();
      });
      root.addEventListener('pointerdown',e=>{
        if(!running||dragging||e.button!==0)return;
        const btn=hitDomeButton(e);
        tapCandidate=btn?.closest('.dome-item')||null;
        btn?.focus({preventScroll:true});
        stopInertia();autoLast=0;pointerId=e.pointerId;
        root.setPointerCapture?.(pointerId);root.classList.add('is-dragging');
        dragging=true;moved=false;start={x:e.clientX,y:e.clientY,rx:rot.x,ry:rot.y};velocity={x:0,y:0};
      });
      root.addEventListener('pointermove',e=>{
        if(!dragging||e.pointerId!==pointerId)return;
        const dx=e.clientX-start.x,dy=e.clientY-start.y;
        if(Math.hypot(dx,dy)>4)moved=true;
        rot.y=wrap(start.ry+dx/dragSensitivity);rot.x=0;velocity={x:e.movementX*1.1,y:0};
        if(!dragRAF)dragRAF=requestAnimationFrame(()=>{dragRAF=0;apply()});
      });
      const end=()=>{
        if(!dragging)return;
        dragging=false;root.classList.remove('is-dragging');lastTime=0;
        if(root.hasPointerCapture?.(pointerId))root.releasePointerCapture(pointerId);
        pointerId=null;tapCandidate=null;
        if(running&&Math.abs(velocity.x)>.08)raf=requestAnimationFrame(inertia);
      };
      root.addEventListener('pointerup',e=>{
        if(e.pointerId!==pointerId)return;
        const item=tapCandidate,open=!moved&&item;
        end();
        if(open)openDomeImage(item);
      });
      root.addEventListener('pointercancel',end);
      root.addEventListener('lostpointercapture',end);
      watchVisibility(root,active=>{
        running=active;
        if(active){autoLast=0;autoRAF=requestAnimationFrame(autoSlide)}
        else{
          end();stopInertia();cancelAnimationFrame(autoRAF);cancelAnimationFrame(dragRAF);cancelAnimationFrame(hoverRAF);
          autoRAF=null;dragRAF=hoverRAF=0;autoLast=lastTime=0;velocity={x:0,y:0};
          activeDomeButton=null;clearDomeColor();
        }
      });
    }
    if(canRunHeavyEffects){
      const domeObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;initDomeGallery(entry.target);domeObserver.unobserve(entry.target)}),{rootMargin:'520px 0px',threshold:.01});
      document.querySelectorAll('.dome-gallery').forEach(el=>domeObserver.observe(el));
    }else document.querySelectorAll('.dome-gallery').forEach(el=>el.remove());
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
    $('#heroWechat')?.addEventListener('click',openWechat); $('#copyWechat').onclick=openWechat; $('#openEmail').onclick=openEmail;
    document.querySelectorAll('#eyeContacts a[data-eye-contact]').forEach(link=>{link.href=profile[link.dataset.eyeContact]});
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});document.querySelectorAll('.reveal').forEach(e=>io.observe(e));
    const clearMagnet=root=>(root||document).querySelectorAll('.char.hot,.char.warm,.char.soft').forEach(c=>c.classList.remove('hot','warm','soft'));
    document.addEventListener('pointerover',e=>{const ch=e.target.closest('.char');if(!ch)return;const group=ch.closest('.magtext');if(!group)return;clearMagnet(group);const chars=[...group.querySelectorAll('.char')];const i=chars.indexOf(ch);chars.forEach((c,idx)=>{const d=Math.abs(idx-i);if(d===0)c.classList.add('hot');else if(d===1)c.classList.add('warm');else if(d===2)c.classList.add('soft')})});
    document.addEventListener('pointerout',e=>{const group=e.target.closest('.magtext');if(group&&!group.contains(e.relatedTarget))clearMagnet(group)});
    const cursor=$('#cursor'),progress=$('#scrollProgress'),backToTop=$('#backToTop'),navLinks=[...document.querySelectorAll('.nav a')];
    const themeToggle=$('#themeToggle'),setTheme=t=>{document.body.classList.toggle('light',false);themeToggle.setAttribute('aria-label','Night theme locked');try{localStorage.setItem('portfolio-theme','night')}catch{}};setTheme('night');
    const parallaxMedia=[...document.querySelectorAll('.section-hero img,.section-hero video')];
    const updateScrollUI=()=>{
      const max=document.documentElement.scrollHeight-innerHeight;
      const inHero=!!hero&&hero.getBoundingClientRect().bottom>innerHeight*.18;
      const mediaPositions=canRunHeavyEffects?parallaxMedia.map(img=>({img,r:img.parentElement.getBoundingClientRect()})):[];
      progress.style.width=`${max?scrollY/max*100:0}%`;
      backToTop.classList.toggle('show',scrollY>innerHeight*.55);
      document.body.classList.toggle('hero-zone',inHero);document.body.classList.toggle('terminal-zone',!inHero);
      navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('aria-current')==='page'));
      mediaPositions.forEach(({img,r})=>{
        if(r.bottom<0||r.top>innerHeight)return;
        const p=(r.top-innerHeight)/(innerHeight+r.height);
        img.style.transform=`scale(${1.08-Math.max(-.08,Math.min(.08,p*.08))}) translateY(${p*-40}px)`;
      });
    };
    backToTop.onclick=()=>scrollTo({top:0,behavior:'smooth'});
    let scrollUIRAF=0;window.addEventListener('scroll',()=>{if(scrollUIRAF)return;scrollUIRAF=requestAnimationFrame(()=>{scrollUIRAF=0;updateScrollUI()})},{passive:true}); updateScrollUI();
    page.mount?.({root:app,dialogs,openProject:openModal,openFrames:(images,index)=>{
      if(!images[index])return;
      currentGallery=images;
      openLightboxBySrc(images[index]);
    }});
