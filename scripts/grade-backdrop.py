"""Rebuild the local studio plate from Poly Haven's Forest Slope tonemapped JPG.
Usage: python scripts/grade-backdrop.py /path/to/forest_slope.jpg (Pillow, NumPy).
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
im=Image.open(sys.argv[1]).convert('RGB')
im.resize((384,192),Image.Resampling.LANCZOS).save('public/art/woodland-light.jpg',quality=84)
frame=im.crop((5070,1050,7720,2640)).resize((1920,1152)).filter(ImageFilter.GaussianBlur(12))
rgb=np.asarray(frame)/255
lum=rgb@np.array([.30,.59,.11])
y,x=np.mgrid[0:1152,0:1920]/np.array([1152,1920])[:,None,None]
glow=np.exp(-((x-.71)/.37)**2-((y-.33)/.59)**2)
w=.25+.75*glow
color=np.array([12,23,21])+lum[:,:,None]**1.5*np.array([64,63,38])*w[:,:,None]
color+=glow[:,:,None]*np.array([12,13,6])
color+=np.random.default_rng(42).normal(0,.95,(1152,1920,1))
Image.fromarray(np.uint8(np.clip(color,0,255))).save('public/art/woodland.webp',quality=88)
