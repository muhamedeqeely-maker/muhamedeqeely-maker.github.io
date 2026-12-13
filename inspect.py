import io
s = io.open('/downloads/site/index.html', encoding='utf-8').read()
i = s.find('class="avatar"')
print(repr(s[max(0, i - 40):i + 160]))
print('TAIL')
print(repr(s[-320:]))
