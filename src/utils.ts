import {PythonRandom,type TaskSettings,type ReducedTrialRow} from 'psyflow-web';
export type Settings=TaskSettings;
export function makeSchedule(settings:Settings):string[]{
 const sid=Number(settings.subject_id),n=Number(settings.exemplars_per_bend);
 if(!Number.isInteger(sid)||sid<101||sid>999)throw new Error('subject_id must be101..999');
 if(n!==2&&n!==20)throw new Error('Expected diagnostic2 or full20exemplars per bend');
 const rng=new PythonRandom(Number(settings.overall_seed)+sid),labels:string[]=[];
 for(const condition of settings.conditions){const beta=Number(condition.split('_')[1]),intervals=Array.from({length:n},(_,i)=>i%2+1);rng.shuffle(intervals);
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
