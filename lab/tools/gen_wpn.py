# 武器の形（11/29 本人「持ち方とか親和性とかいろいろ変」→「2 全部まとめて作り直す」）
# 体と同じ作り方：形の式（SDF）→ 網（marching cubes）→ 軽くする（QEM）。輪郭と陰影は体と同じ描き方（toolDraw）で出る
# 色は持たせず「材質の番号」と「明るさ」だけ持つ。色は index.html の WPAL30（段と種族の味つけ）で付ける
# 向き：持つ所が原点、+Y が柄の先（刃の方）、+X が刃の向き、Z が厚み。盾は +Z が外、こては +Y が指先、弓は弦が -Z
# 出力：../lite/wpn30.bin.gz（'WPN1'、個数、[名前の長さ・名前・NV・NT・位置int16(1/4000)・法線int8・材質u8・明るさu8・面u16]）
import numpy as np, gzip, struct, importlib.util
from skimage import measure
spec = importlib.util.spec_from_file_location('qem', 'qem.py'); qem = importlib.util.module_from_spec(spec); spec.loader.exec_module(qem)

BLADE, TRIM, GRIP, WOOD, GEM, HORN, FACE, ORB, CLOTH, IRON = range(10)

def cl(x, a, b): return np.minimum(np.maximum(x, a), b)
def cap(P, a, b, r0, r1=None):
    r1 = r0 if r1 is None else r1; a = np.array(a, float); b = np.array(b, float); ba = b - a; pa = P - a
    h = cl((pa @ ba) / (ba @ ba), 0, 1); return np.linalg.norm(pa - h[..., None] * ba, axis=-1) - (r0 + (r1 - r0) * h)
def ell(P, c, r):
    q = (P - np.array(c, float)) / np.array(r, float); k = np.linalg.norm(q, axis=-1); return (k - 1) * min(r)
def ball(P, c, r): return np.linalg.norm(P - np.array(c, float), axis=-1) - r
def torus_y(P, c, R, r):   # 輪（Y 軸のまわり）
    q = P - np.array(c, float); return np.hypot(np.hypot(q[..., 0], q[..., 2]) - R, q[..., 1]) - r
def torus_z(P, c, R, r):
    q = P - np.array(c, float); return np.hypot(np.hypot(q[..., 0], q[..., 1]) - R, q[..., 2]) - r
def poly2(x, y, pts):   # 2D の多角形までの符号つき距離
    pts = np.array(pts, float); d = np.full(x.shape, 1e9); s = np.ones(x.shape)
    for i in range(len(pts)):
        a = pts[i]; b = pts[i - 1]; e = b - a; wx = x - a[0]; wy = y - a[1]
        h = cl((wx * e[0] + wy * e[1]) / (e @ e), 0, 1); dx = wx - e[0] * h; dy = wy - e[1] * h; d = np.minimum(d, dx * dx + dy * dy)
        c1 = y >= a[1]; c2 = y < b[1]; c3 = e[0] * wy > e[1] * wx
        flip = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s = np.where(flip, -s, s)
    return s * np.sqrt(d)
def slab(P, pts, th0, th1=None, axis='z'):   # XY の多角形を Z へ厚み。th1：刃先（+X の端）の薄さ
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; d2 = poly2(x, y, pts)
    if th1 is None: th = th0
    else:
        xs = np.array(pts)[:, 0]; t = cl((x - xs.min()) / (xs.max() - xs.min() + 1e-9), 0, 1); th = th0 + (th1 - th0) * t
    return np.maximum(d2, np.abs(z) - th)
def blade(P, y0, y1, w0, w1, th, tip=0.16):   # 剣の刃：平たいだ円の断面、先がとがる
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; t = cl((y - y0) / (y1 - y0), 0, 1)
    w = (w0 + (w1 - w0) * t) * np.minimum(1, (1 - t) / tip + 0.02); thh = th * np.minimum(1, (1 - t) / tip + 0.25)
    k = np.sqrt((x / np.maximum(w, 1e-4)) ** 2 + (z / thh) ** 2) - 1; d = k * np.minimum(w, thh)
    return np.maximum(d, np.maximum(y0 - y, y - y1))
