// Plane intersections measured on the emitted triangles, in centimetres.
export function sliceCircumference(mesh,y){
 const nodes=new Map(),segments=[];
 const key=p=>p.map(v=>Math.round(v*1e6)).join(',');
 for(let i=0;i<mesh.indices.length;i+=3){
  const p=mesh.indices.slice(i,i+3).map(j=>mesh.points[j]),hits=[];
  for(let j=0;j<3;j++){const a=p[j],b=p[(j+1)%3];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y)){const t=(y-a[1])/(b[1]-a[1]);hits.push([a[0]+t*(b[0]-a[0]),a[2]+t*(b[2]-a[2])]);}}
  if(hits.length!==2)continue;const [a,b]=hits,ka=key(a),kb=key(b);if(ka===kb)continue;
  const id=segments.length;segments.push({a,b,ka,kb});for(const k of [ka,kb]){if(!nodes.has(k))nodes.set(k,[]);nodes.get(k).push(id);}
 }
 const seen=new Set(),loops=[];
 for(let id=0;id<segments.length;id++){if(seen.has(id))continue;const pending=[id],part=[];
  while(pending.length){const i=pending.pop();if(seen.has(i))continue;seen.add(i);part.push(segments[i]);for(const k of [segments[i].ka,segments[i].kb])pending.push(...nodes.get(k).filter(n=>!seen.has(n)));}
  const xs=part.flatMap(s=>[s.a[0],s.b[0]]);
  if(Math.min(...xs)<0&&Math.max(...xs)>0&&part.every(s=>nodes.get(s.ka).length===2&&nodes.get(s.kb).length===2))loops.push(part.reduce((n,s)=>n+Math.hypot(s.a[0]-s.b[0],s.a[1]-s.b[1]),0));
 }
 return loops.length?Math.max(...loops):null;
}
export function auditSurface({points,indices}){
 const edges=new Map();let degenerate=0;
 for(let i=0;i<indices.length;i+=3){const ids=indices.slice(i,i+3),[a,b,c]=ids.map(j=>points[j]);const u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n);if(len<1e-8)degenerate++;
  for(let j=0;j<3;j++){const a=ids[j],b=ids[(j+1)%3],key=Math.min(a,b)+':'+Math.max(a,b);if(!edges.has(key))edges.set(key,[]);edges.get(key).push({normal:n.map(x=>x/(len||1)),direction:a<b?1:-1});}
 }
 const folds=[];let nonManifoldEdges=0,maxAngleDeg=0;
 for(const [key,rows] of edges){if(rows.length!==2||rows[0].direction===rows[1].direction){nonManifoldEdges++;continue;}const angle=Math.acos(Math.max(-1,Math.min(1,rows[0].normal.reduce((s,v,i)=>s+v*rows[1].normal[i],0))))*180/Math.PI;maxAngleDeg=Math.max(maxAngleDeg,angle);if(angle>35)folds.push({angle,point:points[Number(key.split(':')[0])]});}
 return {triangles:indices.length/3,nonManifoldEdges,degenerate,maxAngleDeg,folds:folds.sort((a,b)=>b.angle-a.angle)};
}
