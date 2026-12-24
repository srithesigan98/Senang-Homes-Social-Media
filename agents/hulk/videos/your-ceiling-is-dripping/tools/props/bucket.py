import cv2,numpy as np,onnxruntime as ort
S='/tmp/claude-0/s/381381857070/scratchpad/hd/'
s=ort.InferenceSession(S+'m/isnet-general-use.onnx');n=s.get_inputs()[0].name
for f,o in(('NMAH-AHB2006q05876','bk'),('NMAH-AHB2014q063048-000001','pail')):
    im=cv2.imread(S+f'src/{f}.jpg');k=1500/max(im.shape[:2]);im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    if o=='pail': im=im[:int(im.shape[0]*.87)]
    x=cv2.resize(im[...,::-1],(1024,1024)).astype(np.float32)/255-.5;a=s.run(None,{n:x.transpose(2,0,1)[None]})[0][0,0];a=(a-a.min())/(a.max()-a.min());a=cv2.resize(a,(im.shape[1],im.shape[0]))
    a=np.clip((a-.3)/.4,0,1);ys,xs=np.where(a>.1);cv2.imwrite(S+o+'.png',np.dstack([im,(a*255).astype(np.uint8)])[ys.min():ys.max(),xs.min():xs.max()]);print(o,a.shape,ys.min(),ys.max(),xs.min(),xs.max())
