import io, glob, re

NEW_LABEL = u'\u0645\u0639\u0627\u0643'  # "ma'ak"

pat = re.compile(r'<div class="avatar" id="avatar" aria-hidden="true">(.*?)</div>\s*(?=\n)', re.S)

n = 0
for f in glob.glob('/downloads/site/*.html'):
    s = io.open(f, encoding='utf-8').read()
    m = pat.search(s)
    if not m:
        print('no match', f)
        continue
    inner = m.group(1)
    svg = re.search(r'<svg.*?</svg>', inner, re.S)
    if not svg:
        print('no svg', f)
        continue
    svg_html = svg.group(0)
    svg_html = svg_html.replace('<svg ', '<svg class="av-fallback" ', 1)
    block = ('<div class="avatar" id="avatar" aria-hidden="true">\n'
             '  <canvas class="av3d" id="av3d" width="240" height="360"></canvas>\n'
             '  ' + svg_html + '\n'
             '  <span class="av-label">' + NEW_LABEL + '</span>\n'
             '</div>')
    s = s[:m.start()] + block + s[m.end():]
    io.open(f, 'w', encoding='utf-8').write(s)
    n += 1
print('patched', n)
