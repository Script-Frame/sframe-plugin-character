import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performanceAt,stride} from '../plugins/ky/behavior/performance.js'
import {createActor} from '../plugins/ky/character.js'
import {stepAt} from 'https://cdn.jsdelivr.net/gh/2noScript/sframe-character-sdk@v0.1.0-dev.1/dist/sframe-character-sdk.min.js'

const model = JSON.parse(readFileSync(new URL('../plugins/ky/character.json', import.meta.url)))
const index = JSON.parse(readFileSync(new URL('../plugins/ky/skin/index.json', import.meta.url)))
const actor = createActor(model,index)
const actions = Object.keys(model.actions)
function cue(action, start = 0) {
  return actor.prepare({action, start, end:start+3, continuous:true, performanceStart:0, x:960, y:300, scale:.64})
}

test('JSON defaults, independent gesture overrides and skin changes', () => {
  const base = cue(undefined)
  assert.equal(base.action,model.action)
  assert.equal(base.skin,model.skin)
  const shot = actor.prepare({start:0,end:3,x:0,y:0,scale:1,action:'wave',skin:'crimson',gestures:{wink:1}})
  assert.notEqual(base.colors.coat,shot.colors.coat)
  assert.equal(shot.gestures.wave,base.gestures.wave)
  assert.equal(shot.gestures.wink,1)
  assert.equal(cue('wave').gestures.wink,0)
  for (const invalid of [{action:'oops'},{skin:'missing'},{gestures:{wink:2}},{gestures:{typo:1}}]) {
    assert.throws(()=>actor.prepare({start:0,end:3,x:0,y:0,scale:1,...invalid}))
  }
  const blink = performanceAt(1.35,cue('blink'))
  const wink = performanceAt(1.35,cue('wink'))
  assert.equal(blink.open,0)
  assert.equal(blink.rightOpen,0)
  assert.equal(wink.open,1)
  assert.equal(wink.rightOpen,0)
})

test('every action needs a description even if it is not selected', () => {
  for (const description of [undefined, '  ', 3]) {
    const actions = {...model.actions, idle:{...model.actions.idle, description}}
    assert.throws(() => createActor({...model, actions}, index), /actions.idle.description/)
  }
})

test('all eight directions preserve ground contact and the next cue starts at the destination', () => {
  const directions = new Set()
  for (const action of actions.filter(id => id.startsWith('move_'))) {
    const current = cue(action)
    const {move_x:dx, move_y:dy} = current.gestures
    directions.add([Math.sign(dx),Math.sign(dy)].join(','))
    const sample = phase => stepAt(phase,current.gestures,stride)
    assert.equal(sample(1).x,dx)
    assert.equal(sample(1).y,dy)
    const next = actor.prepare({...current.endPosition, scale:current.scale, start:3, end:6, action:'talk'})
    assert.equal(next.x,current.x+current.scale*dx)
    assert.equal(next.y,current.y+current.scale*dy)
    for (let i=1; i<=90; i++) {
      const a=sample((i-1)/90), b=sample(i/90)
      assert.ok(['left','right'].some(id=>['x','y'].every(axis =>
        Math.abs(a[axis]+a[id][axis]-b[axis]-b[id][axis])<1e-6)),action+' frame '+i)
    }
  }
  assert.equal(directions.size,8)
})

test('dialogue cues respond to the speaker, preserve silence and combine with movement', () => {
  const voice = {start:0,hz:25,levels:'f'.repeat(75)}
  const sample = action => performanceAt(1,cue(action),voice)
  const variants = ['talk','ask','whisper','explain','exclaim','address']
  for(const id of variants) {
    assert.equal(performanceAt(1,cue(id)).jaw,0)
    assert.ok(sample(id).jaw>0)
  }
  assert.equal(new Set(variants.map(id=>JSON.stringify(sample(id)))).size,variants.length)
  assert.equal(sample('idle').jaw,0)
  assert.ok(sample('whisper').jaw < sample('talk').jaw)
  assert.ok(sample('ask').browLift > sample('talk').browLift)
  assert.ok(sample('exclaim').mouthRound > sample('talk').mouthRound)
  const walk = actor.prepare({action:'ask',gestures:{move_x:-90,move_y:30},start:0,end:3,x:90,y:0,scale:1})
  assert.deepEqual(walk.endPosition,{x:0,y:30})
  assert.equal(performanceAt(1,walk,voice).jaw,sample('ask').jaw)
})

test('adjacent actions keep the same rest pose and global clock on every transition', () => {
  for (const from of actions) for (const to of actions) {
    const before = performanceAt(3-1e-7, cue(from))
    const after = performanceAt(3, cue(to,3))
    for (const key of Object.keys(before)) {
      assert.ok(Math.abs(before[key]-after[key])<1e-4, from+' -> '+to+' '+key)
    }
  }
})

test('seek is repeatable, blink closes, listener does not lip sync', () => {
  const speech = {start:0,hz:25,levels:'f'.repeat(75)}
  const speaking = performanceAt(1.36,cue('address'),speech)
  assert.equal(speaking.jaw,1)
  assert.equal(speaking.open,0)
  assert.equal(performanceAt(2,cue('listen'),speech).jaw,0)
  assert.deepEqual(performanceAt(1.36,cue('address'),speech),speaking)
  assert.notEqual(performanceAt(1.25,cue('wave')).wrist,performanceAt(1.25,cue('point')).wrist)
})

test('each action draws finite pick bounds for all active parts and preserves both arm lengths', () => {
  const context = new Proxy({}, {get:()=>()=>{}})
  const previous = globalThis.Path2D
  globalThis.Path2D = class {}
  try {
    for (const action of actions) for(let frame=0;frame<90;frame++) {
      const parts = new Map()
      actor.draw(context,frame/30,cue(action),undefined,(id,corners)=>{
        assert.ok(corners.flat().every(Number.isFinite))
        parts.set(id,corners)
      })
      const grip=performanceAt(frame/30,cue(action)).grip
      assert.deepEqual([...parts.keys()].sort(),actor.objects.map(o=>o.id).filter(id=>id!=='ky.lens'||(cue(action).gestures.lens>0&&grip>0)).sort())
      if(!cue(action).gestures.move_x && !cue(action).gestures.move_y)for(const foot of ['ky.leftBoot','ky.rightBoot']){
        assert.equal(parts.get(foot)[2][1],300+(770+246)*.64)
      }
      for(const [x,y] of parts.get('ky'))assert.ok(x>=0&&x<=1920&&y>=0&&y<=1080)
      for(const [id,height] of [['ky.rightArm',205+86],['ky.forearm',206+52]]) {
        const [a,,,b] = parts.get(id)
        assert.ok(Math.abs(Math.hypot(a[0]-b[0],a[1]-b[1])-height*cue(action).scale)<1e-6)
      }
    }
  } finally {
    if(previous===undefined) delete globalThis.Path2D
    else globalThis.Path2D = previous
  }
})

test('Kỳ uses the SDK face, hand, leg and prop hierarchy', () => {
  const bones = new Map(actor.rig.definition.bones.map(bone => [bone.id, bone.parentId]))
  for(const [child,parent] of [['rightEye','face'],['face','head'],['rightHand','rightElbow'],
      ['rightElbow','rightArm'],['lens','rightHand'],['leftFoot','leftKnee'],['leftKnee','leftLeg']]) {
    assert.equal(bones.get(child),parent)
  }
})
