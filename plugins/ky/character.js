import {createPackActor, drawCanvasRig, presenterChannels} from 'https://cdn.jsdelivr.net/gh/2noScript/sframe-character-sdk@v0.1.0-dev.1/dist/sframe-character-sdk.min.js'
import {loadDefinition} from './resources.js'
import {drawStance,drawBelt} from './appearance/stance.js'
import {actorObjects,createRig} from './rig/parts.js'
import {portrait} from './appearance/portrait.js'
import {coat,gesture} from './appearance/costume.js'
import {performanceAt,sampleBody} from './behavior/performance.js'


export async function loadKy(root, context) {
 const [model, index] = await loadDefinition(root,context)
 return createActor(model,index)
}

export function createActor(model,index) {
 if (model.id !== 'ky') throw Error('Expected Kỳ character')
 const actor = createPackActor(model, index, {
   rig:createRig(),
   channels:presenterChannels,
   colors: ['ink','face','shadow','light','coat','rim','cloth','gold','fold','trim','lining'],
   validatePose(values) {
     if (values.spread + values.point + values.lens > 1) throw Error('Conflicting hand gestures')
   }
 })
 return {
   ...actor,
   objects:actorObjects(actor.name),
   draw(canvas, time, cue, sound, hit) {
     drawKy(actor, canvas, time, cue, sound, hit)
   },
 }
}

function drawKy(actor,c,t,cue,sound,hit){
 if(!cue||t<cue.start||t>=cue.end)return
 const pose=performanceAt(t,cue,sound)
 if(!pose.entry)return
 const {matrices}=sampleBody(actor.rig,t,cue,pose)
 function fill(color,stroke,width,shape){
  if(color&&color!=='none'){c.fillStyle=color;shape?c.fill(shape):c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;shape?c.stroke(shape):c.stroke()}
 }
 const art={c,colors:cue.colors,
  path(d,color,stroke,width){fill(color,stroke,width,new Path2D(d))},
  oval(x,y,w,h,...paint){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);fill(...paint)},
  line(x,y,u,v,color,width){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);fill(null,color,width)}
 }
 drawCanvasRig(c,actor.id,matrices,hit,({at,group,part})=>{
   const g={...art,at,group}
   at(actor.rig.definition.rootId,()=>{
     c.lineCap='round'
     c.lineJoin='round'
     c.globalAlpha*=pose.entry
     drawStance(g,part)
     at('body',()=>{
       coat(g,pose,part)
       drawBelt(g,part)
       at('head',()=>portrait(g,pose,part))
       gesture(g,pose,cue.gestures,part)
     })
   })
 })
}
