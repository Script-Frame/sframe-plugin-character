import {samplePresenter, stepAt, solveTwoBoneIK} from 'https://cdn.jsdelivr.net/gh/Script-Frame/sframe-character-sdk@v1.0.2/dist/sframe-character-sdk.min.js'
import {layout} from '../rig/parts.js'

const rhythm = {times:[1.36, 4.48, 7.01, 10.52], period:13.4}
export const stride = {maxStrideX:135, maxStrideY:40, fullLiftX:95}

export function performanceAt(t, cue, sound) {
  const g = cue.gestures
  const pose = samplePresenter(t, cue, rhythm, sound)
  if (!cue.preview) return pose

  // In the Library only animate requested channels. A resting actor keeps its idle rhythm.
  const eyes = g.blink || g.wink
  const head = g.look || g.tilt || g.head_y || g.nod
  const hand = g.arm || g.shoulder || g.wave || g.lens || g.point || g.spread
  if (!(eyes || head || hand || g.speech || g.brow_lift || g.move_x || g.move_y)) return pose
  const rest = samplePresenter(cue.start, cue, rhythm)
  return {
    ...rest,
    entry: pose.entry,
    open: eyes ? pose.open : rest.open,
    rightOpen: eyes ? pose.rightOpen : rest.rightOpen,
    ...(g.look && {gaze:pose.gaze, headX:pose.headX}),
    ...(head && {headY:pose.headY, tilt:pose.tilt}),
    ...(g.brow_lift && {browLift:pose.browLift}),
    ...(g.speech && {jaw:pose.jaw, mouthRound:pose.mouthRound}),
    ...(hand && {shoulder:pose.shoulder, elbow:pose.elbow, wrist:pose.wrist, grip:pose.grip}),
  }
}

// Lift and horizontal travel come from the SDK's planted-foot sampler.
// Move the hips down just enough to reach both ankles without stretching either bone.
const thigh = layout.kneeY - layout.hipY
const shin = layout.ankleY - layout.kneeY
const reach = thigh + shin
function requiredDrop(foot) {
  return reach + foot.y - Math.sqrt(reach ** 2 - foot.x ** 2)
}

function applyLeg(joints, side, foot, drop, lean, breath) {
  const direction = side === 'right' ? -1 : 1
  const hip = layout.hipX * direction
  const target = [foot.x, reach + foot.y - drop]
  const {upper, lower} = solveTwoBoneIK(target, [0, thigh], shin, direction, Math.PI / 2)
  // Counter-rotate the hip and ankle so a torso lean never drags the standing foot.
  joints[side+'Leg'] = {
    x:hip*Math.cos(lean), y:layout.hipY-breath-hip*Math.sin(lean), rotation:upper-lean,
  }
  joints[side+'Knee'] = {y:thigh, rotation:lower}
  joints[side+'Foot'] = {y:shin, rotation:-upper-lower}
}

export function sampleBody(rig, t, cue, pose) {
  const step = stepAt((t-cue.start)/(cue.end-cue.start),cue.gestures,stride)
  const drop = Math.max(requiredDrop(step.left), requiredDrop(step.right), step.bob)
  const weight = (step.left.y - step.right.y) / stride.fullLiftX
  const lean = weight * .045
  const swing = weight * .28 * (1 - cue.gestures.arm)
  const shoulder = pose.shoulder + swing
  const pivot = layout.hipY - pose.breath
  const placement = {
    x:cue.x+cue.scale*step.x+110*(1-pose.entry),
    y:cue.y+cue.scale*(step.y+drop),
    scaleX:cue.scale, scaleY:cue.scale,
  }
  const joints = {
    body:{x:pivot*Math.sin(lean),y:layout.hipY-pivot*Math.cos(lean), rotation:lean},
    head:{x:pose.headX,y:pose.headY,rotation:pose.tilt},
    hair:{y:0,rotation:pose.hair},
    scarf:{rotation:pose.scarf},
    mouth:{y:78,rotation:-.1,scaleX:1-.53*pose.mouthRound},
    rightEye:{x:-67,y:0,rotation:.08},
    leftEye:{x:48,y:-8,rotation:-.15},
    leftArm:{...layout.leftShoulder, rotation:-swing},leftElbow:layout.leftElbow,
    leftHand:{...layout.leftWrist,rotation:pose.scarf*.65},
    rightArm:{...layout.shoulder,rotation:shoulder},
    rightElbow:{y:layout.upperArm,rotation:pose.elbow-shoulder+swing*.55},
    rightHand:{y:-layout.forearm,rotation:pose.wrist-pose.elbow-swing*.35},
  }
  for (const side of ['right','left']) {
    applyLeg(joints, side, step[side], drop, lean, pose.breath)
  }
  return rig.sample({tick:Math.round(t*1e6),ticksPerSecond:1e6},placement,joints)
}
