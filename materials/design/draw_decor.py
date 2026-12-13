import math
import random
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path('public/decor')
S = 2
INK = (78, 88, 58, 235)
LIGHT_INK = (110, 121, 79, 172)

def make(width, height):
    image = Image.new('RGBA', (width * S, height * S))
    return image, ImageDraw.Draw(image)

def pix(point):
    return tuple(round(value * S) for value in point)

def line(draw, points, color, width=2):
    draw.line([pix(point) for point in points], fill=color, width=max(1, round(width * S)), joint='curve')

def ellipse(draw, box, fill=None, outline=None, width=1):
    draw.ellipse(pix(box), fill=fill, outline=outline, width=max(1, round(width * S)))

def dot(draw, x, y, radius, fill):
    ellipse(draw, (x - radius, y - radius, x + radius, y + radius), fill)

def curve(points, steps=20):
    if len(points) == 2:
        return points
    start, a, b, end = points
    result = []
    for step in range(steps + 1):
        t = step / steps
        u = 1 - t
        result.append(tuple(u**3 * start[i] + 3*u*u*t*a[i] + 3*u*t*t*b[i] + t**3*end[i] for i in (0, 1)))
    return result

def path(draw, start, segments, color=INK, width=1.8, fill=None):
    points = [start]
    for segment in segments:
        if len(segment) == 2:
            points.append(segment)
        else:
            points.extend(curve([points[-1], segment[:2], segment[2:4], segment[4:]]))
    if fill:
        draw.polygon([pix(point) for point in points], fill=fill)
    line(draw, points, color, width)

