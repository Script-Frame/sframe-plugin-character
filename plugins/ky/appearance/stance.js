import {layout} from '../rig/parts.js'

// Feet stay in the actor's space. Torso breathing never translates the soles.
export function drawStance(g, part) {
  const {path, line, oval} = g
  const {ink, gold, rim} = g.colors
  for (const side of [-1, 1]) {
    const front = side < 0
    const leg = front ? 'rightLeg' : 'leftLeg'
    const boot = front ? 'rightBoot' : 'leftBoot'
    const hip = layout.hipX*side
    g.at(leg,()=> g.group(-hip,-layout.hipY,1,0,()=>{
    g.c.scale(side, 1)
    part(leg, [front ? -164 : -12, 501, 176, 323])
    path('M-9 503H139L156 707L144 765L157 792L53 810L39 783L49 752L29 708Z',
      front ? '#303249' : '#222439', ink, 7)
    path('M16 540L141 557L139 609L52 596L77 708L45 687Z', '#14182a')
    path('M114 585L135 604L146 690L122 716L134 672Z', '#43435b')
    path('M52 752L122 722L89 753L135 741L56 788Z', '#13192c')
    }))
    g.at(front?'rightKnee':'leftKnee',()=>g.group(-hip,-layout.kneeY,1,0,()=>{
    g.c.scale(side, 1)
    part(front?'rightShin':'leftShin', [front ? -164 : 41, 762, 123, 190])
    path('M47 787L156 775L151 922Q144 956 64 944L65 914Z',
      '#603735', ink, 7)
    path('M51 802L154 789L151 845L97 863L102 925L66 932L65 912Z','#321f2a')
    path('M41 773L161 762L164 798L44 811Z','#975039',ink,6)
    line(50,784,156,774,gold,5)
    path('M57 881L152 861L153 888L60 907Z','#9e5534',ink,5)
    oval(127,880,11,11,gold,ink,4)
    }))
    g.at(front?'rightFoot':'leftFoot',()=>g.group(-hip,-layout.ankleY,1,0,()=>{
    g.c.scale(side, 1)
    part(boot, [front ? -227 : 39, 904, 188, 112])
    path('M57 919Q104 899 148 920L201 959Q227 968 221 1006L52 1010L48 945Z','#603735',ink,7)
    path('M54 921L102 925L169 966L73 957L52 976Z','#321f2a')
    path('M53 989L220 983L221 1007L54 1011Z','#21182a',ink,6)
    path('M152 931L200 960L173 962L140 947Z','#c97a42')
    }))
  }
  part('coatTails',[-161,505,350,153])
  path('M-140 509L177 498L188 641L65 619L4 542L-29 598L-159 655Z',g.colors.lining,ink,7)
  path('M85 552L158 540L174 619L136 605Z',g.colors.coat)
  line(174,621,165,569,rim,4)
  line(-143,635,-48,595,gold,4)
}

export function drawBelt(g, part) {
  const {path,line,oval} = g
  const {ink,gold,light} = g.colors
  part('belt',[-148,474,336,65])
  path('M-144 481Q15 505 178 475L184 521Q21 553 -145 525Z','#6f382e',ink,7)
  path('M-60 487L13 489L14 540L-61 538Z',gold,ink,5)
  path('M-46 499H1V525H-46Z','#5b3530')
  line(-24,511,4,511,light,5)
  for (const x of [43,88,133]) oval(x,511-x*.09,5,5,gold)
}
