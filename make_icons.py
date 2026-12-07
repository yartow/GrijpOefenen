"""Genereert de app-iconen zonder dependencies: een gele ster op een kaart."""
import struct, zlib

BG = (16, 18, 24)
CARD = (247, 247, 249)
STAR = (234, 179, 8)
POINTS = [(50, 5), (62, 36), (95, 38), (69, 59), (78, 92), (50, 73), (22, 92), (31, 59), (5, 38), (38, 36)]

def inside(x, y):
    hit = False
    for (x1, y1), (x2, y2) in zip(POINTS, POINTS[1:] + POINTS[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            hit = not hit
    return hit

def png(path, size, scale):
    rows = bytearray()
    for y in range(size):
        rows.append(0)
        for x in range(size):
            u = ((x + .5) / size - .5) / scale + .5
            v = ((y + .5) / size - .5) / scale + .5
            c = BG
            if .12 <= u <= .88 and .12 <= v <= .88:
                c = STAR if inside((u - .2) / .6 * 100, (v - .2) / .6 * 100) else CARD
            rows.extend(c)
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0))
                + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b''))

png('icons/icon-192.png', 192, 1)
png('icons/icon-512.png', 512, 1)
png('icons/maskable-512.png', 512, .75)

points = ' '.join(f'{20 + x * .6:g},{20 + y * .6:g}' for x, y in POINTS)
with open('icons/icon.svg', 'w') as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#101218"/>'
            f'<rect x="12" y="12" width="76" height="76" fill="#f7f7f9"/><polygon points="{points}" fill="#eab308"/></svg>\n')
