# proto8 の画面から、proto9 でもそのまま使う部品を抜き出す
import re, sys
src = open('/mnt/user-data/outputs/dm/proto8/ui8.html').read()
def block(name):
    m = re.search(r'\n(function %s\(|const %s = |let %s = )' % (name, name, name), src)
    assert m, name
    i = m.start() + 1
    if src[i:].startswith('function'):
        j = src.index('{', i); d = 0; k = j
        while True:
            c = src[k]
            if c == '{': d += 1
            elif c == '}':
                d -= 1
                if d == 0: break
            k += 1
        return src[i:k + 1] + '\n'
    return src[i:src.index('\n', i)] + '\n'
names = ['heroTier', 'lordTier', 'moodWhy', 'heroId', 'rk', 'roleTag', 'toast', 'monCard', 'speciesCard', 'dexModal', 'MX', 'mixSelModal',
         'evoStage', 'eggStage', 'nextStage', 'flash', 'bookModal', 'rebirthModal', 'propImg', 'rimg', 'tutEls', 'tutFrame', 'tutNext', 'PX']
out = '// ---- proto8 から引き継いだ部品 ----\n' + ''.join(block(n) for n in names)
css = src[src.index('<style>') + 7: src.index('</style>')]
open('src/parts8.js', 'w').write(out); open('src/base8.css', 'w').write(css)
print(len(out), len(css))
