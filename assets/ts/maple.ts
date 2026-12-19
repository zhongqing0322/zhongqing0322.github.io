const svgNS = 'http://www.w3.org/2000/svg';
const random = (min: number, max: number) => min + Math.random() * (max - min);

// Trace a toothed blade around each vein, from the leftmost lobe to the right.
function maple(lobes: number[]) {
    const leaf = document.createElementNS(svgNS, 'svg');
    leaf.setAttribute('viewBox', '-25 -25 50 54');
    const blade = document.createElementNS(svgNS, 'path');
    const veins = document.createElementNS(svgNS, 'path');
    let outline = 'M0 10', ribs = 'M-4 26 Q0 19 0 9';
    const step = 212 / (lobes.length - 1);
    lobes.forEach((length, i) => {
        const angle = -106 + step * i;
        const point = (degrees: number, r: number) => {
            const rad = degrees * Math.PI / 180;
            return (Math.sin(rad)*r).toFixed(2) + ' ' + (9-Math.cos(rad)*r).toFixed(2);
        };
        for (const [offset, fraction] of [[-.5,.32],[-.38,.61],[-.24,.55],[-.22,.78],[-.12,.71],[0,1],[.12,.71],[.22,.78],[.24,.55],[.38,.61],[.5,.32]]) {
            outline += 'L' + point(angle + step * offset, length * fraction);
        }
        ribs += 'M0 9L' + point(angle, length*.83);
    });
    blade.setAttribute('d', outline + 'Z');
    blade.setAttribute('fill', 'currentColor');
    veins.setAttribute('d', ribs);
    veins.setAttribute('fill', 'none');
    veins.setAttribute('stroke', '#ffe2a2');
    veins.setAttribute('stroke-opacity', '.78');
    veins.setAttribute('stroke-width', '1.25');
    const stem = document.createElementNS(svgNS, 'path');
    stem.setAttribute('d', 'M-4 26 Q0 19 0 9');
    stem.setAttribute('stroke', 'currentColor');
    stem.setAttribute('stroke-width', '2.2');
    stem.setAttribute('fill', 'none');
    leaf.append(blade, veins, stem);
    return leaf;
}

export function mountMapleTrail(layer: HTMLElement, enabled: () => boolean) {
    const shapes = [maple([15,26,33,26,15]),maple([13,21,28,33,28,21,13])];
    const palette = ['scarlet','persimmon','amber'];
    let last: {x:number; y:number; t:number} | undefined;
    function play(el: Element, frames: Keyframe[], duration: number) {
        while (layer.childElementCount >= 24) layer.firstElementChild?.remove();
        layer.append(el);
        el.animate(frames, { duration, fill:'both' }).onfinish = () => el.remove();
    }
    function fall(x:number, y:number, vx:number, vy:number, burst=false) {
        const leaf = shapes[Math.random() < .5 ? 0 : 1].cloneNode(true) as SVGSVGElement;
        leaf.classList.add(palette[Math.floor(Math.random()*palette.length)]);
        const size = burst ? random(14,21) : random(19,26);
        leaf.style.cssText = 'width:'+size+'px;height:'+size+'px;left:'+(x-size/2)+'px;top:'+(y-size/2)+'px';
        const phase = random(0, Math.PI*2), spin = random(-150,150);
        const gravity = burst ? 83 : random(71,112);
        const frames = Array.from({length:21}, (_,i) => {
            const u = i/20, impulse = 1 - Math.exp(-4*u);
            const dx = vx*impulse + 15*Math.sin(phase+u*6)*u;
            const dy = vy*impulse + gravity*u*u + u*12;
            const tilt = 64*Math.sin(phase+u*5);
            const rotate = phase*57.3 + spin*u + 20*Math.sin(u*6);
            return {
                transform: 'translate('+dx+'px,'+dy+'px) rotate('+rotate+'deg) rotateY('+tilt+'deg) scale('+(1-.33*u)+')',
                opacity: Math.min(.95,u*10,(1-u)*2.1)
            };
        });
        play(leaf,frames,random(1150,1560));
    }
    document.addEventListener('pointermove', e => {
        if (!enabled() || e.pointerType !== 'mouse' || e.buttons) return;
        const {clientX:x, clientY:y, timeStamp:t} = e;
        const dt = last ? t-last.t : Infinity;
        if (!last || dt > 220) { last={x,y,t}; return; }
        const dx=x-last.x, dy=y-last.y;
        if (dt<68 || Math.hypot(dx,dy)<24) return;
        const momentum = Math.min(.7, 32/dt, 54/Math.hypot(dx,dy));
        fall(x,y,dx*momentum+random(-15,15),dy*momentum*.6);
        last={x,y,t};
    }, {passive:true});
    document.addEventListener('pointerdown', e => {
        if (!enabled() || e.pointerType !== 'mouse' || e.button !== 0) return;
        const {clientX:x,clientY:y} = e;
        const ring = document.createElement('i');
        ring.style.cssText='left:'+(x-34)+'px;top:'+(y-34)+'px';
        play(ring,[{transform:'scale(.12)',opacity:.78},{transform:'scale(1.25)',opacity:0}],660);
        const start=random(0,Math.PI/2);
        for(let i=0;i<4;i++){
            const a=start+i*Math.PI/2;
            fall(x,y,Math.cos(a)*random(37,61),Math.sin(a)*42-22,true);
        }
        last=undefined;
    }, {passive:true});
    const clear = () => { last=undefined; layer.replaceChildren(); };
    window.addEventListener('pagehide',clear);
    document.addEventListener('visibilitychange',clear);
}
