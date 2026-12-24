import os,json,time,urllib.request
token=os.environ["BOT_TOKEN"]; offset=0
def api(m,b):
    req=urllib.request.Request(f"https://api.telegram.org/bot{token}/{m}",data=json.dumps(b).encode(),headers={"content-type":"application/json"})
    return json.load(urllib.request.urlopen(req,timeout=35))
print("[python-telegram] starting",flush=True)
while True:
    try:
        for u in api("getUpdates",{"offset":offset,"timeout":25}).get("result",[]):
            offset=u["update_id"]+1; m=u.get("message") or {}
            if m.get("text"): api("sendMessage",{"chat_id":m["chat"]["id"],"text":"pong 🏓" if m["text"].startswith("/ping") else "You said: "+m["text"]})
    except Exception as e:
        print("[python-telegram]",e,flush=True); time.sleep(3)