def wrap(P, y0, y1, r, n, mat_on=True):   # 柄に巻いた革（でこぼこ）
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; rr = r + 0.004 * np.sin((y - y0) / (y1 - y0) * n * np.pi * 2) ** 2
    return np.maximum(np.hypot(x, z) - rr, np.maximum(y0 - y, y - y1))
def ring(P, y, R, r): return torus_y(P, (0, y, 0), R, r)

# ---------- 形 ----------
def sword(t):
    L = [0.62, 0.8, 0.98][t - 1]; W = [0.055, 0.07, 0.085][t - 1]
    parts = [(lambda P: blade(P, 0.05, L, W, W * 0.8, [0.016, 0.017, 0.02][t - 1]), BLADE)]
    if t == 1:   # さびた短い剣：刃の欠け・ただの鉄の棒のつば
        b0 = parts[0][0]; parts[0] = (lambda P: np.maximum(b0(P), -np.minimum(ball(P, (W * 0.9, 0.34, 0), 0.025), ball(P, (-W * 0.9, 0.5, 0), 0.02))), BLADE)
        parts += [(lambda P: cap(P, (-0.11, 0.035, 0), (0.11, 0.035, 0), 0.02), IRON), (lambda P: wrap(P, -0.28, 0.02, 0.024, 6), GRIP), (lambda P: ball(P, (0, -0.3, 0), 0.032), IRON)]
    elif t == 2:   # 鋼の剣：反ったつば・革を巻いた柄・金の柄頭
        parts += [(lambda P: np.minimum(cap(P, (-0.14, 0.06, 0), (0, 0.03, 0), 0.026, 0.03), cap(P, (0.14, 0.06, 0), (0, 0.03, 0), 0.026, 0.03)), TRIM),
                  (lambda P: wrap(P, -0.3, 0.02, 0.025, 8), GRIP), (lambda P: ball(P, (0, -0.32, 0), 0.038), TRIM)]
    else:   # 名剣：長い黒鋼・刃のまん中の筋・翼のようなつば・宝石
        b0 = parts[0][0]; parts[0] = (lambda P: np.minimum(b0(P), np.maximum(cap(P, (0, 0.1, 0), (0, L * 0.82, 0), 0.012), np.abs(P[..., 0]) - 0.012)), BLADE)
        parts += [(lambda P: np.minimum(cap(P, (-0.2, 0.1, 0), (0, 0.03, 0), 0.03, 0.036), cap(P, (0.2, 0.1, 0), (0, 0.03, 0), 0.03, 0.036)), TRIM),
                  (lambda P: np.minimum(ball(P, (-0.2, 0.1, 0), 0.03), ball(P, (0.2, 0.1, 0), 0.03)), TRIM),
                  (lambda P: ell(P, (0, 0.04, 0), (0.03, 0.03, 0.04)), GEM),
                  (lambda P: wrap(P, -0.33, 0.02, 0.027, 9), GRIP), (lambda P: ball(P, (0, -0.36, 0), 0.044), TRIM)]
    return parts

def dagger(t):
    L = [0.3, 0.36, 0.44][t - 1]; W = [0.038, 0.045, 0.05][t - 1]
    parts = [(lambda P: blade(P, 0.03, L, W, W * 0.6, 0.012, 0.3), BLADE), (lambda P: wrap(P, -0.2, 0.01, 0.021, 5), GRIP)]
    parts += [(lambda P: cap(P, (-0.06, 0.02, 0), (0.06, 0.02, 0), 0.016), IRON if t == 1 else TRIM)]
    if t >= 2: parts += [(lambda P: ball(P, (0, -0.22, 0), 0.028), TRIM)]
    if t == 3: parts += [(lambda P: ell(P, (0, 0.02, 0), (0.02, 0.02, 0.026)), GEM)]
    return parts

