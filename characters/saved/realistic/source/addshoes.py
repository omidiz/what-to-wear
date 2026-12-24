# puts the shoes of the first test into the parts of the people
import json,numpy as np
a=json.load(open('../av/web/parts.json')); A=open('../av/web/parts.bin','rb').read(); i=json.load(open('web/people.json')); B=open('web/people.bin','rb').read()
for n,(at,nv,nt,s) in a.items():
    if not n.startswith('shoe.') : continue
    i[n]=[len(B),nv,nt,s]; B+=A[at:at+nv*12]+bytes(nv*4)+np.frombuffer(A,'<u2',nt*3,at+nv*12).astype('<u4').tobytes()
json.dump(i,open('web/people.json','w')); open('web/people.bin','wb').write(B); print(len(B)>>10,'KB')
