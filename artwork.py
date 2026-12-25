"""Draw Stillday's original landscape and icons. Run with Pillow and numpy."""
from pathlib import Path
import math
import random

import numpy as np
from PIL import Image, ImageColor, ImageDraw

assets = Path(__file__).parent / "assets"
rng = random.Random(8)
rand = rng.uniform
S = 4
W, H = 420*S, 426*S


def gradient(size, stops):
    ys, colors = zip(*[(y, ImageColor.getrgb(color)) for y, color in stops])
    pixels = np.stack([np.interp(np.arange(size[1])/S, ys, c)
                       for c in zip(*colors)], axis=1)
    return Image.fromarray(np.uint8(pixels[:, None, :])).resize(size)


def point(x, y):
    return round(x*S), round(y*S)


def poly(points, color):
    draw.polygon([point(*p) for p in points], color)


def oval(x, y, rx, ry, color):
    draw.ellipse([point(x-rx, y-ry), point(x+rx, y+ry)], color)


def tree(x, bottom, height, color):
    top = bottom-height
    width = height*rand(.11, .19)
    poly([(x, top), (x-width*.09, bottom), (x+width*.09, bottom)], color)
    for side in [-1, 1]:
        for i in range(1, 28):
            y = top+height*(i/32)
            dx = width*side*(i/32)**.8*rand(.45, 1.2)
            dy = height*rand(.04, .12)
            poly([(x, y-height*.055), (x+dx*.54, y+dy*.27), (x+dx, y+dy),
                  (x+dx*.44, y+dy*.8), (x+dx*.67, y+dy*1.2), (x, y+dy*.72)], color)


def ridge(points, base, color, roughness=1.0, forest=0):
    xs, ys = zip(*points)
    outline = []
    phases = [rand(0, 9) for _ in range(6)]
    for i, y in enumerate(np.interp(np.arange(W)/S, xs, ys)):
        x = i/S
        noise = sum(math.sin(x*(2.7**j)/4+phase)/(1.73**j) for j, phase in enumerate(phases))
        y += noise*roughness
        outline.append((x, y))
        if forest and i % 4 == 0:
            tree(x, y+2, forest*rand(.25, 1.25), color)
    poly([*outline, (420, base), (0, base)], color)


def paper(image, strength):
    rgb = np.array(image, dtype=float)
    noise = np.random.default_rng(2).normal(0, strength, (*rgb.shape[:2], 1))
    return Image.fromarray(np.uint8(np.clip(rgb+noise, 0, 255)))


sky = gradient((W, H), [(0, "#d4e8e3"), (125, "#f5f1dd"), (210, "#ffeacb"),
                         (287, "#ffc68e"), (344, "#ffac75")])
draw = ImageDraw.Draw(sky, "RGBA")
for r in reversed(range(44, 125, 2)):
    oval(210, 313, r, r, (255, 237, 155, 4))
oval(210, 313, 37, 37, "#fff6c3")

for x, y, w in [(14, 151, 45), (396, 121, 39), (38, 209, 63), (363, 187, 40),
                (345, 225, 53), (8, 252, 105), (401, 262, 94), (111, 271, 29)]:
    for i in range(22):
        dx = rand(-.95, .95)
        oval(x+dx*w, y-rand(0, .15)*w*(1-abs(dx)), w*rand(.08, .42),
             rand(.2, .048*w), (255, 253, 225, 50))

for x, y, s in [(71, 229, 1.15), (89, 223, .78), (58, 242, .63),
                (306, 259, .8), (320, 253, .54)]:
    poly([(x+s*dx, y+s*dy) for dx, dy in
          [(-7, -1.8), (-3, -1.6), (0, 0), (2, -2.6), (6, -4), (3, -2), (0, 2)]],
         "#58675c")

ridge([(0, 251), (43, 277), (80, 272), (115, 292), (148, 283), (180, 305),
       (206, 315), (257, 297), (272, 303), (328, 267), (356, 272), (420, 239)], 360, "#efac7d")
ridge([(0, 252), (38, 268), (56, 266), (111, 301), (127, 298), (172, 319),
       (219, 329), (266, 307), (299, 298), (343, 278), (367, 282), (420, 258)], 360, "#c48f70", 1.6)
ridge([(0, 270), (42, 278), (96, 310), (133, 317), (169, 333), (198, 339),
       (250, 335), (304, 311), (339, 300), (397, 273), (420, 273)], 360, "#948773", 1.3, 3)
ridge([(0, 280), (40, 300), (75, 307), (99, 323), (143, 332), (178, 346),
       (221, 348), (258, 338), (298, 329), (342, 305), (370, 307), (420, 271)], 360, "#61786a", .95, 5)
sky.paste(gradient((W, H-347*S), [(0, "#ffe0a6"), (18, "#f3ba81"),
                                   (50, "#97b1a0"), (78, "#75a09a")]), (0, 347*S))
for _ in range(850):
    x, y = rand(0, 420), rand(347, 426)
    oval(x, y, rand(.8, 20), rand(.08, .45), (80, 117, 106, rng.randint(10, 55)))
for _ in range(205):
    y = rand(347, 426)
    oval(rng.gauss(210, 5+(y-347)*.18), y, rand(.4, 13), rand(.1, .68), (255, 248, 189, 185))
for side in [1, -1]:
    def shore(x):
        return x if side == 1 else 420-x

    for end, level, col in [(165, 357, "#3c6057"), (123, 379, "#234e47"), (99, 401, "#153f3b")]:
        level += rand(-4, 4)
        end += rand(-17, 10)
        for i in range(round(end)):
            ratio = 1-i/end
            tree(shore(i), level, (ratio**1.5*rand(25, 79)+rand(1, 5)), col)
        oval(shore(0), level, end+5, 3.5, col)
        for i in range(36):
            oval(shore(rand(0, end)), level+rand(1, 6), rand(1, 16), .41, col+"88")
    for x, h in [(4, 172), (18, 115), (31, 136), (53, 89), (69, 67), (90, 42), (114, 31)]:
        tree(shore(x), 426, h*rand(.73, 1.17), "#113b37")
    oval(shore(0), 428, 170, 23, "#113b37")

paper(sky, 7).resize((1260, 1278), Image.Resampling.LANCZOS).save(assets/"morning.jpg", quality=93)

icon = gradient((1024, 1024), [(0, "#ffe3ab"), (160, "#ff9e69")])
draw = ImageDraw.Draw(icon)
oval(128, 122, 64, 64, "#fff9d1")
oval(2, 252, 211, 125, "#508478")
oval(259, 260, 220, 120, "#174d47")
for y, w in [(158, 41), (172, 27), (186, 14)]:
    oval(128, y, w, 2.4, "#ffe3ab")
icon.save(assets/"icon.png")
icon.resize((64, 64), Image.Resampling.LANCZOS).save(assets/"favicon.png")
