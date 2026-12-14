import math, os, struct, zlib

OUT = r"C:\Users\azzahar\Documents\cyber-intern-rpg\public\icons"
ROOT_PUBLIC = r"C:\Users\azzahar\Documents\cyber-intern-rpg\public"
os.makedirs(OUT, exist_ok=True)

W=H=128
# palette
BG=(11,20,34,255); BG2=(16,29,48,255); BG3=(22,40,64,255)
OUTL=(7,11,18,255)
SK=(242,201,160,255); SK2=(216,159,122,255)
HAIR=(59,47,74,255); HAIR2=(90,74,122,255)
J=(63,111,143,255); J2=(42,77,102,255); J3=(110,160,191,255)
SHIRT=(219,231,243,255)
CY=(53,214,200,255); CY2=(20,160,150,255); CYL=(143,247,238,255)
SCR=(10,42,51,255); SCR2=(16,66,74,255)
WHITE=(244,247,251,255); GOLD=(244,211,94,255); GOLD2=(201,160,50,255)
GRAY=(120,140,160,255)

img = [[(0,0,0,0) for _ in range(W)] for _ in range(H)]

def setp(x,y,c):
    if 0<=x<W and 0<=y<H and c[3]>0: img[y][x]=c

def blend(x,y,c):
    if 0<=x<W and 0<=y<H:
        if c[3]==255: img[y][x]=c; return
        bg=img[y][x]; a=c[3]/255.0
        img[y][x]=(int(c[0]*a+bg[0]*(1-a)),int(c[1]*a+bg[1]*(1-a)),int(c[2]*a+bg[2]*(1-a)),255)

def fill_rect(x,y,w,h,c):
    for yy in range(y,y+h):
        for xx in range(x,x+w): setp(xx,yy,c)

def fill_rrect(x,y,w,h,c,radius=2):
    for yy in range(y,y+h):
        for xx in range(x,x+w):
            dx=dy=0
            if xx < x+radius: dx = x+radius-xx
            elif xx >= x+w-radius: dx = xx-(x+w-1-radius)
            if yy < y+radius: dy = y+radius-yy
            elif yy >= y+h-radius: dy = yy-(y+h-1-radius)
            if dx*dx+dy*dy <= (radius+0.5)*(radius+0.5): setp(xx,yy,c)

def outline_rrect(x,y,w,h,c,radius=2):
    for yy in range(y,y+h):
        for xx in range(x,x+w):
            dx=dy=0
            if xx < x+radius: dx = x+radius-xx
            elif xx >= x+w-radius: dx = xx-(x+w-1-radius)
            if yy < y+radius: dy = y+radius-yy
            elif yy >= y+h-radius: dy = yy-(y+h-1-radius)
            d2=dx*dx+dy*dy; r2=(radius+0.5)*(radius+0.5)
            if d2<=r2:
                border=False
                for nx2,ny2 in [(xx-1,yy),(xx+1,yy),(xx,yy-1),(xx,yy+1)]:
                    ddx=ddy=0
                    if nx2 < x+radius: ddx = x+radius-nx2
                    elif nx2 >= x+w-radius: ddx = nx2-(x+w-1-radius)
                    if ny2 < y+radius: ddy = y+radius-ny2
                    elif ny2 >= y+h-radius: ddy = ny2-(y+h-1-radius)
                    if ddx*ddx+ddy*ddy > r2 or nx2<x or nx2>=x+w or ny2<y or ny2>=y+h: border=True
                if border: setp(xx,yy,c)

def circle(cx,cy,r,c):
    for yy in range(cy-r,cy+r+1):
        for xx in range(cx-r,cx+r+1):
            if (xx-cx)**2+(yy-cy)**2 <= r*r: setp(xx,yy,c)

