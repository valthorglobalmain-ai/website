"""Render the five VALTHOR service studies. Run from the project root."""
import cv2 as cv, numpy as np, subprocess, math, sys
from math import sin, cos, pi
W,H=1600,800
fps=24
cv.setNumThreads(3)
red=(18,36,253)
def ink(v): return (int(v),)*3
def pts(a):return np.rint(a).astype('int32')
def line(im,a,col,w=1,loop=False):cv.polylines(im,[pts(a)],loop,col,w,cv.LINE_AA)
def fill(im,a,col):cv.fillPoly(im,[pts(a)],col,cv.LINE_AA)
def dot(im,p,r,col):cv.circle(im,tuple(pts(p)),r,col,-1,cv.LINE_AA)
def arch(im,t):
    # Looking up through a canyon of office towers.
    for side in [-1,1]:
        for layer in [0,1]:
            van=np.array([800+120*sin(.7*t),-250+layer*100])
            corner=np.array([800+side*(305+180*layer+45*t),80+layer*180-48*t])
            for face in [-1,1]:
                end=corner+np.array([side*face*(700 if face==1 else 240),(-320 if face==1 else 275)])
                def at(i,j):
                    point=corner+(end-corner)*i
                    return van+(point-van)*np.exp(j)
                fill(im,[at(0,0),at(1,0),at(1,2.1),at(0,2.1)],ink(10))
                for i in range(48):
                    u=i/48
                    shine=(.5+.5*cos(6*u-1.1*t+side+layer))**5
                    color=ink((32+150*shine+20*sin(33*i))*(1 if face==1 else .36))
                    fill(im,[at(u,0),at(u+.017,0),at(u+.017,2.1),at(u,2.1)],color)
                    line(im,[at(u,0),at(u,2.1)],ink(120+80*shine))
                for j in range(25):
                    v=j*.059
                    line(im,[at(0,v),at(1,v)],ink(5),3)
                    line(im,[at(0,v+.007),at(1,v+.007)],ink(92))
                line(im,[at(0,0),at(1,0)],ink(190),2)
            line(im,[at(0,0),at(0,2)],red,3)
def chip(im,t):
    for side in [-1,1]:
        center=np.array([800+side*(558+32*t),400+side*65*sin(t)])
        a=.38+.19*t
        M=np.array([[cos(a),sin(a)],[-sin(a)*.66,cos(a)*.66]])
        def proj(x,y,z=0):return center+M@np.array([x,y])-[0,z]
        for d in range(4):
            for n in range(-16,17):
                def pt(x,y):return proj(x*cos(d*pi/2)-y*sin(d*pi/2),x*sin(d*pi/2)+y*cos(d*pi/2))
                u=n*11
                v=235+40*sin(n*.8+d)
                points=[pt(175,u),pt(v,u),pt(v+abs(u)*.82,u*1.8),pt(840,u*1.8)]
                line(im,points,ink(50+70*sin(n*2)**2),2)
                dot(im,points[2],4,ink(155))
                if n%4==0:
                    q=(t*.73+n*.13+d*.28)%1
                    p=points[2]*(1-q)+points[3]*q
                    line(im,[p,p+(points[3]-points[2])*.09],red,3)
        for z in range(0,50,2):
            r=186 if z<16 else 164
            poly=[proj(x,y,z) for x,y in [(-r,-r),(-r,r),(r,r),(r,-r)]]
            fill(im,poly,ink(14+z))
            line(im,poly,red if z==16 else ink(70+z*2),2,True)
        for i in range(-6,7):
            for j in range(-6,7):
                u=i*22;v=j*22
                fill(im,[proj(u+x,v+y,50) for x,y in [(-10,-10),(10,-10),(10,10),(-10,10)]],ink(12+90*(.5+.5*sin(i*.47+j*.3+t*3))**6))
def waves(im,t):
    x=np.arange(-5,W+6,3)
    for k in range(164):
        u=k/164
        y=400+(u-.5)*510+160*np.sin(x*.005+u*4+t)+118*np.cos(x*.007-4*u-t*.65)
        line(im,np.stack((x,y),1),red if 82<k<87 else ink(30+170*(.5+.5*sin(k*.19+t*2))**3),2 if k%16==0 else 1)
