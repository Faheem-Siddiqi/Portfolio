const RUNTIME='/assets/framerusercontent.com/sites/6K7B6IyoNaiKRAgbPLwRU/script_main.BiZuaNG7.mjs';
let runtime;

/** Keep the reference animation engine isolated from Next's React tree. */
export async function mountMotionExperience(element, options, config, onReady) {
  window.__SHAF_NEXT_MANAGED__=true;
  window.__SHAF_CONFIG__=config;
  window.__framer_disable_appear_effects_optimization__=true;
  if(!window.process)window.process={env:{NODE_ENV:'production'}};
  runtime ||= import(/* webpackIgnore: true */ RUNTIME);
  const module=await runtime;
  return module.mountExperience(element,options,onReady);
}
