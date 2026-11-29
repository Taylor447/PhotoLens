import {mountWardrobe3D,WARDROBE_LIGHTING} from '../../features/wardrobe3d.js';
import {MANNEQUIN_PRESETS,buildSvgLook} from '../../core/wardrobe-engine.js';
import catalog from '../../data/wardrobe/garments.json';
const query=new URLSearchParams(location.search),stage=document.querySelector('#stage'),status=document.querySelector('#status');
const options=(select,values)=>{for(const [id,label]of values){const option=document.createElement('option');option.value=id;option.textContent=label;select.append(option);}};
options(document.querySelector('#body'),MANNEQUIN_PRESETS.map(p=>[p.id,p.label]));
options(document.querySelector('#light'),Object.entries(WARDROBE_LIGHTING).map(([id,p])=>[id,p.label]));
options(document.querySelector('#angle'),[0,60,120,180,240,300].map(a=>[a,a+'°']));
for(const [id,key,value] of [['body','preset','reference-b'],['light','light','studio_neutral'],['angle','angle','0']]){
 const select=document.getElementById(id);select.value=query.get(key)||value;select.onchange=()=>{query.set(key,select.value);location.search=query.toString();};
}
if(query.get('mode')==='catalog'){
 stage.hidden=true;document.querySelector('nav').hidden=true;
 for(const item of catalog.templates){const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption');img.src=import.meta.env.BASE_URL+'assets/wardrobe/previews/'+item.id+'.svg';caption.textContent=item.name;figure.append(img,caption);document.querySelector('#catalog').append(figure);}
 await Promise.all([...document.images].map(img=>img.decode()));status.textContent='Đã tải 60 mẫu';document.body.dataset.ready='true';
}else{
 const mannequin=MANNEQUIN_PRESETS.find(p=>p.id===document.querySelector('#body').value)||MANNEQUIN_PRESETS[1];
 const outfit=query.has('outfit')?Number(query.get('outfit')):null;
 const items=outfit===null?[]:['tops','bottoms','shoes'].map(category=>{const pool=catalog.templates.filter(x=>x.category===category);return pool[outfit%pool.length];});
 if(query.get('mode')==='2d'){stage.hidden=true;document.querySelector('#two').innerHTML=buildSvgLook(items,{mannequin,pose:'standing',background:'#edf3f0'});}
 else await mountWardrobe3D(stage,{mannequin,items,cloth:false,initialYaw:Number(query.get('angle'))*Math.PI/180,sceneLight:document.querySelector('#light').value,cameraHeightCm:100,distanceCm:400});
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 status.textContent='Sẵn sàng';document.body.dataset.ready='true';
}
