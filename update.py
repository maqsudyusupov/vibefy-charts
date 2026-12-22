# Apple Music "most played" chartini data.js ga yozadi
import json, time, urllib.request
COUNTRIES='us gb uz ru kz tr de fr it es pl ua ca mx br ar kr jp in id ae sa eg au za'.split()
def get(u):
    req=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
    with urllib.request.urlopen(req,timeout=30) as r: return json.load(r)
data={}
for c in COUNTRIES:
    try:
        rows=get(f'https://rss.marketingtools.apple.com/api/v2/{c}/music/most-played/100/songs.json')['feed']['results']
        extra={}
        try:
            ids=','.join(x['id'] for x in rows)
            extra={str(x.get('trackId')):x for x in get(f'https://itunes.apple.com/lookup?id={ids}&country={c}')['results']}
        except Exception as e: print(c,'preview yo‘q:',e)
        data[c]=[{'id':x['id'],'title':x['name'],'artist':x['artistName'],
          'art':x.get('artworkUrl100','').replace('100x100','600x600'),
          'genre':(x.get('genres') or [{}])[0].get('name',''),'date':x.get('releaseDate',''),
          'album':extra.get(x['id'],{}).get('collectionName',''),'preview':extra.get(x['id'],{}).get('previewUrl','')} for x in rows]
        print(c,len(rows))
    except Exception as e: print(c,'xato:',e)
    time.sleep(3)
if data:
    open('data.js','w',encoding='utf-8').write('window.CHARTS='+json.dumps(data,ensure_ascii=False)+';')
else: raise SystemExit('Hech narsa yuklanmadi, data.js o‘zgarmadi')
