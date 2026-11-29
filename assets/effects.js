/*! Bencho Watcher, thinking-orbs, Distortion Waves & Ashima webgl-noise (MIT). See ../THIRD_PARTY_NOTICES.txt. */
(()=>{function xt(o,t,e){return o+(t-o)*e}function $t(o){return o-Math.floor(o)}function gt(o,t){let e=Math.floor(o),a=Math.floor(t),n=o-e,s=t-a;n=n*n*(3-2*n),s=s*s*(3-2*s);let r=Y(e,a),u=Y(e+1,a),f=Y(e,a+1),y=Y(e+1,a+1);return r+(u-r)*n+(f-r)*s+(r-u-f+y)*n*s}function Y(o,t){let e=Math.sin(o*12.9898+t*78.233)*43758.5453;return e-Math.floor(e)}function wt(o,t){let e=Math.PI*(3-Math.sqrt(5)),a=1-2*(o+.5)/t,n=Math.sqrt(1-a*a),s=o*e;return[n*Math.cos(s),a,n*Math.sin(s)]}function ue(o,t){return Math.atan2(Math.sin(o-t),Math.cos(o-t))}function tt(o,t,e,a,n){let s=Math.sin(t),r=Math.cos(t),u=Math.sin(o),f=Math.cos(o);return(y,v,c)=>{let i=y*f+c*u,l=-y*u+c*f,M=v*r-l*s,d=v*s+l*r;return[e+i*n,a-M*n,d]}}function qt(o,t,e,a){if(!a){let s=Math.round((e?1-o:o)*255);return`rgba(${s},${s},${s},${t})`}let n=s=>Math.round(e?s*(1-o):s+(255-s)*o);return`rgba(${n(a.r)},${n(a.g)},${n(a.b)},${t})`}function Nt(o,t,e,a=.3,n){for(let s of t){let r=s.a??1,u=Math.min(1,Math.max(0,s.white));o.fillStyle=qt(u,r,e,n),o.beginPath(),o.arc(s.x,s.y,s.r,0,Math.PI*2),o.fill()}}function Ot(o,t,e,a){for(let n of t){let s=n.a??1,r=Math.min(1,Math.max(0,n.white));o.strokeStyle=qt(r,s,e,a),o.lineWidth=n.w,o.beginPath(),o.moveTo(n.x1,n.y1),o.lineTo(n.x2,n.y2),o.stroke()}}function K(o,t,e=.3){let a=[];for(let n of o)(n.a??1)<.02||(n.r=Math.max(e,n.r),a.push(n));return a.sort((n,s)=>n.z-s.z),{dots:a,lines:t.filter(n=>(n.a??1)>=.02)}}function ft(o,t,e,a){t.lines.length&&Ot(o,t.lines,e,a),Nt(o,t.dots,e,.3,a)}function et(o,t){return(o/300)**t}var pe=[["latRings","lonDensity"],["rings","lonDensity"],["lanes","segs"]],de=["orbitN","ghostN","nodeN","strandN","signals"],me=["iconD"],ye=["rBase","rDepth","rActive","rDot","ghostR","partR","partRDepth","nodeR","nodeRDepth"];function Me(o,t){let e={...o},a=new Set,n=Math.sqrt(t);for(let[s,r]of pe){let u=e[s],f=e[r];u!=null&&f!=null&&!a.has(s)&&!a.has(r)&&(e[s]=Math.max(2,Math.round(u*n)),e[r]=Math.max(2,Math.round(f*n)),a.add(s),a.add(r))}for(let s of de){let r=e[s];r!=null&&r!==0&&!a.has(s)&&(e[s]=Math.max(1,Math.round(r*t)))}for(let s of me){let r=e[s];r!=null&&(e[s]=Math.max(.02,r*t))}return e}function xe(o,t){let e={...o};for(let a of ye){let n=e[a];n!=null&&(e[a]=n*t)}return e.rSizeMul=(e.rSizeMul??1)*t,e}var ge={globe:{latRings:17,lonDensity:44,rBase:.6,rDepth:1.7,rBoost:1,inkFar:.62,inkSpan:.54,rsPow:.6,rMin:.3},orbits:{orbitN:12,ghostN:40,ghostR:.9,ghostA:.5,particles:3,partR:1.2,partRDepth:1.6,rsPow:.6,rMin:.3},rubik:{latRings:15,lonDensity:40,moveCount:14,rBase:.6,rDepth:1.7,rActive:.3,inkFar:.62,inkSpan:.54,rsPow:.6,rMin:.3},wave:{rings:15,lonDensity:40,rBase:.6,rDepth:1.7,rsPow:.6,rMin:.3},web:{nodeN:30,thr:.72,signals:5,nodeR:1.4,nodeRDepth:1.8,lineW:.8,rsPow:.6,rMin:.3},braid:{strandN:52,turns:3,ghostN:150,rBase:1.2,rDepth:1.8,rsPow:.6,rMin:.3},ribbon:{lanes:5,segs:88,ghostN:150,rBase:1.1,rDepth:1.7,rsPow:.6,rMin:.3},ring:{lanes:5,segs:88,ghostN:0,faceOn:1,rBase:1.1,rDepth:1.7,rsPow:.6,rMin:.3},morph:{rDot:.021,iconD:1,rMin:.25}},ve=(o,t,e)=>{let a=o/2,n=o/2,s=o/2*.76,r=tt(t*.4,.3,a,n,1),u=et(o,e.rsPow??.6),f=[],y=e.ghostN??150;for(let i=0;i<y;i++){let l=wt(i,y),[M,d,h]=r(l[0]*s,l[1]*s,l[2]*s),x=(h/s+1)/2;f.push({x:M,y:d,z:h,r:.8*u,white:.78,a:.1+.22*x})}let v=e.strandN??52,c=e.turns??3;for(let i=0;i<3;i++){let l=i/3*2*Math.PI;for(let M=0;M<v;M++){let d=($t(M/v+t*.045)*2-1)*.96,h=Math.sqrt(Math.max(0,1-d*d)),x=Math.min(1,(1-Math.abs(d))/.1),w=d*Math.PI*c+l,m=1+.075*Math.sin(d*Math.PI*c*2+l*2+t*.8),g=h*s*m,[b,P,S]=r(Math.cos(w)*g,d*s*m,Math.sin(w)*g),R=(S/s+1)/2;f.push({x:b,y:P,z:S,r:((e.rBase??1.2)+(e.rDepth??1.8)*R)*u,white:.55-.45*R,a:x*(.45+.55*R)})}}return K(f,[],e.rMin)};function be(o,t,e,a){let n=2*t*e+a,s=o%n,r=new Array(t).fill(0),u=-1;if(s<2*t*e){let f=Math.floor(s/e),y=(s-f*e)/e,c=1-(1-Math.min(1,y/.7))**3;if(f<t){for(let i=0;i<f;i++)r[i]=1;r[f]=c,u=f}else{let i=2*t-1-f;for(let l=0;l<i;l++)r[l]=1;r[i]=1-c,u=i}}return{amount:r,active:u}}function we(o,t,e){let[a,n,s]=o,r=!1;for(let u=0;u<t.length;u++){if(e.amount[u]<=0)continue;let f=t[u],y=f.axis===0?a:f.axis===1?n:s;if(y<f.lo||y>=f.hi)continue;u===e.active&&(r=!0);let v=f.ang*e.amount[u],c=Math.cos(v),i=Math.sin(v);if(f.axis===0){let l=n*c-s*i;s=n*i+s*c,n=l}else if(f.axis===1){let l=a*c+s*i;s=-a*i+s*c,a=l}else{let l=a*c-n*i;n=a*i+n*c,a=l}}return[a,n,s,r]}function Se(o){let t=[];for(let e=0;e<o;e++){let a=Math.min(2,Math.floor(Y(e,2.3)*3)),n=-1+.5*Math.min(3,Math.floor(Y(e,5.9)*4)),s=Y(e,7.7)<.5?1:-1;t.push({axis:a,lo:n,hi:n+.5,ang:s*Math.PI/2})}return t}var Re=(o,t,e)=>{let n=o/2,s=o/2,r=o/2*.82,u=.4+.06*Math.sin(t*.35),f=tt(t*.5,u,n,s,r),y=t*(.5+(1.7-.5)*(e.scanMul??1)),v=et(o,e.rsPow??.6),c=e.dimBase??1,i=[],l=e.latRings??17,M=e.lonDensity??44;for(let d=0;d<=l;d++){let h=-Math.PI/2+d/l*Math.PI,x=Math.cos(h),w=Math.sin(h),m=Math.max(1,Math.round(Math.abs(x)*M));for(let g=0;g<m;g++){let b=g/m*2*Math.PI,[P,S,R]=f(x*Math.cos(b),w,x*Math.sin(b)),E=(R+1)/2,D=ue(b+t*.5,y),_=Math.exp(-(D*D)/.18)*Math.max(0,R);i.push({x:P,y:S,z:R,r:((e.rBase??.6)+(e.rDepth??1.7)*E+(e.rBoost??1)*_)*v,white:(e.inkFar??.62)-(e.inkSpan??.54)*E,a:c+(1-c)*Math.min(1,_)})}}return K(i,[],e.rMin)},Pe=(o,t,e)=>{let a=o/2,n=o/2,s=o/2*.82,r=tt(t*.55,.35+.1*Math.sin(t*.9),a,n,s),u=et(o,e.rsPow??.6),f=e.moveCount??14,y=Se(f),v=be(t,f,.42,1.2),c=[],i=e.latRings??15,l=e.lonDensity??40;for(let M=0;M<=i;M++){let d=-Math.PI/2+M/i*Math.PI,h=Math.cos(d),x=Math.sin(d),w=Math.max(1,Math.round(Math.abs(h)*l));for(let m=0;m<w;m++){let g=m/w*2*Math.PI,[b,P,S,R]=we([h*Math.cos(g),x,h*Math.sin(g)],y,v),[E,D,_]=r(b,P,S),k=(_+1)/2;c.push({x:E,y:D,z:_,r:((e.rBase??.6)+(e.rDepth??1.7)*k+(R?e.rActive??.3:0))*u,white:(e.inkFar??.62)-(e.inkSpan??.54)*k-(R?.14:0)})}}return K(c,[],e.rMin)},Ee=(o,t,e)=>{let a=o/2,n=o/2,s=o/2*.874,r=tt(t*.18,.38,a,n,1),u=et(o,e.rsPow??.6),f=[],y=e.rings??15,v=e.lonDensity??40;for(let c=0;c<=y;c++){let i=-Math.PI/2+c/y*Math.PI,l=Math.cos(i),M=Math.sin(i),d=.62*Math.sin(t*2.1-c*.52)+.38*Math.sin(t*1.27+c*.83),h=s*(.88+.105*d),x=Math.max(1,Math.round(Math.abs(l)*v));for(let w=0;w<x;w++){let m=w/x*2*Math.PI,[g,b,P]=r(l*Math.cos(m)*h,M*h,l*Math.sin(m)*h),S=(P/s+1)/2,R=Math.max(0,d);f.push({x:g,y:b,z:P,r:((e.rBase??.6)+(e.rDepth??1.7)*S)*(1+.4*R)*u,white:.66-.56*S-.1*R})}}return K(f,[],e.rMin)};function Ae(o){return o*o*(3-2*o)}function Gt(o){let t=o.length,e=[],a=0;for(let n=0;n<t;n++){let s=o[n],r=o[(n+1)%t],u=Math.hypot(r[0]-s[0],r[1]-s[1]);e.push(u),a+=u}return n=>{let s=n*a,r=0;for(;s>e[r]&&r<t-1;)s-=e[r],r++;let u=o[r],f=o[(r+1)%t],y=e[r]?Math.min(1,s/e[r]):0;return[u[0]+(f[0]-u[0])*y,u[1]+(f[1]-u[1])*y]}}var De=o=>{let t=-Math.PI/2+o*2*Math.PI;return[Math.cos(t)*.24,Math.sin(t)*.24]},ze=Gt([[0,-.26],[.24,.16],[-.24,.16]]),Ce=Gt([[0,-.2],[.2,-.2],[.2,.2],[-.2,.2],[-.2,-.2]]),vt=[De,ze,Ce];function ke(o){return Math.max(6,Math.round(34*o))}var bt=1.4,Ut=.9,ht=bt+Ut,Te=(o,t,e)=>{let a=vt.length,n=t%(ht*a),s=e.shape!=null&&e.shape>=0&&e.shape<a?Math.floor(e.shape):-1,r=s>=0?s:Math.floor(n/ht),u=s>=0?t%ht:n-r*ht,f=s>=0?0:u>bt?Ae((u-bt)/Ut):0,y=e.spread??1,v=vt[r],c=s>=0?v:vt[(r+1)%a],i=160,l=[];for(let S=0;S<i;S++){let R=S/i,E=v(R),D=c(R);l.push([(E[0]+(D[0]-E[0])*f)*y,(E[1]+(D[1]-E[1])*f)*y])}let M=[],d=0;for(let S=0;S<i;S++){let R=l[S],E=l[(S+1)%i],D=Math.hypot(E[0]-R[0],E[1]-R[1]);M.push(D),d+=D}let h=ke(e.iconD??1),x=(e.rDot??.021)*1.35*y,w=1+.02*Math.sin(u*3.1),m=[],g=o/2,b=0,P=0;for(let S=0;S<h;S++){let R=S/h*d;for(;P+M[b]<R&&b<i-1;)P+=M[b],b++;let E=l[b],D=l[(b+1)%i],_=M[b]?Math.min(1,(R-P)/M[b]):0,k=(E[0]+(D[0]-E[0])*_)*w,F=(E[1]+(D[1]-E[1])*_)*w;m.push({x:g+k*o,y:g+F*o,z:0,r:Math.max(.35,x*o),white:.1})}return K(m,[],e.rMin)},Ie=(o,t,e)=>{let a=o/2,n=o/2,s=o/2*.82,r=tt(t*.12,.3,a,n,1),u=et(o,e.rsPow??.6),f=[],y=e.orbitN??12,v=e.ghostN??40,c=e.particles??3;for(let i=0;i<y;i++){let l=Y(i,1.7),M=Y(i,5.2),d=Y(i,8.9),h=s*(.45+.52*l),x=l*2*Math.PI,w=Math.acos(2*M-1),m=Math.sin(w)*Math.cos(x),g=Math.cos(w),b=Math.sin(w)*Math.sin(x),P=-g,S=m,R=0,E=Math.max(1e-6,Math.sqrt(P*P+S*S));P/=E,S/=E;let D=g*R-b*S,_=b*P-m*R,k=m*S-g*P,F=(.25+.55*d)*(d>.5?1:-1);for(let B=0;B<v;B++){let I=B/v*2*Math.PI,[z,q,A]=r((P*Math.cos(I)+D*Math.sin(I))*h,(S*Math.cos(I)+_*Math.sin(I))*h,(R*Math.cos(I)+k*Math.sin(I))*h),H=(A/h+1)/2;f.push({x:z,y:q,z:A,r:(e.ghostR??.9)*u,white:.72,a:(e.ghostA??.5)*(.4+.6*H)})}for(let B=0;B<c;B++){let I=t*F+B/c*2*Math.PI+M*6,[z,q,A]=r((P*Math.cos(I)+D*Math.sin(I))*h,(S*Math.cos(I)+_*Math.sin(I))*h,(R*Math.cos(I)+k*Math.sin(I))*h),H=(A/h+1)/2;f.push({x:z,y:q,z:A,r:((e.partR??1.2)+(e.partRDepth??1.6)*H)*u,white:.3-.22*H})}}return K(f,[],e.rMin)},Ft=(o,t,e)=>{let a=o/2,n=o/2,s=o/2*.78,r=e.spin??1,u=.3,f=tt(t*.1*r,u,a,n,1),y=et(o,e.rsPow??.6),v=[],c=e.ghostN??150;for(let k=0;k<c;k++){let F=wt(k,c),[B,I,z]=f(F[0]*s,F[1]*s,F[2]*s),q=(z/s+1)/2;v.push({x:B,y:I,z,r:.8*y,white:.78,a:.1+.22*q})}let i=t*.24*r,l=e.faceOn?-u:.55+.3*Math.sin(t*.18)*r,M=Math.cos(i),d=0,h=Math.sin(i),x=-h*Math.sin(l),w=Math.cos(l),m=M*Math.sin(l),g=d*m-h*w,b=h*x-M*m,P=M*w-d*x,S=.23*(e.wobMul??1),R=e.faceOn?s/(1+.85*S):s,E=e.lanes??5,D=e.segs??88,_=Math.max(1,Math.round(E*(e.bandMul??1)));for(let k=0;k<_;k++){let F=(k-(_-1)/2)*.075,B=Math.abs(k-(_-1)/2)/Math.max(1,(_-1)/2);for(let I=0;I<D;I++){let z=I/D*2*Math.PI,q=(.16*Math.sin(z*3-t*1.7+k*.22)+.07*Math.sin(z*5+t*1.1))*(e.wobMul??1),A=e.faceOn?1+q:1,H=e.faceOn?F:F+q,st=M*Math.cos(z)+x*Math.sin(z)+g*H,U=d*Math.cos(z)+w*Math.sin(z)+b*H,Z=h*Math.cos(z)+m*Math.sin(z)+P*H,J=Math.sqrt(st*st+U*U+Z*Z),W=R*A,[nt,rt,j]=f(st/J*W,U/J*W,Z/J*W),ot=(j/s+1)/2;v.push({x:nt,y:rt,z:j,r:((e.rBase??1.1)+(e.rDepth??1.7)*ot)*(1-.25*B)*y,white:.52-.44*ot+.18*B,a:.4+.6*ot})}}return K(v,[],e.rMin)},_e=(o,t,e)=>{let a=o/2,n=o/2,s=o/2*.8*(e.spread??1),r=tt(t*.12,.32,a,n,s),u=et(o,e.rsPow??.6),f=e.nodeN??30,y=e.thr??.72,v=e.nodeR??1.4,c=e.nodeRDepth??1.8,i=[];for(let h=0;h<f;h++){let x=wt(h,f),w=x[0]+.3*(gt(h*.31+9,t*.24)-.5)*2,m=x[1]+.3*(gt(h*.53+27,t*.21)-.5)*2,g=x[2]+.3*(gt(h*.77+55,t*.27)-.5)*2,b=Math.sqrt(w*w+m*m+g*g);i.push([w/b,m/b,g/b])}let l=[],M=[];for(let h=0;h<f;h++)for(let x=h+1;x<f;x++){let w=i[h][0]-i[x][0],m=i[h][1]-i[x][1],g=i[h][2]-i[x][2],b=Math.sqrt(w*w+m*m+g*g);if(b>=y)continue;let[P,S,R]=r(i[h][0],i[h][1],i[h][2]),[E,D,_]=r(i[x][0],i[x][1],i[x][2]),k=((R+_)/2+1)/2;l.push({x1:P,y1:S,x2:E,y2:D,white:.42,a:(1-b/y)*(.3+.55*k),w:Math.max(.6,(e.lineW??.8)*u)})}for(let h=0;h<f;h++){let[x,w,m]=r(i[h][0],i[h][1],i[h][2]),g=(m+1)/2,b=1+.25*Math.sin(t*1.4+h*2.7);M.push({x,y:w,z:m,r:(v+c*g)*b*u,white:.55-.45*g})}let d=e.signals??5;for(let h=0;h<d;h++){let x=Math.floor(t*.55+h*7.31),w=Math.floor(Y(x,h*3.1+1.7)*f),m=Math.floor(Y(x,h*5.7+4.2)*f);if(w===m)continue;let g=$t(t*.55+h*7.31),b=xt(i[w][0],i[m][0],g),P=xt(i[w][1],i[m][1],g),S=xt(i[w][2],i[m][2],g),R=Math.max(1e-6,Math.sqrt(b*b+P*P+S*S)),[E,D,_]=r(b/R,P/R,S/R),k=(_+1)/2;M.push({x:E,y:D,z:_,r:(v*1.5+c*k)*u,white:.05,a:.5+.5*k})}return K(M,l,e.rMin)},ut={orbits:Ie,globe:Re,rubik:Pe,wave:Ee,web:_e,braid:ve,ribbon:Ft,ring:Ft,morph:Te},Le=Object.fromEntries(Object.entries(ut).map(([o,t])=>[o,(e,a,n,s,r)=>ft(e,t(a,n,r),s)])),Wt={working:"orbits",searching:"globe",solving:"rubik",listening:"wave",connecting:"web",weaving:"braid",composing:"ribbon",breathing:"ring",shaping:"morph"},Fe={orbits:{64:{speed:1.885,count:1,size:1},32:{speed:2.9072,count:.4251,size:1.6849},20:{speed:3.9,count:.238,size:2.4}},globe:{64:{speed:2.015,count:.42,size:1.15,extra:{scanMul:4.08,dimBase:.45}},32:{speed:2.3803,count:.1839,size:1.4769,extra:{scanMul:4.2301,dimBase:.45}},20:{speed:2.665,count:.105,size:1.75,extra:{scanMul:4.335,dimBase:.45}}},rubik:{64:{speed:1.82,count:.35,size:1.05},32:{speed:1.8964,count:.1537,size:1.4951},20:{speed:1.95,count:.088,size:1.9}},wave:{64:{speed:4.388,count:.341,size:1},32:{speed:4.1512,count:.169,size:1.3232},20:{speed:3.998,count:.105,size:1.6}},web:{64:{speed:3.315,count:1.35,size:.95},32:{speed:5.0104,count:.4942,size:1.2571},20:{speed:6.63,count:.25,size:1.52}},braid:{64:{speed:1.625,count:.5,size:1},32:{speed:2.2234,count:.2056,size:1.2011},20:{speed:2.75,count:.1125,size:1.36}},ribbon:{64:{speed:2.34,count:.25,size:.85,extra:{spin:0,bandMul:3.9,wobMul:1}},32:{speed:2.7776,count:.0969,size:.9766,extra:{spin:0,bandMul:4.49,wobMul:1}},20:{speed:3.12,count:.051,size:1.073,extra:{spin:0,bandMul:4.94,wobMul:1}}},ring:{64:{speed:3.24,count:.25,size:.956,extra:{spin:0,bandMul:3.627,wobMul:.368}},32:{speed:3.5517,count:.0678,size:1.31,extra:{spin:0,bandMul:3.8265,wobMul:.4751}},20:{speed:3.78,count:.028,size:1.622,extra:{spin:0,bandMul:3.968,wobMul:.565}}},morph:{64:{speed:2.405,count:.702,size:.395,extra:{spread:1.45}},32:{speed:2.2057,count:.5937,size:.6916,extra:{spread:1.45}},20:{speed:2.08,count:.53,size:1.011,extra:{spread:1.45}}}},Bt=new Map;function St(o,t){let e=`${o}-${t}`,a=Bt.get(e);if(a)return a;let n=Wt[o],s=Fe[n][t],r={...ge[n]};s.count!==1&&(r=Me(r,s.count)),s.size!==1&&(r=xe(r,s.size)),s.extra&&(r={...r,...s.extra});let u={mode:n,speed:s.speed,opts:r};return Bt.set(e,u),u}var Be=400,$e=5e3;function pt(o){return o.pathname.replace(/\.html$/,"").replace(/\/index$/,"/").replace(/\/$/,"")||"/"}function qe(o,t,e,a){let n={once:!0,signal:a},s=t.location.hash.slice(1);function r(f,y){let v=s&&f.getElementById(s),c=v&&(v.matches("img[src]")?v:v.querySelector("img[src]"))||y;if(!c||c.complete){e();return}c.loading==="lazy"&&(c.fetchPriority="high",c.loading="eager"),c.addEventListener("load",e,n),c.addEventListener("error",e,n)}let u=o.querySelector("[data-opening-frame]");if(u){let f=()=>{let y=u.contentDocument;y?r(y,null):e()};u.dataset.coverReady==="true"?f():(u.addEventListener("portfolio:cover-ready",f,n),o.readyState==="complete"?f():t.addEventListener("load",f,n))}else{let f=o.querySelector("[data-opening-art]");r(o,f?.matches("img")?f:f?.querySelector("img"))}}function Yt(o,t=window){if(!o)return()=>{};let e=o.ownerDocument,a=o.querySelector("canvas"),n=t.matchMedia("(prefers-reduced-motion: reduce)"),s=Math.min(2,t.devicePixelRatio||1),r,u,f,y,v,c,i;function l(b){if(o.hidden||e.hidden||!v)return;v.setTransform(s,0,0,s,0,0),v.clearRect(0,0,64,64);let P=n.matches?.6:(b-i)/1e3*c.speed;ft(v,ut[c.mode](64,P,c.opts),!0),o.classList.add("is-painted"),n.matches||(y=t.requestAnimationFrame(l))}function M(){t.cancelAnimationFrame(y),l(t.performance.now())}function d(){if(!c){c=St("searching",64),a.width=a.height=Math.round(64*s);try{v=a.getContext("2d")}catch{}}i=t.performance.now(),o.hidden=!1,M()}function h(){r?.abort(),t.clearTimeout(u),t.clearTimeout(f),t.cancelAnimationFrame(y),o.hidden=!0}function x(){return h(),r=new t.AbortController,u=t.setTimeout(d,Be),f=t.setTimeout(h,$e),r.signal}function w(b){if(b.defaultPrevented||b.button!==0||b.ctrlKey||b.metaKey||b.shiftKey||b.altKey)return;let P=b.target.closest?.("a[href]");if(!P||P.hasAttribute("download")||P.target&&P.target!=="_self")return;let S=new URL(P.href,e.baseURI);if(S.origin!==t.location.origin||pt(S)===pt(t.location))return;[...e.querySelectorAll("header nav a[href]")].some(E=>pt(new URL(E.href,e.baseURI))===pt(S))&&x()}let m=new t.AbortController,g={signal:m.signal};return t.addEventListener("click",w,g),t.addEventListener("pagehide",h,g),t.addEventListener("pageshow",b=>{b.persisted&&h()},g),e.addEventListener("visibilitychange",M,g),n.addEventListener("change",M,g),qe(e,t,h,x()),()=>{m.abort(),h()}}function Ne({x:o,y:t,size:e,bounds:a}){let n=o+e/2,s=t+e/2,r=a.right+e,u=a.bottom+e,f=n<(a.left+r)/2,v=s<(a.top+u)/2?f?45:135:f?315:225,c=e/2+54,i=Array.from({length:5},(m,g)=>{let b=(v-67.5+g*33.75)*Math.PI/180;return{x:n+Math.cos(b)*c-44/2,y:s+Math.sin(b)*c-44/2}}),l=Math.min(...i.map(m=>m.x)),M=Math.max(...i.map(m=>m.x))+44,d=Math.min(...i.map(m=>m.y)),h=Math.max(...i.map(m=>m.y))+44,x=Math.max(a.left-l,Math.min(0,r-M)),w=Math.max(a.top-d,Math.min(0,u-h));return i.map(m=>({x:m.x+x,y:m.y+w}))}function Ht(o,t){let e=o.ownerDocument,a=e.getElementById("eyeContacts"),n=[...a.querySelectorAll("[data-eye-contact]")],s,r=[],u=(c,i,l,M)=>{c.addEventListener(i,l,M),r.push(()=>c.removeEventListener(i,l,M))};function f(c){s=c,!a.hidden&&Ne(s).forEach((i,l)=>{n[l].style.left=`${i.x}px`,n[l].style.top=`${i.y}px`,n[l].style.setProperty("--contact-index",l)})}function y(c=!1){a.hidden||(a.hidden=!0,o.setAttribute("aria-expanded","false"),c&&o.focus({preventScroll:!0}))}function v(c=!1){if(!a.hidden){y(c);return}a.hidden=!1,o.setAttribute("aria-expanded","true"),f(s),c&&n[0].focus({preventScroll:!0})}return u(a,"click",c=>{let i=c.target.closest("[data-eye-contact]");if(!i)return;c.stopPropagation(),y(!0);let l=i.dataset.eyeContact;(l==="wechat"||l==="email")&&(e.getElementById("wechatModal")?.classList.contains("open")&&t.closeWechat(),l==="wechat"?t.openWechat():t.openEmail())}),u(e,"pointerdown",c=>{!o.contains(c.target)&&!a.contains(c.target)&&y()},!0),u(e,"focusin",c=>{!o.contains(c.target)&&!a.contains(c.target)&&y()}),u(e,"keydown",c=>{a.hidden||c.key!=="Escape"||(c.preventDefault(),c.stopImmediatePropagation(),y(!0))},!0),u(a,"keydown",c=>{let i=n.indexOf(e.activeElement),l;if(c.key==="ArrowRight"||c.key==="ArrowDown")l=(i+1)%n.length;else if(c.key==="ArrowLeft"||c.key==="ArrowUp")l=(i+n.length-1)%n.length;else if(c.key==="Home")l=0;else if(c.key==="End")l=n.length-1;else return;c.preventDefault(),c.stopPropagation(),n[l].focus({preventScroll:!0})}),{place:f,close:y,toggle:v,moveTo(c){y(),a.parentElement!==c&&c.append(a),a.inert=!1},destroy(){y(),r.forEach(c=>c())}}}var Xt={stops:[0,.01434,.03418,.05984,.09151,.12918,.17255,.221,.27353,.3289,.38568,.4425,.49813,.5516,.60222,.64956,.69339,.73366,.7704,.80371,.83376,.86071,.88475,.90605,.92478,.94112,.95521,.96721,.97724,.98542,.99188,.9967,1],colors:["#FFC915","#7EC4FF","#B428E6","#EB64A0","#FFB07A","#9AA0FF","#7FD9EE"],ahead:"#FF7AB6",behind:"#5ABEFF"};var dt=920,Oe=1080,Vt=220,jt=dt+Oe+Vt,Ge=180/Math.PI;function Kt(o,t,e,a){let n=Math.cos(t),s=Math.sin(t),r=40/Math.sqrt(Math.hypot(n*n,s*s)),u=90+Math.atan2(s**3,n**3)*Ge;o.setAttribute("gradientTransform",`translate(${50+r*n} ${50+r*s}) rotate(${u}) scale(${e} ${a})`)}function Zt(o){let t=o.querySelector("svg g[clip-path]"),e=o.ownerDocument.createElementNS("http://www.w3.org/2000/svg","g");e.setAttribute("class","eye-wave"),e.setAttribute("aria-hidden","true");let{stops:a,colors:n,ahead:s,behind:r}=Xt,u=o.querySelector(".eye-body").getAttribute("d"),f="M33 17C47 20 57 14 68 16C78 17 84 23 83 34C81 46 89 58 85 68C82 79 75 84 66 83C53 81 43 88 31 85C20 82 16 75 17 65C20 52 14 43 15 33C16 23 23 16 33 17Z";e.innerHTML=`<defs>
    <linearGradient id="eye-crest" gradientUnits="userSpaceOnUse" x1="7" y1="50" x2="93" y2="50">
      <stop stop-color="${r}"/><stop offset=".28" stop-color="#536eb8"/>
      <stop offset=".50" stop-color="#8050a6"/><stop offset=".74" stop-color="${n[3]}"/>
      <stop offset="1" stop-color="${n[4]}"/>
    </linearGradient>
    <radialGradient id="eye-wave-cool" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1">
      <stop stop-color="#e6ffff"/><stop offset=".24" stop-color="${n[6]}" stop-opacity=".94"/>
      <stop offset=".62" stop-color="${n[1]}" stop-opacity=".74"/>
      <stop offset="1" stop-color="${n[5]}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="eye-wave-warm" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1">
      <stop stop-color="#fff0d4"/><stop offset=".27" stop-color="#ffceaa" stop-opacity=".96"/>
      <stop offset=".66" stop-color="${s}" stop-opacity=".74"/>
      <stop offset="1" stop-color="${n[3]}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="eye-wave-colour" patternUnits="userSpaceOnUse" width="100" height="100">
      <rect width="100" height="100" fill="url(#eye-crest)"/>
      <rect width="100" height="100" fill="url(#eye-wave-cool)"/>
      <rect width="100" height="100" fill="url(#eye-wave-warm)"/>
    </pattern>
    <filter id="eye-wave-soft" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="5.8"/>
    </filter>
    <mask id="eye-wave-falloff" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100" mask-type="luminance">
      <rect width="100" height="100" fill="white"/>
      <path class="eye-wave-core" d="${f}" fill="black" filter="url(#eye-wave-soft)"/>
    </mask>
  </defs>
  <g class="eye-wave-front" opacity="0">
    <path d="${u}" fill="url(#eye-wave-colour)" mask="url(#eye-wave-falloff)"/>
  </g>`,t.prepend(e);let y=e.querySelector(".eye-wave-front"),v=e.querySelector(".eye-wave-core"),c=e.querySelector("#eye-crest"),i=e.querySelector("#eye-wave-cool"),l=e.querySelector("#eye-wave-warm"),M=!1;function d(h,x,w,m){let g=h/1e3;if(h<dt||!M){M=h>=dt;let P=Math.min(1,h/dt)*(a.length-1),S=Math.min(a.length-2,Math.floor(P)),R=a[S]+(a[S+1]-a[S])*(P-S),E=50+(x-50)*(1-R),D=50+(w-50)*(1-R),_=.22+.78*R,k=.12+.88*R;y.setAttribute("transform",`translate(${E} ${D}) scale(${_} ${k}) translate(-50 -50)`);let F=2.3*Math.sin(R*Math.PI);v.setAttribute("transform",`translate(${F*Math.cos(g)} ${F*Math.sin(g)})`)}c.setAttribute("gradientTransform",`rotate(${-38-42*g+12*Math.sin(g*.83)} 50 50)`),Kt(i,2.4+g*.89+.2*Math.sin(g*.77),36,18),Kt(l,-.95+g*1.17+.16*Math.sin(g*1.31),28,15);let b=Math.min(1,h/110,m?1:(jt-h)/Vt);y.setAttribute("opacity",b*b*(3-2*b))}return{tapDuration:jt,draw:d,show:()=>e.classList.add("is-active"),hide:()=>e.classList.remove("is-active"),destroy:()=>e.remove()}}var Rt="portfolio-eye-position-v1",Jt="portfolio-eye-invitation-v1",V=(o,t,e)=>Math.max(t,Math.min(e,o));function Qt(o,t=window){if(!o)return()=>{};let e=o.ownerDocument,a=[...o.querySelectorAll("[data-eye]")],n=t.matchMedia("(prefers-reduced-motion: reduce)"),s=Ht(o,t),r=Zt(o),u=e.getElementById("pageLoader"),f=e.createElement("span");f.className="eye-hint",f.lang="en",f.setAttribute("aria-hidden","true");let y=e.createElement("span");y.className="eye-hello",y.textContent="Oh, hi!";let v=e.createElement("span");v.className="eye-gesture",f.append(y,v);let c=o.getAttribute("title");o.removeAttribute("title"),o.append(f);let i=[],l=(p,C,$,L)=>{p?.addEventListener(C,$,L),i.push(()=>p?.removeEventListener(C,$,L))},M=null,d,h=0,x=0,w=100,m=null,g=0,b=0,P=0,S=null,R=!1,E=null,D=0,_=0,k=!1,F=!1,B=null,I=null,z=50,q=50;try{k=t.sessionStorage.getItem(Jt)==="1"}catch{}let A={x:0,y:0,vx:0,vy:0,tx:0,ty:0};try{let p=JSON.parse(t.localStorage.getItem(Rt));p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&(M={x:V(p.x,0,1),y:V(p.y,0,1)})}catch{}function H(){M={x:(h-d.left)/(d.right-d.left||1),y:(x-d.top)/(d.bottom-d.top||1)};try{t.localStorage.setItem(Rt,JSON.stringify(M))}catch{}}function st(){if(!k){k=!0;try{t.sessionStorage.setItem(Jt,"1")}catch{}}}function U(){t.clearTimeout(_),f.classList.remove("is-visible")}function Z(p,C=!1){return e.hidden||m||u&&!u.hidden||o.getAttribute("aria-expanded")==="true"||e.querySelector('[role="dialog"].open, .studio-contact-overlay.open')?!1:(v.textContent=p==="touch"?"Tap twice to chat":p==="keyboard"?"Press Enter to chat":"Double-click to chat",!n.matches&&!f.classList.contains("is-visible")&&(I=t.performance.now(),at()),f.classList.add("is-visible"),st(),t.clearTimeout(_),C&&(_=t.setTimeout(U,3200)),!0)}function J(){n.matches||e.hidden||R||m||B!==null||(B=t.performance.now(),r.draw(0,z,q,F),r.show(),at())}function W(){B=null,r.hide()}function nt(p=!1){st(),U(),s.toggle(p)}function rt(p,C){h=V(p,d.left,d.right),x=V(C,d.top,d.bottom),o.style.left=`${h}px`,o.style.top=`${x}px`,o.style.right=o.style.bottom="auto",f.classList.toggle("from-left",h<(d.left+d.right)/2),f.classList.toggle("below",x-d.top<64),s.place({x:h,y:x,size:w,bounds:d})}function j(){Q();let p=t.visualViewport,C=p?.width||t.innerWidth,$=p?.height||t.innerHeight,L=p?.offsetLeft||0,N=p?.offsetTop||0;o.style.maxWidth=o.style.maxHeight="";let G=t.getComputedStyle(o),O=X=>parseFloat(G.getPropertyValue(X))||0,T=O("--edge-gap")||10;w=Math.min(parseFloat(G.width)||100,C-T*2,$-T*2),w=Math.max(1,w),o.style.maxWidth=o.style.maxHeight=`${w}px`,d={left:L+T+O("--safe-left"),top:N+T+O("--safe-top"),right:L+C-w-T-O("--safe-right"),bottom:N+$-w-T-O("--safe-bottom")},d.right=Math.max(d.left,d.right),d.bottom=Math.max(d.top,d.bottom),M?rt(d.left+M.x*(d.right-d.left),d.top+M.y*(d.bottom-d.top)):rt(d.right,d.bottom-(C<=640?60:72))}function ot(p=1,C=0,$=0){let L=Math.asin(V(A.x,-.92,.92)),N=-Math.asin(V(A.y,-.92,.92));z=q=0,a.forEach((G,O)=>{let T=O?.19:-.19,X=Math.sqrt(1-T*T),it=T*Math.cos(L)+X*Math.sin(L),Ct=-T*Math.sin(L)+X*Math.cos(L),ce=-Ct*Math.sin(N),kt=Ct*Math.cos(N),Tt=V(kt,0,1),It=.45+.55*Tt,yt=9*It*(.7+.3*Tt),Mt=Math.max(.6,15*It*p*(1-(O?.9:.1)*C)),_t=50+it*50,Lt=50+ce*50-$*(O?1.4:2.1);z+=_t/a.length,q+=Lt/a.length;let le=G.firstElementChild;for(let[he,fe]of Object.entries({x:-yt/2,y:-Mt/2,width:yt,height:Mt,rx:Math.min(4.5,yt/2,Mt/2)}))le.setAttribute(he,fe.toFixed(3));G.setAttribute("transform",`translate(${_t.toFixed(3)} ${Lt.toFixed(3)}) rotate(${(64*A.x*A.y).toFixed(3)})`),G.style.opacity=kt<.05?"0":"1"})}function ct(){t.clearTimeout(b),!R&&!e.hidden&&!n.matches&&(b=t.setTimeout(()=>{!k&&Z(t.matchMedia("(pointer: coarse)").matches?"touch":"mouse",!0)?ct():Et()},2600+Math.random()*3200))}function Et(){e.hidden||n.matches||(S=t.performance.now(),at())}function At(p){if(g=0,e.hidden||R)return;let C=P?Math.min(2.5,(p-P)/16.67):1;P=p;let $=A.x!==A.tx||A.y!==A.ty||S!==null||I!==null,L=!1;for(let T of["x","y"]){let X=`v${T}`,it=`t${T}`;A[X]+=((A[it]-A[T])*.06-A[X]*.274)*C,A[T]+=A[X]*C,Math.abs(A[X])+Math.abs(A[it]-A[T])>2e-4?L=!0:(A[T]=A[it],A[X]=0)}let N=1;if(S!==null){let T=(p-S)/160;T>=1?(S=null,ct()):N=1-.9*Math.sin(Math.max(0,T)*Math.PI)}let G=0,O=0;if(I!==null){let T=V((p-I)/430,0,1);O=Math.sin(Math.PI*T),G=Math.sin(Math.PI*V((T-.18)/.59,0,1))**2,T===1&&(I=null)}if(($||L)&&ot(N,G,O),B!==null){let T=Math.max(0,p-B);F||T<r.tapDuration?r.draw(T,z,q,F):W()}L||S!==null||I!==null||B!==null?g=t.requestAnimationFrame(At):P=0}function at(){R||e.hidden||n.matches||g||(g=t.requestAnimationFrame(At))}function Dt(p){if(e.hidden||n.matches||m||p.pointerType&&p.pointerType!=="mouse"&&p.pointerType!=="pen")return;let C=p.clientX-h-w/2,$=p.clientY-x-w/2,L=Math.hypot(C,$)||1,N=Math.max(60,Math.min(t.innerWidth,t.innerHeight)*.28),G=Math.min(.85,Math.tanh(L/N)*.9);A.tx=C/L*G,A.ty=$/L*G,at()}function mt(){A.tx=A.ty=0,at()}function Q(p){if(!m||p?.pointerId!==void 0&&p.pointerId!==m.id)return;let{id:C,moved:$,pointerType:L}=m;if(m=null,o.classList.remove("is-dragging"),o.hasPointerCapture?.(C)&&o.releasePointerCapture(C),$&&(H(),D=t.performance.now()+500),p?.type==="pointerup"&&!$&&L==="touch"){let N=t.performance.now();E&&N-E.time<360&&Math.hypot(p.clientX-E.x,p.clientY-E.y)<24?(nt(),E=null,D=N+500):(E={time:N,x:p.clientX,y:p.clientY},Z("touch",!0),J())}else E=null;p?.type==="pointerup"&&L!=="touch"&&(F=p.clientX>=h&&p.clientX<=h+w&&p.clientY>=x&&p.clientY<=x+w,F?J():W())}function ae(){s.close(),Q(),M=null;try{t.localStorage.removeItem(Rt)}catch{}j(),mt()}function zt(){!e.hidden&&t.matchMedia("(any-hover: hover)").matches&&o.matches(":hover")&&(F=!0,J())}function lt(p){F=!1,W(),U(),s.close(),t.cancelAnimationFrame(g),t.clearTimeout(b),g=0,P=0,S=I=null,Q(),Object.keys(A).forEach(C=>{A[C]=0}),ot(),ct(),p?.type!=="blur"&&zt()}function ie(){let C=[...e.querySelectorAll('[role="dialog"].open')].find($=>!$.inert)||e.body;o.parentElement!==C&&(F=!1,W(),U(),C.append(o)),o.inert=!1,s.moveTo(C),Q()}l(o,"pointerenter",p=>{p.pointerType!=="touch"&&(F=!0,Z("mouse",!0),J())}),l(o,"pointerleave",p=>{p.pointerType!=="touch"&&(F=!1,W(),U())}),l(o,"focus",()=>{o.hasAttribute("data-pointer-focus")||Z("keyboard")}),l(o,"blur",U),l(o,"pointerdown",p=>{p.button!==0||p.isPrimary===!1||m||(p.pointerType==="touch"&&(F=!1,W()),U(),o.setAttribute("data-pointer-focus",""),m={id:p.pointerId,pointerType:p.pointerType,startX:p.clientX,startY:p.clientY,offsetX:p.clientX-h,offsetY:p.clientY-x,moved:!1},o.setPointerCapture?.(p.pointerId),o.classList.add("is-dragging"),o.focus({preventScroll:!0}),p.preventDefault(),p.stopPropagation(),mt())}),l(t,"pointermove",p=>{m&&p.pointerId===m.id?(!m.moved&&Math.hypot(p.clientX-m.startX,p.clientY-m.startY)>5&&(m.moved=!0,W(),E=null,D=t.performance.now()+500),m.moved&&rt(p.clientX-m.offsetX,p.clientY-m.offsetY)):Dt(p)},{passive:!0}),l(t,"pointerup",Q),l(t,"pointercancel",Q),l(o,"lostpointercapture",Q),l(o,"dblclick",p=>{p.preventDefault(),p.stopPropagation(),t.performance.now()>=D&&nt()}),l(o,"click",p=>{p.stopPropagation(),p.detail===0?nt(!0):Et()}),l(e,"keydown",()=>o.removeAttribute("data-pointer-focus"),!0),l(o,"keydown",p=>{let C=p.shiftKey?40:10,$={ArrowLeft:[-C,0],ArrowRight:[C,0],ArrowUp:[0,-C],ArrowDown:[0,C]};if(p.key==="Enter"||p.key===" ")nt(!0);else if(p.key==="Escape"&&f.classList.contains("is-visible"))U();else if(p.key==="Home")ae();else if($[p.key]){let[L,N]=$[p.key];rt(h+L,x+N),H()}else return;p.preventDefault(),p.stopPropagation()});for(let p of e.querySelectorAll("iframe[data-eye-surface]")){let $=function(){C();let L=p.contentDocument;if(!L)return;let N=O=>{let T=p.getBoundingClientRect();Dt({clientX:T.left+O.clientX,clientY:T.top+O.clientY,pointerType:O.pointerType})},G=()=>s.close();L.addEventListener("pointermove",N,{passive:!0}),L.addEventListener("pointerdown",G,!0),C=()=>{L.removeEventListener("pointermove",N),L.removeEventListener("pointerdown",G,!0)}},C=()=>{};l(p,"load",$),$(),i.push(()=>C())}return l(e.documentElement,"pointerleave",mt),l(t,"blur",lt),l(t,"focus",zt),l(t,"resize",j),l(t.visualViewport,"resize",j),l(t.visualViewport,"scroll",j),l(e,"visibilitychange",lt),l(n,"change",lt),l(e,"portfolio:overlaychange",ie),l(t,"pageshow",()=>{j(),lt()}),o.hidden=!1,j(),ot(),ct(),()=>{R=!0,W(),r.destroy(),U(),f.remove(),c!==null&&o.setAttribute("title",c),s.destroy(),Q(),i.forEach(p=>p()),t.cancelAnimationFrame(g),t.clearTimeout(b),o.hidden=!0}}var Ue=`
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`,We=`
precision highp float;

uniform vec2 u_res;
uniform float u_dpr;
uniform float u_time;
uniform vec2 u_eyePos;
uniform float u_waveRadius;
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
  float distToEye = length(fragPx - u_eyePos);
  float waveFrontDist = distToEye - (u_waveRadius - 32.0);

  // Early-out \u8DF3\u8FC7\u89C6\u53E3\u4E2D\u5FC3\u65E0\u5173\u50CF\u7D20\u7684\u566A\u58F0\u8BA1\u7B97
  if (edgeDist > 96.0 && abs(waveFrontDist) > 95.0) {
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

  float bloomThickness = 44.0 + fluid * 22.0;
  float outerClip = smoothstep(-3.0, 1.5, edgeDist);
  float bloomFalloff = pow(clamp(1.0 - max(edgeDist, 0.0) / max(bloomThickness, 8.0), 0.0, 1.0), 2.15);
  float innerGlow = bloomFalloff * outerClip;

  float edgeReveal = 1.0 - smoothstep(u_waveRadius - 125.0, u_waveRadius, distToEye);

  float borderIntensity = (coreStroke * 1.15 + innerGlow * 0.82) * edgeReveal;
  vec3 borderRGB = (coreCol * (coreStroke * 1.15) + fluidCol * (innerGlow * 0.85)) * edgeReveal;

  // 2. \u5524\u9192\u51B2\u51FB\u6CE2\u524D\u950B\u4E09\u901A\u9053\u7126\u6563\u5149\u73AF
  float waveFade = sin(clamp(u_waveProgress, 0.0, 1.0) * 3.14159265);
  float warpedWave = waveFrontDist + fluid * 12.0;

  float caustR = exp(-pow(abs(warpedWave + 6.5) / 20.0, 2.0));
  float caustG = exp(-pow(abs(warpedWave) / 18.0, 2.0));
  float caustB = exp(-pow(abs(warpedWave - 6.5) / 20.0, 2.0));
  vec3 causticRGB = vec3(caustR, caustG, caustB) * mix(fluidCol, vec3(1.0), 0.38) * (waveFade * 0.52);
  float causticAlpha = max(caustR, max(caustG, caustB)) * (waveFade * 0.52);

  // 3. \u9884\u4E58 Alpha \u8F93\u51FA
  vec3 finalRGB = (borderRGB + causticRGB) * u_opacity;
  float finalAlpha = clamp((borderIntensity + causticAlpha) * u_opacity, 0.0, 1.0);

  gl_FragColor = vec4(clamp(finalRGB, 0.0, finalAlpha), finalAlpha);
}
`;function Pt(o){let t=o.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!t)return null;let e=t.createProgram();for(let[l,M]of[[t.VERTEX_SHADER,Ue],[t.FRAGMENT_SHADER,We]]){let d=t.createShader(l);t.shaderSource(d,M),t.compileShader(d),t.attachShader(e,d),t.deleteShader(d)}if(t.linkProgram(e),!t.getProgramParameter(e,t.LINK_STATUS))return t.deleteProgram(e),null;t.useProgram(e);let a=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,a),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let n=t.getAttribLocation(e,"a_pos");t.enableVertexAttribArray(n),t.vertexAttribPointer(n,2,t.FLOAT,!1,0,0);let s=l=>t.getUniformLocation(e,"u_"+l),r=s("res"),u=s("dpr"),f=s("time"),y=s("eyePos"),v=s("waveRadius"),c=s("waveProgress"),i=s("opacity");return t.uniform1f(s("cornerRadius"),22),{resize(l,M,d){let h=Math.round(l*d),x=Math.round(M*d);(o.width!==h||o.height!==x)&&(o.width=h,o.height=x),t.viewport(0,0,h,x),t.uniform2f(r,h,x),t.uniform1f(u,d)},draw(l,M,d,h,x,w){t.uniform2f(y,l,M),t.uniform1f(v,d),t.uniform1f(c,h),t.uniform1f(i,x),t.uniform1f(f,w),t.drawArrays(t.TRIANGLES,0,3)}}}function Ye(o){let e=o.createElement("canvas");e.width=256,e.height=256;let a=e.getContext("2d");if(!a)return null;let n=a.createImageData(256,256),s=n.data,r=256*.5;for(let u=0;u<256;u++)for(let f=0;f<256;f++){let y=(f-r)/r,v=(u-r)/r,c=Math.hypot(y,v),i=(u*256+f)*4;if(c>.68&&c<1){let l=(c-.68)/.32,M=Math.sin(l*Math.PI),d=Math.sin(l*Math.PI*2)*M,h=y/c*d,x=v/c*d;s[i]=Math.round(128+h*127),s[i+1]=Math.round(128+x*127),s[i+2]=128,s[i+3]=255}else s[i]=128,s[i+1]=128,s[i+2]=128,s[i+3]=255}return a.putImageData(n,0,0),e.toDataURL("image/png")}function He(o){return`<svg class="siri-refract-svg-defs" aria-hidden="true" focusable="false">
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
</svg>`}function te(o,t,e){let a=e.navigator.userAgent,n=/AppleWebKit/.test(a)&&(!/(?:Chrome|Chromium)\//.test(a)||/iP(?:ad|hone|od)/.test(a)),s,r,u,f=!n&&e.CSS?.supports("backdrop-filter",'url("#siriDomRefract")')&&Ye(o.ownerDocument);return f?(o.insertAdjacentHTML("afterbegin",He(f)),s=o.querySelector("#siriDomRefract"),r=s.querySelector("feImage"),u=[...s.querySelectorAll("feDisplacementMap")],t.style.backdropFilter='url("#siriDomRefract")'):t.classList.add("siri-frost"),{resize(y,v){s?.setAttribute("width",y),s?.setAttribute("height",v)},clear(){t.style.display="none"},draw(y,v,c,i,l){if(i<=.005||i>=.985||l<=.02){t.style.display!=="none"&&(t.style.display="none");return}let M=t.style;if(M.display="block",M.setProperty("--eye-x",y+"px"),M.setProperty("--eye-y",v+"px"),M.setProperty("--ref-out",c+"px"),M.setProperty("--ref-mid",Math.max(0,c-135*.42)+"px"),M.setProperty("--ref-in",Math.max(0,c-135)+"px"),r){r.setAttribute("x",y-c),r.setAttribute("y",v-c),r.setAttribute("width",2*c),r.setAttribute("height",2*c);let d=34*Math.sin(Math.PI*i)*l;u[0].setAttribute("scale",d*1.18),u[1].setAttribute("scale",d),u[2].setAttribute("scale",d*.82)}else M.opacity=Math.sin(Math.PI*i)*l}}}var Xe=760,ee=1e3/60;function oe(o,t=window){let e=o.ownerDocument,a=t.matchMedia("(prefers-reduced-motion: reduce)"),n=new t.AbortController,s=(z,q,A)=>z?.addEventListener(q,A,{signal:n.signal}),r,u,f,y,v,c=0,i=0,l=0,M=0,d=0,h=!1,x=0,w=0,m=0,g=0,b=0,P=!1;function S(){let z=o.getBoundingClientRect();c=z.left+z.width/2,i=z.top+z.height/2,l=Math.hypot(Math.max(c,M-c),Math.max(i,d-i))+150}function R(){!r||r.hidden||(M=e.documentElement.clientWidth||t.innerWidth,d=e.documentElement.clientHeight||t.innerHeight,r.style.setProperty("--siri-width",M+"px"),r.style.setProperty("--siri-height",d+"px"),S(),v?.resize(M,d,Math.min(t.devicePixelRatio||1,1.75)),y.resize(M,d),P=a.matches&&!!v,k())}function E(){if(r)return;r=e.createElement("div"),r.className="siri-webgl-root",r.hidden=!0,r.setAttribute("aria-hidden","true"),r.innerHTML='<div class="siri-refract-backdrop"></div><canvas id="siriShaderCanvas" class="siri-shader-canvas"></canvas><div class="siri-edge-fallback" hidden></div>',u=r.querySelector("canvas"),f=r.lastElementChild;let z=r.firstElementChild;e.body.append(r),y=te(r,z,t),v=t.WebGLRenderingContext&&Pt(u),f.hidden=!!v,s(u,"webglcontextlost",q=>{q.preventDefault(),v=null,f.hidden=!1,r.hidden||k()}),s(u,"webglcontextrestored",()=>{v=Pt(u),f.hidden=!!v,R()})}function D(){x&&t.cancelAnimationFrame(x),x=w=m=g=b=0,h=!1,P=!1,y?.clear(),r&&(r.hidden=!0)}function _(z){x=0;let q=Math.max(0,z-w);if(w=z,a.matches){if(!h){D();return}m=g=1}else if(h)m=Math.min(1,m+q/Xe),g=1-(1-g)*.86**(q/ee),1-g<.001&&(g=1),b+=q/1e3;else if(g*=.92**(q/ee),g<.01){D();return}let A=38+(1-(1-m)**4)*(l-38);y.draw(c,i,A,m,g),v?v.draw(c,i,A,m,g,a.matches?0:b):(f.style.opacity=g,f.style.clipPath=m===1?"none":`circle(${A}px at ${c}px ${i}px)`),P?(P=!1,k()):!a.matches&&(!h||v||m<1||g<1)&&k()}function k(){x||(x=t.requestAnimationFrame(_))}function F(z){z.pointerType==="touch"||e.hidden||o.getAttribute("aria-expanded")==="true"||(E(),g<.08&&(m=0),h=!0,r.hidden=!1,w=t.performance.now(),R())}function B(){h&&(h=!1,w=t.performance.now(),a.matches?D():k())}s(o,"pointerenter",F),s(o,"pointerleave",z=>{z.pointerType!=="touch"&&B()}),s(o,"pointercancel",B),s(o,"dblclick",B),s(t,"pointermove",z=>{h&&z.pointerType!=="touch"&&S()}),s(o,"keydown",()=>{h&&S()});let I=new t.MutationObserver(()=>{o.getAttribute("aria-expanded")==="true"&&B()});return I.observe(o,{attributes:!0,attributeFilter:["aria-expanded"]}),s(t,"resize",R),s(t.visualViewport,"resize",R),s(t.visualViewport,"scroll",R),s(a,"change",()=>{h?(w=t.performance.now(),R()):D()}),s(t,"blur",B),s(t,"pagehide",D),s(e,"visibilitychange",()=>{e.hidden&&D()}),s(e,"portfolio:overlaychange",B),()=>{D(),I.disconnect(),n.abort(),r?.remove()}}function se(){function o(){let e=document.getElementById("eyeTracker");return!e||!document.getElementById("eyeContacts")?!1:(Qt(e),oe(e),!0)}if(o())return;let t=new MutationObserver(()=>{o()&&t.disconnect()});t.observe(document.body,{childList:!0,subtree:!0})}function ne(){Yt(document.getElementById("pageLoader")),document.getElementById("galleryRetry")&&!window.openWechat?document.addEventListener("portfolio:ready",se,{once:!0}):se()}var re=document.getElementById("effectsStyles");re?.media==="print"?re.addEventListener("load",ne,{once:!0}):ne();})();
