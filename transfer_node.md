# Canonical-to-web alignment

Canonical: T000134-contour-integration-task. Derived: H000134-contour-integration-task. Full public protocol is identical100trials in2blocks; no shortened public preview. Source-only task, using actual origin/main runtime91d0537ornewer.

The public `run(root)` entry defaults to the 100-trial research YAML. The explicit query parameter `diagnostic=1` selects the ten-trial QA configuration. Demo details have their own run-mode label in either case. The unshipped browser-validation harness explicitly calls `run(root,true)` with byte-identical canonical `config/config_qa.yaml`: ten trials spanning all five bends and both target intervals, unchanged phase timing. Browser acceptance covers this diagnostic session, not a completed 100-trial browser run. All 100 research trials, 603 stages including instruction/break/goodbye, two 50-trial blocks and omission denominators are separately exercised through the real ExecutionRecorder using clearly synthetic stage fixtures (`validation/full_research_recorder.json`).

| Contract | Native | Web |
|---|---|---|
| Materials | 100pairs /200512²PNGs | Byte-identical PNGs and manifest |
| Factors | 5bend×2targetinterval,10trials/cell | Same |
| Seed | Pythonrandom.Random(overall_seed+numericID) | PublicPythonRandom; exactoracle equality for101/134/999andbalance99IDs |
| Scheduling | BlockUnit sequential preplanned scalarlabels | BlockUnit publicfunc returns sameimmutablepreplan becausewebAPIhasnosequentiallabelargument |
| Trial identity | next_trial_id | next_trial_id |
| Phase order | fixation,array1,gap,array2,report,intertrial | Same |
| Nominal seconds | .5,1,1,1,≤4,.3 | Same |
| Keys | F/J; spaceinstructions/rest | Same |
| Correctness | selectedinterval equals target; omissionfalse | Same |
| Denominators | total/valid/missing/correct retained | Same; no omission dropping |
| Response RT | report-onset software clock | Same analysis meaning; browser monotonicsoftwareclock |
| Presentation | 1280×800window; centered512²physicalpixels | viewport; centered512CSSpixels, browserDPR/zoomuncontrolled |
| Timing limit | framebudget close3.94878–4.05132s for nominal4s in validation | browser timers; nominal parameter parity is not measured/hardwaredeadline equivalence |
| Exports | CSVlogicalrows plus phasecolumns | reducedJSON/CSVlogicalrows and rawJSONLphaseevents |

Task-facing config is byte-identical. Browser-only preparation maps everyimage through literalnewURLfor Vite packaging, decodesall200andverifies512²beforemountingStart, and holdsdecodedimages in runclosure. Failure preventsstart. This usesstandardImage.decode andbrowsercache, not customtiming orprivateframework APIs. Browser validation must check cold productionURLs andactualdisplay; preloading doesnot provephysicalonset.

No task-local frontend shell, node_modules, dist or Viteappconfig. validation/vitest.config.mjs only points tests to the shared runtime with externalcache; validation/tsconfig.json includes main,alltasksourceandallownedTypeScripttests. Rerun from psyflow-web-task134:

```text
node node_modules/vitest/vitest.mjs run --config ../H000134-contour-integration-task/validation/vitest.config.mjs
node node_modules/typescript/bin/tsc --project ../H000134-contour-integration-task/validation/tsconfig.json
npm run build
```

For the diagnostic production preview, copy the archived `validation/harness134.html`, `harness134.ts` and `vite134.config.ts` to a fresh sibling `psyflow-web-task134` checkout, then run `node node_modules/vite/bin/vite.js build --config vite134.config.ts` and `node node_modules/vite/bin/vite.js preview --config vite134.config.ts --port 4194 --strictPort`. This harness is validation material, not a shipped task frontend. `python validation/check_production_assets.py` checks all 200 actual HTTP PNG responses against canonical bytes. No timing or material size is scaled.

The notifyworkflowdispatches html-task-updated toTaskBeacon/psyflow-web. It requires TASKBEACON_ORG_DISPATCH_TOKEN. A fine-grained PAT needs access toTaskBeacon/psyflow-web and Contents:Readandwrite; Actions:writealone is insufficient. Organizationapproval may be required. Repo push is not proof of live deployment; verifyworkflow andsharedrunner afterwards.
