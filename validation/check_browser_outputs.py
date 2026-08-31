"""Validate actual browser-button downloads; never synthesize replacement outputs."""
from pathlib import Path
import csv,hashlib,importlib.util,json,types,yaml
root=Path(__file__).resolve().parents[1]; v=root/'validation'; native=root.parent/'T000134-contour-integration-task'
spec=importlib.util.spec_from_file_location('native134',native/'src/utils.py'); canonical=importlib.util.module_from_spec(spec);spec.loader.exec_module(canonical)
rows=json.loads((v/'browser_reduced.json').read_text()); raw=[json.loads(x) for x in (v/'browser_raw.jsonl').read_text().splitlines()]
with (v/'browser_reduced.csv').open(encoding='utf-8-sig',newline='') as f:csvrows=list(csv.DictReader(f))
cfg=yaml.safe_load((native/'config/config_qa.yaml').read_text(encoding='utf-8'));settings=types.SimpleNamespace(**cfg['task'],subject_id=134)
assert len(rows)==len(csvrows)==10 and len(raw)==62
assert [r['condition'] for r in rows]==canonical.make_schedule(settings)
assert len({(r['bend_deg'],r['target_interval']) for r in rows})==10
assert sum(r['missing_response'] for r in rows)==1 and sum(r['correct'] for r in rows)==8
assert rows[0]['missing_response'] and not rows[1]['correct'] and not rows[1]['missing_response']
phases=['fixation','interval_one','gap','interval_two','report','intertrial'];nominal=[.5,1,1,1,4,.3]
spans=[]
for r,csvr in zip(rows,csvrows):
 assert r['diagnostic'] is True and r['physical_calibration'] is False
 for k,value in canonical.score(r['report_response'],r['report_rt'],r['target_interval']).items():assert r[k]==value,(k,r)
 for k in ['condition','item_id','bend_deg','target_interval','correct','missing_response']:
  expected=str(r[k]).lower() if isinstance(r[k],bool) else str(r[k]);assert csvr[k]==expected,(k,csvr[k],expected)
 rr=[x for x in raw if x['trial_id']==r['trial_id']];assert [x['unit_label'] for x in rr]==phases
 for i,(phase,duration) in enumerate(zip(phases,nominal)):
  assert r[phase+'_duration']==duration and rr[i]['deadline_s']==duration
  assert rr[i]['onset_time_monotonic_s']==r[phase+'_onset_time_monotonic_s']
  if phase in ['interval_one','gap','interval_two']:
   span=rr[i+1]['onset_time_monotonic_s']-rr[i]['onset_time_monotonic_s'];assert 1<=span<1.05,(r['trial_id'],phase,span);spans.append(dict(trial_id=r['trial_id'],phase=phase,next_stage_onset_span_s=span))
 for phase,target in [('interval_one',1),('interval_two',2)]:assert r[phase+'_asset'].endswith('_signal.png')==(r['target_interval']==target)
assert rows[0]['interval_one_response'] is None and rows[0]['interval_one_key_press'] is False
assert 4<=rows[0]['report_close_time']<4.05 and rows[0]['report_timeout_triggered']
assert rows[-1]['session_summary']==canonical.summarize(rows)
dom=json.loads((v/'browser_array_dom.json').read_text());assert len(dom)==20
for observation in dom:
 a=observation['images'][0];b=a['box'];s=observation['stage']
 assert b['width']==b['height']==a['naturalWidth']==a['naturalHeight']==512 and a['complete']
 assert abs(b['x']+256-(s['x']+s['width']/2))<.01 and abs(b['y']+256-(s['y']+s['height']/2))<.01
 assert b['left']>=s['left'] and b['right']<=s['right'] and b['top']>=s['top'] and b['bottom']<=s['bottom']
assert json.loads((v/'browser_console.json').read_text())==[]
receipts=json.loads((v/'download_receipts.json').read_text())
for receipt in receipts:
 b=Path(receipt['target']).read_bytes();assert len(b)==receipt['bytes'] and hashlib.sha256(b).hexdigest()==receipt['sha256']
summary=dict(status='PASS',provenance='Real production-preview diagnostic using genuine Browser/CUA keypresses and actual Download buttons; synthetic subject134, not human data',logical_trials=10,raw_stages=62,complete_factor_cells=10,correct=8,wrong=1,missing=1,phase_spans=spans,first_trial_interval_s=[x['next_stage_onset_span_s'] for x in spans if x['trial_id']==1],omission_close_s=rows[0]['report_close_time'],summary=rows[-1]['session_summary'],dom_images=20,array_dimensions_css_px=[512,512],console_warnings_errors=0,preload_evidence='Fresh task134 URL and Start reached only after await Promise.all of all200 Image.decode calls and intrinsic512² validation; all decoded references retained and checked at buildTrials. No per-image decode timestamp instrumented. Separate200 productionHTTP SHA check.',limitations=['Public100 research plan tested via real recorder fixture, not100trial browser completion','Software timer/onset spans are not physical refresh/photodiode timing','Uncalibrated pixel-based task; no human pilot, norms, eye tracking or threshold estimate'])
(v/'browser_data_checks.json').write_text(json.dumps(summary,indent=2))
print(json.dumps({k:value for k,value in summary.items() if k not in ['phase_spans','summary']},indent=2))
