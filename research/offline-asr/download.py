"""Download public benchmark assets outside the source tree; verify byte hashes."""
import argparse,json,pathlib,hashlib,urllib.request,shutil
p=argparse.ArgumentParser();p.add_argument('--data',type=pathlib.Path,required=True);args=p.parse_args();root=args.data.resolve();source=pathlib.Path(__file__).resolve().parent
checkout=source.parents[1]
if checkout==root or checkout in root.parents:raise SystemExit('Choose a data folder outside the source checkout.')
root.mkdir(parents=True,exist_ok=True)
for entry in json.loads((source/'fixtures.json').read_text()):
 target=root/entry['file']
 if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest()==entry['sha256']:continue
 partial=target.with_suffix(target.suffix+'.part');print('Downloading',entry['file'],flush=True)
 with urllib.request.urlopen(entry['url'],timeout=120) as response,partial.open('wb') as output:shutil.copyfileobj(response,output)
 if partial.stat().st_size!=entry['bytes'] or hashlib.sha256(partial.read_bytes()).hexdigest()!=entry['sha256']:raise SystemExit('Asset integrity check failed: '+entry['file'])
 partial.rename(target)
shutil.copyfile(source/'references.json',root/'references.json')
