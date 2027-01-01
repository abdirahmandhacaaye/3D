# Extrait les fichiers de code d'un SKILL.md (titres #### `chemin` suivis d'un bloc ```)
import re, sys, os
src, dst = sys.argv[1], sys.argv[2]
s = open(src).read()
n = 0
for m in re.finditer(r"^#### `([^`]+)`\s*\n```[a-z]*\n(.*?)\n```", s, re.M | re.S):
    p = os.path.join(dst, m.group(1)); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w').write(m.group(2) + '\n'); n += 1; print(m.group(1))
print(n, 'fichiers')
