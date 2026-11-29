import {mkdirSync,writeFileSync} from 'node:fs';
import {MANNEQUIN_PRESETS} from '../../core/wardrobe-engine.js';
import {createRigLayout} from '../../features/wardrobe/studio3d/geometry.js';
import {buildMannequinSurface} from '../../features/wardrobe/studio3d/mannequin-surface.js';
import {sliceCircumference,auditSurface} from '../../features/wardrobe/studio3d/mesh-audit.js';
let seed=20261129;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const limits={heightCm:[140,210],shoulders:[30,60],chest:[60,150],waist:[45,140],hips:[60,160],sleeve:[40,90],inseam:[55,110],neck:[25,55]};
const samples=[...MANNEQUIN_PRESETS,...Array.from({length:process.argv.includes('--random')?200:0},(_,i)=>({id:'seeded-'+i,...Object.fromEntries(Object.entries(limits).map(([k,[lo,hi]])=>[k,lo+random()*(hi-lo)]))}))];
const reports=[];mkdirSync('qa-out',{recursive:true});
for(const preset of samples)for(const radial of [12,20]){
 const layout=createRigLayout(preset),mesh=buildMannequinSurface(layout,radial);
 const measurements=Object.fromEntries([['hips',layout.pelvis],['waist',layout.waist],['chest',layout.chest]].map(([key,y])=>{const measured=sliceCircumference(mesh,y);return [key,{target:preset[key],measured,error:measured===null?null:measured-preset[key]}];}));
 reports.push({id:preset.id,radial,...auditSurface(mesh),measurements});
 if(process.argv.includes('--export'))writeFileSync(`qa-out/${preset.id}-${radial}.json`,JSON.stringify(mesh));
}
writeFileSync('qa-out/calibration.json',JSON.stringify({seed:20261129,reports},null,2));
console.log(JSON.stringify({cases:reports.length,maxError:Math.max(...reports.flatMap(r=>Object.values(r.measurements).map(m=>Math.abs(m.error??Infinity)))),maxAngleDeg:Math.max(...reports.map(r=>r.maxAngleDeg)),maxLowTriangles:Math.max(...reports.filter(r=>r.radial===12).map(r=>r.triangles)),maxHighTriangles:Math.max(...reports.filter(r=>r.radial===20).map(r=>r.triangles)),failedCalibration:reports.filter(r=>Object.values(r.measurements).some(m=>m.error===null||Math.abs(m.error)>.5)).length}));

if(process.argv.includes("--check")&&reports.some(r=>r.nonManifoldEdges||r.degenerate||r.maxAngleDeg>35||r.triangles>(r.radial===12?20000:60000)||Object.values(r.measurements).some(m=>m.error===null||Math.abs(m.error)>.5)))process.exitCode=1;
