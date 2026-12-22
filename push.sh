cd /tmp/medref || exit 1
git add index.html sw.js manifest.webmanifest
git -c core.pager=cat commit -q -m "Products list: price under the name so 320px stays clean; slightly lighter dark cards; cache v8"
TOKEN=$(python3 -c 'import json;print(json.load(open("/tmp/tok.json"))["access_token"])')
git push -q "https://x-access-token:${TOKEN}@github.com/DoctorDesignCV/medref.git" main
echo "push exit $?"
git log --oneline -1
