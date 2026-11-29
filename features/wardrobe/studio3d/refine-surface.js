// Conforming local Loop refinement. Shared edges are split once, including
// transition triangles, so refinement never leaves cracks or T-junctions.
const blend=samples=>{
 const weights=new Map();
 for(const [stencil,scale] of samples)for(const [id,w] of stencil)weights.set(id,(weights.get(id)||0)+w*scale);
 return [...weights].filter(([,w])=>w>1e-12);
};
const normal=(a,b,c)=>{const u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...n)||1;return n.map(v=>v/len);};
const edgeKey=(a,b)=>Math.min(a,b)+':'+Math.max(a,b);

export function refineSurface(input,{angle=32,maxRounds=10}={}){
 let points=input.points,indices=input.indices,stencils=points.map((_,i)=>[[i,1]]);
 for(let round=0;round<maxRounds;round++){
  const edges=new Map(),neighbors=points.map(()=>new Set()),faces=[];
  for(let i=0;i<indices.length;i+=3){const ids=indices.slice(i,i+3),n=normal(...ids.map(j=>points[j]));faces.push(ids);
   for(let j=0;j<3;j++){const a=ids[j],b=ids[(j+1)%3],key=edgeKey(a,b);if(!edges.has(key))edges.set(key,{a,b,opposite:[],normals:[],split:false});const e=edges.get(key);e.opposite.push(ids[(j+2)%3]);e.normals.push(n);neighbors[a].add(b);neighbors[b].add(a);}
  }
  let marked=0;
  for(const e of edges.values())if(e.normals.length===2&&e.normals[0].reduce((s,v,i)=>s+v*e.normals[1][i],0)<Math.cos(angle*Math.PI/180)){e.split=true;marked++;}
  if(!marked)break;
  // Refine complete local fans so Loop vertex updates use a regular stencil.
  const active=new Set();for(const e of edges.values())if(e.split){active.add(e.a);active.add(e.b);}
  for(const e of edges.values())if(active.has(e.a)||active.has(e.b))e.split=true;
  const next=stencils.slice();
  for(const i of active){const ns=[...neighbors[i]],n=ns.length,beta=n===3?3/16:3/(8*n);next[i]=blend([[stencils[i],1-n*beta],...ns.map(j=>[stencils[j],beta])]);}
  for(const e of edges.values())if(e.split){e.id=next.length;next.push(e.opposite.length===2?blend([[stencils[e.a],3/8],[stencils[e.b],3/8],...e.opposite.map(j=>[stencils[j],1/8])]):blend([[stencils[e.a],.5],[stencils[e.b],.5]]));}
  const out=[];
  for(const [a,b,c]of faces){const ab=edges.get(edgeKey(a,b)),bc=edges.get(edgeKey(b,c)),ca=edges.get(edgeKey(c,a));const n=Number(ab.split)+Number(bc.split)+Number(ca.split);
   if(n===0)out.push(a,b,c);
   else if(n===3)out.push(a,ab.id,ca.id,ab.id,b,bc.id,ca.id,bc.id,c,ab.id,bc.id,ca.id);
   else if(n===1){if(ab.split)out.push(a,ab.id,c,ab.id,b,c);else if(bc.split)out.push(b,bc.id,a,bc.id,c,a);else out.push(c,ca.id,b,ca.id,a,b);}
   else { // Rotate until the two split edges meet at b.
    let x=a,y=b,z=c,xy=ab,yz=bc;
    if(!ab.split){x=b;y=c;z=a;xy=bc;yz=ca;}else if(!bc.split){x=c;y=a;z=b;xy=ca;yz=ab;}
    out.push(y,yz.id,xy.id,x,xy.id,z,xy.id,yz.id,z);
   }
  }
  indices=out;stencils=next;
  points=stencils.map(stencil=>[0,1,2].map(k=>stencil.reduce((s,[i,w])=>s+input.points[i][k]*w,0)));
 }
 return {indices,stencils};
}

export function applyRefinement(mesh,refinement){
 const points=refinement.stencils.map(stencil=>[0,1,2].map(k=>stencil.reduce((s,[i,w])=>s+mesh.points[i][k]*w,0)));
 const skin=refinement.stencils.map(stencil=>{
  const weights=new Map();for(const [i,w]of stencil)for(const [joint,weight]of mesh.skin[i])weights.set(joint,(weights.get(joint)||0)+w*weight);
  const sorted=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4),total=sorted.reduce((s,[,w])=>s+w,0);return sorted.map(([j,w])=>[j,w/total]);
 });
 return {...mesh,points,indices:refinement.indices,skin,uv:points.flatMap(([x,y])=>[.5+x/200,y/200])};
}
