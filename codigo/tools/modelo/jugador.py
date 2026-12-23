"""Genera la malla del futbolista (original, sin modelos de terceros): cuerpo, camiseta, pantalón,
medias, botas y peinados a partir de superficies implícitas, con sus huesos. Salida: src/ui/match3d/body.ts"""
import numpy as np, base64, json, sys
from skimage.measure import marching_cubes
import fast_simplification as fs

def V(*a): return np.array(a,float)
# --- esqueleto (y arriba, mira a +z) en pose A
S2=np.sqrt(.5)
SH=V(.175,1.435,-.01); EL=SH+V(S2*.29,-S2*.29,-.005); WR=EL+V(S2*.255,-S2*.255,.01); HT=WR+V(S2*.17,-S2*.17,.01)
HP=V(.092,.93,0); KN=V(.10,.495,.01); AN=V(.105,.085,-.02); TO=V(.115,.03,.17)
def mir(p): return p*V(-1,1,1)
BONES=[('hips',-1,V(0,.96,0)),('spine',0,V(0,1.10,0)),('chest',1,V(0,1.27,0)),('neck',2,V(0,1.49,-.01)),('head',3,V(0,1.57,.0)),
 ('armL',2,SH),('foreL',5,EL),('handL',6,WR),('armR',2,mir(SH)),('foreR',8,mir(EL)),('handR',9,mir(WR)),
 ('thighL',0,HP),('shinL',11,KN),('footL',12,AN),('thighR',0,mir(HP)),('shinR',14,mir(KN)),('footR',15,mir(AN))]
IDX={b[0]:i for i,b in enumerate(BONES)}
SEG={'hips':(V(0,.90,0),V(0,1.05,0)),'spine':(V(0,1.05,0),V(0,1.2,0)),'chest':(V(0,1.22,0),V(0,1.42,0)),'neck':(V(0,1.46,-.01),V(0,1.56,0)),'head':(V(0,1.60,.01),V(0,1.74,.01)),
 'armL':(SH,EL),'foreL':(EL,WR),'handL':(WR,HT),'thighL':(HP,KN),'shinL':(KN,AN),'footL':(AN,TO)}
for k in list(SEG):
    if k.endswith('L'): SEG[k[:-1]+'R']=(mir(SEG[k][0]),mir(SEG[k][1]))
# --- primitivas
def cone(P,a,b,r1,r2):
    ab=b-a; t=np.clip(((P-a)@ab)/(ab@ab),0,1); return np.linalg.norm(P-(a+t[...,None]*ab),axis=-1)-(r1+(r2-r1)*t)
def ell(P,c,r):
    q=(P-c)/r; k=np.linalg.norm(q,axis=-1); g=np.linalg.norm(q/r,axis=-1)+1e-9; return k*(k-1)/g
def su(k,*d):
    r=d[0]
    for e in d[1:]:
        h=np.clip(.5+.5*(e-r)/k,0,1); r=e*(1-h)+r*h-k*h*(1-h)
    return r
def smax(k,a,b): return -su(k,-a,-b)
def sym(f): return lambda P: np.minimum(f(P),f(P*V(-1,1,1)))
def both(P): Q=P.copy(); Q[...,0]=np.abs(Q[...,0]); return Q
# --- partes
def head(P):
    Q=both(P)
    sk=ell(P,V(0,1.70,-.012),V(.077,.098,.096)); face=ell(P,V(0,1.655,.022),V(.062,.088,.072)); jaw=ell(P,V(0,1.605,.036),V(.046,.036,.05))
    d=su(.03,sk,face,jaw)
    nose=cone(P,V(0,1.688,.092),V(0,1.655,.109),.008,.013); d=su(.014,d,nose)
    brow=cone(Q,V(.012,1.70,.088),V(.045,1.703,.074),.009,.007); d=su(.016,d,brow)
    eye=ell(Q,V(.030,1.683,.094),V(.013,.008,.012)); d=smax(.012,d,-eye)
    lip=cone(Q,V(0,1.628,.092),V(.02,1.627,.084),.007,.004); d=su(.01,d,lip)
    ear=ell(Q,V(.080,1.672,-.005),V(.011,.03,.018)); d=su(.01,d,ear)
    neck=su(.03,cone(P,V(0,1.45,-.022),V(0,1.60,-.01),.058,.053)); trap=cone(Q,V(.02,1.50,-.025),V(.13,1.45,-.02),.045,.04)
    return su(.03,d,neck,trap)
