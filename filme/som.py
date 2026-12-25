import numpy as np,json,wave
R=44100;D=86;N=R*D;A=np.zeros(N+R*4);rng=np.random.default_rng(3)
f0=lambda m:440*2**((m-69)/12)
def put(t,x,v=1.):
    i=int(t*R);x=x[:len(A)-i];A[i:i+len(x)]+=x*v
def T(d):return np.arange(int(d*R))/R
def env(t,d,a=.008,k=5):return np.minimum(t/a,1)*np.exp(-k*t/d)*np.minimum((d-t)/.01,1).clip(0)
def marimba(m,d=.6):t=T(d);f=f0(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(8*np.pi*f*t)*np.exp(-t*25))*env(t,d,.003,6)
def piano(m,d=1.6):t=T(d);f=f0(m);return sum(np.sin(2*np.pi*f*k*t*(1+.0002*k*k))*np.exp(-t*(1.5+k*1.1))/k**1.3 for k in range(1,7))*np.minimum(t/.004,1)*np.minimum((d-t)/.05,1).clip(0)
def corda(m,d,a=.25):t=T(d);f=f0(m);return sum(((f*q*t)%1*2-1) for q in(.997,1,1.004))/3*np.minimum(t/a,1)*np.minimum((d-t)/.3,1).clip(0)
def lp(x,fc):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def kick():t=T(.3);return np.sin(2*np.pi*(45*t+9*(1-np.exp(-t*28))))*np.exp(-t*13)
def ruido(d,fc,fb=0):x=rng.standard_normal(int(d*R));y=lp(x,fc);return y-lp(x,fb) if fb else y
def tarola():return ruido(.2,7000,900)*np.exp(-T(.2)*22)
def chim():return ruido(.06,15000,6000)*np.exp(-T(.06)*70)
# 1 divertida: marimba (0-17)
b=60/112;pr=[(60,64,67),(57,60,64),(65,69,72),(67,71,74)]
def divertida(t0,t1,v=.16):
    n=0;t=t0;mel=[7,4,0,4,7,9,7,4]
    while t<t1-.2:
        c=pr[n//8%4];put(t,marimba(c[n%3]+(12 if n%4==2 else 0)),v)
        if n%2==0:put(t,marimba(c[0]-24,.5),v*1.3)
        if n%4==2:put(t,chim(),v*.5)
        if n%8 in(0,3,6):put(t,marimba(c[(n//3)%3]+12),v*.8)
        n+=1;t=t0+n*b/2
divertida(.3,16.9)
# 2 épica: futebol (17-33)
b2=60/138;n=0
for k in range(int(16/(b2/2))):
    t=17+k*b2/2;q=k//8%4;r=[50,46,53,48][q];v=.45 if 20<=t<22.5 or 26.2<=t<28 else 1
    if k%2==0:put(t,kick(),.5*v)
    if k%4==2:put(t,tarola(),.55*v)
    put(t,lp(corda(r-12+(12 if k%4==3 else 0),b2/2,.01),900),.3*v)
    if k%8==0 and t<32:
        for m in(r,r+7,r+12,r+(16 if q else 15)):put(t,lp(corda(m,b2*4,.08),2600),.11*v)
    if k%8 in(0,3,4,6):put(t,lp(corda([74,72,77,76][q]+{0:0,3:-2,4:3 if q==1 else 0,6:-5}[k%8],b2*.9,.02),4200),.13*v)
pu=ruido(16,1100,250);tt=T(16);put(17,pu*(.35+.12*np.sin(tt*1.7))*np.minimum(tt/.5,1)*np.minimum((16-tt)/.4,1),.32)
g=ruido(5,1800,300);tg=T(5);put(25.2,g*np.minimum(tg/.15,1)*np.exp(-tg*.55),1.1)
for a in(17.05,17.35):t=T(.22);put(a,np.sin(2*np.pi*2900*t+4*np.sin(2*np.pi*38*t))*np.minimum(t/.01,1)*np.minimum((.22-t)/.02,1),.09)
put(24.27,kick(),1.);put(24.27,tarola(),.4)
for a in np.arange(17.3,20,.52):put(a,kick(),.16)
for a in(*np.arange(20.05,22.3,.75),*np.arange(26.25,27.9,.45)):  # vibração
    t=T(.34);put(a,np.sign(np.sin(2*np.pi*165*t))*.05*np.minimum(t/.02,1)*np.minimum((.34-t)/.03,1)+0);[put(a+i*.08,marimba(88+i%2*5,.2),.09) for i in range(4)]
# 3 tensão cómica (33-45)
for i,m in enumerate([60,58,57,55]*2):put(33.3+i*.36,marimba(m-12,.4),.2)
for i,m in enumerate((55,51,50,44)):put(36.05+i*.12,piano(m,1.8),.16)
for a in(38.05,38.6):t=T(.3);put(a-.5,(np.sin(2*np.pi*425*t))*np.minimum(t/.01,1)*np.minimum((.3-t)/.01,1),.07)
for a in np.arange(39.9,45,.55):put(a,ruido(.02,5000,1500),.12)
put(41.3,marimba(43,.8),.35);t=T(.45);put(44.35,np.sin(2*np.pi*(260*t-190*t*t))*np.sin(np.pi*t/.45),.22)
# 4 cinema (45-58)
divertida(45.2,48.4,.1)
for i in range(9):
    for m in((48,55,58,63),(46,53,58,62),(44,51,56,60))[i//3%3]:put(48.4+i*1.05,piano(m,1.4),.05)
    put(48.4+i*1.05+.5,marimba([60,58,56][i//3%3]-12,.3),.1)
for i in(0,1,2):put(56.05+i*.08,marimba(79+i*4,.8),.17)
for i in(0,1,2):put(9.5+i*.08,marimba(79+i*4,.8),.17)
# 5 suspense e brilho
for i,m in enumerate((60,64,67,72,67,64)*2):put(58.5+i*.42,piano(m,1.2),.06)
put(63.5,lp(corda(55,2.7,1),700),.12)
for i in range(16):put(66.2+i*.06,marimba([72,76,79,84,88,91,96][i%7]+12*(i//12),.9),.1)
# 6 romântica (69-86)
b6=60/76;pr6=[(48,64,67,71),(45,60,64,69),(41,60,65,69),(43,59,62,67),(48,64,67,72)]
mel=[(0,76),(1.5,74),(2,72),(3,71),(4,72),(5.5,71),(6,69),(8,69),(9.5,72),(10,74),(11,76),(12,74),(14,71),(16,72)]
for q in range(5):
    t=69.2+q*4*b6;c=pr6[q];d=4*b6 if q<4 else 4.5
    for m in c:put(t,lp(corda(m,d+.3,.5),1500),.07)
    for i,k in enumerate((0,1,2,3,2,1,2,3) if q<4 else (0,1,2,3)):put(t+i*b6/2,piano(c[k] if k else c[0],2.2),.12)
for bt,m in mel:put(69.2+bt*b6,piano(m+0,2.6),.2)
t=T(.13);put(73.0,np.sin(2*np.pi*(700*t+5200*t*t))*np.sin(np.pi*t/.13),.25)
# vozes de brincar: sílabas sem palavras
for a,z,q,s in json.load(open('falas.json')):
    n=max(1,int(sum(c in'aeiouáàâãéêíóôõúAEIOU' for c in s)));base={'Maria':300,'Tomás':185,'Neymar':150}[q];seco=q=='Maria' and 38<a<56
    p=(z-a-.35)/n
    for i in range(n):
        d=min(p*.86,.17);t=T(d);u=i/max(1,n-1);f=base*(1+rng.uniform(-.09,.09))*(.86 if seco else 1)*(1+(.35 if s[-1]=='?' else .25 if s[-1]=='!' else -.12)*u**2)
        ph=2*np.pi*f*t+.12*np.sin(2*np.pi*6*t);F1,F2=[(750,1250),(480,1950),(320,2350),(520,950),(360,780)][rng.integers(5)]
        x=sum(np.sin(k*ph)*(np.exp(-((k*f-F1)/170)**2)+.6*np.exp(-((k*f-F2)/240)**2)+.05)/k**.3 for k in range(1,16))
        put(a+.08+i*p,x*np.sin(np.pi*np.clip(t/d,0,1))**.6,.2)
wet=np.zeros_like(A)
for d,g in((.031,.2),(.047,.16),(.073,.12),(.11,.08)):k=int(d*R);wet[k:]+=A[:-k]*g
L=A+wet;Rr=A+np.roll(wet,300);o=np.stack([L,Rr],1)[:N];o*=np.minimum(1,(D-np.arange(N)/R)/1.2)[:,None]
o=np.tanh(o/np.percentile(abs(o),99.7)*.8)*.85
w=wave.open('som.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((o*32767).astype('<i2').tobytes())
r=[float(np.sqrt((o[i*R:(i+4)*R]**2).mean()).round(3)) for i in range(0,D-3,4)];print(r)