def save(image, filename):
    image.resize((image.width // S, image.height // S), Image.Resampling.LANCZOS).save(OUT / filename, optimize=True)

def lace():
    image, draw = make(600, 760)
    cx, cy = 300, 380
    ellipse(draw, (57, 52, 543, 708), (251, 247, 234, 255), (253, 250, 240, 255), 5)
    for inset, color, width in [
        (0, (255,253,245,255), 3.2), (6, (200,185,149,132), .8),
        (10, (255,252,244,255), 2.2), (15, (192,176,138,103), .75),
    ]:
        ellipse(draw, (57+inset, 52+inset, 543-inset, 708-inset), outline=color, width=width)

    for j in range(144):
        theta = j * math.tau / 144
        x = cx + 223 * math.cos(theta)
        y = cy + 307 * math.sin(theta)
        dot(draw, x, y, .63, (176, 161, 123, 122))

    white = (255, 253, 244, 251)
    thread = (246, 238, 216, 247)
    soft = (255, 252, 241, 230)
    n = 43
    rx, ry = 247, 332
    for j in range(n):
        theta = (j+.5) * math.tau/n
        x, y = cx + rx*math.cos(theta), cy + ry*math.sin(theta)
        nx, ny = math.cos(theta)/rx, math.sin(theta)/ry
        length = math.hypot(nx, ny)
        nx, ny = nx/length, ny/length
        tx, ty = -ny, nx
        lobe = 18 + 2.3*math.sin(3*theta)
        def mapped(u, v):
            return (x+tx*u+nx*v, y+ty*u+ny*v)
        def arc(a, b, dist=0, steps=36):
            return [mapped((lobe-dist)*math.cos(t), (lobe-dist)*math.sin(t)+3)
                    for t in (a + (b-a)*i/steps for i in range(steps+1))]
        line(draw, arc(-.10, math.pi+.10), white, 3.25)
        line(draw, arc(.08, math.pi-.08, 4.4), thread, 1.45)
        line(draw, arc(.25, math.pi-.25, 9.5), white, 1.9)
        for t in (.24, .64, 1.03, 1.44, 1.86, 2.25, 2.65, 2.94):
            u, v = math.cos(t), math.sin(t)
            inner = mapped((lobe-9.4)*u, (lobe-9.4)*v+3)
            outer = mapped((lobe-.15)*u, (lobe-.15)*v+3)
            line(draw, [inner, outer], soft, 1.12)
            px, py = mapped((lobe+3)*u, (lobe+3)*v+3)
            dot(draw, px, py, 1.1, white)
        petal = curve([mapped(-7, -1), mapped(-4, 8), mapped(4, 8), mapped(7, -1)])
        line(draw, petal, white, 1.8)
        for sign in (-1,1):
            chord = curve([mapped(sign*2,-3), mapped(sign*4,7), mapped(sign*14,4), mapped(sign*lobe,3)])
            line(draw, chord, white, 1.55)
        dot(draw, *mapped(0, 2), 1.25, white)

    for j in range(88):
        theta = j*math.tau/88
        x, y = cx + 244*math.cos(theta), cy + 330*math.sin(theta)
        dot(draw, x, y, 1.28, white)

    save(image, 'lace.png')

def botanical():
    image, draw = make(324, 188)
    path(draw,(20,145),[(88,144,150,130,214,80),(228,69,238,58,249,45)],INK,2.7)
    path(draw,(20,149),[(82,149,140,134,185,103),(218,81,220,69,238,59)],INK,1.35)
    path(draw,(25,145),[(82,135,112,111,130,80),(141,60,143,50,151,39)],INK,2)
    path(draw,(30,150),[(102,155,142,142,168,126),(201,120,222,126,240,134)],INK,1.7)
    path(draw,(60,142),[(99,132,116,108,142,111),(158,114,159,123,171,126),(135,125,120,145,60,142)],INK,1.9)
    path(draw,(70,140),[(107,141,137,123,155,124)],LIGHT_INK,1.25)
    path(draw,(214,79),[(203,51,232,45,246,42),(263,38,273,26,281,18),
        (280,38,275,57,252,65),(235,71,224,70,214,79)],INK,2.5)
    path(draw,(215,77),[(224,62,243,58,251,51),(264,45,272,34,281,18)],LIGHT_INK,1.4)
    path(draw,(219,68),[(229,55,245,55,255,49),(258,46,259,45,256,44)],INK,2.3)
    path(draw,(130,79),[(119,68,123,53,138,44),(157,33,166,31,171,12),
        (178,23,181,42,167,55),(153,69,143,66,130,79)],INK,2.25)
    path(draw,(132,76),[(139,58,158,54,163,45),(173,32,171,16,171,12)],LIGHT_INK,1.5)
    path(draw,(134,67),[(140,55,153,52,156,48),(160,42,155,42,151,46)],INK,2.1)
    path(draw,(238,133),[(242,111,262,121,275,119),(287,118,302,112,307,101),
        (307,122,290,144,272,148),(258,152,246,143,238,133)],INK,2.15)
    path(draw,(240,135),[(253,137,270,136,284,128),(295,121,301,111,307,101)],LIGHT_INK,1.4)
    path(draw,(244,132),[(256,128,273,132,282,125),(284,122,282,122,279,123)],INK,2.0)
    for j in range(5):
        path(draw,(100+8*j, 133-2.2*j),[(109+8*j, 129-2*j, 113+8*j, 125-2*j, 122+7*j, 121-1.8*j)],LIGHT_INK,.7)
    save(image,'botanical.png')

def frame():
    image, draw = make(640, 420)
    onyx = (105, 79, 41, 255)
    copper = (143, 111, 64, 255)
    gold = (190, 164, 107, 255)
    pale = (228, 210, 161, 255)
    paper = (249, 241, 219, 255)

    def outline(inset, color, width, fill=None):
        l,t,r,b = 24+inset, 25+inset, 616-inset, 395-inset
        pts = [
            (l+71,t+8), (230,t+8), (270,t+8,274,t,320,t), (366,t,370,t+8,410,t+8),
            (r-71,t+8), (r-25,t+8,r-34,t+59,r-4,t+70),
            (r-4,166), (r,186,r,234,r-4,254), (r-4,b-70),
            (r-32,b-59,r-25,b-8,r-71,b-8), (410,b-8),
            (370,b-8,366,b,320,b), (274,b,270,b-8,230,b-8),
            (l+71,b-8), (l+25,b-8,l+34,b-59,l+4,b-70),
            (l+4,254), (l,234,l,186,l+4,166), (l+4,t+70),
            (l+32,t+59,l+25,t+8,l+71,t+8),
        ]
        path(draw, pts[0], pts[1:], color, width, fill)

    outline(0, onyx, 5, copper)
    outline(4, pale, 2)
    outline(9, onyx, 2)
    outline(13, gold, 1.7)
    outline(21, pale, 2.4, (160,125,75,255))
    outline(25, onyx, 2.8, (182,149,93,255))
    outline(29, pale, 2.5, paper)
    outline(35, gold, .8)
    outline(39, (208,185,134,255), .7)

    for sign_x, sign_y in ((1,1),(-1,1),(1,-1),(-1,-1)):
        def mirror(x,y):
            return (x if sign_x == 1 else 640-x, y if sign_y == 1 else 420-y)
        def ornament(start, segments, col, width):
            mapped = [tuple(n for p in zip(seg[::2],seg[1::2]) for n in mirror(*p)) for seg in segments]
            path(draw, mirror(*start), mapped, col, width)
        for j in range(5):
            ornament((44+5*j,93-7*j),[(52+6*j,80-6*j,80+5*j,59-2*j,109+9*j,47-2*j)],pale,1.2)
        ornament((40,93),[(44,68,68,52,88,54),(106,57,87,77,75,62),(70,55,77,47,92,44)],onyx,1.7)
        ornament((48,83),[(63,79,79,73,91,64),(106,47,135,50,153,49)],pale,1.65)
        ornament((33,109),[(38,92,49,95,50,103),(48,107,45,105,46,101)],gold,1.4)
        for j in range(13):
            dot(draw,*mirror(122+j*13,42),1.5,pale)

    for py in (26,394):
        for px, rad in [(319,4.5),(309,3),(330,3),(301,1.8),(338,1.8)]:
            dot(draw,px,py,rad,pale)
    save(image,'frame.png')

def hearts():
    image, draw = make(150, 150)
    coords = []
    for j in range(201):
        t = j*math.tau/200
        x = 75 + 4.25*16*math.sin(t)**3
        y = 70 - 4.4*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))
        coords.append(pix((x,y)))
    draw.polygon(coords,fill=(255,255,255,255))
    save(image,'heart.png')

