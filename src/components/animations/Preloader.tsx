import { SFH_CENTER, SFH_D, SFH_ROTATE, SFH_STROKE, SFH_VIEWBOX, sfhSvg } from "@/lib/sfh";

/*
 * First-visit preloader (~1.4 s, once per session): on desktop, dusty-pink and cream particles fly in and
 * assemble into the SFH monogram; phones get the same stipple mark settling in with a light CSS animation.
 * Then the burgundy curtain lifts. The particles are drawn by a tiny inline script that runs while
 * the HTML is parsed, so it never waits for the app's JavaScript; curtain timing is pure CSS (.preloader).
 */
const [VX, VY, VS] = SFH_VIEWBOX;
const script = `(function(){try{var d=document.documentElement;if(d.hasAttribute('data-preloaded')||!d.classList.contains('js-anim'))return;try{sessionStorage.setItem('sf-preloaded','1')}catch(e){}
if(innerWidth<768||!matchMedia('(hover: hover) and (pointer: fine)').matches)return;var c=document.getElementById('pre-canvas');if(!c||!window.Path2D)return;var css=c.clientWidth,dpr=Math.min(window.devicePixelRatio||1,2),px=Math.round(css*dpr);c.width=c.height=px;
var g=c.getContext('2d'),o=document.createElement('canvas');o.width=o.height=px;var m=o.getContext('2d',{willReadFrequently:true});
function T(q){var k=px/${VS};q.setTransform(k,0,0,k,${-VX}*k,${-VY}*k);q.translate(${SFH_CENTER[0]},${SFH_CENTER[1]});q.rotate(${(SFH_ROTATE * Math.PI) / 180});q.translate(${-SFH_CENTER[0]},${-SFH_CENTER[1]})}
var P=new Path2D('${SFH_D}');T(m);m.lineCap='round';m.lineJoin='round';m.lineWidth=${SFH_STROKE};m.strokeStyle='#F6EFE6';m.stroke(P);
var a=m.getImageData(0,0,px,px).data,L=[];for(var i=0,N=px*px;i<N;i++)if(a[i*4+3]>140)L.push(i);
var n=Math.min(5200,Math.round(L.length/(dpr*dpr)*1.1)),hx=new Float32Array(n),hy=new Float32Array(n),sx=new Float32Array(n),sy=new Float32Array(n),dl=new Float32Array(n);
for(i=0;i<n;i++){var p=L[(Math.random()*L.length)|0];hx[i]=p%px+Math.random();hy[i]=(p/px|0)+Math.random();var an=Math.random()*6.283,r=px*(.4+Math.random()*.5);sx[i]=px/2+Math.cos(an)*r;sy[i]=px/2+Math.sin(an)*r;dl[i]=Math.random()*220}
var s=Math.max(1,dpr*.85),t0=performance.now(),D=560;
function f(now){var t=now-t0;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,px,px);var b=Math.min(1,Math.max(0,(t-520)/300));if(b>0){g.globalAlpha=b*.5;g.drawImage(o,0,0)}
for(var k=0;k<2;k++){g.fillStyle=k?'#D9A6A9':'#F6EFE6';var z=k?s*1.8:s;for(var i=0;i<n;i++){if((i%60===0)!==!!k)continue;var q=Math.min(1,Math.max(0,(t-dl[i])/D));q=1-Math.pow(1-q,3);g.globalAlpha=k?1:.55+.45*q;g.fillRect(sx[i]+(hx[i]-sx[i])*q,sy[i]+(hy[i]-sy[i])*q,z,z)}}
g.globalAlpha=1;if(t<1450)requestAnimationFrame(f)}
requestAnimationFrame(f);d.classList.add('pre-live')}catch(e){}})();`;

export default function Preloader() {
  return (
    <div className="preloader" aria-hidden>
      <div className="preloader__mark flex flex-col items-center">
        <div className="relative h-[210px] w-[210px] md:h-[240px] md:w-[240px]">
          {/* static mark: phones/tablets (CSS settle-in), and the fallback if the particle script can't run */}
          <span className="preloader__static absolute inset-0 [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: sfhSvg({ color: "#F6EFE6", id: "sfh-pre" }) }} />
          <canvas id="pre-canvas" suppressHydrationWarning className="absolute inset-0 h-full w-full" />
          <script dangerouslySetInnerHTML={{ __html: script }} />
        </div>
        <span className="preloader__name mt-3 text-[0.7rem] uppercase tracking-[0.32em] text-cream-dim">Sumayya Fazal Hussain</span>
      </div>
    </div>
  );
}
