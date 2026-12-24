import sys,json,re,urllib.request
u=sys.argv[1]
pat=re.compile(r'\b(elevator|hands?|skyscraper|apartment|crane|construction|bank building|national bank|cash register|adding machine|calculat\w+|coin bank|piggy|stopwatch|push ?button|control panel|doorman|suit|overcoat|jacket|dress|receipt|scaffold\w*|steelworker\w*|high-rise|tower|keys?|ladder|telephone|money ?bag|coin changer|safe|vault|megaphone|scissors|hard hat|briefcase|handbag|umbrella|clock|measuring tape|ruler)\b',re.I)
try: d=urllib.request.urlopen(u,timeout=60).read().decode('utf8','replace')
except Exception as e: print('ERR',u,e,file=sys.stderr); sys.exit()
for l in d.splitlines():
    try: j=json.loads(l)
    except Exception: continue
    t=j.get('title','')
    if not pat.search(t): continue
    m=((j.get('content',{}).get('descriptiveNonRepeating',{}) or {}).get('online_media') or {}).get('media') or []
    ids=[x.get('idsId') for x in m if (x.get('usage') or {}).get('access')=='CC0' and x.get('idsId')]
    if ids: print(json.dumps([t[:110],j.get('unitCode'),ids[:4],str((j['content'].get('indexedStructured') or {}).get('date',''))[:30]]))
