// Collapse edges only when the vertex link stays manifold and every affected
// face preserves orientation, area and the acceptance angle. Used for low LOD.
export function reduceSurface(mesh,refinement,target=19500){
 const points=mesh.points.map(p=>p.slice()),stencils=refinement.stencils.slice();
 const faces=mesh.indices.reduce((out,_,i)=>{if(i%3===0)out.push(mesh.indices.slice(i,i+3));return out;},[]);
 const incident=points.map(()=>new Set());faces.forEach((face,id)=>face.forEach(v=>incident[v].add(id)));
 const top=Math.max(...points.map(p=>p[1]));let count=faces.length;
 const normal=(face,replace=-1,p=null)=>{const[a,b,c]=face.map(i=>i===replace?p:points[i]),u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n);return {n:n.map(v=>v/(len||1)),area:len/2};};
 const normals=faces.map(f=>normal(f).n),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),limit=Math.cos(34*Math.PI/180);
 for(let sweep=0;sweep<6&&count>target;sweep++){
  const edges=new Map();for(const face of faces)if(face)for(let j=0;j<3;j++){const a=face[j],b=face[(j+1)%3],key=Math.min(a,b)+':'+Math.max(a,b);if(!edges.has(key))edges.set(key,[a,b,points[a].reduce((s,v,k)=>s+(v-points[b][k])**2,0)]);}
  let removed=0;
  for(const [a,b]of [...edges.values()].sort((x,y)=>x[2]-y[2])){
   if(count<=target)break;
   if(!incident[a].size||!incident[b].size||points[a][1]===top||points[b][1]===top)continue;
   const shared=[...incident[a]].filter(id=>incident[b].has(id));if(shared.length!==2)continue;
   const neighbors=i=>new Set([...incident[i]].flatMap(id=>faces[id]).filter(v=>v!==i));
   const na=neighbors(a),nb=neighbors(b);if([...na].filter(v=>nb.has(v)).length!==2)continue;
   const p=points[a].map((v,k)=>(v+points[b][k])/2),affected=new Set([...incident[a],...incident[b]]),updated=new Map(),nextNormals=new Map();let valid=true;
   for(const id of affected){if(shared.includes(id))continue;const next=faces[id].map(v=>v===b?a:v),value=normal(next,a,p);if(value.area<.00025||dot(value.n,normals[id])<.8){valid=false;break;}updated.set(id,next);nextNormals.set(id,value.n);}
   if(!valid)continue;
   for(const [id,face]of updated){for(let j=0;j<3;j++){
    const x=face[j],y=face[(j+1)%3],ix=x===a?affected:incident[x],iy=y===a?affected:incident[y];
    for(const other of ix){if(other===id||shared.includes(other)||!iy.has(other))continue;const f=updated.get(other)||faces[other];if(!f||!f.includes(x)||!f.includes(y))continue;if(dot(nextNormals.get(id),nextNormals.get(other)||normals[other])<limit){valid=false;break;}}
    if(!valid)break;
   }if(!valid)break;}
   if(!valid)continue;
   for(const id of affected)for(const v of faces[id])incident[v].delete(id);
   for(const id of shared)faces[id]=null;
   for(const [id,face]of updated){faces[id]=face;normals[id]=nextNormals.get(id);for(const v of face)incident[v].add(id);}
   points[a]=p;const w=new Map();for(const source of [stencils[a],stencils[b]])for(const [i,value]of source)w.set(i,(w.get(i)||0)+value/2);stencils[a]=[...w];
   count-=2;removed+=2;
  }
  if(!removed)break;
 }
 const active=new Set(faces.filter(Boolean).flat()),mapping=new Map([...active].map((v,i)=>[v,i]));
 return {...refinement,indices:faces.filter(Boolean).flatMap(f=>f.map(i=>mapping.get(i))),stencils:[...active].map(i=>stencils[i])};
}
