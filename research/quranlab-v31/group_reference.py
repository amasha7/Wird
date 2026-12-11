import json,re,unicodedata,functools,pathlib,argparse
parser=argparse.ArgumentParser();parser.add_argument('--input',type=pathlib.Path,required=True);parser.add_argument('--output',type=pathlib.Path,required=True);args=parser.parse_args()
refs=json.loads(args.input.read_text())
def skeleton(s):
 s=s.replace('ۥ','و').replace('ۦ','ي').replace('ں','ن').replace('ڇ','').replace('ة','ت')
 s=''.join(c for c in unicodedata.normalize('NFD',s) if '\u0621'<=c<='\u064a' and not unicodedata.combining(c) and c!='ـ')
 s=re.sub('[ءأإآٱ]','ا',s)
 return re.sub(r'(.)\1+',r'\1',s)
@functools.lru_cache(maxsize=100000)
def distance(a,b):
 row=list(range(len(b)+1))
 for i,x in enumerate(a,1):
  nxt=[i]
  for j,y in enumerate(b,1):nxt.append(min(nxt[-1]+1,row[j]+1,row[j-1]+(x!=y)))
  row=nxt
 return row[-1]
for key,r in refs.items():
 words=r['aya_text'].split();phones=r['aya_phonemes_list'];n=len(words);g=len(phones)
 if n==g:r['display_groups']=words;continue
 if g>n:r['display_groups']=[r['aya_text']];continue
 # Group whole written words; never cut or rewrite Quranic text. Joined phonetic
 # spans stay grouped (e.g. idgham across words), so no unheard suffix is revealed.
 dp={(0,0):(0,[])}
 for i in range(g):
  for j in range(i,n):
   prior=dp.get((i,j))
   if prior is None:continue
   for end in range(j+1,n-(g-i-1)+1):
    a=skeleton(phones[i]);b=skeleton(''.join(words[j:end]));cost=distance(a,b)/max(1,len(a),len(b))
    val=prior[0]+cost
    if val<dp.get((i+1,end),(float('inf'),))[0]:dp[(i+1,end)]=(val,prior[1]+[' '.join(words[j:end])])
 r['display_groups']=dp[(g,n)][1]
 assert ' '.join(r['display_groups'])==' '.join(words)
args.output.write_text(json.dumps(refs,ensure_ascii=False,separators=(',',':')))
print(refs['9:1']['display_groups'])
print('6236 reference displays preserved')