def axe(t):
    L = [0.72, 0.92, 1.0][t - 1]
    handle = (lambda P: cap(P, (0, -0.14, 0), (0, L + 0.02, 0), 0.03, 0.028), WOOD)
    if t == 1:
        pts = [(0.02, L - 0.16), (0.02, L - 0.01), (0.2, L + 0.04), (0.23, L - 0.07), (0.18, L - 0.2)]
        parts = [handle, (lambda P: slab(P, pts, 0.03, 0.006), BLADE), (lambda P: wrap(P, -0.12, 0.08, 0.034, 3), GRIP)]
    elif t == 2:
        pts = [(0.02, L - 0.24), (0.02, L - 0.01), (0.2, L + 0.07), (0.31, L + 0.03), (0.34, L - 0.12), (0.28, L - 0.3), (0.18, L - 0.32)]
        parts = [handle, (lambda P: slab(P, pts, 0.034, 0.006), BLADE), (lambda P: cap(P, (0, L - 0.25, 0), (0, L - 0.19, 0), 0.042), TRIM),
                 (lambda P: slab(P, [(-0.02, L - 0.12), (-0.02, L - 0.02), (-0.12, L - 0.07)], 0.02, 0.006), BLADE), (lambda P: wrap(P, -0.12, 0.12, 0.034, 4), GRIP)]
    else:   # ひげ斧：下へ垂れた刃・金のふち・赤い宝石・背のとげ・柄頭
        pts = [(0.02, L - 0.16), (0.02, L + 0.0), (0.18, L + 0.05), (0.33, L + 0.03), (0.37, L - 0.1), (0.34, L - 0.32), (0.28, L - 0.42), (0.22, L - 0.33), (0.2, L - 0.2), (0.02, L - 0.14)]
        def edge(P):
            x, y, z = P[..., 0], P[..., 1], P[..., 2]; d2 = poly2(x, y, pts)
            return np.maximum(np.maximum(np.abs(d2 + 0.018) - 0.014, np.abs(z) - 0.03), 0.16 - x)
        parts = [handle, (lambda P: slab(P, pts, 0.036, 0.008), BLADE), (edge, TRIM),
                 (lambda P: np.minimum(ell(P, (0.13, L - 0.06, 0.03), (0.035, 0.035, 0.02)), ell(P, (0.13, L - 0.06, -0.03), (0.035, 0.035, 0.02))), GEM),
                 (lambda P: cap(P, (0, L - 0.2, 0), (0, L - 0.12, 0), 0.046), TRIM),
                 (lambda P: slab(P, [(-0.02, L - 0.16), (-0.02, L - 0.02), (-0.2, L - 0.1)], 0.024, 0.006), BLADE),
                 (lambda P: cap(P, (0, L + 0.02, 0), (0, L + 0.12, 0), 0.026, 0.004), BLADE),
                 (lambda P: wrap(P, -0.12, 0.16, 0.035, 5), GRIP), (lambda P: ball(P, (0, -0.16, 0), 0.04), TRIM)]
    return parts

def spear(t):
    L = [0.95, 1.05, 1.2][t - 1]; HL = [0.24, 0.3, 0.38][t - 1]
    parts = [(lambda P: cap(P, (0, -0.75, 0), (0, L, 0), 0.024, 0.022), WOOD), (lambda P: blade(P, L - 0.02, L + HL, 0.05 + 0.01 * t, 0.02, 0.016, 0.55), BLADE)]
    if t == 1: parts += [(lambda P: cap(P, (0, L - 0.08, 0), (0, L, 0), 0.03), CLOTH)]   # 刃をしばった布
    if t >= 2: parts += [(lambda P: cap(P, (0, L - 0.08, 0), (0, L + 0.01, 0), 0.036, 0.03), TRIM),
                         (lambda P: np.minimum(cap(P, (0, L - 0.02, 0), (0.1, L - 0.1, 0), 0.016, 0.006), cap(P, (0, L - 0.02, 0), (-0.1, L - 0.1, 0), 0.016, 0.006)), TRIM)]
    if t == 3:
        def tas(P):
            d = 1e9
            for k in range(5):
                an = k * 1.257; o = (np.cos(an) * 0.025, L - 0.09, np.sin(an) * 0.025); e = (np.cos(an) * 0.06, L - 0.3, np.sin(an) * 0.06)
                d = np.minimum(d, cap(P, o, e, 0.014, 0.008))
            return d
        parts += [(tas, GEM), (lambda P: ball(P, (0, -0.77, 0), 0.032), TRIM)]
    parts += [(lambda P: wrap(P, -0.12, 0.12, 0.028, 4), GRIP)]
    return parts

