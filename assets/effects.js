/*! Bencho Watcher, thinking-orbs & Ashima webgl-noise (MIT). See ../THIRD_PARTY_NOTICES.txt. */
(()=>{function mt(o,t,e){return o+(t-o)*e}function zt(o){return o-Math.floor(o)}function yt(o,t){let e=Math.floor(o),i=Math.floor(t),a=o-e,n=t-i;a=a*a*(3-2*a),n=n*n*(3-2*n);let s=Y(e,i),l=Y(e+1,i),f=Y(e,i+1),g=Y(e+1,i+1);return s+(l-s)*a+(f-s)*n+(s-l-f+g)*a*n}function Y(o,t){let e=Math.sin(o*12.9898+t*78.233)*43758.5453;return e-Math.floor(e)}function gt(o,t){let e=Math.PI*(3-Math.sqrt(5)),i=1-2*(o+.5)/t,a=Math.sqrt(1-i*i),n=o*e;return[a*Math.cos(n),i,a*Math.sin(n)]}function ee(o,t){return Math.atan2(Math.sin(o-t),Math.cos(o-t))}function Q(o,t,e,i,a){let n=Math.sin(t),s=Math.cos(t),l=Math.sin(o),f=Math.cos(o);return(g,v,c)=>{let r=g*f+c*l,u=-g*l+c*f,p=v*s-u*n,x=v*n+u*s;return[e+r*a,i-p*a,x]}}function kt(o,t,e,i){if(!i){let n=Math.round((e?1-o:o)*255);return`rgba(${n},${n},${n},${t})`}let a=n=>Math.round(e?n*(1-o):n+(255-n)*o);return`rgba(${a(i.r)},${a(i.g)},${a(i.b)},${t})`}function It(o,t,e,i=.3,a){for(let n of t){let s=n.a??1,l=Math.min(1,Math.max(0,n.white));o.fillStyle=kt(l,s,e,a),o.beginPath(),o.arc(n.x,n.y,n.r,0,Math.PI*2),o.fill()}}function Ct(o,t,e,i){for(let a of t){let n=a.a??1,s=Math.min(1,Math.max(0,a.white));o.strokeStyle=kt(s,n,e,i),o.lineWidth=a.w,o.beginPath(),o.moveTo(a.x1,a.y1),o.lineTo(a.x2,a.y2),o.stroke()}}function Z(o,t,e=.3){let i=[];for(let a of o)(a.a??1)<.02||(a.r=Math.max(e,a.r),i.push(a));return i.sort((a,n)=>a.z-n.z),{dots:i,lines:t.filter(a=>(a.a??1)>=.02)}}function ht(o,t,e,i){t.lines.length&&Ct(o,t.lines,e,i),It(o,t.dots,e,.3,i)}function tt(o,t){return(o/300)**t}var oe=[["latRings","lonDensity"],["rings","lonDensity"],["lanes","segs"]],ne=["orbitN","ghostN","nodeN","strandN","signals"],se=["iconD"],ae=["rBase","rDepth","rActive","rDot","ghostR","partR","partRDepth","nodeR","nodeRDepth"];function re(o,t){let e={...o},i=new Set,a=Math.sqrt(t);for(let[n,s]of oe){let l=e[n],f=e[s];l!=null&&f!=null&&!i.has(n)&&!i.has(s)&&(e[n]=Math.max(2,Math.round(l*a)),e[s]=Math.max(2,Math.round(f*a)),i.add(n),i.add(s))}for(let n of ne){let s=e[n];s!=null&&s!==0&&!i.has(n)&&(e[n]=Math.max(1,Math.round(s*t)))}for(let n of se){let s=e[n];s!=null&&(e[n]=Math.max(.02,s*t))}return e}function ie(o,t){let e={...o};for(let i of ae){let a=e[i];a!=null&&(e[i]=a*t)}return e.rSizeMul=(e.rSizeMul??1)*t,e}var ce={globe:{latRings:17,lonDensity:44,rBase:.6,rDepth:1.7,rBoost:1,inkFar:.62,inkSpan:.54,rsPow:.6,rMin:.3},orbits:{orbitN:12,ghostN:40,ghostR:.9,ghostA:.5,particles:3,partR:1.2,partRDepth:1.6,rsPow:.6,rMin:.3},rubik:{latRings:15,lonDensity:40,moveCount:14,rBase:.6,rDepth:1.7,rActive:.3,inkFar:.62,inkSpan:.54,rsPow:.6,rMin:.3},wave:{rings:15,lonDensity:40,rBase:.6,rDepth:1.7,rsPow:.6,rMin:.3},web:{nodeN:30,thr:.72,signals:5,nodeR:1.4,nodeRDepth:1.8,lineW:.8,rsPow:.6,rMin:.3},braid:{strandN:52,turns:3,ghostN:150,rBase:1.2,rDepth:1.8,rsPow:.6,rMin:.3},ribbon:{lanes:5,segs:88,ghostN:150,rBase:1.1,rDepth:1.7,rsPow:.6,rMin:.3},ring:{lanes:5,segs:88,ghostN:0,faceOn:1,rBase:1.1,rDepth:1.7,rsPow:.6,rMin:.3},morph:{rDot:.021,iconD:1,rMin:.25}},le=(o,t,e)=>{let i=o/2,a=o/2,n=o/2*.76,s=Q(t*.4,.3,i,a,1),l=tt(o,e.rsPow??.6),f=[],g=e.ghostN??150;for(let r=0;r<g;r++){let u=gt(r,g),[p,x,h]=s(u[0]*n,u[1]*n,u[2]*n),M=(h/n+1)/2;f.push({x:p,y:x,z:h,r:.8*l,white:.78,a:.1+.22*M})}let v=e.strandN??52,c=e.turns??3;for(let r=0;r<3;r++){let u=r/3*2*Math.PI;for(let p=0;p<v;p++){let x=(zt(p/v+t*.045)*2-1)*.96,h=Math.sqrt(Math.max(0,1-x*x)),M=Math.min(1,(1-Math.abs(x))/.1),y=x*Math.PI*c+u,m=1+.075*Math.sin(x*Math.PI*c*2+u*2+t*.8),R=h*n*m,[b,S,w]=s(Math.cos(y)*R,x*n*m,Math.sin(y)*R),P=(w/n+1)/2;f.push({x:b,y:S,z:w,r:((e.rBase??1.2)+(e.rDepth??1.8)*P)*l,white:.55-.45*P,a:M*(.45+.55*P)})}}return Z(f,[],e.rMin)};function he(o,t,e,i){let a=2*t*e+i,n=o%a,s=new Array(t).fill(0),l=-1;if(n<2*t*e){let f=Math.floor(n/e),g=(n-f*e)/e,c=1-(1-Math.min(1,g/.7))**3;if(f<t){for(let r=0;r<f;r++)s[r]=1;s[f]=c,l=f}else{let r=2*t-1-f;for(let u=0;u<r;u++)s[u]=1;s[r]=1-c,l=r}}return{amount:s,active:l}}function fe(o,t,e){let[i,a,n]=o,s=!1;for(let l=0;l<t.length;l++){if(e.amount[l]<=0)continue;let f=t[l],g=f.axis===0?i:f.axis===1?a:n;if(g<f.lo||g>=f.hi)continue;l===e.active&&(s=!0);let v=f.ang*e.amount[l],c=Math.cos(v),r=Math.sin(v);if(f.axis===0){let u=a*c-n*r;n=a*r+n*c,a=u}else if(f.axis===1){let u=i*c+n*r;n=-i*r+n*c,i=u}else{let u=i*c-a*r;a=i*r+a*c,i=u}}return[i,a,n,s]}function ue(o){let t=[];for(let e=0;e<o;e++){let i=Math.min(2,Math.floor(Y(e,2.3)*3)),a=-1+.5*Math.min(3,Math.floor(Y(e,5.9)*4)),n=Y(e,7.7)<.5?1:-1;t.push({axis:i,lo:a,hi:a+.5,ang:n*Math.PI/2})}return t}var de=(o,t,e)=>{let a=o/2,n=o/2,s=o/2*.82,l=.4+.06*Math.sin(t*.35),f=Q(t*.5,l,a,n,s),g=t*(.5+(1.7-.5)*(e.scanMul??1)),v=tt(o,e.rsPow??.6),c=e.dimBase??1,r=[],u=e.latRings??17,p=e.lonDensity??44;for(let x=0;x<=u;x++){let h=-Math.PI/2+x/u*Math.PI,M=Math.cos(h),y=Math.sin(h),m=Math.max(1,Math.round(Math.abs(M)*p));for(let R=0;R<m;R++){let b=R/m*2*Math.PI,[S,w,P]=f(M*Math.cos(b),y,M*Math.sin(b)),A=(P+1)/2,_=ee(b+t*.5,g),I=Math.exp(-(_*_)/.18)*Math.max(0,P);r.push({x:S,y:w,z:P,r:((e.rBase??.6)+(e.rDepth??1.7)*A+(e.rBoost??1)*I)*v,white:(e.inkFar??.62)-(e.inkSpan??.54)*A,a:c+(1-c)*Math.min(1,I)})}}return Z(r,[],e.rMin)},pe=(o,t,e)=>{let i=o/2,a=o/2,n=o/2*.82,s=Q(t*.55,.35+.1*Math.sin(t*.9),i,a,n),l=tt(o,e.rsPow??.6),f=e.moveCount??14,g=ue(f),v=he(t,f,.42,1.2),c=[],r=e.latRings??15,u=e.lonDensity??40;for(let p=0;p<=r;p++){let x=-Math.PI/2+p/r*Math.PI,h=Math.cos(x),M=Math.sin(x),y=Math.max(1,Math.round(Math.abs(h)*u));for(let m=0;m<y;m++){let R=m/y*2*Math.PI,[b,S,w,P]=fe([h*Math.cos(R),M,h*Math.sin(R)],g,v),[A,_,I]=s(b,S,w),C=(I+1)/2;c.push({x:A,y:_,z:I,r:((e.rBase??.6)+(e.rDepth??1.7)*C+(P?e.rActive??.3:0))*l,white:(e.inkFar??.62)-(e.inkSpan??.54)*C-(P?.14:0)})}}return Z(c,[],e.rMin)},me=(o,t,e)=>{let i=o/2,a=o/2,n=o/2*.874,s=Q(t*.18,.38,i,a,1),l=tt(o,e.rsPow??.6),f=[],g=e.rings??15,v=e.lonDensity??40;for(let c=0;c<=g;c++){let r=-Math.PI/2+c/g*Math.PI,u=Math.cos(r),p=Math.sin(r),x=.62*Math.sin(t*2.1-c*.52)+.38*Math.sin(t*1.27+c*.83),h=n*(.88+.105*x),M=Math.max(1,Math.round(Math.abs(u)*v));for(let y=0;y<M;y++){let m=y/M*2*Math.PI,[R,b,S]=s(u*Math.cos(m)*h,p*h,u*Math.sin(m)*h),w=(S/n+1)/2,P=Math.max(0,x);f.push({x:R,y:b,z:S,r:((e.rBase??.6)+(e.rDepth??1.7)*w)*(1+.4*P)*l,white:.66-.56*w-.1*P})}}return Z(f,[],e.rMin)};function ye(o){return o*o*(3-2*o)}function _t(o){let t=o.length,e=[],i=0;for(let a=0;a<t;a++){let n=o[a],s=o[(a+1)%t],l=Math.hypot(s[0]-n[0],s[1]-n[1]);e.push(l),i+=l}return a=>{let n=a*i,s=0;for(;n>e[s]&&s<t-1;)n-=e[s],s++;let l=o[s],f=o[(s+1)%t],g=e[s]?Math.min(1,n/e[s]):0;return[l[0]+(f[0]-l[0])*g,l[1]+(f[1]-l[1])*g]}}var xe=o=>{let t=-Math.PI/2+o*2*Math.PI;return[Math.cos(t)*.24,Math.sin(t)*.24]},Me=_t([[0,-.26],[.24,.16],[-.24,.16]]),ge=_t([[0,-.2],[.2,-.2],[.2,.2],[-.2,.2],[-.2,-.2]]),xt=[xe,Me,ge];function ve(o){return Math.max(6,Math.round(34*o))}var Mt=1.4,Tt=.9,lt=Mt+Tt,be=(o,t,e)=>{let i=xt.length,a=t%(lt*i),n=e.shape!=null&&e.shape>=0&&e.shape<i?Math.floor(e.shape):-1,s=n>=0?n:Math.floor(a/lt),l=n>=0?t%lt:a-s*lt,f=n>=0?0:l>Mt?ye((l-Mt)/Tt):0,g=e.spread??1,v=xt[s],c=n>=0?v:xt[(s+1)%i],r=160,u=[];for(let w=0;w<r;w++){let P=w/r,A=v(P),_=c(P);u.push([(A[0]+(_[0]-A[0])*f)*g,(A[1]+(_[1]-A[1])*f)*g])}let p=[],x=0;for(let w=0;w<r;w++){let P=u[w],A=u[(w+1)%r],_=Math.hypot(A[0]-P[0],A[1]-P[1]);p.push(_),x+=_}let h=ve(e.iconD??1),M=(e.rDot??.021)*1.35*g,y=1+.02*Math.sin(l*3.1),m=[],R=o/2,b=0,S=0;for(let w=0;w<h;w++){let P=w/h*x;for(;S+p[b]<P&&b<r-1;)S+=p[b],b++;let A=u[b],_=u[(b+1)%r],I=p[b]?Math.min(1,(P-S)/p[b]):0,C=(A[0]+(_[0]-A[0])*I)*y,E=(A[1]+(_[1]-A[1])*I)*y;m.push({x:R+C*o,y:R+E*o,z:0,r:Math.max(.35,M*o),white:.1})}return Z(m,[],e.rMin)},we=(o,t,e)=>{let i=o/2,a=o/2,n=o/2*.82,s=Q(t*.12,.3,i,a,1),l=tt(o,e.rsPow??.6),f=[],g=e.orbitN??12,v=e.ghostN??40,c=e.particles??3;for(let r=0;r<g;r++){let u=Y(r,1.7),p=Y(r,5.2),x=Y(r,8.9),h=n*(.45+.52*u),M=u*2*Math.PI,y=Math.acos(2*p-1),m=Math.sin(y)*Math.cos(M),R=Math.cos(y),b=Math.sin(y)*Math.sin(M),S=-R,w=m,P=0,A=Math.max(1e-6,Math.sqrt(S*S+w*w));S/=A,w/=A;let _=R*P-b*w,I=b*S-m*P,C=m*w-R*S,E=(.25+.55*x)*(x>.5?1:-1);for(let N=0;N<v;N++){let D=N/v*2*Math.PI,[z,O,H]=s((S*Math.cos(D)+_*Math.sin(D))*h,(w*Math.cos(D)+I*Math.sin(D))*h,(P*Math.cos(D)+C*Math.sin(D))*h),F=(H/h+1)/2;f.push({x:z,y:O,z:H,r:(e.ghostR??.9)*l,white:.72,a:(e.ghostA??.5)*(.4+.6*F)})}for(let N=0;N<c;N++){let D=t*E+N/c*2*Math.PI+p*6,[z,O,H]=s((S*Math.cos(D)+_*Math.sin(D))*h,(w*Math.cos(D)+I*Math.sin(D))*h,(P*Math.cos(D)+C*Math.sin(D))*h),F=(H/h+1)/2;f.push({x:z,y:O,z:H,r:((e.partR??1.2)+(e.partRDepth??1.6)*F)*l,white:.3-.22*F})}}return Z(f,[],e.rMin)},Dt=(o,t,e)=>{let i=o/2,a=o/2,n=o/2*.78,s=e.spin??1,l=.3,f=Q(t*.1*s,l,i,a,1),g=tt(o,e.rsPow??.6),v=[],c=e.ghostN??150;for(let C=0;C<c;C++){let E=gt(C,c),[N,D,z]=f(E[0]*n,E[1]*n,E[2]*n),O=(z/n+1)/2;v.push({x:N,y:D,z,r:.8*g,white:.78,a:.1+.22*O})}let r=t*.24*s,u=e.faceOn?-l:.55+.3*Math.sin(t*.18)*s,p=Math.cos(r),x=0,h=Math.sin(r),M=-h*Math.sin(u),y=Math.cos(u),m=p*Math.sin(u),R=x*m-h*y,b=h*M-p*m,S=p*y-x*M,w=.23*(e.wobMul??1),P=e.faceOn?n/(1+.85*w):n,A=e.lanes??5,_=e.segs??88,I=Math.max(1,Math.round(A*(e.bandMul??1)));for(let C=0;C<I;C++){let E=(C-(I-1)/2)*.075,N=Math.abs(C-(I-1)/2)/Math.max(1,(I-1)/2);for(let D=0;D<_;D++){let z=D/_*2*Math.PI,O=(.16*Math.sin(z*3-t*1.7+C*.22)+.07*Math.sin(z*5+t*1.1))*(e.wobMul??1),H=e.faceOn?1+O:1,F=e.faceOn?E:E+O,W=p*Math.cos(z)+M*Math.sin(z)+R*F,K=x*Math.cos(z)+y*Math.sin(z)+b*F,X=h*Math.cos(z)+m*Math.sin(z)+S*F,et=Math.sqrt(W*W+K*K+X*X),ot=P*H,[nt,it,st]=f(W/et*ot,K/et*ot,X/et*ot),U=(st/n+1)/2;v.push({x:nt,y:it,z:st,r:((e.rBase??1.1)+(e.rDepth??1.7)*U)*(1-.25*N)*g,white:.52-.44*U+.18*N,a:.4+.6*U})}}return Z(v,[],e.rMin)},Re=(o,t,e)=>{let i=o/2,a=o/2,n=o/2*.8*(e.spread??1),s=Q(t*.12,.32,i,a,n),l=tt(o,e.rsPow??.6),f=e.nodeN??30,g=e.thr??.72,v=e.nodeR??1.4,c=e.nodeRDepth??1.8,r=[];for(let h=0;h<f;h++){let M=gt(h,f),y=M[0]+.3*(yt(h*.31+9,t*.24)-.5)*2,m=M[1]+.3*(yt(h*.53+27,t*.21)-.5)*2,R=M[2]+.3*(yt(h*.77+55,t*.27)-.5)*2,b=Math.sqrt(y*y+m*m+R*R);r.push([y/b,m/b,R/b])}let u=[],p=[];for(let h=0;h<f;h++)for(let M=h+1;M<f;M++){let y=r[h][0]-r[M][0],m=r[h][1]-r[M][1],R=r[h][2]-r[M][2],b=Math.sqrt(y*y+m*m+R*R);if(b>=g)continue;let[S,w,P]=s(r[h][0],r[h][1],r[h][2]),[A,_,I]=s(r[M][0],r[M][1],r[M][2]),C=((P+I)/2+1)/2;u.push({x1:S,y1:w,x2:A,y2:_,white:.42,a:(1-b/g)*(.3+.55*C),w:Math.max(.6,(e.lineW??.8)*l)})}for(let h=0;h<f;h++){let[M,y,m]=s(r[h][0],r[h][1],r[h][2]),R=(m+1)/2,b=1+.25*Math.sin(t*1.4+h*2.7);p.push({x:M,y,z:m,r:(v+c*R)*b*l,white:.55-.45*R})}let x=e.signals??5;for(let h=0;h<x;h++){let M=Math.floor(t*.55+h*7.31),y=Math.floor(Y(M,h*3.1+1.7)*f),m=Math.floor(Y(M,h*5.7+4.2)*f);if(y===m)continue;let R=zt(t*.55+h*7.31),b=mt(r[y][0],r[m][0],R),S=mt(r[y][1],r[m][1],R),w=mt(r[y][2],r[m][2],R),P=Math.max(1e-6,Math.sqrt(b*b+S*S+w*w)),[A,_,I]=s(b/P,S/P,w/P),C=(I+1)/2;p.push({x:A,y:_,z:I,r:(v*1.5+c*C)*l,white:.05,a:.5+.5*C})}return Z(p,u,e.rMin)},ft={orbits:we,globe:de,rubik:pe,wave:me,web:Re,braid:le,ribbon:Dt,ring:Dt,morph:be},Se=Object.fromEntries(Object.entries(ft).map(([o,t])=>[o,(e,i,a,n,s)=>ht(e,t(i,a,s),n)])),Bt={working:"orbits",searching:"globe",solving:"rubik",listening:"wave",connecting:"web",weaving:"braid",composing:"ribbon",breathing:"ring",shaping:"morph"},Pe={orbits:{64:{speed:1.885,count:1,size:1},32:{speed:2.9072,count:.4251,size:1.6849},20:{speed:3.9,count:.238,size:2.4}},globe:{64:{speed:2.015,count:.42,size:1.15,extra:{scanMul:4.08,dimBase:.45}},32:{speed:2.3803,count:.1839,size:1.4769,extra:{scanMul:4.2301,dimBase:.45}},20:{speed:2.665,count:.105,size:1.75,extra:{scanMul:4.335,dimBase:.45}}},rubik:{64:{speed:1.82,count:.35,size:1.05},32:{speed:1.8964,count:.1537,size:1.4951},20:{speed:1.95,count:.088,size:1.9}},wave:{64:{speed:4.388,count:.341,size:1},32:{speed:4.1512,count:.169,size:1.3232},20:{speed:3.998,count:.105,size:1.6}},web:{64:{speed:3.315,count:1.35,size:.95},32:{speed:5.0104,count:.4942,size:1.2571},20:{speed:6.63,count:.25,size:1.52}},braid:{64:{speed:1.625,count:.5,size:1},32:{speed:2.2234,count:.2056,size:1.2011},20:{speed:2.75,count:.1125,size:1.36}},ribbon:{64:{speed:2.34,count:.25,size:.85,extra:{spin:0,bandMul:3.9,wobMul:1}},32:{speed:2.7776,count:.0969,size:.9766,extra:{spin:0,bandMul:4.49,wobMul:1}},20:{speed:3.12,count:.051,size:1.073,extra:{spin:0,bandMul:4.94,wobMul:1}}},ring:{64:{speed:3.24,count:.25,size:.956,extra:{spin:0,bandMul:3.627,wobMul:.368}},32:{speed:3.5517,count:.0678,size:1.31,extra:{spin:0,bandMul:3.8265,wobMul:.4751}},20:{speed:3.78,count:.028,size:1.622,extra:{spin:0,bandMul:3.968,wobMul:.565}}},morph:{64:{speed:2.405,count:.702,size:.395,extra:{spread:1.45}},32:{speed:2.2057,count:.5937,size:.6916,extra:{spread:1.45}},20:{speed:2.08,count:.53,size:1.011,extra:{spread:1.45}}}},At=new Map;function vt(o,t){let e=`${o}-${t}`,i=At.get(e);if(i)return i;let a=Bt[o],n=Pe[a][t],s={...ce[a]};n.count!==1&&(s=re(s,n.count)),n.size!==1&&(s=ie(s,n.size)),n.extra&&(s={...s,...n.extra});let l={mode:a,speed:n.speed,opts:s};return At.set(e,l),l}var Ee=400,De=5e3;function ut(o){return o.pathname.replace(/\.html$/,"").replace(/\/index$/,"/").replace(/\/$/,"")||"/"}function Ae(o,t,e,i){let a={once:!0,signal:i},n=t.location.hash.slice(1);function s(f,g){let v=n&&f.getElementById(n),c=v&&(v.matches("img[src]")?v:v.querySelector("img[src]"))||g;if(!c||c.complete){e();return}c.loading==="lazy"&&(c.fetchPriority="high",c.loading="eager"),c.addEventListener("load",e,a),c.addEventListener("error",e,a)}let l=o.querySelector("[data-opening-frame]");if(l){let f=()=>{let g=l.contentDocument;g?s(g,null):e()};l.dataset.coverReady==="true"?f():(l.addEventListener("portfolio:cover-ready",f,a),o.readyState==="complete"?f():t.addEventListener("load",f,a))}else{let f=o.querySelector("[data-opening-art]");s(o,f?.matches("img")?f:f?.querySelector("img"))}}function Lt(o,t=window){if(!o)return()=>{};let e=o.ownerDocument,i=o.querySelector("canvas"),a=t.matchMedia("(prefers-reduced-motion: reduce)"),n=Math.min(2,t.devicePixelRatio||1),s,l,f,g,v,c,r;function u(b){if(o.hidden||e.hidden||!v)return;v.setTransform(n,0,0,n,0,0),v.clearRect(0,0,64,64);let S=a.matches?.6:(b-r)/1e3*c.speed;ht(v,ft[c.mode](64,S,c.opts),!0),o.classList.add("is-painted"),a.matches||(g=t.requestAnimationFrame(u))}function p(){t.cancelAnimationFrame(g),u(t.performance.now())}function x(){if(!c){c=vt("searching",64),i.width=i.height=Math.round(64*n);try{v=i.getContext("2d")}catch{}}r=t.performance.now(),o.hidden=!1,p()}function h(){s?.abort(),t.clearTimeout(l),t.clearTimeout(f),t.cancelAnimationFrame(g),o.hidden=!0}function M(){return h(),s=new t.AbortController,l=t.setTimeout(x,Ee),f=t.setTimeout(h,De),s.signal}function y(b){if(b.defaultPrevented||b.button!==0||b.ctrlKey||b.metaKey||b.shiftKey||b.altKey)return;let S=b.target.closest?.("a[href]");if(!S||S.hasAttribute("download")||S.target&&S.target!=="_self")return;let w=new URL(S.href,e.baseURI);if(w.origin!==t.location.origin||ut(w)===ut(t.location))return;[...e.querySelectorAll("header nav a[href]")].some(A=>ut(new URL(A.href,e.baseURI))===ut(w))&&M()}let m=new t.AbortController,R={signal:m.signal};return t.addEventListener("click",y,R),t.addEventListener("pagehide",h,R),t.addEventListener("pageshow",b=>{b.persisted&&h()},R),e.addEventListener("visibilitychange",p,R),a.addEventListener("change",p,R),Ae(e,t,h,M()),()=>{m.abort(),h()}}function ze({x:o,y:t,size:e,bounds:i}){let a=o+e/2,n=t+e/2,s=i.right+e,l=i.bottom+e,f=a<(i.left+s)/2,v=n<(i.top+l)/2?f?45:135:f?315:225,c=e/2+54,r=Array.from({length:5},(m,R)=>{let b=(v-67.5+R*33.75)*Math.PI/180;return{x:a+Math.cos(b)*c-44/2,y:n+Math.sin(b)*c-44/2}}),u=Math.min(...r.map(m=>m.x)),p=Math.max(...r.map(m=>m.x))+44,x=Math.min(...r.map(m=>m.y)),h=Math.max(...r.map(m=>m.y))+44,M=Math.max(i.left-u,Math.min(0,s-p)),y=Math.max(i.top-x,Math.min(0,l-h));return r.map(m=>({x:m.x+M,y:m.y+y}))}function Ft(o,t){let e=o.ownerDocument,i=e.getElementById("eyeContacts"),a=[...i.querySelectorAll("[data-eye-contact]")],n,s=[],l=(c,r,u,p)=>{c.addEventListener(r,u,p),s.push(()=>c.removeEventListener(r,u,p))};function f(c){n=c,!i.hidden&&ze(n).forEach((r,u)=>{a[u].style.left=`${r.x}px`,a[u].style.top=`${r.y}px`,a[u].style.setProperty("--contact-index",u)})}function g(c=!1){i.hidden||(i.hidden=!0,o.setAttribute("aria-expanded","false"),c&&o.focus({preventScroll:!0}))}function v(c=!1){if(!i.hidden){g(c);return}i.hidden=!1,o.setAttribute("aria-expanded","true"),f(n),c&&a[0].focus({preventScroll:!0})}return l(i,"click",c=>{let r=c.target.closest("[data-eye-contact]");if(!r)return;c.stopPropagation(),g(!0);let u=r.dataset.eyeContact;(u==="wechat"||u==="email")&&(e.getElementById("wechatModal")?.classList.contains("open")&&t.closeWechat(),u==="wechat"?t.openWechat():t.openEmail())}),l(e,"pointerdown",c=>{!o.contains(c.target)&&!i.contains(c.target)&&g()},!0),l(e,"focusin",c=>{!o.contains(c.target)&&!i.contains(c.target)&&g()}),l(e,"keydown",c=>{i.hidden||c.key!=="Escape"||(c.preventDefault(),c.stopImmediatePropagation(),g(!0))},!0),l(i,"keydown",c=>{let r=a.indexOf(e.activeElement),u;if(c.key==="ArrowRight"||c.key==="ArrowDown")u=(r+1)%a.length;else if(c.key==="ArrowLeft"||c.key==="ArrowUp")u=(r+a.length-1)%a.length;else if(c.key==="Home")u=0;else if(c.key==="End")u=a.length-1;else return;c.preventDefault(),c.stopPropagation(),a[u].focus({preventScroll:!0})}),{place:f,close:g,toggle:v,moveTo(c){g(),i.parentElement!==c&&c.append(i),i.inert=!1},destroy(){g(),s.forEach(c=>c())}}}var bt="portfolio-eye-position-v1",qt="portfolio-eye-invitation-v1",J=(o,t,e)=>Math.max(t,Math.min(e,o));function Nt(o,t=window){if(!o)return()=>{};let e=o.ownerDocument,i=[...o.querySelectorAll("[data-eye]")],a=t.matchMedia("(prefers-reduced-motion: reduce)"),n=Ft(o,t),s=e.getElementById("pageLoader"),l=e.createElement("span");l.className="eye-hint",l.lang="en",l.setAttribute("aria-hidden","true");let f=e.createElement("span");f.className="eye-hello",f.textContent="Oh, hi!";let g=e.createElement("span");g.className="eye-gesture",l.append(f,g);let v=o.getAttribute("title");o.removeAttribute("title"),o.append(l);let c=[],r=(d,k,L,T)=>{d?.addEventListener(k,L,T),c.push(()=>d?.removeEventListener(k,L,T))},u=null,p,x=0,h=0,M=100,y=null,m=0,R=0,b=0,S=null,w=!1,P=null,A=0,_=0,I=!1,C=null;try{I=t.sessionStorage.getItem(qt)==="1"}catch{}let E={x:0,y:0,vx:0,vy:0,tx:0,ty:0};try{let d=JSON.parse(t.localStorage.getItem(bt));d&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&(u={x:J(d.x,0,1),y:J(d.y,0,1)})}catch{}function N(){u={x:(x-p.left)/(p.right-p.left||1),y:(h-p.top)/(p.bottom-p.top||1)};try{t.localStorage.setItem(bt,JSON.stringify(u))}catch{}}function D(){if(!I){I=!0;try{t.sessionStorage.setItem(qt,"1")}catch{}}}function z(){t.clearTimeout(_),l.classList.remove("is-visible")}function O(d,k=!1){return e.hidden||y||s&&!s.hidden||o.getAttribute("aria-expanded")==="true"||e.querySelector('[role="dialog"].open, .studio-contact-overlay.open')?!1:(g.textContent=d==="touch"?"Tap twice to chat":d==="keyboard"?"Press Enter to chat":"Double-click to chat",!a.matches&&!l.classList.contains("is-visible")&&(C=t.performance.now(),nt()),l.classList.add("is-visible"),D(),t.clearTimeout(_),k&&(_=t.setTimeout(z,3200)),!0)}function H(d=!1){D(),z(),n.toggle(d)}function F(d,k){x=J(d,p.left,p.right),h=J(k,p.top,p.bottom),o.style.left=`${x}px`,o.style.top=`${h}px`,o.style.right=o.style.bottom="auto",l.classList.toggle("from-left",x<(p.left+p.right)/2),l.classList.toggle("below",h-p.top<64),n.place({x,y:h,size:M,bounds:p})}function W(){U();let d=t.visualViewport,k=d?.width||t.innerWidth,L=d?.height||t.innerHeight,T=d?.offsetLeft||0,q=d?.offsetTop||0;o.style.maxWidth=o.style.maxHeight="";let $=t.getComputedStyle(o),G=V=>parseFloat($.getPropertyValue(V))||0,B=G("--edge-gap")||10;M=Math.min(parseFloat($.width)||100,k-B*2,L-B*2),M=Math.max(1,M),o.style.maxWidth=o.style.maxHeight=`${M}px`,p={left:T+B+G("--safe-left"),top:q+B+G("--safe-top"),right:T+k-M-B-G("--safe-right"),bottom:q+L-M-B-G("--safe-bottom")},p.right=Math.max(p.left,p.right),p.bottom=Math.max(p.top,p.bottom),u?F(p.left+u.x*(p.right-p.left),p.top+u.y*(p.bottom-p.top)):F(p.right,p.bottom-(k<=640?60:72))}function K(d=1,k=0,L=0){let T=Math.asin(J(E.x,-.92,.92)),q=-Math.asin(J(E.y,-.92,.92));i.forEach(($,G)=>{let B=G?.19:-.19,V=Math.sqrt(1-B*B),at=B*Math.cos(T)+V*Math.sin(T),Rt=-B*Math.sin(T)+V*Math.cos(T),Kt=-Rt*Math.sin(q),St=Rt*Math.cos(q),Pt=J(St,0,1),Et=.45+.55*Pt,dt=9*Et*(.7+.3*Pt),pt=Math.max(.6,15*Et*d*(1-(G?.9:.1)*k)),Vt=50+at*50,Zt=50+Kt*50-L*(G?1.4:2.1),Jt=$.firstElementChild;for(let[Qt,te]of Object.entries({x:-dt/2,y:-pt/2,width:dt,height:pt,rx:Math.min(4.5,dt/2,pt/2)}))Jt.setAttribute(Qt,te.toFixed(3));$.setAttribute("transform",`translate(${Vt.toFixed(3)} ${Zt.toFixed(3)}) rotate(${(64*E.x*E.y).toFixed(3)})`),$.style.opacity=St<.05?"0":"1"})}function X(){t.clearTimeout(R),!w&&!e.hidden&&!a.matches&&(R=t.setTimeout(()=>{!I&&O(t.matchMedia("(pointer: coarse)").matches?"touch":"mouse",!0)?X():et()},2600+Math.random()*3200))}function et(){e.hidden||a.matches||(S=t.performance.now(),nt())}function ot(d){if(m=0,e.hidden||w)return;let k=b?Math.min(2.5,(d-b)/16.67):1;b=d;let L=E.x!==E.tx||E.y!==E.ty||S!==null||C!==null,T=!1;for(let B of["x","y"]){let V=`v${B}`,at=`t${B}`;E[V]+=((E[at]-E[B])*.06-E[V]*.274)*k,E[B]+=E[V]*k,Math.abs(E[V])+Math.abs(E[at]-E[B])>2e-4?T=!0:(E[B]=E[at],E[V]=0)}let q=1;if(S!==null){let B=(d-S)/160;B>=1?(S=null,X()):q=1-.9*Math.sin(Math.max(0,B)*Math.PI)}let $=0,G=0;if(C!==null){let B=J((d-C)/430,0,1);G=Math.sin(Math.PI*B),$=Math.sin(Math.PI*J((B-.18)/.59,0,1))**2,B===1&&(C=null)}(L||T)&&K(q,$,G),T||S!==null||C!==null?m=t.requestAnimationFrame(ot):b=0}function nt(){w||e.hidden||a.matches||m||(m=t.requestAnimationFrame(ot))}function it(d){if(e.hidden||a.matches||y||d.pointerType&&d.pointerType!=="mouse"&&d.pointerType!=="pen")return;let k=d.clientX-x-M/2,L=d.clientY-h-M/2,T=Math.hypot(k,L)||1,q=Math.max(60,Math.min(t.innerWidth,t.innerHeight)*.28),$=Math.min(.85,Math.tanh(T/q)*.9);E.tx=k/T*$,E.ty=L/T*$,nt()}function st(){E.tx=E.ty=0,nt()}function U(d){if(!y||d?.pointerId!==void 0&&d.pointerId!==y.id)return;let{id:k,moved:L,pointerType:T}=y;if(y=null,o.classList.remove("is-dragging"),o.hasPointerCapture?.(k)&&o.releasePointerCapture(k),L&&(N(),A=t.performance.now()+500),d?.type==="pointerup"&&!L&&T==="touch"){let q=t.performance.now();P&&q-P.time<360&&Math.hypot(d.clientX-P.x,d.clientY-P.y)<24?(H(),P=null,A=q+500):(P={time:q,x:d.clientX,y:d.clientY},O("touch",!0))}else P=null}function jt(){n.close(),U(),u=null;try{t.localStorage.removeItem(bt)}catch{}W(),st()}function ct(){z(),n.close(),t.cancelAnimationFrame(m),t.clearTimeout(R),m=0,b=0,S=C=null,U(),Object.keys(E).forEach(d=>{E[d]=0}),K(),X()}function Xt(){let k=[...e.querySelectorAll('[role="dialog"].open')].find(L=>!L.inert)||e.body;o.parentElement!==k&&(z(),k.append(o)),o.inert=!1,n.moveTo(k),U()}r(o,"pointerenter",d=>{d.pointerType!=="touch"&&O("mouse",!0)}),r(o,"pointerleave",d=>{d.pointerType!=="touch"&&z()}),r(o,"focus",()=>{o.hasAttribute("data-pointer-focus")||O("keyboard")}),r(o,"blur",z),r(o,"pointerdown",d=>{d.button!==0||d.isPrimary===!1||y||(z(),o.setAttribute("data-pointer-focus",""),y={id:d.pointerId,pointerType:d.pointerType,startX:d.clientX,startY:d.clientY,offsetX:d.clientX-x,offsetY:d.clientY-h,moved:!1},o.setPointerCapture?.(d.pointerId),o.classList.add("is-dragging"),o.focus({preventScroll:!0}),d.preventDefault(),d.stopPropagation(),st())}),r(t,"pointermove",d=>{y&&d.pointerId===y.id?(!y.moved&&Math.hypot(d.clientX-y.startX,d.clientY-y.startY)>5&&(y.moved=!0,P=null,A=t.performance.now()+500),y.moved&&F(d.clientX-y.offsetX,d.clientY-y.offsetY)):it(d)},{passive:!0}),r(t,"pointerup",U),r(t,"pointercancel",U),r(o,"lostpointercapture",U),r(o,"dblclick",d=>{d.preventDefault(),d.stopPropagation(),t.performance.now()>=A&&H()}),r(o,"click",d=>{d.stopPropagation(),d.detail===0?H(!0):et()}),r(e,"keydown",()=>o.removeAttribute("data-pointer-focus"),!0),r(o,"keydown",d=>{let k=d.shiftKey?40:10,L={ArrowLeft:[-k,0],ArrowRight:[k,0],ArrowUp:[0,-k],ArrowDown:[0,k]};if(d.key==="Enter"||d.key===" ")H(!0);else if(d.key==="Escape"&&l.classList.contains("is-visible"))z();else if(d.key==="Home")jt();else if(L[d.key]){let[T,q]=L[d.key];F(x+T,h+q),N()}else return;d.preventDefault(),d.stopPropagation()});for(let d of e.querySelectorAll("iframe[data-eye-surface]")){let L=function(){k();let T=d.contentDocument;if(!T)return;let q=G=>{let B=d.getBoundingClientRect();it({clientX:B.left+G.clientX,clientY:B.top+G.clientY,pointerType:G.pointerType})},$=()=>n.close();T.addEventListener("pointermove",q,{passive:!0}),T.addEventListener("pointerdown",$,!0),k=()=>{T.removeEventListener("pointermove",q),T.removeEventListener("pointerdown",$,!0)}},k=()=>{};r(d,"load",L),L(),c.push(()=>k())}return r(e.documentElement,"pointerleave",st),r(t,"blur",ct),r(t,"resize",W),r(t.visualViewport,"resize",W),r(t.visualViewport,"scroll",W),r(e,"visibilitychange",ct),r(a,"change",ct),r(e,"portfolio:overlaychange",Xt),r(t,"pageshow",()=>{W(),ct()}),o.hidden=!1,W(),K(),X(),()=>{w=!0,z(),l.remove(),v!==null&&o.setAttribute("title",v),n.destroy(),U(),c.forEach(d=>d()),t.cancelAnimationFrame(m),t.clearTimeout(R),o.hidden=!0}}var j=.5454545454545454,rt=.32;function Ot(o,t){let e=Math.max(o,t),i=Math.min(o,t),a=1-j;if(i<=a*e)return e;let n=a*(e+i),s=e*e+i*i,l=n*n-(2*a*a-j*j)*s;return s/(n+Math.sqrt(Math.max(0,l)))}var ke=`
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,Ie=`
precision highp float;

uniform vec2 u_res;
uniform float u_dpr;
uniform float u_time;
uniform vec2 u_eyePos;
uniform float u_sourceHalf;
uniform float u_waveHalf;
uniform float u_waveBand;
uniform float u_waveProgress;
uniform float u_opacity;
uniform float u_cornerRadius;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
            i.z + vec4(0.0, i1.z, i2.z, 1.0))
          + i.y + vec4(0.0, i1.y, i2.y, 1.0))
          + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

