// Run from the project root with ffmpeg and @napi-rs/canvas on NODE_PATH.
// All frames come from real project captures; no synthetic product UI.
const { createCanvas, loadImage } = require('@napi-rs/canvas')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const W = 1440, H = 810
const canvas = createCanvas(W,H)
const c = canvas.getContext('2d')
const ease = x => 1 - Math.pow(1 - Math.min(1,Math.max(x,0)),4)
const projects = [
  ['HiPilot Desktop','Agent workspace','#1949f5',['demos/hipilot/preview-panel.webp','demos/hipilot/terminal.webp']],
  ['YT Dub Studio','Voice localization','#047776',['demos/yt-dub/app-workspace.webp','demos/yt-dub/dubbed-background.png']],
  ['DSH Git Workbench','Version control','#863b1a',['images/projects/dsh-git-workbench-cover.jpg','images/projects/dsh-git-workbench-cover.jpg']]
]
function text(label,x,y,size,bold=false) {
  c.fillStyle='#fff'
  c.font=(bold?'bold ':'')+size+'px "Helvetica Neue", Helvetica, sans-serif'
  c.fillText(label,x,y)
}
function paint(img,frame,idx) {
  const f=frame%180
  const [name,topic,color]=projects[idx]
  c.fillStyle=color
  c.fillRect(0,0,W,H)
  c.save()
  c.translate(1160,260)
  c.rotate(f*.009)
  for(let k=0;k<54;k++){
    c.rotate(.058)
    c.strokeStyle='rgba(255,255,255,'+(.17+.15*Math.sin(.18*k-f*.05))+')'
    c.lineWidth=2
    c.beginPath()
    c.ellipse(100,0,580,220+30*Math.sin(k*.07+f*.044),0,0,Math.PI*2)
    c.stroke()
  }
  c.restore()
  const enter=ease((f-31)/32), cut=ease((f-108)/24)
  c.fillStyle='rgba(7,12,25,'+(.78*enter)+')'
  c.fillRect(0,0,W,H)
  c.save()
  c.beginPath(); c.rect(0,0,W,H); c.clip()
  c.translate(0,-500*enter)
  text('NATHAN SHAN     /     SELECTED WORK',64,80,21,true)
  text(topic,67,318+90*(1-ease(f/19)),32)
  text(name,60,458+110*(1-ease(f/23)),idx===2?122:148,true)
  c.restore()
  for(let i=0;i<2;i++){
    if(i===1&&!cut) continue
    const image=img[i]
    const progress = i===0? (f-45)/73 : (f-120)/60
    const scale=Math.min(1300/image.width,655/image.height) * (idx===2&&i===1 ? 1.51 - progress*.3 : 1+progress*.09)
    const w=image.width*scale,h=image.height*scale
    c.save()
    c.translate(W/2+(i===0?-W*cut:W*(1-cut)),H/2+32+(1-enter)*H)
    c.rotate(.14*(1-enter))
    const x=idx===2&&i===1? (1300-w)*.36:0
    c.beginPath(); c.roundRect(-651,-336,1302,672,14); c.clip()
    c.drawImage(image,x-w/2,-h/2,w,h)
    c.restore()
  }
  if(enter){
    c.save();c.globalAlpha=enter
    text(name,70,65,34,true)
    c.textAlign='right'
    text(topic,1370,62,22)
    c.restore()
  }
  if(f>163){
    const next = projects[(idx+1)%3][2]
    for(let j=0;j<12;j++){
      c.fillStyle=next
      c.fillRect(j*120,H*(1-ease((f-164-j*.55)/9)),121,H)
    }
  }
}
async function main(){
  const images=await Promise.all(projects.map(p=>Promise.all(p[3].map(fn=>loadImage('public/'+fn)))))
  const encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1440x810','-r','30','-i','pipe:0','-an','-pix_fmt','yuv420p','-c:v','libx264','-preset','fast','-crf','20','-movflags','+faststart','public/demos/cinema/showreel.mp4'],{stdio:['pipe','inherit','inherit']})
  const done=once(encoder,'exit')
  for(let f=0;f<540;f++){
    const i=Math.floor(f/180)
    paint(images[i],f,i)
    if(!encoder.stdin.write(c.getImageData(0,0,W,H).data)) await once(encoder.stdin,'drain')
  }
  encoder.stdin.end()
  if((await done)[0]) throw Error('Encoding failed')
}
main().catch(error=>{console.error(error);process.exitCode=1})
