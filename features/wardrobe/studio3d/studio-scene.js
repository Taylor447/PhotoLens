// All scenery and illumination are procedural; no remote assets or textures.
export function createCyclorama(T,background){
 const wall=new T.Color(background),luminance=.2126*wall.r+.7152*wall.g+.0722*wall.b;
 const lab=luminance>.008856?116*Math.cbrt(luminance)-16:903.3*luminance;
 const floorL=Math.max(0,lab-10),floorY=floorL>8?((floorL+16)/116)**3:floorL/903.3;
 const floor=wall.clone().multiplyScalar(luminance>0?floorY/luminance:1);
 const rows=[[-2,1400],[-2,-180]];
 for(let i=1;i<=48;i++){const a=i/48*Math.PI/2;rows.push([98-100*Math.cos(a),-180-100*Math.sin(a)]);}
 rows.push([1200,-280]);
 const positions=[],colors=[],indices=[];
 rows.forEach(([y,z],i)=>{const color=floor.clone().lerp(wall,Math.min(1,Math.max(0,(y+2)/160)));for(const x of [-1600,1600]){positions.push(x,y,z);colors.push(color.r,color.g,color.b);}if(i){const a=(i-1)*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}});
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setIndex(indices);geometry.computeVertexNormals();
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,dithering:true,side:T.DoubleSide});
 const mesh=new T.Mesh(geometry,material);mesh.receiveShadow=true;
 return {mesh,dispose(){geometry.dispose();material.dispose();}};
}
export function createContactShadow(T,model){
 const width=128,data=new Uint8Array(width*width*4);
 for(let y=0;y<width;y++)for(let x=0;x<width;x++){const r=((x/width-.5)*2)**2+((y/width-.5)*2)**2,i=(y*width+x)*4;data[i+3]=Math.round(105*Math.exp(-r*4)*Math.max(0,1-r));}
 const texture=new T.DataTexture(data,width,width,T.RGBAFormat);texture.needsUpdate=true;
 const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const group=new T.Group();
 for(const side of model.layout.sideData){const mesh=new T.Mesh(new T.PlaneGeometry(34,44),material);mesh.rotation.x=-Math.PI/2;mesh.position.set(side.legX,-1.8,7);group.add(mesh);}
 return {group,dispose(){group.children.forEach(m=>m.geometry.dispose());material.dispose();texture.dispose();}};
}