float squircleInnerDist(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - (halfSize - vec2(r));
  vec2 qPos = max(q, 0.0);
  float corner = pow(pow(qPos.x, 4.0) + pow(qPos.y, 4.0), 0.25);
  float sdf = corner + min(max(q.x, q.y), 0.0) - r;
  return -sdf;
}

float faceDistance(vec2 p, float extent) {
  float r = extent * ${j};
  vec2 q = abs(p) - vec2(extent - r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 siriPalette(float t) {
  vec3 c0 = vec3(0.22, 0.74, 0.97); // #38bdf8
  vec3 c1 = vec3(0.39, 0.40, 0.95); // #6366f1
  vec3 c2 = vec3(0.85, 0.18, 0.80); // #d92ecc
  vec3 c3 = vec3(1.00, 0.22, 0.52); // #ff3885
  vec3 c4 = vec3(0.98, 0.56, 0.22); // #fb8f38
  vec3 c5 = vec3(0.18, 0.83, 0.75); // #2dd4bf

  float s = fract(t) * 6.0;
  if (s < 1.0) return mix(c0, c1, smoothstep(0.0, 1.0, s));
  if (s < 2.0) return mix(c1, c2, smoothstep(0.0, 1.0, s - 1.0));
  if (s < 3.0) return mix(c2, c3, smoothstep(0.0, 1.0, s - 2.0));
  if (s < 4.0) return mix(c3, c4, smoothstep(0.0, 1.0, s - 3.0));
  if (s < 5.0) return mix(c4, c5, smoothstep(0.0, 1.0, s - 4.0));
  return mix(c5, c0, smoothstep(0.0, 1.0, s - 5.0));
}

void main() {
  vec2 viewSize = u_res / u_dpr;
  vec2 fragPx = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y) / u_dpr;
  vec2 halfSize = viewSize * 0.5;
  vec2 centeredPx = fragPx - halfSize;

  float edgeDist = squircleInnerDist(centeredPx, halfSize, u_cornerRadius);
  vec2 fromEye = fragPx - u_eyePos;
  float contourDist = faceDistance(fromEye, u_waveHalf);
  float waveFrontDist = contourDist + u_waveBand * .42;
  float bloomBase = clamp(min(viewSize.x, viewSize.y) * .135, 78.0, 200.0);

  // Early-out \u8DF3\u8FC7\u89C6\u53E3\u4E2D\u5FC3\u65E0\u5173\u50CF\u7D20\u7684\u566A\u58F0\u8BA1\u7B97
  if ((edgeDist > bloomBase * 1.35 + 2.0 && abs(waveFrontDist) > 95.0) ||
      (max(abs(fromEye.x), abs(fromEye.y)) < u_sourceHalf && faceDistance(fromEye, u_sourceHalf) <= 0.0)) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 uv = centeredPx / min(viewSize.x, viewSize.y);

  float n1 = snoise(vec3(uv * 2.1, u_time * 0.42));
  float n2 = snoise(vec3(uv * 4.3 + vec2(n1 * 0.55, -n1 * 0.45), u_time * 0.72 + 11.3));
  float fluid = n1 * 0.62 + n2 * 0.38;

  float angle = atan(uv.y, uv.x) / 6.2831853 + 0.5;
  float colorPhase = angle + u_time * 0.11 + fluid * 0.28;
  vec3 fluidCol = siriPalette(colorPhase);

  // 1. \u5C4F\u5E55\u8FB9\u7F18\u9AD8\u4EAE\u6838\u5FC3\u7EBF + \u52A8\u6001\u6DB2\u4F53\u8D77\u4F0F\u5185\u6CDB\u5149
  float coreDist = abs(edgeDist - 1.2 + n2 * 0.6);
  float coreStroke = (1.0 - smoothstep(0.0, 3.2, coreDist));
  vec3 coreCol = mix(fluidCol, vec3(1.0, 0.98, 1.0), coreStroke * 0.55);

  float bloomThickness = bloomBase * (1.0 + .30 * fluid);
  float outerClip = smoothstep(-3.0, 1.5, edgeDist);
  float bloomFalloff = pow(clamp(1.0 - max(edgeDist, 0.0) / bloomThickness, 0.0, 1.0), 1.85);
  float innerGlow = bloomFalloff * outerClip;

  float edgeReveal = 1.0 - smoothstep(-125.0, 0.0, contourDist);

  float borderIntensity = (coreStroke * 1.15 + innerGlow * 0.82) * edgeReveal;
  vec3 borderRGB = (coreCol * (coreStroke * 1.15) + fluidCol * (innerGlow * 0.85)) * edgeReveal;

  // 2. \u5524\u9192\u51B2\u51FB\u6CE2\u524D\u950B\u4E09\u901A\u9053\u7126\u6563\u5149\u73AF
  float waveFade = smoothstep(0.0, .055, u_waveProgress) * (1.0 - smoothstep(.40, 1.0, u_waveProgress));
  float waveWidth = clamp(u_waveBand * .14, 1.6, 20.0);
  float warpedWave = (waveFrontDist + fluid * min(12.0, u_waveBand * .09)) / waveWidth;

  float caustR = exp(-pow(abs(warpedWave + .325), 2.0));
  float caustG = exp(-pow(abs(warpedWave) / .90, 2.0));
  float caustB = exp(-pow(abs(warpedWave - .325), 2.0));
  vec3 causticRGB = vec3(caustR, caustG, caustB) * mix(fluidCol, vec3(1.0), 0.38) * (waveFade * 0.52);
  float causticAlpha = max(caustR, max(caustG, caustB)) * (waveFade * 0.52);

  // 3. \u9884\u4E58 Alpha \u8F93\u51FA
  vec3 finalRGB = (borderRGB + causticRGB) * u_opacity;
  float finalAlpha = clamp((borderIntensity + causticAlpha) * u_opacity, 0.0, 1.0);

  gl_FragColor = vec4(clamp(finalRGB, 0.0, finalAlpha), finalAlpha);
}
`;function wt(o){let t=o.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!t)return null;let e=t.createProgram();for(let[x,h]of[[t.VERTEX_SHADER,ke],[t.FRAGMENT_SHADER,Ie]]){let M=t.createShader(x);t.shaderSource(M,h),t.compileShader(M),t.attachShader(e,M),t.deleteShader(M)}if(t.linkProgram(e),!t.getProgramParameter(e,t.LINK_STATUS))return t.deleteProgram(e),null;t.useProgram(e);let i=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,i),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let a=t.getAttribLocation(e,"a_pos");t.enableVertexAttribArray(a),t.vertexAttribPointer(a,2,t.FLOAT,!1,0,0);let n=x=>t.getUniformLocation(e,"u_"+x),s=n("res"),l=n("dpr"),f=n("time"),g=n("eyePos"),v=n("sourceHalf"),c=n("waveHalf"),r=n("waveBand"),u=n("waveProgress"),p=n("opacity");return t.uniform1f(n("cornerRadius"),22),{resize(x,h,M){let y=Math.round(x*M),m=Math.round(h*M);(o.width!==y||o.height!==m)&&(o.width=y,o.height=m),t.viewport(0,0,y,m),t.uniform2f(s,y,m),t.uniform1f(l,M)},draw(x,h,M,y,m,R){t.uniform2f(g,x.x,x.y),t.uniform1f(v,x.half),t.uniform1f(c,h),t.uniform1f(r,M),t.uniform1f(u,y),t.uniform1f(p,m),t.uniform1f(f,R),t.drawArrays(t.TRIANGLES,0,3)}}}function Ce(o){let e=o.createElement("canvas");e.width=256,e.height=256;let i=e.getContext("2d");if(!i)return null;let a=i.createImageData(256,256),n=a.data,s=256*.5;for(let l=0;l<256;l++)for(let f=0;f<256;f++){let g=(f+.5-s)/s,v=(l+.5-s)/s,c=Math.abs(g)-(1-j),r=Math.abs(v)-(1-j),u=Math.max(0,c),p=Math.max(0,r),x=Math.hypot(u,p),h=j-x,M=(l*256+f)*4,y=0;if(h>0&&h<rt){let m=1-h/rt;y=127*Math.sin(m*Math.PI*2)*Math.sin(m*Math.PI)/x}n[M]=Math.round(128+Math.sign(g)*u*y),n[M+1]=Math.round(128+Math.sign(v)*p*y),n[M+2]=128,n[M+3]=255}return i.putImageData(a,0,0),e.toDataURL("image/png")}function _e(o){return`<svg class="siri-refract-svg-defs" aria-hidden="true" focusable="false">
  <defs>
    <filter id="siriDomRefract" x="0" y="0" width="100%" height="100%"
            filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
            color-interpolation-filters="sRGB">
      <feFlood flood-color="#808080" flood-opacity="1" result="neutral"/>
      <feImage id="siriWavePatch" href="${o}" x="0" y="0" width="100" height="100"
               preserveAspectRatio="none" result="wavePatch"/>
      <feComposite in="wavePatch" in2="neutral" operator="over" result="dispMap"/>

      <feDisplacementMap id="siriDispR" in="SourceGraphic" in2="dispMap"
                         scale="0" xChannelSelector="R" yChannelSelector="G" result="rawR"/>
      <feColorMatrix in="rawR" type="matrix"
                     values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chR"/>

      <feDisplacementMap id="siriDispG" in="SourceGraphic" in2="dispMap"
                         scale="0" xChannelSelector="R" yChannelSelector="G" result="rawG"/>
      <feColorMatrix in="rawG" type="matrix"
                     values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="chG"/>

      <feDisplacementMap id="siriDispB" in="SourceGraphic" in2="dispMap"
                         scale="0" xChannelSelector="R" yChannelSelector="G" result="rawB"/>
      <feColorMatrix in="rawB" type="matrix"
                     values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="chB"/>

      <feBlend in="chR" in2="chG" mode="screen" result="chRG"/>
      <feBlend in="chRG" in2="chB" mode="screen" result="refracted"/>
    </filter>
  </defs>
</svg>`}function Gt(o,t,e){let i=e.navigator.userAgent,a=/AppleWebKit/.test(i)&&(!/(?:Chrome|Chromium)\//.test(i)||/iP(?:ad|hone|od)/.test(i)),n,s,l,f=!a&&e.CSS?.supports("backdrop-filter",'url("#siriDomRefract")')&&Ce(o.ownerDocument);return f?(o.insertAdjacentHTML("afterbegin",_e(f)),n=o.querySelector("#siriDomRefract"),s=n.querySelector("feImage"),l=[...n.querySelectorAll("feDisplacementMap")],t.style.backdropFilter='url("#siriDomRefract")'):t.classList.add("siri-frost"),{resize(g,v){n?.setAttribute("width",g),n?.setAttribute("height",v)},clear(){t.style.display="none"},draw({x:g,y:v},c,r,u,p){if(u<=.005||u>=.985||p<=.02){t.style.display!=="none"&&(t.style.display="none");return}let x=t.style;if(x.display="block",x.setProperty("--eye-x",g+"px"),x.setProperty("--eye-y",v+"px"),x.setProperty("--wave-half",c+"px"),x.setProperty("--wave-corner",c*j+"px"),x.setProperty("--wave-band",r+"px"),s){s.setAttribute("x",g-c),s.setAttribute("y",v-c),s.setAttribute("width",2*c),s.setAttribute("height",2*c);let h=34*Math.sin(Math.PI*u)*p;l[0].setAttribute("scale",h*1.18),l[1].setAttribute("scale",h),l[2].setAttribute("scale",h*.82)}else x.opacity=Math.sin(Math.PI*u)*p}}}var Be=760,Ht=1e3/60;function $t(o,t=window){let e=o.ownerDocument,i=t.matchMedia("(prefers-reduced-motion: reduce)"),a=new t.AbortController,n=(D,z,O)=>D?.addEventListener(z,O,{signal:a.signal}),s,l,f,g,v,c={x:0,y:0,half:0},r=0,u=0,p=0,x=!1,h=0,M=0,y=0,m=0,R=0,b=!1;function S(){let D=o.getBoundingClientRect();c.x=D.left+D.width/2,c.y=D.top+D.height/2,c.half=Math.min(D.width,D.height)*.44,r=Ot(Math.max(c.x,u-c.x),Math.max(c.y,p-c.y))+150}function w(){!s||s.hidden||(u=e.documentElement.clientWidth||t.innerWidth,p=e.documentElement.clientHeight||t.innerHeight,s.style.setProperty("--siri-width",u+"px"),s.style.setProperty("--siri-height",p+"px"),S(),v?.resize(u,p,Math.min(t.devicePixelRatio||1,1.75)),g.resize(u,p),b=i.matches&&!!v,I())}function P(){if(s)return;s=e.createElement("div"),s.className="siri-webgl-root",s.hidden=!0,s.setAttribute("aria-hidden","true"),s.innerHTML='<div class="siri-refract-backdrop"></div><canvas id="siriShaderCanvas" class="siri-shader-canvas"></canvas><div class="siri-edge-fallback" hidden></div>',l=s.querySelector("canvas"),f=s.lastElementChild;let D=s.firstElementChild;e.body.append(s),g=Gt(s,D,t),v=t.WebGLRenderingContext&&wt(l),f.hidden=!!v,n(l,"webglcontextlost",z=>{z.preventDefault(),v=null,f.hidden=!1,s.hidden||I()}),n(l,"webglcontextrestored",()=>{v=wt(l),f.hidden=!!v,w()})}function A(){h&&t.cancelAnimationFrame(h),h=M=y=m=R=0,x=!1,b=!1,g?.clear(),s&&(s.hidden=!0)}function _(D){h=0;let z=Math.max(0,D-M);if(M=D,i.matches){if(!x){A();return}y=m=1}else if(x)y=Math.min(1,y+z/Be),m=1-(1-m)*.86**(z/Ht),1-m<.001&&(m=1),R+=z/1e3;else if(m*=.92**(z/Ht),m<.01){A();return}let H=y*y*(3-2*y)*(r-c.half),F=c.half+H,W=Math.min(135,rt*F,H);if(g.draw(c,F,W,y,m),v)v.draw(c,F,W,y,m,i.matches?0:R);else{f.style.opacity=m;let{x:K,y:X}=c;f.style.clipPath=y===1?"none":`inset(${X-F}px ${u-K-F}px ${p-X-F}px ${K-F}px round ${F*j}px)`}b?(b=!1,I()):!i.matches&&(!x||v||y<1||m<1)&&I()}function I(){h||(h=t.requestAnimationFrame(_))}function C(D){D.pointerType==="touch"||e.hidden||o.getAttribute("aria-expanded")==="true"||(P(),m<.08&&(y=0),x=!0,s.hidden=!1,M=t.performance.now(),w())}function E(){x&&(x=!1,M=t.performance.now(),i.matches?A():I())}n(o,"pointerenter",C),n(o,"pointerleave",D=>{D.pointerType!=="touch"&&E()}),n(o,"pointercancel",E),n(o,"dblclick",E),n(t,"pointermove",D=>{x&&D.pointerType!=="touch"&&S()}),n(o,"keydown",()=>{x&&S()});let N=new t.MutationObserver(()=>{o.getAttribute("aria-expanded")==="true"&&E()});return N.observe(o,{attributes:!0,attributeFilter:["aria-expanded"]}),n(t,"resize",w),n(t.visualViewport,"resize",w),n(t.visualViewport,"scroll",w),n(i,"change",()=>{x?(M=t.performance.now(),w()):A()}),n(t,"blur",E),n(t,"pagehide",A),n(e,"visibilitychange",()=>{e.hidden&&A()}),n(e,"portfolio:overlaychange",E),()=>{A(),N.disconnect(),a.abort(),s?.remove()}}function Wt(){function o(){let e=document.getElementById("eyeTracker");return!e||!document.getElementById("eyeContacts")?!1:(Nt(e),$t(e),!0)}if(o())return;let t=new MutationObserver(()=>{o()&&t.disconnect()});t.observe(document.body,{childList:!0,subtree:!0})}function Ut(){Lt(document.getElementById("pageLoader")),document.getElementById("galleryRetry")&&!window.openWechat?document.addEventListener("portfolio:ready",Wt,{once:!0}):Wt()}var Yt=document.getElementById("effectsStyles");Yt?.media==="print"?Yt.addEventListener("load",Ut,{once:!0}):Ut();})();
