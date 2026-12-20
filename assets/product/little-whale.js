const byId = id => document.getElementById(id);
const stage = byId("demo-stage");
const artworkBase = stage.querySelector(".album-large").src;
const scenes = [...stage.querySelectorAll("[data-scene]")];
const lines = [...byId("lyric-lines").children];
const pausedPreference = matchMedia("(prefers-reduced-motion: reduce)");
const songData = [
    ["潮汐来信","沿海手记","3:28",stage.dataset.cover1],["蓝色航线","午夜电台","3:41",stage.dataset.cover2],
    ["港口夜灯","沿海手记","3:54",stage.dataset.cover3],["月下漫游","午夜电台","4:07",stage.dataset.cover4],
    ["晴空边缘","沿海手记","4:20",stage.dataset.cover3],
    ["海面之下","午夜电台","4:33",stage.dataset.cover5],["逆光","沿海手记","4:46",stage.dataset.cover6]
];
const series = [[68,47,51,88,81,58,49],[56,39,46,51,74,35,56],[72,61,56,72,35,50,42],[28,35,24,15,30,22,17]];
const classes = ["local","netease","qq","bilibili"];
const captions=[
    ["播放与歌词","播放进度前进，歌词逐句高亮。"],
    ["本地曲库","从左侧打开「沿海手记」，切换到歌单歌曲。"],
    ["bilibili 收藏夹","展开 bilibili 收藏夹，以同一套歌曲列表浏览和播放。"],
    ["听歌统计","选中 QQ 音乐，时长、来源和图柱同步更新。"]
];
const cursorPaths=[
    [[0,26,76],[.85,22,80],[1.2,22,80],[1.9,40,57],[5.9,44,54],[6.9,50,5]],
    [[0,50,5],[1.4,7,42],[1.8,7,42],[3.0,33,64],[4.9,47,70],[6.6,6,55]],
    [[0,6,55],[1.4,8,67],[1.8,8,67],[3.2,45,46],[6.6,6,55]],
    [[0,6,55],[1.65,72,19],[2.05,72,19],[3.2,74,62],[5.4,79,67],[7.4,80,67]]
];
const clickTimes=[[1.18],[1.8],[1.8],[2.05]];
const length=30.6;
let elapsed=0, last=null, raf=0, current=-1, playlist=null, filtered=null, activeLyric=-1, secondsShown=-1;
let playing=!pausedPreference.matches, inView=true;

