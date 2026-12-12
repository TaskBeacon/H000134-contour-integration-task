import {set_trial_context,type TrialBuilder,type StimBank,type StimRef} from 'psyflow-web';
import {decode,score,requireViewport,type Settings} from './utils';
export function run_trial(trial:TrialBuilder,condition:string,{settings,stimBank}:{settings:Settings;stimBank:StimBank}):TrialBuilder{
 const spec=decode(condition),triggers=settings.triggers as Record<string,number>;
 Object.entries({...spec,subject_id:Number(settings.subject_id),schedule_seed:settings.schedule_seed,
  run_mode:settings.preview_mode==='demo'?'demo':settings.diagnostic?'qa':'human',material_version:settings.material_version,diagnostic:Boolean(settings.diagnostic),physical_calibration:false}).forEach(([k,v])=>trial.setTrialState(k,v));
 const unit=(phase:string,stims:StimRef[],keys:string[]=[],duration:number|null=null)=>{const u=trial.unit(phase).addStim(...stims).when(requireViewport);
  set_trial_context(u,{trial_id:trial.trial_id,phase,deadline_s:duration,valid_keys:keys,block_id:trial.block_id,condition_id:spec.bend_condition,stim_id:stims[0]?.key??null,task_factors:{...spec}});return u;};
 unit('fixation',[stimBank.get('fixation')],[],Number(settings.fixation_duration)).show({duration:Number(settings.fixation_duration),onset_trigger:triggers.fixation_onset}).to_dict();
 for(const [interval,phase] of [[1,'interval_one'],[2,'interval_two']] as const){
  const kind=interval===spec.target_interval?'signal':'null';
  unit(phase,[stimBank.get(`${spec.item_id}_${kind}`)],[],Number(settings.array_duration)).show({duration:Number(settings.array_duration),onset_trigger:triggers[phase+'_onset']}).to_dict();
  trial.setTrialState(phase+'_asset',`assets/arrays/${spec.item_id}_${kind}.png`);
  if(interval===1)unit('gap',[],[],Number(settings.gap_duration)).show({duration:Number(settings.gap_duration),onset_trigger:triggers.gap_onset}).to_dict();
 }
 unit('report',[stimBank.get('report_prompt')],settings.report_keys as string[],Number(settings.report_duration)).captureResponse({keys:settings.report_keys as string[],duration:Number(settings.report_duration),terminate_on_response:true,onset_trigger:triggers.report_onset,response_trigger:{[String(settings.first_key)]:triggers.first_response,[String(settings.second_key)]:triggers.second_response},timeout_trigger:triggers.omission}).to_dict();
 unit('intertrial',[],[],Number(settings.intertrial_duration)).show({duration:Number(settings.intertrial_duration),onset_trigger:triggers.intertrial_onset}).to_dict();
 trial.finalize((s,_runtime,h)=>{Object.entries(score(s.units.report?.response,s.units.report?.rt,spec.target_interval,String(settings.first_key),String(settings.second_key))).forEach(([k,v])=>h.setTrialState(k,v));});return trial;
}
