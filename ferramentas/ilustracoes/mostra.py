import sys;from PIL import Image
o,n=sys.argv[1],int(sys.argv[2]);ims=[Image.open(f'/tmp/f/{s}/{i}.png') for i in sys.argv[3].split() for s in('masculino','feminino')]
w,h=ims[0].size;S=Image.new('RGB',(w*n,h*-(-len(ims)//n)))
for k,a in enumerate(ims): S.paste(a,(k%n*w,k//n*h))
S.save(o)
