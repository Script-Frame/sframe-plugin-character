import {samplePresenter, stepAt} from 'https://cdn.jsdelivr.net/gh/2noScript/sframe-character-sdk@v0.1.0-dev.1/dist/sframe-character-sdk.min.js'
import {layout} from '../rig/parts.js'

const rhythm = {times:[1.36, 4.48, 7.01, 10.52], period:13.4}
export const stride = {maxStrideX:135, maxStrideY:40, fullLiftX:95}

export function performanceAt(t, cue, sound) {
  return samplePresenter(t, cue, rhythm, sound)
}

export function sampleBody(rig, t, cue, pose) {
  const step = stepAt((t-cue.start)/(cue.end-cue.start),cue.gestures,stride)
  const placement = {
    x:cue.x+cue.scale*step.x+110*(1-pose.entry),
    y:cue.y+cue.scale*(step.y+step.bob),
    scaleX:cue.scale, scaleY:cue.scale,
  }
  const joints = {
    body:{y:pose.breath},
    head:{x:pose.headX,y:pose.headY,rotation:pose.tilt},
    hair:{y:0,rotation:pose.hair},
    scarf:{rotation:pose.scarf},
    mouth:{y:78,rotation:-.1,scaleX:1-.53*pose.mouthRound},
    rightEye:{x:-67,y:0,rotation:.08},
    leftEye:{x:48,y:-8,rotation:-.15},
    leftArm:{x:0,y:0},leftElbow:{y:0},
    leftHand:{x:219,y:511,rotation:pose.scarf*.65},
    rightArm:{...layout.shoulder,rotation:pose.shoulder},
    rightElbow:{y:layout.upperArm,rotation:pose.elbow-pose.shoulder},
    rightHand:{y:-layout.forearm,rotation:pose.wrist-pose.elbow},
  }
  for (const side of ['right','left']) {
    const hip = side === 'right' ? -layout.hipX : layout.hipX
    const foot = step[side]
    const y = layout.kneeY - layout.hipY + foot.y-step.bob
    const angle = -Math.atan2(foot.x,y)
    joints[side+'Leg'] = {x:hip, y:layout.hipY-pose.breath, rotation:angle}
    joints[side+'Knee'] = {y:Math.hypot(foot.x,y), rotation:-angle}
    joints[side+'Foot'] = {x:-hip, y:-layout.kneeY}
  }
  return rig.sample({tick:Math.round(t*1e6),ticksPerSecond:1e6},placement,joints)
}
