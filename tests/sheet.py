import sys, glob
from PIL import Image
def sheet(paths, out, cols=5, w=390, h=844):
    rows=(len(paths)+cols-1)//cols
    s=Image.new('RGB',(cols*(w+8),rows*(h+8)),'white')
    for i,p in enumerate(paths):
        im=Image.open(p).resize((w,h)); s.paste(im,((i%cols)*(w+8),(i//cols)*(h+8)))
    s.save(out)
if __name__=='__main__':
    sheet(sys.argv[2:], sys.argv[1])
