# Generate a pressed-paper surface from parametric leaves, petals and pierced edges.
import numpy as np, math, random
from scipy.ndimage import gaussian_filter as blur, shift
from PIL import Image
random.seed(8475)
rng=np.random.default_rng(35783)
sin,cos,pi=math.sin,math.cos, math.pi
def canvas(w,h):
    global Z,Y,X,alpha
    Y,X=np.indices((h,w),dtype='f')
    Z=X*0
    alpha=Z+1
def region(x,y,r):
    box=np.s_[max(0,round(y-r)):round(y+r+1),max(0,round(x-r)):round(x+r+1)]
    return X[box]-x,Y[box]-y,Z[box]
def bead(x,y,r,h):
    a,b,z=region(x,y,r+2)
    np.maximum(z, h*np.sqrt(np.maximum(0,1-(a*a+b*b)/r**2)),out=z)
def line(x,y,x1,y1,r=1.4,h=2.4):
    u,v=x1-x,y1-y
    a,b,z=region((x+x1)/2,(y+y1)/2,math.hypot(u,v)*.51+r+2)
    k=np.clip((a*u+b*v)/(u*u+v*v+.00001),-.5,.5)
    np.maximum(z,h*np.sqrt(np.maximum(0,1-((a-u*k)**2+(b-v*k)**2)/r**2)),out=z)
def leaf(x,y,a,l,w,bud=False):
    ca,sa=cos(a),sin(a)
    xx,yy,z=region(x+l*ca*.5,y+l*sa*.5,l*.71+3)
    u,v=(xx*ca+yy*sa)/l+.5,(-xx*sa+yy*ca)/w
    v+=.12*np.sin(np.pi*u)
    if bud:
        shape=np.maximum(0,np.sin(np.pi*np.clip(u,0,1)))**.54
        dv=v/(shape+.001)
        z1=4+3*np.cos(7.3*dv)+2.4*shape
        z1*=np.clip((shape-abs(v))*6,0,1)
        z1=np.maximum(z1,4*np.clip(1-((u-.09)**2*76+v*v*5),0,1))
    else:
        shape=np.maximum(0,np.sin(np.pi*np.clip(u,0,1)))**.82
        s=u*5-abs(v)*.99
        dv=v/(shape+.001)
        z1=(3.3+np.sin(abs(dv)*3.3)*1.6+.65*np.cos(s*2*pi)+1.6*np.exp(-v*v*120))*np.clip((shape-abs(v)+.05*np.cos(s*2*pi))*7,0,1)
        z1*=((u>=0)&(u<1))
    np.maximum(z,z1,out=z)
def flower(x,y,r,angle,n=9):
    xx,yy,z=region(x,y,r*1.2)
    a=np.arctan2(yy,xx)+angle
    rho=np.hypot(xx,yy)/r
    for j in range(2):
        t=(a+j*pi/n)*n+.13*np.sin(4*a)+.17*np.cos(3*a)
        f=t/(2*pi)%1-.5
        edge=1-.18*abs(2*f)**3.8+.037*np.sin(5*a)+.018*np.cos(3*t)+.008*np.sin(t*6)
        v=rho/(1-j*.164)
        petal=(3.7+.58*np.sin(4*t+v)+.3*np.cos(t*9)+1.55*np.sin(pi*v)+1.5*np.cos(t/2+.4*v)**2+2.8*j)*np.clip((edge-v)*r*.43,0,1)
        petal*=np.clip(v*3,0,1)
        np.maximum(z,petal,out=z)
    for i in range(24):
        t=i*pi/12+angle
        l=r*random.uniform(.28,.45)
        line(x,y,x+l*cos(t),y+l*sin(t),1.34,12)
        bead(x+l*cos(t),y+l*sin(t),random.uniform(2.2,3.1),12.8)
    bead(x,y,.132*r,16)
def curve(p,q,c,tw=1.8):
    p,q,c=map(np.array,(p,q,c))
    pt=lambda t: (1-t)**2*p+2*t*(1-t)*c+t*t*q
    for k in range(20):
        line(*pt(k/20),*pt((k+1)/20),tw*(1-.36*k/20),2.6)
    return pt
def sprig(p,q,c,size=1,count=4,bud=True):
    pt=curve(p,q,c,1.55*size)
    for i,t in enumerate(np.linspace(.2,.78,count)):
        a=math.atan2(*(pt(t+.01)-pt(t))[::-1])
        d=a+(-1)**i*random.uniform(.84,1.21)
        u=pt(t)
        l=random.uniform(7,15)*size
        v=u+l*np.array([cos(d),sin(d)])
        line(*u,*v,1.2,2.1)
        leaf(*v,d+random.uniform(-.36,.36),random.uniform(26,39)*size,random.uniform(7,10)*size)
        if i%2==1:
            bead(*pt(t-.05),3*size,3.5)
    a=math.atan2(*(pt(1)-pt(.96))[::-1])
    leaf(*q,a,36*size,14*size if bud else 9*size,bud)
