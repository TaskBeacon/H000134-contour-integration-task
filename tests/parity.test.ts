import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {TaskSettings,StimBank,TrialBuilder,parsePsyflowConfig,ExecutionRecorder,toCsv,type TrialSnapshot,type RawStageRow} from 'psyflow-web';
import {buildTrials,prepareMaterials} from '../main';
import {run_trial} from '../src/run_trial';
import {decode,makeSchedule,score,summarize} from '../src/utils';
import {imageAssets} from '../src/image_assets';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const yaml=fs.readFileSync(root+'/config/config.yaml','utf8'),cfg=parsePsyflowConfig(yaml);
const fixture=JSON.parse(fs.readFileSync(root+'/validation/parity_oracle.json','utf8')) as {plans:Record<string,string[]>;scores:Array<{target:number;response:string|null;result:ReturnType<typeof score>}>};
function makeSettings(id=134){const s=TaskSettings.from_dict(cfg.task_config);s.triggers=cfg.trigger_config;s.add_subinfo({subject_id:id});return s;}
const bank=new StimBank(cfg.stim_config),runtime={getReducedRows:()=>[],sumReducedField:()=>0};
describe('canonical contour integration',()=>{
 it('records all 100 research trials, two blocks, break and retained omissions through the real recorder',()=>{
  const recorder=new ExecutionRecorder(),trials=buildTrials(makeSettings(),bank);let ordinal=0;
  for(const t of trials){
   if(!t.exclude_from_reduced)ordinal++;
   for(const u of t.units){const report=u.unit_label==='report',response=report?(ordinal===1?null:ordinal%2?'j':'f'):null;
    const row:RawStageRow={trial_id:t.trial_id,block_id:t.block_id,trial_index:t.trial_index,condition:t.condition,condition_id:null,unit_label:u.unit_label,phase:u.unit_label,op:report?'capture_response':'show',stim_id:null,deadline_s:typeof u.duration==='number'?u.duration:null,valid_keys:report?['f','j']:null,onset_time:0,onset_time_global:0,close_time:report&&response?.length?.25:Number(u.duration??0),close_time_global:0,duration:Number(u.duration??0),response,key_press:response!==null,rt:response?.length?.25:null,response_time:null,response_time_global:null,hit:null,timeout_triggered:report&&response===null,timeout_time:null,task_factors:null,extra_data:{synthetic_recorder_fixture:true}};
    recorder.storeStageResult(t,u.unit_label,{response,rt:row.rt,duration:row.duration},row,true);
   }
   recorder.finalizeTrial(t);
  }
  const rows=recorder.getReducedRows();expect(rows).toHaveLength(100);expect(recorder.getRawRows()).toHaveLength(603);
  expect(rows.filter(r=>r.block_id==='block_1')).toHaveLength(50);expect(rows.filter(r=>r.block_id==='block_2')).toHaveLength(50);
  expect(rows.filter(r=>r.missing_response)).toHaveLength(1);expect(rows.at(-1)?.session_summary).toEqual(summarize(rows));
  expect(toCsv(rows).split('\n')).toHaveLength(101);
  fs.writeFileSync(root+'/validation/full_research_recorder.json',JSON.stringify({status:'PASS',provenance:'Synthetic stage fixtures through actual ExecutionRecorder and task finalizers; not browser/human/timing evidence',logical_rows:100,raw_rows:603,blocks:[50,50],conditions:rows.map(r=>r.condition),summary:rows.at(-1)?.session_summary},null,2));
 });
 it('preserves byte-identical config and exact native seeded100trial plans',()=>{
  expect(yaml).toBe(fs.readFileSync(path.resolve(root,'../T000134-contour-integration-task/config/config.yaml'),'utf8'));
  for(const [id,expected] of Object.entries(fixture.plans)){const s=makeSettings(Number(id));expect(makeSchedule(s)).toEqual(expected);
   const all=buildTrials(s,bank);expect(all).toHaveLength(103);expect(all.filter(t=>!t.exclude_from_reduced).map(t=>t.condition)).toEqual(expected);}
 });
 it('balances both intervals in allfivebends without itemreuse for99IDs',()=>{
  for(let id=101;id<200;id++){const plan=makeSchedule(makeSettings(id));expect(new Set(plan.map(x=>decode(x).item_id)).size).toBe(100);
   for(const bend of [15,30,45,60,75])for(const target of [1,2])expect(plan.filter(x=>decode(x).bend_deg===bend&&decode(x).target_interval===target)).toHaveLength(10);}
 });
 it('keeps diagnostic YAML identical to native, covers all ten cells with unscaled stages',()=>{
  const text=fs.readFileSync(root+'/config/config_qa.yaml','utf8');expect(text).toBe(fs.readFileSync(path.resolve(root,'../T000134-contour-integration-task/config/config_qa.yaml'),'utf8'));
  const d=parsePsyflowConfig(text),s=TaskSettings.from_dict(d.task_config);s.triggers=d.trigger_config;s.add_subinfo({subject_id:134});
  const plan=makeSchedule(s),trials=buildTrials(s,new StimBank(d.stim_config));expect(plan).toHaveLength(10);expect(trials).toHaveLength(12);
  expect(new Set(plan.map(x=>{const v=decode(x);return `${v.bend_deg}|${v.target_interval}`})).size).toBe(10);
  for(const t of trials.filter(t=>!t.exclude_from_reduced))expect(t.units.map(u=>u.duration)).toEqual([.5,1,1,1,4,.3]);
 });
 it('preserves realtrial phaseorder, nominaldurations, responsekeys and displayedassetorder',()=>{
  for(const target of [1,2]){const t=new TrialBuilder({trial_id:1,block_id:'block_1',trial_index:0,condition:`b15_00|${target}`});run_trial(t,t.condition,{settings:makeSettings(),stimBank:bank});const c=t.build();
   expect(c.units.map(u=>u.unit_label)).toEqual(['fixation','interval_one','gap','interval_two','report','intertrial']);
   expect(c.units.map(u=>u.duration)).toEqual([.5,1,1,1,4,.3]);expect(c.units[4].response_cfg?.keys).toEqual(['f','j']);
   expect(c.units[1].stim_refs).toEqual([bank.get(`b15_00_${target===1?'signal':'null'}`)]);
   expect(c.units[3].stim_refs).toEqual([bank.get(`b15_00_${target===2?'signal':'null'}`)]);
  }
 });
 it('executes actual finalizers for native success, error and omission oracles',()=>{
  const rows:Array<Record<string,unknown>>=[];
  for(const f of fixture.scores){const t=new TrialBuilder({trial_id:1,block_id:'block_1',trial_index:0,condition:`b15_00|${f.target}`});run_trial(t,t.condition,{settings:makeSettings(),stimBank:bank});const c=t.build(),state={...c.trial_state};
   const snapshot:TrialSnapshot={trial_id:1,block_id:'block_1',trial_index:0,condition:t.condition,trial_state:state,units:{report:{response:f.response,rt:.25}}};
   for(const finalize of c.finalizers)finalize(snapshot,runtime,{setTrialState:(k,v)=>{state[k]=v},getUnitState:(u,k)=>snapshot.units[u]?.[k]});
   for(const [k,v] of Object.entries(f.result))expect(state[k]).toEqual(v);rows.push(state);
  }
  expect(summarize(rows).conditions[0]).toMatchObject({total:6,valid:4,missing:2,correct:2,accuracy_all:1/3,accuracy_valid:.5});
 });
 it('includes everyimage in staticURLmap and waitsfor200decodes with exactdimensions',async()=>{
  let decoded=0;class TestImage{src='';naturalWidth=512;naturalHeight=512;complete=true;async decode(){decoded++;}}
  vi.stubGlobal('Image',TestImage);try{expect(Object.keys(imageAssets)).toHaveLength(200);const refs=await prepareMaterials();expect(decoded).toBe(200);expect(refs).toHaveLength(200);}finally{vi.unstubAllGlobals();}
 });
 it('fails preparation on decodeerror or incorrectdimensions before taskmount',async()=>{
  class BadImage{src='';naturalWidth=512;naturalHeight=512;async decode(){throw new Error('decodefailure');}}
  vi.stubGlobal('Image',BadImage);try{await expect(prepareMaterials()).rejects.toThrow('decodefailure');}finally{vi.unstubAllGlobals();}
  class WrongImage{src='';naturalWidth=256;naturalHeight=512;async decode(){}}
  vi.stubGlobal('Image',WrongImage);try{await expect(prepareMaterials()).rejects.toThrow('512');}finally{vi.unstubAllGlobals();}
 });
});
