import {PythonRandom,type TaskSettings,type ReducedTrialRow} from 'psyflow-web';
export type Settings=TaskSettings;
export function requireViewport():true{
 if(innerWidth<600||innerHeight<600)throw new Error('At least 600 CSS pixels on both axes are required. Arrays cannot be scaled down.');
 return true;
}
export function makeSchedule(settings:Settings):string[]{
 const sid=Number(settings.subject_id),n=settings.exemplars_per_bend;
 if(!Number.isInteger(sid)||sid<101||sid>999||String(sid)!==String(settings.subject_id))
  throw new Error('subject_id must be a three-digit code from 101 to 999');
 const [count,blocks,perBlock]=settings.diagnostic?[2,1,10]:[20,2,50];
 if(n!==count||settings.total_blocks!==blocks||settings.trial_per_block!==perBlock)
  throw new Error('Use 2 x 50 research trials or 1 x 10 diagnostic trials');
 if([...settings.conditions].sort().join(',')!=='bend_15,bend_30,bend_45,bend_60,bend_75'||settings.condition_weights!=null)
  throw new Error('Use all five unique bends without weights');
 const keys=settings.report_keys;
 if(!Array.isArray(keys)||keys.length!==2||settings.first_key===settings.second_key||!keys.includes(settings.first_key)||!keys.includes(settings.second_key))
  throw new Error('Report keys must match two distinct interval choices');
 const rng=new PythonRandom(Number(settings.overall_seed)+sid),labels:string[]=[];
 for(const condition of settings.conditions){const beta=Number(condition.split('_')[1]),intervals=Array.from({length:count},(_,i)=>i%2+1);rng.shuffle(intervals);
  intervals.forEach((target,i)=>labels.push(`b${beta}_${String(i).padStart(2,'0')}|${target}`));}
 rng.shuffle(labels);if(labels.length!==Number(settings.total_trials))throw new Error('Plan count does not match total_trials');return labels;
}
export function decode(label:string){const [item,interval]=label.split('|'),beta=Number(item.split('_')[0].slice(1));return {item_id:item,bend_deg:beta,bend_condition:`bend_${beta}`,target_interval:Number(interval)};}
export function score(response:unknown,rt:unknown,target:number,first='f',second='j'){
 const chosen=response===first?1:response===second?2:null;
 return {chosen_interval:chosen,correct:chosen===target,missing_response:chosen===null,response_rt_s:chosen!==null?(rt??null):null};
}
export function summarize(rows:Array<ReducedTrialRow|Record<string,unknown>>){
 return {conditions:[15,30,45,60,75].map(beta=>{const rr=rows.filter(r=>Number(r.bend_deg)===beta),valid=rr.filter(r=>!r.missing_response),correct=rr.filter(r=>r.correct).length;
  return {bend_deg:beta,total:rr.length,valid:valid.length,missing:rr.length-valid.length,correct,accuracy_all:rr.length?correct/rr.length:null,accuracy_valid:valid.length?correct/valid.length:null};}),physical_calibration:false,human_pilot:false,threshold_estimated:false};
}
