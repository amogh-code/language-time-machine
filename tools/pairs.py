import json,re,hashlib,unicodedata,os,collections
D=os.path.expanduser('~/data/wikipron/data/scrape/tsv/')
rel=json.load(open('rel.json'))
def load(*fs):
    d=collections.defaultdict(list)
    for f in fs:
        for line in open(D+f,encoding='utf8'):
            w,p=line.rstrip('\n').split('\t')
            if p not in d[w] and len(d[w])<4: d[w].append(p)
    return d
P={'French':load('fra_latn_broad.tsv'),'Spanish':load('spa_latn_ca_broad.tsv'),'Italian':load('ita_latn_broad.tsv'),
'Portuguese':load('por_latn_bz_broad.tsv'),'Romanian':load('ron_latn_broad.tsv'),'English':load('eng_latn_us_broad.tsv'),
'Hindi':load('hin_deva_broad.tsv'),'Greek':load('ell_grek_broad.tsv'),'Kannada':load('kan_knda_broad.tsv')}
def nfc(s): return unicodedata.normalize('NFC',s)
def strip(s): return ''.join(c for c in unicodedata.normalize('NFD',s) if not unicodedata.combining(c))
def lat(w,mod,lang):
    """cited Latin form -> the case form Romance words descend from; None if it cannot be known mechanically"""
    if w.startswith('*') or w.startswith('-') or ' ' in w or w!=w.lower(): return None
    w=w.replace('j','i') if False else w
    m=strip(mod)
    if re.search(r'(am|um|em|im)$',w): return w
    if re.search(r'(āre|ēre|ere|īre)$',w): return w
    inf={'Spanish':'ar$','Portuguese':'ar$','French':'er$','Italian':'are$','Romanian':'a$'}[lang]
    if w.endswith('ō'):
        if re.search(inf,m) and not w.endswith('eō'): return w[:-1]+'āre'
        if re.search(r'(ti|si|gi|ni|li)ō$',w): return w+'nem'
        return None
    if w.endswith('us') : return w[:-1]+'m'
    if w.endswith('a'): return w+'m'
    if w.endswith('tās'): return w[:-1]+'tem'
    if w.endswith('tūs'): return w[:-1]+'tem'
    if w.endswith('or') and len(w)>4: return w[:-2]+'ōrem'
    if re.search(r'[ae]ns$',w): return w[:-3]+{'a':'ant','e':'ent'}[w[-3]]+'em'
    if w.endswith('is') : return w[:-2]+'em'
    if w.endswith('e'): return w
    return None
out={}
seen=set()
for lang,rows in rel.items():
    best={}
    for mod,src,sl,rt in rows:
        if ' ' in mod or '-' in mod or mod!=mod.lower(): continue
        pr=P[lang].get(mod)
        if not pr: continue
        src=nfc(src)
        if lang in('French','Spanish','Italian','Portuguese','Romanian'):
            s=lat(src,mod,lang)
            if not s: continue
        else:
            s=src
            if s.startswith('*') or s.startswith('-') or ' ' in s or '-' in s: continue
            if lang=='Greek': s=nfc(''.join(c for c in unicodedata.normalize('NFD',s) if c not in '\u0306'))
        kind='i' if rt=='inherited_from' else 'b'
        if len(pr[0].split())>len(strip(s))+ (0 if lang!='Hindi' else 0) and lang!='Hindi': continue
        key=mod
        cur=best.setdefault(key,{'i':[],'b':[]})
        if s not in cur[kind]: cur[kind].append(s)
    lst=[]
    for mod,c in best.items():
        kind='i' if c['i'] else 'b'
        srcs=c[kind]
        if len(srcs)>1:   # keep the citation closest to an accusative/infinitive already given; otherwise first
            srcs=sorted(srcs,key=lambda s:(not s.endswith(('m','re')),len(s)))
        s=srcs[0]
        h=int(hashlib.md5(strip(s).encode()).hexdigest(),16)%2
        lst.append([mod,s,P[lang][mod][:3],kind,h])
    out[lang]=lst
    c=collections.Counter((x[3],x[4]) for x in lst); print(lang,len(lst),dict(c)); 
    print([x[:3] for x in lst if x[3]=='i' and x[4]==0][20:26])
json.dump(out,open('pairs.json','w'),ensure_ascii=False)
