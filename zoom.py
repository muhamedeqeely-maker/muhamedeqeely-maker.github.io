from PIL import Image
im = Image.open('/downloads/cloud-browser-20261214-000259.png')
box = (1172, 578, 1270, 710)
c = im.crop(box)
c.resize((c.width * 5, c.height * 5), Image.LANCZOS).save('/downloads/av3d_zoom3.png')
print('ok')
