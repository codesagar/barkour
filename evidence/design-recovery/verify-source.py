from pathlib import Path
import hashlib,json,re,subprocess,urllib.request,datetime
root=Path(__file__).resolve().parents[2]
files=[root/'index.html',*sorted((root/'js').glob('*.js')),root/'css/style.css']
hashof=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report={'timestamp':datetime.datetime.now(datetime.timezone.utc).isoformat(),'hashes':{str(p.relative_to(root)):hashof(p) for p in files}}
report['syntax']=[]
for p in files:
 if p.suffix=='.js':
  r=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
  report['syntax'].append({'file':str(p.relative_to(root)),'ok':r.returncode==0,'error':r.stderr})
report['assetVersions']=[{'file':f,'declared':v,'actual':hashof(root/f)[:12],'matches':v==hashof(root/f)[:12]} for f,v in re.findall(r'(?:src|href)="([^"?]+)\?v=([a-f0-9]+)"',(root/'index.html').read_text())]
report['servedFiles']=[]
for p in files:
 rel=str(p.relative_to(root))
 with urllib.request.urlopen('http://127.0.0.1:8013/'+rel) as r: actual=hashlib.sha256(r.read()).hexdigest()
 report['servedFiles'].append({'file':rel,'matches':actual==hashof(p)})
(root/'evidence/design-recovery/final-source.json').write_text(json.dumps(report,indent=2)+'\n')
assert all(x['ok'] for x in report['syntax'])
assert all(x['matches'] for x in report['assetVersions']+report['servedFiles'])
print(f"{len(report['syntax'])} syntax checks; {len(report['assetVersions'])} asset URLs; {len(report['servedFiles'])} served hashes match")