def arm(P):
    Q=both(P)
    up=cone(Q,SH,EL,.052,.040); bi=ell(Q,SH*.45+EL*.55+V(0,0,.008),V(.052,.085,.05)); de=ell(Q,SH+V(.01,-.01,0),V(.062,.066,.062))
    fo=cone(Q,EL,WR,.041,.027); fb=ell(Q,EL*.7+WR*.3,V(.046,.06,.044))
    d=su(.03,up,bi,de,fo,fb); return d
def hand(P):
    Q=both(P); ax=(HT-WR)/np.linalg.norm(HT-WR); c=WR+ax*.055
    palm=cone(Q,WR+ax*.02,WR+ax*.075,.027,.034); pl=cone(Q,WR+ax*.02,WR+ax*.075+V(0,0,.02),.02,.024); pr=cone(Q,WR+ax*.02,WR+ax*.075-V(0,0,.02),.02,.024)
    d=su(.01,pl,pr); 
    for i,z in enumerate([-.03,-.011,.009,.028]):
        L=[.058,.072,.074,.062][i]; a=WR+ax*.085+V(0,0,z); b=a+ax*L*.55; e=b+ax*L*.45+V(-.012,-.004,0); d=su(.006,d,cone(Q,a,b,.0105,.0098),cone(Q,b,e,.0098,.008))
    th=cone(Q,WR+ax*.03+V(0,0,.024),WR+ax*.085+V(-.006,-.006,.052),.013,.0095); return su(.012,d,th,cone(Q,WR-ax*.03,WR+ax*.03,.027,.026))
def leg(P):
    Q=both(P)
    th=cone(Q,HP,KN,.086,.056); q=ell(Q,HP*.55+KN*.45+V(.006,0,.018),V(.076,.16,.074)); hm=ell(Q,HP*.5+KN*.5+V(0,0,-.024),V(.066,.15,.062))
    kn=ell(Q,KN+V(0,.005,.014),V(.052,.058,.052)); return su(.035,th,q,hm,kn,cone(Q,KN,KN*.55+AN*.45,.05,.05))
def sock(P):
    Q=both(P)
    sh=cone(Q,KN+V(0,-.05,0),AN+V(0,.03,0),.056,.039); ca=ell(Q,KN*.68+AN*.32+V(.004,0,-.026),V(.058,.115,.058)); d=su(.03,sh,ca)
    return smax(.010,d+.0,Q[...,1]-(KN[1]-.062))
def boot(P):
    Q=both(P)
    heel=ell(Q,AN+V(0,-.028,-.012),V(.038,.052,.05)); mid=cone(Q,AN+V(.0,-.03,.02),V(.114,.034,.115),.042,.038); toe=ell(Q,V(.116,.034,.15),V(.044,.032,.062)); an=cone(Q,AN+V(0,.035,0),AN+V(0,-.02,.0),.041,.043)
    d=su(.025,heel,mid,toe,an); return smax(.006,d,.004-Q[...,1])
def wr(P,a): # arrugas de tela
    x,y,z=P[...,0],P[...,1],P[...,2]
    return a*(np.sin(38*y+22*x*np.sign(z)+4*np.sin(9*x))*.5+np.sin(24*y-30*x+11*z)*.5)
def shirt(P):
    Q=both(P)
    ch=ell(P,V(0,1.31,-.005),V(.178,.19,.122)); pe=ell(Q,V(.075,1.345,.045),V(.10,.085,.078)); la=ell(Q,V(.10,1.27,-.03),V(.092,.16,.095))
    wa=ell(P,V(0,1.10,0),V(.152,.17,.108)); hem=cone(P,V(0,.98,0),V(0,.90,0),.0,.0); hm=ell(P,V(0,.95,.0),V(.176,.16,.125))
    sho=cone(Q,V(.05,1.475,-.02),SH+V(.0,.005,0),.05,.066); sl=cone(Q,SH,SH*.40+EL*.60,.070,.077)
    y=P[...,1]; fl=1+np.clip(1.08-y,0,.2)*.35  # la tela cae recta y se abre un poco abajo
    k=np.sqrt((P[...,0]/(.176*fl))**2+((P[...,2]+.002)/(.130*fl))**2); tub=smax(.03,(k-1)*.14,y-1.20)
    d=su(.045,ch,pe,la,wa,sho); ax=(EL-SH)/np.linalg.norm(EL-SH); sl=smax(.010,sl,(Q-(SH*.42+EL*.58))@ax)
    d=su(.05,d,tub); d=su(.03,d,sl)+wr(P,.0022)      # borde de la manga
    d=smax(.010,d,.878-P[...,1])                                                 # bajo
    col=cone(P,V(0,1.47,-.02),V(0,1.60,.02),.066,.085); d=smax(.008,d,-col)
    return d
