from PIL import Image
im = Image.open('/downloads/cloud-browser-20261214-000037.png')
box = (1170, 575, 1272, 712)
c = im.crop(box)
c = c.resize((c.width * 5, c.height * 5), Image.LANCZOS)
c.save('/downloads/av3d_zoom2.png')
print(c.size)
