import test from 'node:test';
import assert from 'node:assert/strict';
import {MANNEQUIN_PRESETS} from '../core/wardrobe-engine.js';
import {createRigLayout} from '../features/wardrobe/studio3d/geometry.js';
import {buildMannequinSurface} from '../features/wardrobe/studio3d/mannequin-surface.js';
import {sliceCircumference,auditSurface} from '../features/wardrobe/studio3d/mesh-audit.js';
import {createCyclorama,createContactShadow} from '../features/wardrobe/studio3d/studio-scene.js';
import * as T from 'three';

test('four reference bodies retain measured circumference and closed geometry at both detail levels',()=>{
 for(const preset of MANNEQUIN_PRESETS)for(const radial of [12,20]){
  const layout=createRigLayout(preset),mesh=buildMannequinSurface(layout,radial),audit=auditSurface(mesh);
  assert.equal(audit.nonManifoldEdges,0);assert.equal(audit.degenerate,0);assert.ok(audit.triangles<=(radial===12?20000:60000));
  assert.ok(audit.maxAngleDeg<=35,`${preset.id}/${radial}: ${audit.maxAngleDeg} degrees`);
  for(const [key,y]of [['hips',layout.pelvis],['waist',layout.waist],['chest',layout.chest]])assert.ok(Math.abs(sliceCircumference(mesh,y)-preset[key])<=.5,`${preset.id}/${radial}/${key}`);
 }
});
test('procedural stage has finite vertex data and can release its resources',()=>{
 const backdrop=createCyclorama(T,'#edf3f0');
 assert.ok([...backdrop.mesh.geometry.attributes.position.array].every(Number.isFinite));
 assert.ok(backdrop.mesh.receiveShadow);assert.ok(backdrop.mesh.material.dithering);
 const contact=createContactShadow(T,{layout:createRigLayout({})});assert.equal(contact.group.children.length,2);
 contact.dispose();backdrop.dispose();
});