def draw_scene(bg=True):
    if bg:
        for y in range(H):
            for x in range(W):
                dx=(x-64)/64.0; dy=(y-64)/64.0; d=math.sqrt(dx*dx+dy*dy)
                img[y][x]=BG3 if d<0.2 else BG2 if d<0.55 else BG
        for y in range(90,120,6):
            for x in range(10,118):
                if x%6==0: blend(x,y,(60,90,130,35))
        for x in range(10,118,6):
            for y in range(90,120):
                if y%6==0: blend(x,y,(60,90,130,25))
    # glow behind monitor
    for y in range(20,95):
        for x in range(28,100):
            dx=(x-64)/36.0; dy=(y-52)/30.0; d=dx*dx+dy*dy
            if d<1.0: blend(x,y,(29,233,216,int((1-d)*(50 if bg else 40))))
    # monitor
    mx,my,mw,mh = 38,28,52,36
    fill_rrect(mx,my,mw,mh,(40,58,80,255),radius=3)
    fill_rrect(mx+2,my+2,mw-4,mh-4,SCR,radius=2)
    fill_rrect(mx+3,my+3,mw-6,mh-6,SCR2,radius=2)
    outline_rrect(mx,my,mw,mh,OUTL,radius=3)
    outline_rrect(mx+2,my+2,mw-4,mh-4,CY2,radius=2)
    for (sx,sy,sw,col) in [(44,34,10,CY2),(56,34,18,CY),(44,38,6,CY2),(52,38,24,(80,180,170,255)),(44,42,8,CY2),(54,42,14,(80,180,170,255)),(44,48,20,(60,140,130,255))]:
        fill_rect(sx,sy,sw,2,col)
    fill_rect(74,48,3,2,CYL)
    # shield+lock
    sx0,sy0=72,36
    for row,wid in [(0,1),(1,3),(2,5),(3,5),(4,5),(5,5),(6,4),(7,2)]: fill_rect(sx0-wid, sy0+row, wid*2+1, 1, GOLD)
    for row,wid in [(1,2),(2,3),(3,3),(4,3),(5,2)]: fill_rect(sx0-wid, sy0+row, wid*2+1, 1, GOLD2)
    for (px,py) in [(sx0,sy0+3),(sx0,sy0+4),(sx0,sy0+5),(sx0-1,sy0+3),(sx0+1,sy0+3)]: setp(px,py,OUTL)
    # stand/desk
    fill_rect(60,64,8,4,(50,65,85,255)); fill_rect(56,67,16,3,(40,55,75,255)); outline_rrect(56,67,16,3,OUTL,radius=1)
    fill_rrect(24,70,80,8,(52,68,90,255),radius=2); fill_rect(24,74,80,4,(38,52,72,255)); outline_rrect(24,70,80,8,OUTL,radius=2)
    fill_rect(26,71,76,1,(80,100,130,255))
    # mug & plant
    fill_rect(28,66,5,4,(180,90,90,255)); fill_rect(33,67,2,2,(180,90,90,255)); setp(28,66,WHITE)
    fill_rect(95,63,2,7,(110,75,45,255)); circle(96,60,4,(60,150,90,255)); circle(93,62,3,(50,130,75,255)); circle(99,62,3,(70,170,100,255))
    # character
    bx=64
    fill_rect(bx-7,100,6,10,(55,65,90,255)); fill_rect(bx+1,100,6,10,(50,60,85,255))
    fill_rrect(bx-8,109,7,4,(35,40,55,255),radius=1); fill_rrect(bx+1,109,7,4,(30,35,50,255),radius=1)
    fill_rrect(bx-11,82,22,20,J,radius=2); fill_rect(bx-11,82,10,20,J2); fill_rect(bx+1,82,10,20,J); fill_rect(bx+7,84,2,10,J3)
    fill_rect(bx-3,82,6,6,SHIRT)
    fill_rect(bx-2,82,1,10,(200,200,210,255)); fill_rect(bx+1,82,1,10,(200,200,210,255))
    fill_rrect(bx-3,91,6,5,WHITE,radius=1); fill_rect(bx-2,92,4,1,CY2); fill_rect(bx-2,94,3,1,GRAY)
    fill_rrect(bx-15,84,5,14,J2,radius=2); fill_rrect(bx+10,84,5,14,J,radius=2)
    fill_rrect(bx-15,97,4,4,SK,radius=1); fill_rrect(bx+11,97,4,4,SK,radius=1)
    fill_rect(bx-2,78,4,5,SK); fill_rect(bx-2,81,4,2,SK2)
    fill_rrect(bx-9,58,18,22,SK,radius=4); setp(bx-9,68,SK2); setp(bx+8,68,SK2)
    fill_rrect(bx-10,54,20,10,HAIR,radius=3); fill_rect(bx-10,60,3,10,HAIR); fill_rect(bx+7,60,3,8,HAIR)
    fill_rect(bx-8,62,4,3,HAIR); fill_rect(bx-2,62,4,2,HAIR); fill_rect(bx+4,62,4,3,HAIR)
    fill_rect(bx-5,56,4,2,HAIR2); fill_rect(bx+3,55,3,2,HAIR2)
    # face
    for (px,py) in [(bx-4,69),(bx-3,69),(bx+3,69),(bx+4,69)]: setp(px,py,OUTL)
    setp(bx-4,68,CYL); setp(bx+3,68,CYL)
    for xx in range(bx-5,bx-2): setp(xx,66,(80,60,70,255))
    for xx in range(bx+3,bx+6): setp(xx,66,(80,60,70,255))
    setp(bx,72,SK2)
    for (px,py) in [(bx-2,75),(bx+2,75)]: setp(px,py,(180,100,90,255))
    for (px,py) in [(bx-1,76),(bx,76),(bx+1,76)]: setp(px,py,(180,100,90,255))
    blend(bx-6,72,(255,150,150,45)); blend(bx-5,72,(255,150,150,45)); blend(bx+5,72,(255,150,150,45)); blend(bx+6,72,(255,150,150,45))
    # glasses
    for xx in range(bx-7,bx-1): setp(xx,67,(90,170,190,220)); setp(xx,71,(90,170,190,220))
    for xx in range(bx+2,bx+8): setp(xx,67,(90,170,190,220)); setp(xx,71,(90,170,190,220))
    for yy in range(67,72):
        setp(bx-7,yy,(90,170,190,220)); setp(bx-2,yy,(90,170,190,220)); setp(bx+2,yy,(90,170,190,220)); setp(bx+7,yy,(90,170,190,220))
    for xx in range(bx-1,bx+2): setp(xx,69,(90,170,190,220))
    for yy in range(68,71):
        for xx in range(bx-6,bx-1): blend(xx,yy,(29,233,216,35))
        for xx in range(bx+3,bx+7): blend(xx,yy,(29,233,216,35))
    # sparkles
    for (px,py,c) in [(24,36,CYL),(100,40,CY),(22,58,CY2),(106,62,CYL),(30,24,CY),(98,26,CY2),(20,82,CY2),(108,84,CY)]:
        setp(px,py,c)
        if (px+py)%2==0: setp(px+1,py,c)
    if bg:
        for y in range(H):
            for x in range(W):
                d=min(x,W-1-x,y,H-1-y)
                if d<4: blend(x,y,(0,0,0,(4-d)*18))

