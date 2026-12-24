import cv2,numpy as np,onnxruntime as ort,sys
from concurrent.futures import ThreadPoolExecutor
S='/tmp/claude-0/s/381381857070/scratchpad/hd/'
im=cv2.imread(S+'daisy.png');K=1.5
X=[(47,360),(365,682),(688,1005),(1011,1327),(1333,1647)];Y=[[46,280],[312,540],[568,802],[834,1070]];TOP=[[50,46,40,36,32],[316,312,304,300,297],[574,572,566,562,558],[840,836,832,828,826]];BOT=[[277,272,268,264,260],[538,534,530,526,522],[804,800,797,794,792],[1070,1066,1062,1058,1054]]
o=ort.SessionOptions();o.intra_op_num_threads=4
s=ort.InferenceSession(S+'m/isnet-general-use.onnx',o);n=s.get_inputs()[0].name
def iso(rgb):
    x=cv2.resize(rgb,(1024,1024),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255-.5
    a=s.run(None,{n:x.transpose(2,0,1)[None]})[0][0,0];a=(a-a.min())/(a.max()-a.min()+1e-6)
    return cv2.resize(a,(rgb.shape[1],rgb.shape[0]),interpolation=cv2.INTER_LINEAR)
rows=[]
for r in range(4):
    for c in range(5):
        x0,x1=[int(v*K) for v in X[c]];y0,y1=int(TOP[r][c]*K)+4,int(BOT[r][c]*K)-4
        q=im[y0:y1,x0+6:x1-4];g=q[...,2].astype(np.float32);lo,hi=np.percentile(g,1),np.percentile(g,95);g=np.clip((g-lo)/(hi-lo),0,1)
        g=cv2.resize(g,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);g=np.clip(g,0,1);rgb=np.dstack([g*255]*3).astype(np.uint8)
        a=iso(rgb);cv2.imwrite(S+f'fr/{r*5+c+1:02d}.png',np.dstack([rgb,(a*255).astype(np.uint8)]))
        v=np.array([80,200,120])*(1-a[...,None])+rgb*a[...,None];rows.append(cv2.resize(v.astype(np.uint8),(620,460)))
cv2.imwrite(S+'c4.jpg',np.vstack([np.hstack(rows[i:i+5]) for i in range(0,20,5)]),[1,80])