def garland():
    curve([17,1170],[60,810],[30,991],2.6)
    curve([60,810],[85,535],[15,650],2.4)
    curve([85,535],[39,217],[52,361],2.2)
    sprig([21,1110],[47,1046],[27,1075],.89,2)
    sprig([34,994],[35,946],[-2,964],.76,2,False)
    sprig([40,949],[159,835],[116,867],.96)
    sprig([96,892],[135,910],[108,890],.77,1,False)
    sprig([51,777],[146,674],[78,701],1.03,4)
    sprig([102,705],[193,680],[154,690],1.02,2,False)
    sprig([43,699],[24,624],[14,663],.79,2,False)
    sprig([61,620],[217,498],[107,522],1.05,4)
    sprig([149,538],[228,548],[194,533],.9,2)
    sprig([191,536],[246,595],[240,567],.82,2,False)
    sprig([88,501],[147,405],[137,461],1,3)
    sprig([71,436],[19,368],[48,396],.8,2)
    sprig([58,375],[122,303],[81,356],.88,3,False)
    sprig([49,278],[27,141],[13,207],.81,4)
    sprig([56,729],[83,630],[64,669],.76,3,False)
    sprig([53,806],[22,728],[17,768],.63,3)
    sprig([76,886],[100,812],[61,840],.85,3,False)
    sprig([56,492],[25,416],[34,469],.7,2)
    sprig([136,427],[169,440],[150,442],.69,1,False)
    sprig([111,694],[148,625],[144,647],.71,2)
    sprig([181,516],[186,472],[186,492],.62,1,False)
    flower(58,845,69,.83,7)
    flower(89,545,72,.49,8)
    flower(55,293,58,-.4,8)
def render(name,quality):
    # Light comes from above, with occlusion in the recesses of the paper.
    z=blur(Z,.87)
    dy,dx=np.gradient(z)
    slope=.48*dx+.88*dy
    val=111+78*np.tanh(slope*.78)+16*np.tanh(z*.32)
    val-=.98*np.maximum(0,shift(blur(z,3.2),(3,1))*7-z*6)
    val+=np.clip(blur(z,7)-blur(z,19),-2,2)*2
    # Shade the relief in ivory here. WebKit then only has to move the paper.
    tones=np.array([[79,70,54],[115,102,85],[156,144,122],[191,180,156],
                    [219,211,190],[243,236,219],[254,251,238],[255,254,247],[255,255,252]])
    light=val+np.random.default_rng(73).normal(0,3.5,val.shape)
    paper=np.stack([np.interp(light,np.arange(len(tones))*25.5,c) for c in tones.T],axis=2)
    # Composite a soft shadow behind the cut edge, preserving its transparency.
    shadow=(.68*blur(alpha,2)+.58*blur(alpha,13))*(1-alpha)
    opacity=alpha+shadow
    rgb=(paper*alpha[:,:,None]+np.array([36,30,17])*shadow[:,:,None])/np.maximum(opacity[:,:,None],1e-6)
    img=Image.fromarray(np.clip(np.dstack((rgb,opacity*255)),0,255).astype('uint8'))
    img.save('public/decor/'+name+'.webp',quality=quality,method=6)
canvas(423,1200)
garland()
# Tangent paper arcs with a pair of pinhole rows along each edge.
s=abs(Y-600)
m=.65
d=388-m*s-X
t=(s-m*(X-388))/(1+m*m)**.5
L=85
u=t%L-L/2
edge=d/(1+m*m)**.5+np.sqrt(59**2-u*u)-41
alpha=np.clip(edge+.5,0,1)
Z+=2.1*np.clip(edge/2,0,1)+1.4*np.exp(-((edge-5)/1.8)**2)
for row in [0,1]:
    for side in [-1,1]:
        for i in range(9):
            for j in range(9-row*2):
                a=(j-(8-2*row)/2)*(.183+.023*row)
                length=(i+.5)*L+(48-row*9)*sin(a)
                dist=41-(48-row*9)*cos(a)
                x=388-(length*m+dist)/math.hypot(1,m)
                y=600+side*(length-dist*m)/math.hypot(1,m)
                if not 0<x<420: continue
                xx,yy,z=region(x,y,7)
                v=np.hypot(xx,yy)
                z+=1.55*np.exp(-((v-(2.96-row))/1.1)**2)-6*np.clip((3.30-row-v),0,1)
render('ivory-wing',88)
canvas(700,612)
curve([328,0],[27,8],[216,60],2.2)
sprig([198,29],[299,135],[239,96],.96,4)
sprig([243,90],[329,63],[293,60],.87,3)
sprig([587,10],[467,101],[475,13],.97,4,False)
sprig([452,93],[365,152],[428,151],.93,3)
sprig([438,109],[501,144],[473,143],.89,2,False)
flower(156,39,57,-.92)
flower(443,77,46,.73,8)
edge=(605-abs(X-350)*1.69-Y)/1.97
alpha=np.clip(edge+.5,0,1)
Z+=np.clip(edge/2,0,1)*1.52
render('ivory-tip',85)
# A small seamless fibrous grain for all folds and the cotton insert.
noise=rng.normal(0,1,(166,166))
grain=noise*21+blur(noise,(.48,1.5),mode='wrap')*36+blur(noise,3,mode='wrap')*37
Image.fromarray(np.clip(128+grain,0,255).astype('uint8')).save('public/decor/grain.webp',quality=74)
