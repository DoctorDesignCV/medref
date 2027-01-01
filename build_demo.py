import re, json, shutil, os
src = open('index.html', encoding='utf-8').read()
d = src
# brand
d = d.replace('د أحمد التركي', 'ميد ريف').replace('أحمد التركي', 'ميد ريف')
# version + cache
d = re.sub(r"const APP_V='[^']*';", "const APP_V='2026-12-31.1';", d, 1)
d = re.sub(r"medref-v\d+", "medref-demo-v1", d)
# own storage namespace so the demo never touches his real data
d = d.replace("const KEY='medref_v1',THK='medref_theme',BKEY='medref_v1_bak';", "const KEY='medref_demo_v1',THK='medref_demo_theme',BKEY='medref_demo_bak';")
d = d.replace("const KEY='medref_v1',THK='medref_theme';", "const KEY='medref_demo_v1',THK='medref_demo_theme';")
d = d.replace("localStorage.getItem('medref_seed_ver')", "localStorage.getItem('medref_demo_seed_ver')")
d = d.replace("localStorage.setItem('medref_seed_ver',sv)", "localStorage.setItem('medref_demo_seed_ver',sv)")
d = d.replace("localStorage.getItem(\"medref_theme\")", "localStorage.getItem(\"medref_demo_theme\")")
d = d.replace("localStorage.getItem('medref_snd')", "localStorage.getItem('medref_demo_snd')")
d = d.replace("localStorage.setItem('medref_snd'", "localStorage.setItem('medref_demo_snd'")

# demo is for showing, not for use: never restore or persist anything
d = d.replace("try{const r=localStorage.getItem(KEY);if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}",
              "/* demo build: no saved state is restored */")
old_save = "const save=()=>{try{const js=JSON.stringify(S);localStorage.setItem(KEY,js);if(_recs(S)>0)localStorage.setItem(BKEY,js)}catch(e){toast('تعذر الحفظ على الجهاز')}DATA++;bkSync()};"
new_save = "const save=()=>{DATA++;try{toast('نسخة عرض — التعديل مش بيتحفظ')}catch(e){}};"
assert old_save in d
d = d.replace(old_save, new_save)


# no real territory names in the demo header
d = d.replace('<div class="hpills"><span>كفر الشيخ</span><span>الحامول</span><span>بلطيم</span><span>بيلا</span></div>',
              '<div class="hpills"><span>المركز</span><span>غرب المدينة</span><span>الشمال</span><span>الشرق</span></div>')


d = d.replace("'كفر الشيخ سنتر'", "'المركز'")
d = d.replace("12 دكتور كفر الشيخ سنتر", "12 دكتور من الباندل")

os.makedirs('demo', exist_ok=True)
open('demo/index.html', 'w', encoding='utf-8').write(d)
# sw + version
sw = open('sw.js', encoding='utf-8').read()
sw = re.sub(r"const V='[^']*',C='[^']*';", "const V='2026-12-31.1',C='medref-demo-v1';", sw)
open('demo/sw.js', 'w', encoding='utf-8').write(sw)
json.dump({"v": "2026-12-31.1", "cache": "medref-demo-v1"}, open('demo/version.json', 'w'))
for f in ['manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']:
    if os.path.exists(f) and not os.path.exists('demo/'+f): shutil.copy(f, 'demo/'+f)
print('demo rebuilt', len(d))
