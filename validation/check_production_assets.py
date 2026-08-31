"""Read actual preview HTTP PNG responses and independently compare canonical bytes."""
from pathlib import Path
import hashlib,json,urllib.request
workspace=Path(__file__).resolve().parents[2]
task=workspace/'T000134-contour-integration-task'
dist=workspace/'psyflow-web-task134/dist134/assets'
manifest=json.loads((task/'assets/manifest.json').read_text())
rows=[]
for pair in manifest['pairs']:
 for kind in ['signal','null']:
  original=(task/pair[kind+'_file']).read_bytes()
  files=list(dist.glob(pair['item_id']+'_'+kind+'-*.png'))
  assert len(files)==1,(pair['item_id'],kind,files)
  url='http://127.0.0.1:4194/assets/'+files[0].name
  with urllib.request.urlopen(url) as response:
   blob=response.read();ctype=response.headers.get_content_type();status=response.status
  sha=hashlib.sha256(blob).hexdigest()
  assert status==200 and ctype=='image/png' and blob==original and sha==pair[kind+'_sha256']
  rows.append(dict(url=url,status=status,content_type=ctype,bytes=len(blob),sha256=sha,canonical_file=pair[kind+'_file']))
out=dict(status='PASS',count=len(rows),method='Actual production preview HTTP requests; not browser-cache evidence',assets=rows)
Path(__file__).with_name('production_assets.json').write_text(json.dumps(out,indent=2))
print('PASS:200 actual production PNG responses match canonical SHA256')
