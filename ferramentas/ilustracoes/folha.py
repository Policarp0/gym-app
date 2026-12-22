import sys,render as R,scene,meta
from PIL import Image,ImageDraw
a,n,res=map(int,sys.argv[1:4]);ids=list(meta.M)[a::n] if len(sys.argv)<5 else sys.argv[4].split()[a::n]
R.init(res,6)
for i in ids:
    c,w=R.prepara(i)
    if w: print(i,sorted(set(w)))
    im=Image.new('RGB',(res*2,res),'#161618')
    for k,t in enumerate((0,1)): R.quadro(i,t,c);scene.render(f'/tmp/p/f{a}.png');q=Image.open(f'/tmp/p/f{a}.png');im.paste(q,(k*res,0),q)
    ImageDraw.Draw(im).text((4,3),i,'white');im.save(f'/tmp/f/{i}.png')