def grain():
    rng = random.Random(23)
    for name, strength in (('paper',13),('dark-paper',16)):
        image = Image.new('RGBA',(120,120))
        image.putdata([(65,48,30,n) if x%3==0 else (255,248,224,n)
                       for x in range(120*120) if (n:=rng.randrange(strength)) >= 0])
        image.save(OUT/(name+'.png'),optimize=True)
    image = Image.new('RGBA',(100,100))
    data = []
    for y in range(100):
        for x in range(100):
            wave = math.sin(0.17*x+0.10*y+0.58*math.sin(y*.13))
            color = (255,247,221) if wave >= 0 else (24,20,14)
            a = round(abs(wave)*30 + rng.randrange(0,6))
            data.append((*color,a))
    image.putdata(data)
    image.save(OUT/'fabric.png',optimize=True)

def wishes():
    image, draw = make(126,96)
    path(draw,(35,87),[(53,69,65,52,74,30),(79,19,87,14,95,9)],INK,1.9)
    path(draw,(45,77),[(55,53,50,37,26,26),(27,44,29,61,51,66)],INK,1.8)
    path(draw,(55,64),[(70,63,87,57,95,43),(79,43,68,46,59,58)],INK,1.8)
    path(draw,(72,33),[(60,31,61,19,70,15),(82,12,90,12,100,6),
        (99,17,91,31,72,33)],INK,1.9)
    path(draw,(74,29),[(78,23,89,21,94,13)],LIGHT_INK,1.1)
    save(image,'flower.png')

    image, draw = make(126,96)
    path(draw,(30,42),[(96,42),(96,85),(30,85),(30,42)],INK,2)
    path(draw,(25,29),[(101,29),(101,43),(25,43),(25,29)],INK,2)
    path(draw,(58,30),[(58,84),(67,84),(67,30)],INK,1.4)
    path(draw,(62,28),[(47,28,34,21,39,14),(47,5,53,13,62,28),(70,12,79,7,86,15),(92,22,77,30,62,28)],INK,2)
    path(draw,(62,28),[(54,39,49,47,42,51)],LIGHT_INK,1.5)
    path(draw,(65,28),[(71,36,78,44,84,48)],LIGHT_INK,1.5)
    save(image,'gift.png')

    image, draw = make(126,96)
    path(draw,(21,26),[(104,26),(104,77),(21,77),(21,26)],INK,2)
    path(draw,(22,28),[(60,56),(64,59,66,58,70,55),(103,29)],INK,1.7)
    path(draw,(22,75),[(48,49)],INK,1.5)
    path(draw,(102,75),[(78,50)],INK,1.5)
    ellipse(draw,(55,50,74,69),fill=(249,246,235,255),outline=INK,width=1.6)
    path(draw,(60,58),[(63,55,64,58,65,59),(67,56,70,55,71,58),(71,61,68,63,65,65),(62,63,59,61,60,58)],LIGHT_INK,1.1)
    save(image,'letter.png')

    icon, draw = make(72,72)
    ellipse(draw,(3,3,69,69),(44,62,39,255),(244,232,203,255),2)
    path(draw,(24,57),[(31,48,38,37,43,25),(47,20,51,18,54,15)],(249,243,224,255),2.3)
    path(draw,(42,30),[(34,29,35,22,42,19),(47,18,50,18,56,13),(57,20,51,29,42,30)],(249,243,224,255),2)
    path(draw,(31,46),[(27,38,24,35,18,30),(18,40,22,45,31,46)],(249,243,224,255),1.8)
    save(icon,'favicon.png')

lace()
botanical()
frame()
hearts()
grain()
wishes()
