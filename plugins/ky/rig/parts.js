import {HumanRig, HumanFaceRig} from 'https://cdn.jsdelivr.net/gh/2noScript/sframe-character-sdk@v0.1.0-dev.1/dist/sframe-character-sdk.min.js'

export const layout = {
  shoulder:{x:-137,y:208}, upperArm:205, forearm:206, hipX:89, hipY:510, kneeY:785
}

export function createRig() {
  const rig = new HumanRig({}, {face:new HumanFaceRig()})
  const body = rig.getPart('body')
  body.addPart({id:'scarf',name:'Khăn đỏ'})
  body.addPart({id:'belt',name:'Thắt lưng'})
  body.addPart({id:'coatTails',name:'Vạt áo'})
  rig.getPart('rightHand').addPart({id:'lens',name:'Kính lúp'})
  return rig
}

const anatomy=[
['body','Áo khoác'],['scarf','Khăn đỏ'],['head','Đầu'],
 ['hair','Tóc','head'],['leftEye','Mắt trái','head'],['rightEye','Mắt phải','head'],
 ['mouth','Miệng','head'],['nose','Mũi','head'],['leftArm','Tay trái'],
 ['leftHand','Bàn tay trái','leftArm'],['belt','Thắt lưng','body'],['coatTails','Vạt áo','body'],
 ['rightLeg','Chân phải'],['leftLeg','Chân trái'],
 ['rightBoot','Ủng phải','rightLeg'],['leftBoot','Ủng trái','leftLeg'],
 ['rightArm','Tay phải'],['forearm','Cẳng tay phải','rightArm'],['hand','Bàn tay phải','forearm'],['lens','Kính lúp','hand']]
export function actorObjects(name) {
 return [['ky',name],...anatomy].map(([key,label,parent])=>({
 id:key==='ky'?key:'ky.'+key,label,kind:key==='ky'?'character':key==='lens'?'prop':'part',
 ...(key==='ky'?{}:{parentId:parent?'ky.'+parent:'ky'}),selectable:true,bindings:[]
}))
}
