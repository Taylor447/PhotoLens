import test from 'node:test';
import assert from 'node:assert/strict';
import {refineSurface,applyRefinement} from '../features/wardrobe/studio3d/refine-surface.js';
import {auditSurface,sliceCircumference} from '../features/wardrobe/studio3d/mesh-audit.js';

test('local subdivision closes every transition and reduces a tetrahedron crease',()=>{
 const points=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]];
 const mesh={points,indices:[0,2,1,0,1,3,0,3,2,1,2,3],skin:points.map(()=>[['Root',1]]),uv:[]};
 const refined=applyRefinement(mesh,refineSurface(mesh));
 const audit=auditSurface(refined);
 assert.equal(audit.nonManifoldEdges,0);assert.equal(audit.degenerate,0);
 assert.ok(audit.maxAngleDeg<=35);
 for(const stencil of refineSurface(mesh).stencils)assert.ok(Math.abs(stencil.reduce((s,[,w])=>s+w,0)-1)<1e-9);
});

test('plane measurement excludes a disconnected loop outside the torso',()=>{
 const cube={points:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],indices:[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]};
 const mesh={points:[...cube.points,...cube.points.map(([x,y,z])=>[x+5,y,z])],indices:[...cube.indices,...cube.indices.map(i=>i+8)]};
 assert.equal(sliceCircumference(mesh,0),8);
 assert.equal(sliceCircumference(mesh,2),null);
 assert.equal(auditSurface(cube).maxAngleDeg,90);
});
