import re
s = open('/tmp/medref/index.html', encoding='utf-8').read()
m = re.findall(r'<script>(.*?)</script>', s, re.S)
open('/tmp/chk.js', 'w', encoding='utf-8').write(m[-1])
print('scripts', len(m), 'bytes', len(s.encode()))
