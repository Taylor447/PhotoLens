export async function createStudioEffects(T,renderer,scene,camera,lowPower){
 const [{EffectComposer},{OutputPass}]=await Promise.all([import('three/addons/postprocessing/EffectComposer.js'),import('three/addons/postprocessing/OutputPass.js')]);
 const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:lowPower?0:Math.min(4,renderer.capabilities.maxSamples)});
 const composer=new EffectComposer(renderer,target),passes=[];let fxaa;
 if(lowPower){
  const [{RenderPass},{ShaderPass},{FXAAShader}]=await Promise.all([import('three/addons/postprocessing/RenderPass.js'),import('three/addons/postprocessing/ShaderPass.js'),import('three/addons/shaders/FXAAShader.js')]);
  passes.push(new RenderPass(scene,camera));fxaa=new ShaderPass(FXAAShader);
 }else{
  const {SSAOPass}=await import('three/addons/postprocessing/SSAOPass.js');
  const ao=new SSAOPass(scene,camera,1,1);ao.kernelRadius=8;ao.minDistance=.001;ao.maxDistance=.06;passes.push(ao);
 }
 passes.push(new OutputPass());if(fxaa)passes.push(fxaa);passes.forEach(p=>composer.addPass(p));
 return {render(){composer.render();},resize(w,h){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(w,h);if(fxaa)fxaa.uniforms.resolution.value.set(1/(w*renderer.getPixelRatio()),1/(h*renderer.getPixelRatio()));},dispose(){passes.forEach(p=>p.dispose?.());composer.dispose();}};
}