def people(im,t):
    # Overhead view of people following paths across a plaza.
    rng=np.random.default_rng(21)
    for x in range(-700,2000,120):
        line(im,[(x+t*20,0),(x+610+t*20,H)],ink(44))
        line(im,[(x+t*20,H),(x+1090+t*20,0)],ink(44))
    people=[]
    for i in range(74):
        x,y=rng.uniform([-160,-180],[1770,1010])
        a=rng.choice([.36,2.36,3.54,5.54])+rng.normal(0,.15)
        p=np.array([x,y])+np.array([cos(a),sin(a)])*55*t
        people.append((p,a))
    for i,(p,a) in enumerate(people):
        for q,_ in people[:i]:
            if np.linalg.norm(p-q)<192:line(im,[p,q],(18,32,132) if i%5==0 else ink(62))
    for i,(p,a) in enumerate(people):
        d=np.array([cos(a),sin(a)])
        n=np.array([-d[1],d[0]])
        step=sin(8*t+i)*10
        col=red if i%5==0 else ink(120+i%6*23)
        for sign in (-1,1):
            line(im,[p,p+sign*(n*5+d*step)],ink(114),7)
            line(im,[p+n*sign*10,p+sign*(n*13-d*step)],col,6)
        line(im,[p-n*9,p+n*9],col,15)
        dot(im,p+d*3,9,ink(18))
        dot(im,p+d*3+[-2,-2],6,ink(76))
        if i%5==0:cv.circle(im,tuple(pts(p)),int(28+6*sin(t*4+i)),red,1,cv.LINE_AA)
def gears(im,t):
    for side in [-1,1]:
        for j in [0,1]:
            cx=800+side*(610+50*cos(t*.6)+40*j)
            cy=140+535*j
            a=np.arange(32*4)*pi/64+(.16*t*side)*(1-2*j)+j*pi/32
            rad=np.tile([252,283,283,252],32)
            def polar(a,r,z=0):return np.stack([cx+np.cos(a)*r,cy+np.sin(a)*r+z],-1)
            outline=polar(a,rad)
            for z in range(25,0,-2):
                fill(im,outline+[0,z],ink(34))
                line(im,outline+[0,z],red if z==19 else ink(65),1,True)
            fill(im,outline,ink(76))
            line(im,outline,ink(211),3,True)
            for k in range(240):
                angle=k*pi/120
                c=ink(44+159*(.5+.5*cos(3*angle+t*.65))**5)
                fill(im,polar(np.array([angle,angle+.028,angle+.028,angle]),np.array([195,195,247,247])),c)
            for r,c,w in [(246,202,1),(193,9,8),(188,150,1),(182,27,-1),(103,140,2),(95,92,-1),(66,178,2),(61,0,-1)]:
                cv.circle(im,(int(cx),int(cy)),r,ink(c),w,cv.LINE_AA)
            for k in range(8):
                p=tuple(pts(polar(a[0]+k*pi/4,144)))
                cv.circle(im,p,26,ink(104),2,cv.LINE_AA)
                cv.circle(im,p,24,ink(2),-1,cv.LINE_AA)
scenes=[arch,chip,waves,people,gears]
def frame(n):
    t=n/fps
    i=int(t//3)
    s=t-3*i
    def render(i,t):
        img=np.zeros((H,W,3),np.uint8)
        scenes[i](img,t)
        return img
    if s<.36 or s>2.64:
        if s<.36:i-=1;s+=3
        u=(s-2.64)/.72
        u=u*u*(3-2*u)
        return cv.addWeighted(render(i%5,s),1-u,render((i+1)%5,s-3),u,0)
    return render(i,s)
cmd=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1600x800','-r','24','-i','-','-i',sys.argv[1],'-c:v','libx264','-threads','4','-preset','fast','-crf','22','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-ac','1','-t','15','-movflags','+faststart','public/services.mp4']
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for n in range(360):
    image=frame(n)
    if n==30:cv.imwrite('public/services-poster.webp',image,[cv.IMWRITE_WEBP_QUALITY,84])
    p.stdin.write(image.tobytes())
p.stdin.close()
sys.exit(p.wait())