def staff(t):
    top = [0.68, 0.78, 0.86][t - 1]
    if t == 1:   # 白木のねじれた枝に小さな玉
        def sh(P):
            x, y, z = P[..., 0], P[..., 1], P[..., 2]; q = np.stack([x - 0.012 * np.sin(y * 9), y, z - 0.012 * np.cos(y * 7)], -1)
            return cap(q, (0, -0.6, 0), (0, top, 0), 0.026, 0.03)
        parts = [(sh, WOOD), (lambda P: cap(P, (0, top - 0.02, 0), (0.06, top + 0.1, 0), 0.016, 0.008), WOOD), (lambda P: ball(P, (0.0, top + 0.07, 0), 0.05), ORB)]
    else:
        nC = 3 if t == 2 else 4; R = 0.075 if t == 2 else 0.095
        def claws(P):
            d = 1e9
            for k in range(nC):
                an = k / nC * 6.2832; d = np.minimum(d, cap(P, (0, top, 0), (np.cos(an) * R * 1.05, top + R * 1.1, np.sin(an) * R * 1.05), 0.018, 0.007))
            return d
        parts = [(lambda P: cap(P, (0, -0.6, 0), (0, top, 0), 0.028, 0.034), WOOD), (claws, TRIM if t == 3 else WOOD), (lambda P: ball(P, (0, top + R * 1.15, 0), R), ORB)]
        parts += [(lambda P: np.minimum(ring(P, 0.1, 0.034, 0.012), ring(P, 0.2, 0.034, 0.012)), TRIM if t == 3 else GRIP)]
        if t == 3: parts += [(lambda P: ball(P, (0, -0.62, 0), 0.035), TRIM), (lambda P: ring(P, top - 0.02, 0.036, 0.014), TRIM)]
    return parts

