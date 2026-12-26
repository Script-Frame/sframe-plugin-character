import {layout} from '../rig/parts.js'
export function coat(g,pose,part){
 const {path:p,line:l,oval:o}=g
 const {ink,face,shadow,coat,rim,gold,cloth}=g.colors
 part('body',[-168,136,336,391])
 p('M-81 84L82 74L84 156L147 185L182 527H-140L-149 185L-78 162Z',coat,ink,7)
 p('M-81 89L83 77L76 177L-36 239L-81 164Z',shadow,ink,4)
 p('M-126 165L-84 103L-22 219L-5 526H-83L-155 289Z','#082332')
 p('M-53 216L71 186L45 527H-49Z','#f6d997',ink,5)
 p('M-39 256L24 249L13 489Z','#cb874a')
 p('M66 155L126 113L163 186L113 257L136 269L26 439L4 521H-28Z','#0a2634',ink,6)
 p('M65 177L125 124L141 153L90 173L35 337Z',rim)
 p('M-85 123L-150 125L-119 233L-152 241L-21 437L-35 340Z',coat,ink,5)
 l(-141,140,-102,221,gold,5)
 for(let y=340;y<525;y+=72)o(61,y,8,8,gold,ink,2)
 g.at('leftHand',()=>{
  part('leftHand',[-49,-9,97,112])
  p('M-39 -8H34L43 48L33 81Q20 104 -20 90L-39 71L-43 42Z',face,ink,6)
  p('M-36 12L19 25L27 79L14 94L-25 84Z',shadow)
  p('M-41 29Q-55 72 -27 66L-9 39L-21 16',face,ink,5)
  for(let i=0;i<3;i++)l(-13+i*16,90,-12+i*16,69,ink,3)
 })
 part('leftArm',[123,176,147,353])
 p('M136 175Q224 185 229 262L267 485L225 530H153L170 367L124 255Z',coat,ink,7)
 p('M147 181Q223 192 222 268L246 412L212 336L201 231Z',rim)
 p('M162 275L178 410L216 382L183 440L244 448L226 526H149Z','#081b27')
 p('M168 499L264 472L274 508L178 538Z','#97472e',ink,6)
 l(178,510,261,485,gold,4)
 o(239,499,7,7,gold,ink,3)
 p('M128 246L-71 476L-68 517L154 267Z','#854125',ink,6)
 l(133,259,-57,481,gold,4)
 p('M60 301L88 322L55 362L25 339Z','none',gold,9)
 g.at('scarf',()=>{
 part('scarf',[-125,93,276,211])
 p('M-89 117Q-161 189 -12 268L97 191L107 95Q-21 222 -89 117Z',cloth,ink,6)
 p('M-114 146Q-63 202 109 114Q124 192 -39 250Q-109 230 -114 146Z',cloth,ink,5)
 p('M-109 164Q-12 225 100 128Q40 223 -43 230Z',g.colors.fold)
 p('M-91 170Q-17 201 77 146Q45 201 -91 170',g.colors.trim)
 p('M51 208Q125 184 105 136Q164 146 129 229L81 245Z',g.colors.fold,ink,5)
 p('M102 221Q158 237 155 303L130 286L113 301L87 237Z',cloth,ink,4)
 })
}
export function gesture(g,pose,controls,part){
 const {path:p,line:l,oval:o,group}=g
 const {ink,face,shadow,coat,rim,gold,light}=g.colors
 const lens=controls.lens*pose.grip
 const {upperArm:upper,forearm:len}=layout
 g.at('rightArm',()=>{
  part('rightArm',[-62,-34,118,upper+86])
  p('M-55 15Q-33 -64 47 -14L57 206Q-4 302 -61 206Z',coat,ink,6)
  p('M-52 18Q-29 -54 44 -11L-3 -4Z',gold)
 })
 g.at('rightElbow',()=>{
  part('forearm',[-63,-len,126,len+52])
  p('M-61 0Q-5 98 60 0L43 '+(-len)+'H-45Z',coat,ink,7)
  p('M-57 -3Q-22 54 52 3L29 -52L-23 -32Z','#0a2531')
  l(-57,-3,-42,-len,gold,5)
  l(-54,-len+14,52,-len+14,ink,37)
  l(-50,-len+12,50,-len+12,'#964525',20)
  o(25,-len+12,6,6,gold)
 })
 g.at('rightHand',()=>{
  if(lens>0){
   group(0,0,lens,0,()=>{
   part('lens',[-102,-269,204,285])
   l(0,-89,0,5,ink,34);l(0,-89,0,5,gold,21)
   o(0,-166,99,99,'#092b34eb',ink,8);o(0,-166,90,90,'#f5a13954',gold,11)
   o(0,-166,78,78,'#ffcc6222',light,3)
   p('M-66 -182Q-54 -231 3 -230Q-35 -216 -66 -182',light)
   p('M12 -196L20 -174L42 -167L20 -160L12 -138L5 -160L-16 -167L5 -174Z','#fff4ba')
   })
  }
  drawHand(g,part,controls,pose.grip)
 })
}

function drawHand(g,part,controls,grip) {
 const {path,oval,line}=g
 const {face,ink,shadow}=g.colors
 const spread=controls.spread*grip
 const reach=controls.point*grip
 const width=48+94*reach+11*spread
 const height=96+48*spread
 part('hand',[-width,-height,width+60,height+10])
 if (spread>0) {
  // Fold fingers toward the palm instead of fading between hand drawings.
  const fan=controls.fan
  const tips=[[-34,-48,42],[-13,-23,62],[8,8,72],[27,39,53]]
  for (const [x,tip,length] of tips) {
   const end=x+(tip-x)*fan*spread
   const y=-57-length*spread
   line(x,-51,end,y,ink,24)
   line(x,-51,end,y,face,16)
  }
 }
 if (reach>0) {
  const x=-23-reach*108
  const y=-73-reach*10
  line(-8,-67,x,y,ink,28)
  line(-8,-67,x,y,face,19)
 }
 path('M-36 -6L-44 -58L-25 -86L19 -83L39 -50L36 -12Z',face,ink,5)
 if (spread>0) {
  path('M-40 -53L-37 -74H31L37 -42Z',face)
  line(22,-32,27+spread*21,-46-spread*21,ink,23)
  line(22,-32,27+spread*21,-46-spread*21,face,15)
  path('M32 -60Q-9 -58 -6 -23',null,shadow,4)
 }
 const curl=1-spread
 if(curl>0){
  for(let i=0;i<3;i++)oval(-12+i*4,-54+i*19,(31-i*3)*curl,13*curl,face,ink,3*curl)
  g.group(28,-25,curl,0,()=>{
   path('M4 12Q28 -24 -10 -53Q-43 -54 -24 -27L-11 -10',face,ink,4)
  })
 }
}
