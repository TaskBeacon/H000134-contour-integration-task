import {BlockUnit,StimBank,SubInfo,TaskSettings,TrialBuilder,mountTaskApp,next_trial_id,parsePsyflowConfig,reset_trial_counter,type CompiledTrial} from 'psyflow-web';
import {run_trial} from './src/run_trial';
import {makeSchedule,summarize,requireViewport,type Settings} from './src/utils';
import {imageAssets} from './src/image_assets';
import researchYaml from './config/config.yaml?raw';
import diagnosticYaml from './config/config_qa.yaml?raw';

/** Task material preparation: standard browser cache/decode; reject before Start on any bad asset. */
export async function prepareMaterials():Promise<HTMLImageElement[]>{
 return Promise.all(Object.values(imageAssets).map(async src=>{const img=new Image();img.src=src;await img.decode();
  if(img.naturalWidth!==512||img.naturalHeight!==512)throw new Error('Gabor asset must decode to512×512pixels');return img;}));
}
export function buildTrials(settings:Settings,stimBank:StimBank):CompiledTrial[]{
 reset_trial_counter();const labels=makeSchedule(settings),trials:CompiledTrial[]=[],perBlock=Number(settings.trial_per_block);
 settings.schedule_seed=Number(settings.overall_seed)+Number(settings.subject_id);
 settings.assigned_conditions=labels;
 const wait=(id:string)=>{const t=new TrialBuilder({trial_id:id,block_id:id,trial_index:-1,condition:id}).excludeFromReduced();
  t.unit(id).addStim(stimBank.get(id)).waitAndContinue({keys:[String(settings.continue_key)]});trials.push(t.build());};
 wait('instruction');
 for(let start=0,blockIdx=0;start<labels.length;start+=perBlock,blockIdx++){
  const blockId=`block_${blockIdx+1}`,plan=labels.slice(start,start+perBlock),block=new BlockUnit({block_id:blockId,block_idx:blockIdx,settings,n_trials:plan.length});
  block.generate_conditions({func:()=>[...plan]});
  block.conditions.forEach((condition,index)=>{const t=new TrialBuilder({trial_id:next_trial_id(),block_id:blockId,trial_index:index,condition});t.setTrialState('block_idx',blockIdx);
   run_trial(t,condition,{settings,stimBank});
   if(start+index===labels.length-1)t.finalize((s,r,h)=>h.setTrialState('session_summary',summarize([...r.getReducedRows(),{condition:s.condition,...s.trial_state}])));
   trials.push(t.build());});
  if(start+perBlock<labels.length)wait('block_break');
 }
 wait('good_bye');return trials;
}
export async function run(root:HTMLElement,diagnostic=new URLSearchParams(window.location.search).get('diagnostic')==='1'):Promise<unknown>{
 const parsed=parsePsyflowConfig(diagnostic?diagnosticYaml:researchYaml,import.meta.url),settings=TaskSettings.from_dict(parsed.task_config);settings.triggers=parsed.trigger_config;
 for(const [id,spec] of Object.entries(parsed.stim_config)){if(spec.type==='image'){if(!imageAssets[id])throw new Error(`Unmapped image:${id}`);spec.image=imageAssets[id];}}
 const decodedImages=await prepareMaterials(),subInfo=new SubInfo(parsed.subform_config),stimBank=new StimBank(parsed.stim_config);
 return mountTaskApp({root,task_id:'H000134-contour-integration-task',task_name:String(settings.task_name),task_description:diagnostic?'合成软件检查：10次，覆盖五种弯曲角与两个目标时段；不是真实参与者数据。':'100次研究配置；像素尺度适配，未做物理显示标定。',settings,subInfo,stimBank,buildTrials:()=>{
  requireViewport();
  if(decodedImages.length!==200||decodedImages.some(img=>!img.complete))throw new Error('Material preparation incomplete');
  return buildTrials(settings,stimBank);
 }});
}
export {run as main};
export default run;
