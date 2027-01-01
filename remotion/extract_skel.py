# Extrait les exemples (blocs dont la 1re ligne est "// src/xxx.tsx" ou "// scenes/xxx.tsx")
import re, sys, os
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
for m in re.finditer(r"```[a-z]*\n(//\s*(?:src/)?([\w/.-]+\.tsx?)[^\n]*\n.*?)\n```", s, re.S):
    rel = m.group(2)
    p = os.path.join(dst, rel)
    if os.path.exists(p) and 'kit/' in rel: continue
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w').write(m.group(1) + '\n'); print(' ', rel)
