// Each outfit draws in the same body and scarf spaces as the base costume.
export const outfits = {
  field: {
    back() {},
    front({path, line, colors: {ink, gold}}) {
      path('M128 246L-71 476L-68 517L154 267Z','#854125',ink,6)
      line(133,259,-57,481,gold,4)
      path('M60 301L88 322L55 362L25 339Z','none',gold,9)
    },
  },
  marshal: {
    back({path, colors: {lining, ink, gold, coat}}) {
      path('M-131 169Q-230 316 -219 673L-93 591L12 660L123 600L245 695Q245 310 136 163Z',lining,ink,8)
      path('M-141 209Q-174 523 -202 644L-151 603L-87 250Z',coat)
      path('M173 264L226 659L176 609Z',coat)
      path('M-216 651L-97 574M140 584L238 675','none',gold,6)
    },
    front({path, line, oval, colors: {ink, gold, fold, trim, coat}}) {
      path('M-133 195L-56 254L-5 444L65 255L133 192L132 469L-120 473Z',coat,ink,5)
      path('M-57 244L0 397L65 242L31 278L-7 342Z',fold, gold,5)
      for (let y=319; y<=445; y+=41) {
        line(-65,y,74,y,gold,4)
        for (const x of [-66,75]) oval(x,y,10,10,gold,ink,3)
      }
      path('M105 158Q173 133 224 197L198 265L126 235Z',fold,ink,7)
      path('M115 166Q184 143 220 202L199 214L117 193Z',gold,ink,4)
      for(let x=143; x<=202; x+=14) line(x,214,x-5,244+(x-143)*.3,trim,6)
    },
  },
  night: {
    back({path, colors:{ink, coat, rim}}) {
      path('M-123 212Q-226 130 -182 -93Q-148 -236 22 -230Q235 -194 186 179L156 262Z',coat,ink,9)
      path('M-166 96Q-192 -189 3 -208Q212 -177 151 155L105 200L-122 180Z',ink,rim,5)
    },
    front({path, line, oval, colors:{ink, rim, fold, gold, lining}}) {
      path('M-113 206L-38 323L118 181L140 293L-69 466L-127 395Z',lining,ink,6)
      for (let y=0;y<3;y++) {
        path('M-128 '+(358+y*39)+'l212 -151l15 30l-210 147Z',fold,ink,4)
        line(-106,377+y*39,93,232+y*39,rim,3)
      }
      path('M110 156Q231 150 257 258L162 226L133 257Z',lining,ink,8)
      path('M138 241L167 212L246 238','none',rim,6)
      oval(88,277,31,31,gold,ink,5)
      oval(99,267,26,26,lining)
      path('M103 247L108 259L119 263L107 266L104 279L100 266L88 262L100 258Z',rim)
    },
  },
}
