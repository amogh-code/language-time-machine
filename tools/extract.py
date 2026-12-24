# Step 1. Pulls ancestor pairs out of an etymology table made from Wiktionary: python3 -I tools/extract.py FOLDER
import csv,collections,json,sys
D=sys.argv[1].rstrip('/')+'/'
T={'French','Spanish','Italian','Portuguese','Romanian','English','Hindi','Greek','Kannada'}
S={'French':{'Latin','Vulgar Latin'},'Spanish':{'Latin','Vulgar Latin'},'Italian':{'Latin','Vulgar Latin'},'Portuguese':{'Latin','Vulgar Latin'},'Romanian':{'Latin','Vulgar Latin'},'English':{'Old English'},'Hindi':{'Sanskrit'},'Greek':{'Ancient Greek'},'Kannada':{'Old Kannada','Sanskrit','Proto-Dravidian','Middle Kannada'}}
R={'inherited_from','borrowed_from','learned_borrowing_from','semi_learned_borrowing_from','orthographic_borrowing_from','unadapted_borrowing_from'}
out=collections.defaultdict(set)
langs=collections.Counter()
for r in csv.DictReader(open(D+'etymology.csv')):
    if r['lang'] in T and r['reltype'] in R:
        if r['lang']=='Kannada': langs[r['reltype'],r['related_lang']]+=1
        if r['related_lang'] in S[r['lang']]:
            out[r['lang']].add((r['term'],r['related_term'],r['related_lang'],r['reltype']))
for l,v in out.items():
    c=collections.Counter((x[3],x[2]) for x in v); print(l,len(v),c.most_common(6))
    inh=[x for x in sorted(v) if x[3]=='inherited_from']; print(inh[100:1400:130])
print(langs.most_common(12))
json.dump({k:sorted(v) for k,v in out.items()},open('rel.json','w'),ensure_ascii=False)