def shorts(P):
    Q=both(P)
    pel=ell(P,V(0,.955,-.004),V(.158,.100,.115)); gl=ell(Q,V(.075,.90,-.05),V(.09,.095,.085))
    lg=cone(Q,HP+V(.004,.0,0),HP*.40+KN*.60+V(.012,0,.006),.093,.108)
    d=su(.035,pel,gl,lg); 
    d=d+wr(P*V(1,.8,1),.0025); d=smax(.010,d,P[...,1]-.985); d=np.where(P[...,1]>.872,np.maximum(d,shirt(P)+.014),d); return smax(.010,d,(HP*.38+KN*.62)[1]-P[...,1])
def hairS(P): # corto
    sk=ell(P,V(0,1.708,-.016),V(.085,.102,.103)); cut=su(.02,-(P[...,1]-1.715)-(-(P[...,2])*.75), P[...,2]*0-1)
    return smax(.012,sk,-( (P[...,1]-1.655) - np.clip(P[...,2]+.02,0,1)*0.95 ))
def hairL(P): # melena corta
    a=hairS(P); b=ell(P,V(0,1.66,-.055),V(.082,.115,.062)); b=smax(.01,b,1.565-P[...,1]); return su(.02,a,b)
def hairC(P): # rizado / voluminoso
    sk=ell(P,V(0,1.725,-.02),V(.102,.108,.112))+.006*np.sin(70*P[...,0])*np.sin(70*P[...,1])*np.sin(70*P[...,2])
    return smax(.012,sk,-((P[...,1]-1.665)-np.clip(P[...,2]+.02,0,1)*0.85))
def hairT(P): # degradado con volumen arriba
    a=hairS(P)+.005; t=ell(P,V(0,1.785,.008),V(.062,.040,.088)); return su(.015,a,t)
def hairB(P): # coleta / moño
    a=hairS(P); return su(.015,a,ell(P,V(0,1.765,-.118),V(.034,.034,.034)))
def beard(P):
    jaw=su(.03,ell(P,V(0,1.655,.022),V(.0655,.092,.0755)),ell(P,V(0,1.605,.036),V(.050,.040,.054)))
    y=P[...,1]; z=P[...,2]; d=smax(.006,jaw,y-1.648); d=smax(.006,d,-(z+.004)); mouth=ell(P,V(0,1.629,.10),V(.026,.0085,.03)); return smax(.005,d,-mouth)
# --- malla
def mesh(f,lo,hi,h,tri):
    lo=V(*lo);hi=V(*hi); n=np.ceil((hi-lo)/h).astype(int)+1
    ax=[lo[i]+h*np.arange(n[i]) for i in range(3)]; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    D=f(G); v,t,_,_=marching_cubes(D,0,spacing=(h,)*3); v=v+lo
    if len(t)>tri: v,t=fs.simplify(v.astype(np.float32),t.astype(np.int64)[:,::-1].astype(np.int32),target_count=tri,agg=3)
    else: t=t[:,::-1]
    v=v.astype(float)
    for _ in range(2):  # vuelve a la superficie exacta
        e=1e-3; g=np.stack([f(v+V(*(np.eye(3)[i]*e)))-f(v-V(*(np.eye(3)[i]*e))) for i in range(3)],-1)/(2*e); d=f(v); v=v-(d/np.maximum((g*g).sum(-1),.2))[:,None]*g*.8
    e=1.5e-3; g=np.stack([f(v+V(*(np.eye(3)[i]*e)))-f(v-V(*(np.eye(3)[i]*e))) for i in range(3)],-1); nn=g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-9)
    # orientación
    a,b,c=v[t[:,0]],v[t[:,1]],v[t[:,2]]; fn=np.cross(b-a,c-a); s=(fn*(nn[t].mean(1))).sum(-1).sum()
    if s<0: t=t[:,::-1]
    return v,nn,t