def shield(t):   # +Z が外。原点は盾のまん中（裏の取っ手）
    if t == 1:   # 丸い木の盾：板の溝・鉄のふちと玉
        R = 0.25
        def face(P):
            x, y, z = P[..., 0], P[..., 1], P[..., 2]; d = np.maximum(np.hypot(x, y) - R, np.abs(z) - 0.03)
            g = np.maximum(np.abs(((y + 0.5) % 0.12) - 0.06) - 0.006, 0.03 - z + 0.004 * 0) ; return np.maximum(d, -np.maximum(np.abs(((y + 0.5) % 0.12) - 0.06) - 0.005, -(z - 0.024)))
        return [(face, FACE), (lambda P: torus_z(P, (0, 0, 0.01), R, 0.022), IRON), (lambda P: ell(P, (0, 0, 0.035), (0.055, 0.055, 0.04)), IRON)]
    S = 1.0 if t == 2 else 1.22
    pts = [(-0.24 * S, 0.27 * S), (0.24 * S, 0.27 * S), (0.24 * S, 0.0), (0.15 * S, -0.2 * S), (0.0, -0.32 * S), (-0.15 * S, -0.2 * S), (-0.24 * S, 0.0)]
    def body(P):   # 少しふくらんだ面
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; zz = z + 0.08 * (x * x + y * y) / (0.3 * S) ** 2
        return np.maximum(poly2(x, y, pts), np.abs(zz) - 0.028)
    def rim(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; zz = z + 0.08 * (x * x + y * y) / (0.3 * S) ** 2
        return np.maximum(np.abs(poly2(x, y, pts) + 0.016) - 0.016, np.abs(zz - 0.008) - 0.036)
    parts = [(body, FACE), (rim, TRIM if t == 3 else IRON), (lambda P: ell(P, (0, 0.02 * S, 0.04), (0.055, 0.055, 0.04)), GEM if t == 3 else IRON)]
    if t == 3:
        def cross(P):
            x, y, z = P[..., 0], P[..., 1], P[..., 2]; zz = z + 0.08 * (x * x + y * y) / (0.3 * S) ** 2
            return np.maximum(np.minimum(np.maximum(np.abs(x) - 0.03, np.abs(y + 0.03) - 0.22), np.maximum(np.abs(y - 0.08) - 0.03, np.abs(x) - 0.18)), np.abs(zz - 0.02) - 0.024)
        parts.insert(1, (cross, TRIM))
    return parts

def fist(t):   # 原点は手、+Y が指先の向き
    if t == 1:
        def wr(P):
            x, y, z = P[..., 0], P[..., 1], P[..., 2]; return ell(P, (0, 0.0, 0), (0.07, 0.09, 0.065)) - 0.004 * np.sin(y * 70) ** 2
        return [(wr, CLOTH)]
    parts = [(lambda P: ell(P, (0, 0.0, 0), (0.075, 0.095, 0.07)), BLADE), (lambda P: cap(P, (0, -0.13, 0), (0, -0.05, 0), 0.075, 0.07), TRIM if t == 3 else IRON)]
    def sp(P):
        d = 1e9
        for k in range(3):
            o = (-0.04 + 0.04 * k, 0.07, 0.045); d = np.minimum(d, cap(P, o, (o[0], 0.1, 0.11), 0.017, 0.003))
        return d
    parts += [(sp, TRIM if t == 3 else BLADE)]
    return parts

def bow(t):   # 原点は握り、弓の背は +Z、弓はずは -Z へ
    def limb(P):
        d = 1e9; n = 10
        for s in (-1, 1):
            for k in range(n):
                y0 = s * (0.05 + k / n * 0.57); y1 = s * (0.05 + (k + 1) / n * 0.57)
                lz = lambda y: -0.3 * (abs(y) / 0.62) ** 1.8 + (0.05 * np.sin(abs(y) / 0.62 * np.pi) if t == 3 else 0)
                r0 = 0.03 - 0.014 * k / n; r1 = 0.03 - 0.014 * (k + 1) / n
                d = np.minimum(d, cap(P, (0, y0, lz(y0)), (0, y1, lz(y1)), r0, r1))
        return d
    parts = [(limb, WOOD), (lambda P: cap(P, (0, -0.09, 0), (0, 0.09, 0), 0.036), GRIP)]
    if t >= 2: parts += [(lambda P: np.minimum(ball(P, (0, 0.62, -0.3 + (0.0 if t == 2 else 0.0)), 0.026), ball(P, (0, -0.62, -0.3)), 0.026) if False else np.minimum(ball(P, (0, 0.62, -0.3), 0.026), ball(P, (0, -0.62, -0.3), 0.026)), TRIM if t == 3 else HORN)]
    if t == 3: parts += [(lambda P: np.minimum(ring(P, 0.1, 0.036, 0.01), ring(P, -0.1, 0.036, 0.01)), TRIM)]
    return parts

def club(t):   # オークのこん棒：太くなる木に鉄のびょう
    def body(P): return cap(P, (0, -0.14, 0), (0, 0.78, 0), 0.035, 0.11)
    def studs(P):
        d = 1e9
        for k in range(10):
            yy = 0.48 + 0.07 * (k % 4); an = k * 2.4; r = 0.035 + 0.075 * (yy + 0.14) / 0.92
            d = np.minimum(d, ball(P, (np.cos(an) * r, yy, np.sin(an) * r), 0.024))
        return d
    return [(body, WOOD), (studs, IRON), (lambda P: wrap(P, -0.12, 0.1, 0.042, 3), GRIP)]

# ---------- 網にする ----------
def bake(parts, h=0.008):
    # 範囲：粗い格子で形のある所を探す
    g = np.mgrid[-1.0:1.0:0.03, -0.9:1.7:0.03, -0.5:0.5:0.03].reshape(3, -1).T
    d = np.min([f(g) for f, m in parts], axis=0); pts = g[d < 0.03]
    lo = pts.min(0) - 0.05; hi = pts.max(0) + 0.05
    xs = np.arange(lo[0], hi[0], h); ys = np.arange(lo[1], hi[1], h); zs = np.arange(lo[2], hi[2], h)
    G = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1)
    D = np.min([f(G) for f, m in parts], axis=0)
    V, F, Nn, _ = measure.marching_cubes(D, 0.0, spacing=(h, h, h))
    V = V + lo; F = F[:, ::-1]
    dm = np.stack([f(V) for f, m in parts]); M = np.array([m for f, m in parts])[np.argmin(dm, 0)]
    # 法線：形の式の傾き
    e = 0.002; Nv = np.zeros_like(V)
    for i in range(3):
        o = np.zeros(3); o[i] = e; Nv[:, i] = np.min([f(V + o) for f, m in parts], 0) - np.min([f(V - o) for f, m in parts], 0)
    Nv /= np.linalg.norm(Nv, axis=1, keepdims=True) + 1e-9
    return V, Nv, M, F

