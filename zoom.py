from PIL import Image
im = Image.open('/downloads/cloud-browser-20261213-235821.png')
box = (1175, 580, 1268, 706)
c = im.crop(box)
c = c.resize((c.width * 5, c.height * 5), Image.LANCZOS)
c.save('/downloads/av3d_zoom.png')
print(c.size)