function timeText(seconds) {
    return Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0");
}
function applyPlayback(t){
    const seconds=8+Math.max(0,t-1.18)*3.1;
    byId("seek-fill").style.width=(100*seconds/208)+"%";
    const second=Math.floor(seconds);
    if(second!==secondsShown){
        byId("play-time").textContent=timeText(second);
        byId("remain").textContent="−"+timeText(208-second);
        secondsShown=second;
    }
    const icon=t<1.18 ? "▶" : "Ⅱ";
    if(byId("play-symbol").textContent!==icon)byId("play-symbol").textContent=icon;
    const line=seconds<12?0:seconds<18?1:seconds<24?2:3;
    if(line!==activeLyric){
        for(const [i,element] of lines.entries())element.classList.toggle("active",i===line);
        byId("lyric-lines").style.transform="translateY("+(-4*line)+"cqw)";
        activeLyric=line;
    }
}
function applyLibrary(opened){
    if(playlist===opened)return;
    playlist=opened;
    const bili=opened==="bilibili";
    byId("side-local").classList.toggle("selected",!opened);
    byId("side-playlist").classList.toggle("selected",opened===true);
    byId("side-bilibili").classList.toggle("selected",bili);
    byId("library-source").textContent=bili?"bilibili 收藏夹":"本地";
    byId("library-title").textContent=bili?"海边音乐会":opened?"沿海手记":"本地音乐";
    byId("library-subtitle").textContent=opened?"4 首歌曲":"7 首歌曲";
    byId("library-summary").textContent=opened?"共 4 首 · 16 分钟":"共 7 首 · 29 分钟";
    const rows=opened?songData.filter(track=>track[1]==="沿海手记"):songData;
    byId("app-library").querySelector(".library-head>img").src=bili?stage.dataset.cover5:stage.dataset.cover1;
    byId("song-list").replaceChildren(...rows.map(([name,album,length,cover],index)=>{
        const row=document.createElement("div");
        row.className="song-row"+(index===0?" selected":"");
        row.innerHTML="<span></span><img alt=''><div><b></b><small>Little Whale Studio</small></div><span></span><span></span>";
        row.children[0].textContent=index+1;
        row.children[1].src=cover;
        row.querySelector("b").textContent=name;
        if(bili)row.querySelector("small").textContent="Little Whale Studio";
        row.children[3].textContent=album;
        row.children[4].textContent=length;
        return row;
    }));
}
const tracks=Array.from({length:7},(_,index)=>{
    const slot=document.createElement("div");slot.className="bar-slot";
    const bar=document.createElement("div");bar.className="bar-stack";
    const items=classes.map((name,i)=>{
        const item=document.createElement("i");
        item.className=name;item.style.setProperty("--height",100*series[i][index]/270+"%");
        bar.append(item);return item;
    });
    const day=document.createElement("span");day.textContent="12/"+(8+index);
    slot.append(bar,day);byId("chart-bars").append(slot);
    return items;
});
function applyStats(qq){
    if(filtered===qq)return;
    filtered=qq;
    byId("app-stats").classList.toggle("filtered",qq);
    byId("stats-all").classList.toggle("quiet",qq);
    byId("stats-qq").classList.toggle("chosen",qq);
    byId("total").textContent=qq?"6小时28分":"22小时31分";
    byId("days").textContent=qq?"7 个收听日 · 1 首歌曲":"7 个收听日 · 4 首歌曲";
    tracks.forEach((items,index)=>items.forEach((item,source)=>{
        item.style.setProperty("--height",100*(qq&&source!==2?0:series[source][index])/270+"%");
    }));
}
function chooseScene(scene){
    if(scene===current)return;
    current=scene;
    scenes[0].setAttribute("aria-hidden",String(scene!==0));
    scenes[1].setAttribute("aria-hidden",String(scene===0));
    byId("app-library").hidden=scene===3;byId("app-stats").hidden=scene!==3;
    byId("side-stats").classList.toggle("selected",scene===3);
    byId("side-local").classList.toggle("selected",scene===1&&!playlist);
    byId("side-playlist").classList.toggle("selected",scene===1&&playlist===true);
    byId("side-bilibili").classList.toggle("selected",scene===2&&playlist==="bilibili");
    byId("caption-title").textContent=captions[scene][0];
    byId("caption-text").textContent=captions[scene][1];
}
function pointer(scene,t){
    const points=cursorPaths[scene];
    const j=points.findIndex(point=>point[0]>t);
    const a=j<0?points.at(-1):points[Math.max(0,j-1)];
    const b=j<0?a:points[j];
    const mix=a===b?0:(t-a[0])/(b[0]-a[0]);
    const p=mix*mix*(3-2*mix);
    const x=a[1]+p*(b[1]-a[1]),y=a[2]+p*(b[2]-a[2]);
    const guide=byId("guide");
    guide.style.transform="translate("+stage.clientWidth*x/100+"px,"+stage.clientHeight*y/100+"px)";
    const phase=(t-clickTimes[scene][0])/.38;
    const wave=guide.querySelector("i");
    wave.style.opacity=phase>=0&&phase<=1?1-phase:0;
    wave.style.transform="scale("+(.55+Math.max(0,Math.min(1,phase)))+")";
}
function paint(t){
    const scene=t<7.2?0:t<14.4?1:t<21.6?2:3;
    const local=t-[0,7.2,14.4,21.6][scene];
    chooseScene(scene);
    if(scene===0)applyPlayback(local);
    if(scene===1)applyLibrary(local>=1.8);
    if(scene===2)applyLibrary(local>=1.8?"bilibili":true);
    if(scene===3)applyStats(local>=2.05);
    pointer(scene,local);
    byId("demo-progress").style.transform="scaleX("+t/length+")";
}
function tick(now){
    if(!playing||!inView||document.hidden)return;
    if(last!==null) elapsed=(elapsed+Math.min(.12,(now-last)/1000))%length;
    last=now;
    paint(elapsed);
    raf=requestAnimationFrame(tick);
}
function sync(){
    cancelAnimationFrame(raf);last=null;
    byId("pause").textContent=playing?"暂停演示":"继续演示";
    if(playing&&inView&&!document.hidden)raf=requestAnimationFrame(tick);
}
byId("pause").addEventListener("click",()=>{playing=!playing;sync();});
byId("restart").addEventListener("click",()=>{elapsed=0;playing=true;paint(0);sync();});
document.addEventListener("visibilitychange",sync);
pausedPreference.addEventListener("change",()=>{if(pausedPreference.matches){playing=false;sync();}});
if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();},{threshold:.06}).observe(stage);
window.addEventListener("resize",()=>paint(elapsed));
applyLibrary(false);applyStats(false);paint(0);byId("guide").hidden=false;sync();
