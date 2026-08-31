import {run} from '../H000134-contour-integration-task/main';
// Unpublished verification harness; public runner always uses the default 100-trial research entry.
const root=document.querySelector<HTMLElement>('#app')!;
void run(root,new URLSearchParams(location.search).get('mode')!=='research').catch(error=>console.error(error));
