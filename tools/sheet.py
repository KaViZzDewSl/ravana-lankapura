import sys; from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[]
for f in sys.argv[4:]:
    i=Image.open(f); 
    if i.mode=='RGBA': b=Image.new('RGB',i.size,(110,120,140)); b.paste(i,mask=i.split()[3]); i=b
    i=i.convert('RGB'); i=i.resize((w,max(1,round(i.height*w/i.width)))); I.append(i)
h=max(i.height for i in I); r=-(-len(I)//cols); S=Image.new('RGB',(cols*w,r*h))
for k,i in enumerate(I): S.paste(i,(k%cols*w,k//cols*h))
S.save(out,quality=88)