def simplify(V, N, M, F, target):
    C = np.stack([M * 23 % 256, M * 57 % 256, M * 91 % 256], 1).astype(np.float64)
    WP = np.zeros(len(V), np.uint8)
    r = qem.simplify(V.astype(np.float64), C, F.astype(np.int64), WP, target, 0.02)
    return r

def encode(name, V, N, M, F):
    rng = np.random.default_rng(len(name)); sh = (200 + 40 * np.sin(V[:, 0] * 37 + V[:, 1] * 23) * np.cos(V[:, 2] * 41 + V[:, 1] * 11)).clip(0, 255).astype(np.uint8)
    b = struct.pack('<B', len(name)) + name.encode() + struct.pack('<II', len(V), len(F))
    b += np.round(V * 4000).clip(-32767, 32767).astype('<i2').tobytes() + np.round(N * 127).astype(np.int8).tobytes() + M.astype(np.uint8).tobytes() + sh.tobytes() + F.astype('<u2').tobytes()
    return b

if __name__ == '__main__':
    import sys
    only = sys.argv[1:]
    J = []
    for nm, fn, tiers in [('sword', sword, 3), ('dagger', dagger, 3), ('axe', axe, 3), ('spear', spear, 3), ('staff', staff, 3), ('shield', shield, 3), ('fist', fist, 3), ('bow', bow, 3), ('club', club, 1)]:
        for t in range(1, tiers + 1):
            key = '%s%d' % (nm, t)
            if only and key not in only: continue
            V, N, M, F = bake(fn(t))
            nv0 = len(V); keep, F2 = simplify(V, N, M, F, 1100 if nm in ('shield', 'axe') else 800)
            V2 = V[keep]; M2 = M[keep]; N2 = N[keep]
            # 面の向き：法線（形の式）と面の向きが逆なら入れかえる
            fn_ = np.cross(V2[F2[:, 1]] - V2[F2[:, 0]], V2[F2[:, 2]] - V2[F2[:, 0]]); sg = (fn_ * (N2[F2[:, 0]] + N2[F2[:, 1]] + N2[F2[:, 2]])).sum(1)
            F2 = np.where((sg < 0)[:, None], F2[:, ::-1], F2)
            J.append(encode(key, V2, N2, M2, F2)); print(key, nv0, '->', len(V2), len(F2))
    blob = b'WPN1' + struct.pack('<I', len(J)) + b''.join(J)
    gzip.open('../lite/wpn30.bin.gz', 'wb', 9).write(blob); print('bytes', len(gzip.compress(blob, 9)))