def segd(v,s): a,b=s; ab=b-a; t=np.clip(((v-a)@ab)/(ab@ab),0,1); return np.linalg.norm(v-(a+t[:,None]*ab),axis=-1)
def skin(v,bones,pw=5,side=True,shirt_=False):
    W=np.zeros((len(v),len(BONES)))
    for b in bones:
        d=np.maximum(segd(v,SEG[b]),.012); w=d**-pw
        if side and b[-1] in 'LR':
            sg=1 if b[-1]=='L' else -1
            k=.5+.5*np.tanh(sg*v[:,0]/.022) if b.startswith('thigh') else (sg*v[:,0]>-.005).astype(float)
            if shirt_ and b.startswith('arm'): k=k*(1/(1+np.exp(-(sg*v[:,0]-.200)/.014))*(v[:,1]<1.34)+(v[:,1]>=1.34)*np.clip((sg*v[:,0]-.06)/.12,0,1))
            w=w*k
        W[:,IDX[b]]=w
    W/=W.sum(1,keepdims=True); o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); return o,w
PATCH={'skin':0,'fore':1,'hand':2,'shorts':3,'sock':4,'boot':5,'hair':6,'face':7}
parts={}
def split(v,n,t):
    # separa la malla en cara delantera y trasera para que la textura no se estire en la costura
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); front=fn[:,2]>=0; m={}; nv=[];nn=[];sd=[];T=np.zeros_like(t)
    for i in range(len(t)):
        for j in range(3):
            k=(int(t[i,j]),bool(front[i]))
            if k not in m: m[k]=len(nv); nv.append(v[k[0]]); nn.append(n[k[0]]); sd.append(k[1])
            T[i,j]=m[k]
    return np.array(nv),np.array(nn),T,np.array(sd)
def cull(v,n,t,hid):
    keep=~hid(v)[t].all(1); t=t[keep]; u,inv=np.unique(t,return_inverse=True); return v[u],n[u],inv.reshape(-1,3)
def add(name,m,bones,uv,pw=5,hid=None):
    v,n,t=m; sd=None
    if hid is not None: v,n,t=cull(v,n,t,hid)
    if name in('shirt','head'): v,n,t,sd=split(v,n,t)
    o,w=skin(v,bones,pw,shirt_=name=='shirt'); parts[name]=(v,n,t,uv(v,n if sd is None else sd),o,w); print(name,len(v),len(t))
def patch(k):
    def f(v,n): return np.stack([np.full(len(v),(PATCH[k]+.5)/8),np.full(len(v),.03)],-1)
    return f
def uvshirt(v,n):
    # mitad izquierda: delante; mitad derecha: detrás. v: altura
    x=np.clip(v[:,0]/.62+.5,0.01,.99); y=np.clip((v[:,1]-.87)/(1.53-.87),0.01,.99); fr=n
    return np.stack([np.where(fr,x*.5,.5+(1-x)*.5),.14+y*.86],-1)
def uvshorts(v,n):
    x=np.clip(v[:,0]/.5+.5,.02,.98); u=np.clip(.7+(np.abs(v[:,0])-.172)*5,.1,.95); return np.stack([(3+u)/8,np.full(len(v),.03)],-1)
def uvsock(v,n):
    u=np.clip(.7+(v[:,1]-(KN[1]-.108))*7,.1,.95); return np.stack([(4+u)/8,np.full(len(v),.03)],-1)
def uvhead(v,fr):
    # cara: proyección frontal en su cuadro; nuca y cuello, piel lisa
    x=np.clip(v[:,0]/.19+.5,.02,.98); y=np.clip((v[:,1]-1.56)/(1.80-1.56),.02,.98)
    return np.stack([np.where(fr,(7+x)/8,.5/8),np.where(fr,y/8,.03)],-1)
