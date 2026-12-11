"""Emit the origin-bound public web client key from ignored local configuration."""
import json,re,sys
from pathlib import Path
kind=sys.argv[1] if len(sys.argv)>1 else 'production'
if kind not in ('production','development'):raise SystemExit('Invalid environment')
key=Path('.local-quranlab/'+kind+'-key').read_text().strip()
if not re.fullmatch(r'qlk_v1_[A-Za-z0-9_-]+',key):raise SystemExit('Invalid client key format')
Path('dist/wird-assets/quranlab-config.js').write_text('window.WIRD_QURANLAB_KEY='+json.dumps(key)+';\n')
print('Configured origin-bound Quran Lab web client for '+kind)