def save_png(path, pixels, w, h):
    def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    raw=b''.join(b'\x00'+bytes().join(bytes((r,g,b,a)) for (r,g,b,a) in row) for row in pixels)
    comp=zlib.compress(raw,9)
    with open(path,'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR', struct.pack('>IIBBBBB', w,h,8,6,0,0,0))+chunk(b'IDAT',comp)+chunk(b'IEND',b''))

def scale_nearest(pixels,w,h,scale):
    out=[]
    for y in range(h):
        row=[]
        for x in range(w): row.extend([pixels[y][x]]*scale)
        for _ in range(scale): out.append(row)
    return out

def scale_to(pixels,w,h,tw,th):
    out=[]
    for y in range(th):
        sy=min(int(y*h/th),h-1); row=[]
        for x in range(tw): row.append(pixels[sy][min(int(x*w/tw),w-1)])
        out.append(row)
    return out

def png_bytes(pixels,w,h):
    def chunk(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    raw=b''.join(b'\x00'+bytes().join(bytes((r,g,b,a)) for (r,g,b,a) in row) for row in pixels)
    comp=zlib.compress(raw,9)
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR', struct.pack('>IIBBBBB', w,h,8,6,0,0,0))+chunk(b'IDAT',comp)+chunk(b'IEND',b'')

def make_ico(path, items):
    entries=[]; blobs=[]; offset=6+16*len(items)
    for data,size in items:
        s=size if size<256 else 0
        entries.append(struct.pack('<BBBBHHII', s,s,0,0,1,32,len(data),offset)); blobs.append(data); offset+=len(data)
    with open(path,'wb') as f:
        f.write(struct.pack('<HHH',0,1,len(items)))
        for e in entries: f.write(e)
        for b in blobs: f.write(b)

# main
img = [[BG for _ in range(W)] for _ in range(H)]
draw_scene(bg=True)
base = [row[:] for row in img]
p1024 = scale_nearest(base,128,128,8)
p512 = scale_nearest(base,128,128,4)
p256 = scale_nearest(base,128,128,2)
p192 = scale_to(p1024,1024,1024,192,192)
p180 = scale_to(p1024,1024,1024,180,180)
p32 = scale_to(p1024,1024,1024,32,32)
p16 = scale_to(p1024,1024,1024,16,16)
save_png(os.path.join(OUT,'icon-1024.png'), p1024,1024,1024)
save_png(os.path.join(OUT,'icon-512.png'), p512,512,512)
save_png(os.path.join(OUT,'icon-256.png'), p256,256,256)
save_png(os.path.join(OUT,'icon-192.png'), p192,192,192)
save_png(os.path.join(OUT,'apple-touch-icon.png'), p180,180,180)
save_png(os.path.join(OUT,'favicon-32x32.png'), p32,32,32)
save_png(os.path.join(OUT,'favicon-16x16.png'), p16,16,16)
# emblem
img = [[(0,0,0,0) for _ in range(W)] for _ in range(H)]
draw_scene(bg=False)
emblem = [row[:] for row in img]
save_png(os.path.join(OUT,'icon-emblem-512.png'), scale_nearest(emblem,128,128,4),512,512)
save_png(os.path.join(OUT,'icon-emblem-1024.png'), scale_nearest(emblem,128,128,8),1024,1024)
# favicon + convenience
make_ico(os.path.join(ROOT_PUBLIC,'favicon.ico'), [(png_bytes(p16,16,16),16),(png_bytes(p32,32,32),32)])
save_png(os.path.join(ROOT_PUBLIC,'icon.png'), p512,512,512)
print('ok')
for n in sorted(os.listdir(OUT)): print(n, os.path.getsize(os.path.join(OUT,n)))
