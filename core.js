export const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
export function dateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
export function addDays(date,n){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d)}
export const num=(v,def=0)=>Number.isFinite(Number(v))&&v!==''&&v!==null&&v!==undefined?Number(v):def;
export const round=(n,places=1)=>Math.round((n+Number.EPSILON)*10**places)/10**places;
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const MEALS=['Breakfast','Morning tea','Lunch','Afternoon tea','Dinner','Snacks'];
export const nutrients=['kcal','protein','carbs','fat','fiber'];
export const NAMES={kcal:'Calories (kcal)',protein:'Protein (g)',carbs:'Carbs (g)',fat:'Fat (g)',fiber:'Fibre (g)'};
export function totals(items){return Object.fromEntries(nutrients.map(k=>[k,round(items.reduce((s,i)=>s+Math.max(0,num(i[k]))*Math.max(0,num(i.qty,1)),0),2)]))}
export const oats={
 id:'overnight-oats',name:'Chocolate protein overnight oats',servings:1,
 description:'Base recipe; use the actual milk and nutrition labels. Berries are optional and excluded until selected.',
 ingredients:[
 {id:'o1',name:'Rolled oats',portion:'½ cup (~40 g)',kcal:150,protein:5,carbs:27,fat:3,fiber:4,enabled:true},
 {id:'o2',name:'Milk (estimated reduced-fat cow milk)',portion:'½ cup (125 mL)',kcal:63,protein:4.3,carbs:6,fat:2.5,fiber:0,enabled:true},
 {id:'o3',name:'Plain Greek yoghurt (estimated)',portion:'⅓ cup (~80 g)',kcal:78,protein:7.2,carbs:3,fat:4,fiber:0,enabled:true},
 {id:'o4',name:'Chia seeds',portion:'1 tbsp (~12 g)',kcal:58,protein:2,carbs:5,fat:3.7,fiber:4.1,enabled:true},
 {id:'o5',name:'ON Gold Standard chocolate whey (estimate)',portion:'1 scoop (~30 g)',kcal:120,protein:24,carbs:3,fat:1,fiber:0,enabled:true},
 {id:'o6',name:'Mixed berries (optional)',portion:'1 cup (~140 g)',kcal:70,protein:1,carbs:16,fat:.5,fiber:5,enabled:false}
 ]};
export function recipeTotal(r){const t=totals(r.ingredients.filter(x=>x.enabled!==false));return Object.fromEntries(nutrients.map(k=>[k,round(t[k]/Math.max(.01,num(r.servings,1)),2)]))}
export const baseRoutine=[
 {id:'r1',text:'Have breakfast / protein oats'},
 {id:'r2',text:'Plan lunch and dinner'},
 {id:'r3',text:'Drink water regularly'},
 {id:'r4',text:'Fit in a walk or training'},
 {id:'r5',text:'Wind down for sleep'}
];
export function fresh(){return {version:1,profile:{name:'',height:'',weight:'',goal:'Build consistency',targetWeight:'',age:'',sex:'',activity:'',calories:'',protein:'',carbs:'',fat:'',fiber:'',water:2000,steps:8000,sleep:8},days:{},foods:[],recipes:[structuredClone(oats)],routine:structuredClone(baseRoutine),photos:[],plans:{}}}
export function blankDay(){return {meals:[],water:0,steps:'',sleep:'',weight:'',waist:'',mood:'',notes:'',workouts:[],done:[]}}
export function normalize(raw){if(!raw||raw.version!==1||typeof raw.days!=='object'||Array.isArray(raw.days)||!raw.days)throw Error('Not a supported Stride backup.');const d=fresh();d.profile={...d.profile,...raw.profile};d.days=Object.fromEntries(Object.entries(raw.days).filter(([k,v])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&v&&typeof v==='object').map(([k,v])=>[k,{...blankDay(),...v,meals:Array.isArray(v.meals)?v.meals:[],workouts:Array.isArray(v.workouts)?v.workouts:[],done:Array.isArray(v.done)?v.done:[]}]));
 for(const k of ['foods','recipes','routine','photos'])if(Array.isArray(raw[k]))d[k]=raw[k].filter(x=>x&&typeof x==='object');
 d.recipes=d.recipes.filter(r=>Array.isArray(r.ingredients));d.plans=raw.plans&&typeof raw.plans==='object'&&!Array.isArray(raw.plans)?raw.plans:{};
 d.photos=d.photos.filter(p=>/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.url||''));
 return d}
export function productFood(p){const n=p?.nutriments||{};if(n['energy-kcal_100g']==null)return null;return{name:(p.product_name_en||p.product_name||'Unnamed product')+(p.brands?' · '+p.brands:''),portion:'100 g',kcal:num(n['energy-kcal_100g']),protein:num(n.proteins_100g),carbs:num(n.carbohydrates_100g),fat:num(n.fat_100g),fiber:num(n.fiber_100g),source:'Open Food Facts • verify label',basis:'100g',incomplete:n.proteins_100g==null||n.carbohydrates_100g==null||n.fat_100g==null}}
export function maintenance(p){const age=num(p.age),kg=num(p.weight),cm=num(p.height),f=num(p.activity);if(age<18||kg<=0||cm<=0||f<1||!['male','female'].includes(p.sex))return null;return Math.round((10*kg+6.25*cm-5*age+(p.sex==='male'?5:-161))*f/10)*10}

// A read/write IndexedDB transaction serializes across tabs on this origin.
// The token is deliberately separate from the portable backup schema.
export class StaleDiaryError extends Error {
 constructor(){super('Another Stride window saved newer data. Nothing from this window was saved.');this.name='StaleDiaryError'}
}
export function recordToken(record){
 if(record==null)return 'empty';
 if(typeof record.__writeToken==='string'&&record.__writeToken)return 'token:'+record.__writeToken;
 return 'legacy:'+JSON.stringify(record);
}
export function compareAndSave(db,snapshot,expectedToken){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('storage','readwrite'),store=tx.objectStore('storage');
  const next=uid();let problem;
  tx.oncomplete=()=>resolve('token:'+next);
  tx.onabort=()=>reject(problem||tx.error||new Error('Local write aborted.'));
  tx.onerror=()=>{}; // Abort is the final result, including request errors.
  const req=store.get('state');
  req.onsuccess=()=>{
   try{
    if(recordToken(req.result)!==expectedToken){problem=new StaleDiaryError();tx.abort();return}
    store.put({...snapshot,__writeToken:next},'state');
   }catch(e){problem=e;try{tx.abort()}catch{reject(e)}}
  }
 })
}
