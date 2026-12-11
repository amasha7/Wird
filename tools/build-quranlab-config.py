"""Emit the origin-bound public web client key from git-ignored configuration.

The key comes from the QURANLAB_KEY environment variable when it is set (the deploy
workflow passes the GitHub secret of that name), else from .local-quranlab/<kind>-key.
A web key is public by design and works only from the origins listed for it.
"""
import json,os,re,sys
from pathlib import Path
kind=sys.argv[1] if len(sys.argv)>1 else 'production'
if kind not in ('production','development'):raise SystemExit('Invalid environment')
key=(os.environ.get('QURANLAB_KEY') or '').strip()
if not key:
    local=Path('.local-quranlab/'+kind+'-key')
    if not local.is_file():raise SystemExit('Set QURANLAB_KEY or add '+str(local))
    key=local.read_text().strip()
if not re.fullmatch(r'qlk_v1_[A-Za-z0-9_-]+',key):raise SystemExit('Invalid client key format')
Path('dist/wird-assets/quranlab-config.js').write_text('window.WIRD_QURANLAB_KEY='+json.dumps(key)+';\n')
print('Configured origin-bound Quran Lab web client for '+kind)