Q=float(sys.argv[1]) if len(sys.argv)>1 else 1
T=lambda k:int(k*Q)
add('head',mesh(head,(-.2,1.44,-.14),(.2,1.83,.15),.006,T(1500)),['chest','neck','head'],uvhead,6)
add('arm',mesh(arm,(-.62,1.0,-.12),(.62,1.55,.12),.009,T(620)),['armL','foreL','handL','armR','foreR','handR'],patch('fore'),hid=lambda v:shirt(v)<-.012)
add('hand',mesh(hand,(-.76,.84,-.09),(.76,1.10,.11),.0055,T(760)),['foreL','handL','foreR','handR'],patch('hand'),7)
add('leg',mesh(leg,(-.24,.24,-.16),(.24,1.05,.16),.011,T(560)),['hips','thighL','shinL','thighR','shinR'],patch('skin'),hid=lambda v:(v[:,1]>.725)|(v[:,1]<KN[1]-.080))
add('sock',mesh(sock,(-.2,.05,-.12),(.2,.47,.1),.009,T(420)),['shinL','footL','shinR','footR'],uvsock,6,hid=lambda v:boot(v)<-.008)
add('boot',mesh(boot,(-.2,-.01,-.11),(.2,.15,.24),.007,T(520)),['shinL','footL','shinR','footR'],patch('boot'),7)
add('shirt',mesh(shirt,(-.45,.86,-.2),(.45,1.56,.2),.010,T(2300)),['hips','spine','chest','armL','armR'],uvshirt,4)
add('shorts',mesh(shorts,(-.26,.60,-.2),(.26,1.09,.2),.010,T(900)),['hips','thighL','thighR'],uvshorts,5,hid=lambda v:(shirt(v)<-.02)&(v[:,1]>.93))
for k,f in [('hair0',hairS),('hair1',hairT),('hair2',hairC),('hair3',hairL),('hair4',hairB)]:
    add(k,mesh(f,(-.14,1.54,-.17),(.14,1.86,.13),.007,T(420)),['head'],patch('hair'))
add('beard',mesh(beard,(-.1,1.54,-.03),(.1,1.67,.13),.005,T(260)),['head'],patch('hair'))
# --- exporta cuantizado
out={'bones':[[b[0],b[1],[round(float(x),4) for x in b[2]]] for b in BONES],'parts':{}}
blob=b''
for k,(v,n,t,uv,o,w) in parts.items():
    P=np.round(v*8000).astype('<i2'); N=np.round(n*127).astype('i1'); N=np.concatenate([N,np.zeros((len(N),1),'i1')],1); U=np.round(uv*65535).astype('<u2'); O=o.astype('u1'); Wt=np.round(w*255).astype('i4'); Wt[:,0]+=255-Wt.sum(1); Wt=Wt.astype('u1'); I=t.astype('<u2')
    off=len(blob)
    for a in (P,): blob+=a.tobytes()
    blob+=b'\0'*((4-len(blob)%4)%4); on=len(blob); blob+=N.tobytes(); ou=len(blob); blob+=U.tobytes(); oo=len(blob); blob+=O.tobytes(); ow=len(blob); blob+=Wt.tobytes(); oi=len(blob); blob+=I.tobytes(); blob+=b'\0'*((4-len(blob)%4)%4)
    out['parts'][k]=[len(v),len(t)*3,off,on,ou,oo,ow,oi]
import os
os.makedirs('src/ui/match3d',exist_ok=True)
open('src/ui/match3d/body.ts','w').write('/* Generado por tools/modelo/jugador.py. No editar a mano. */\n/* eslint-disable */\nexport const BODY = '+json.dumps(out,separators=(',',':'))+' as { bones: [string, number, number[]][]; parts: Record<string, number[]> };\nexport const BODY_B64 = "'+base64.b64encode(blob).decode()+'";\n')
print('bytes',len(blob),'verts',sum(len(p[0]) for p in parts.values()))
if '--ver' in sys.argv:
    v=parts['shirt'][0]; w=parts['shirt'][5]; o=parts['shirt'][4]
    for y in np.arange(.80,1.5,.05):
        m=np.abs(v[:,1]-y)<.025; 
        if not m.any(): print(y,'-'); continue
        arm=np.array([sum(w[i][j] for j in range(4) if o[i][j] in(5,8)) for i in np.where(m)[0]])
        print(round(y,2),'x',np.abs(v[m,0]).max().round(3),'z',v[m,2].max().round(3),'arm',arm.max().round(2))
