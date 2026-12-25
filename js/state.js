/* Saved progress, sound and small helpers */
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),lerp=(a,b,k)=>a+(b-a)*k,TAU=Math.PI*2
const dlg=$('#panel'),rod=$('#rod'),sky=$('#sky')
const art={},portrait=$('#face'),KEY='aiyoob-village-3'
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
const fresh=()=>({act:0,lights:[],gold:[],lamps:[],coins:0,fish:Array(12).fill(0),caught:Array(12).fill(0),best:Array(12).fill(0),stock:[0,0,0],seeds:[4,0,0],levels:[0,0,0,0,0],plots:[0,0,0],plants:[0,0,0],crop:0,crops:0,jobs:{},sights:[],star:false,cat:0,victory:false,chest:false,finale:false,popped:0,at:null,tracked:null,far:null})
let save=fresh(),storageOK=true,hasSave=false
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.lights)){save={...fresh(),...d};for(const k of ['fish','caught','best'])save[k]=fresh()[k].map((v,i)=>Number(d[k]?.[i])||0);hasSave=save.act>0}}catch{storageOK=false}
let eco=save
function persist(){if(ready&&room<0)save.at=[Math.round(player.x),Math.round(player.y)];if(ready&&save.far)farFlush();try{localStorage.setItem(KEY,JSON.stringify(save))}catch{storageOK=false}refresh()}
function resetSave(){save=eco=fresh();try{localStorage.removeItem(KEY)}catch{storageOK=false}}

