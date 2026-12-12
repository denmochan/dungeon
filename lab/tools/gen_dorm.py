# 宿舎の形（12/12 本人「宿舎もっとこだわりたい」→ まずゴブリンのテントだけ、魔物と同じ作り方で作り直して見比べる）
# 形の式（SDF）→ 網（marching cubes）→ 軽くする（QEM）。色は頂点ごとに持つ（宿舎は種族の色にしない）
# 向き：+Z が入口（部屋のまん中を向く側）、+Y が上。単位はメートル。原点は地面のまん中
# 出力：../lite/dorm30.bin.gz（'DRM1'、個数、[名前の長さ・名前・NV・NT・位置int16(1/4000)・法線int8・色u8×3・面u16]）
import numpy as np, gzip, struct, importlib.util, sys
from skimage import measure
spec = importlib.util.spec_from_file_location('qem', 'qem.py'); qem = importlib.util.module_from_spec(spec); spec.loader.exec_module(qem)

def cl(x, a, b): return np.minimum(np.maximum(x, a), b)
def cap(P, a, b, r0, r1=None):
    r1 = r0 if r1 is None else r1; a = np.array(a, float); b = np.array(b, float); ba = b - a; pa = P - a
    h = cl((pa @ ba) / (ba @ ba), 0, 1); return np.linalg.norm(pa - h[..., None] * ba, axis=-1) - (r0 + (r1 - r0) * h)
def ball(P, c, r): return np.linalg.norm(P - np.array(c, float), axis=-1) - r
def ell(P, c, r):
    q = (P - np.array(c, float)) / np.array(r, float); return (np.linalg.norm(q, axis=-1) - 1) * min(r)
def rbox(P, c, h, r=0.02, ry=0.0):   # 角の丸い箱（Y まわりに ry 回す）
    q = P - np.array(c, float); cs, sn = np.cos(ry), np.sin(ry); x = q[..., 0] * cs - q[..., 2] * sn; z = q[..., 0] * sn + q[..., 2] * cs
    d = np.stack([np.abs(x), np.abs(q[..., 1]), np.abs(z)], -1) - (np.array(h, float) - r)
    return np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(d.max(-1), 0) - r
def smin(a, b, k):
    h = cl(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def noise3(P, s):   # 軽いでこぼこ
    x, y, z = P[..., 0] * s, P[..., 1] * s, P[..., 2] * s
    return np.sin(x * 1.7 + np.sin(z * 1.3)) * np.cos(z * 1.9 + np.sin(y * 2.1)) * np.sin(y * 1.1 + x * 0.7)

# 色
HIDE = (128, 104, 66); HIDE2 = (96, 120, 64); HIDE3 = (150, 84, 52); INNER = (30, 22, 18); WOOD = (112, 78, 46); WOOD2 = (84, 58, 36)
ROPE = (170, 146, 96); STONE = (112, 106, 98); BONE = (226, 214, 186); EMBER = (255, 150, 60); ASH = (60, 52, 46); IRON = (120, 122, 130); RED = (150, 44, 36); STRAW = (190, 160, 90)

# ---------- テント ----------
def tent(R, H, npole, seed, door=True):
    """皮を張った円すいのテント。柱のあいだで布がたるみ、すそが広がる。入口（+Z）は三角に開いて、中は暗い"""
    rng = np.random.default_rng(seed); poles = [(i + 0.5) / npole * 2 * np.pi + rng.uniform(-0.12, 0.12) for i in range(npole)]
    def radius(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; th = np.arctan2(x, z); t = cl(y / H, 0, 1)
        sag = 0.5 - 0.5 * np.cos(npole * (th - poles[0]))   # 柱の所 0、あいだ 1
        r = R * (1 - t) ** 0.95 * (1 - 0.09 * sag * np.sin(np.pi * cl(t * 1.1, 0, 1)))   # 柱のあいだがへこむ
        r = r + 0.10 * np.exp(-y / 0.18) * (1 + 0.5 * sag)   # すそが少し広がる
        r = r + 0.025 * noise3(P, 6)   # 皮のしわ
        return r
    def outer(P):
        y = P[..., 1]; d = (np.hypot(P[..., 0], P[..., 2]) - radius(P)) * 0.75
        return np.maximum(d, np.maximum(-y, y - H))
    def inner(P):
        y = P[..., 1]; d = (np.hypot(P[..., 0], P[..., 2]) - (radius(P) - 0.07)) * 0.75
        return np.maximum(d, np.maximum(-y - 0.1, y - (H - 0.25)))
    def opening(P):   # 入口の三角
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; hd = H * 0.62; w = 0.62 * R * cl(1 - y / hd, 0, 1) + 0.04
        return np.maximum(np.maximum(np.abs(x) - w, y - hd), -z)
    def shell(P):
        d = np.maximum(outer(P), -inner(P))
        if door: d = np.maximum(d, -opening(P))
        return d
    def col(V):   # 継ぎはぎの皮：角度と高さで区切った四角に、ちがう色の皮
        th = np.arctan2(V[:, 0], V[:, 2]); y = V[:, 1]; c = np.tile(np.array(HIDE, float), (len(V), 1))
        cell = (np.floor((th + np.pi) / (2 * np.pi) * 7).astype(int) * 5 + np.floor(y / (H / 4)).astype(int)) % 11
        c[cell == 3] = HIDE2; c[cell == 7] = HIDE3; c[(cell == 5) & (y < H * 0.5)] = HIDE2
        seam = (np.abs(((th + np.pi) / (2 * np.pi) * 7) % 1 - 0.5) > 0.47) | (np.abs((y / (H / 4)) % 1 - 0.5) > 0.46)   # 縫い目
        c[seam] *= 0.72
        din = inner(V); dout = outer(V); c[np.abs(din) < np.abs(dout) - 0.005] = INNER   # 内側（外の面より内の面に近い所）
        c *= (0.92 + 0.08 * noise3(V, 9))[:, None]
        return c
    parts = [(shell, col)]
    # 柱：テントの中から、てっぺんを突き抜けて広がる
    for i, a in enumerate(poles):
        top = (np.sin(a) * 0.20, H + 0.35 + 0.08 * (i % 2), np.cos(a) * 0.20); bot = (np.sin(a) * R * 0.92, 0.0, np.cos(a) * R * 0.92)
        mid = (np.sin(a) * 0.05, H - 0.15, np.cos(a) * 0.05)
        parts.append((lambda P, mid=mid, top=top: cap(P, mid, top, 0.045, 0.03), WOOD2))
    parts.append((lambda P: np.hypot(np.hypot(P[..., 0], P[..., 2]) - 0.12, P[..., 1] - (H - 0.02)) - 0.04, ROPE))   # 柱をしばる縄
    # すその石
    for k in range(npole * 2):
        a = (k + 0.25) / (npole * 2) * 2 * np.pi
        if door and np.cos(a) > 0.82: continue
        parts.append((lambda P, a=a, k=k: ell(P, (np.sin(a) * (R + 0.12), 0.06, np.cos(a) * (R + 0.12)), (0.13 + 0.03 * (k % 3), 0.09, 0.11)), STONE))
    if door:   # 入口の布：片側をめくって柱にしばってある
        hd = H * 0.62
        def flap(P):
            q = P - np.array([0.62 * R * 0.55, hd * 0.42, R * 0.48]); cs, sn = np.cos(-0.7), np.sin(-0.7); x = q[..., 0] * cs - q[..., 2] * sn; z = q[..., 0] * sn + q[..., 2] * cs
            w = 0.28 * cl(1 - (q[..., 1] + hd * 0.42) / hd, 0.15, 1)
            return np.maximum(np.maximum(np.abs(x) - w, np.abs(z) - 0.035 - 0.02 * np.sin(q[..., 1] * 9)), np.abs(q[..., 1]) - hd * 0.42)
        parts.append((flap, HIDE3))
        parts.append((lambda P: np.hypot(np.hypot(P[..., 0] - 0.62 * R * 0.62, P[..., 2] - R * 0.5) - 0.09, P[..., 1] - hd * 0.55) - 0.025, ROPE))
    return parts

def offset(parts, d):   # 部品をずらす
    dx = np.array(d, float); return [((lambda P, f=f: f(P - dx)), (c if not callable(c) else (lambda V, c=c: c(V - dx)))) for f, c in parts]

def campfire(x, z, big):
    out = []
    for k in range(8):   # 石の輪
        a = k / 8 * 2 * np.pi; out.append((lambda P, a=a: ell(P, (x + np.cos(a) * 0.42, 0.06, z + np.sin(a) * 0.42), (0.12, 0.08, 0.1)), STONE))
    for k in range(3 if big else 2):   # まき
        a = k * 2.1 + 0.4; out.append((lambda P, a=a: cap(P, (x + np.cos(a) * 0.36, 0.05, z + np.sin(a) * 0.36), (x - np.cos(a) * 0.05, 0.28, z - np.sin(a) * 0.05), 0.045), WOOD2))
    out.append((lambda P: ell(P, (x, 0.03, z), (0.3, 0.05, 0.3)), ASH))
    def flame(P):   # 火：ねじれた細い炎の束
        d = 1e9
        for k in range(4):
            a = k * 1.6; b = (x + np.cos(a) * 0.08, 0.05, z + np.sin(a) * 0.08); t = (x + np.cos(a + 1) * 0.04, 0.45 + 0.12 * (k % 2), z + np.sin(a + 1) * 0.04)
            d = np.minimum(d, cap(P, b, t, 0.1, 0.01))
        return d
    out.append((flame, EMBER))
    if big:   # なべを吊るす三脚
        for k in range(3):
            a = k / 3 * 2 * np.pi + 0.3; out.append((lambda P, a=a: cap(P, (x + np.cos(a) * 0.55, 0.0, z + np.sin(a) * 0.55), (x, 1.05, z), 0.03), WOOD))
        out.append((lambda P: np.maximum(ball(P, (x, 0.62, z), 0.2), P[..., 1] - 0.72), IRON))
        out.append((lambda P: cap(P, (x, 0.72, z), (x, 1.02, z), 0.008), ROPE))
    return out

def crate(x, z, s, ry, h=None):
    h = h or s
    def col(V):
        q = V - np.array([x, h, z]); cs, sn = np.cos(ry), np.sin(ry); u = q[:, 0] * cs - q[:, 2] * sn
        c = np.tile(np.array(WOOD, float), (len(V), 1)); band = (np.abs(q[:, 1]) > h * 0.72) | (np.abs(np.abs(u) - s * 0.82) < s * 0.09)
        c[band] = WOOD2; c[(np.abs((q[:, 1] / (h * 2 / 3)) % 1 - 0.5) > 0.46)] *= 0.75; return c
    return [(lambda P: rbox(P, (x, h, z), (s, h, s), 0.03, ry), col)]

def skull(c, s):
    cx, cy, cz = c
    def f(P):
        d = smin(ball(P, (cx, cy, cz), 0.17 * s), rbox(P, (cx, cy - 0.12 * s, cz + 0.05 * s), (0.09 * s, 0.06 * s, 0.08 * s), 0.03 * s), 0.05 * s)
        for sx in (-1, 1): d = np.maximum(d, -ball(P, (cx + sx * 0.065 * s, cy + 0.0, cz + 0.15 * s), 0.05 * s))   # 目のあな
        return d
    return [(f, BONE), (lambda P: ball(P, (cx - 0.065 * s, cy, cz + 0.13 * s), 0.035 * s), INNER), (lambda P: ball(P, (cx + 0.065 * s, cy, cz + 0.13 * s), 0.035 * s), INNER)]

def totem(x, z, H):   # ドクロの柱：角のついた頭骨と、羽と布
    out = [(lambda P: cap(P, (x, 0, z), (x, H, z), 0.07, 0.05), WOOD)]
    out += skull((x, H + 0.1, z + 0.03), 1.3)
    for sx in (-1, 1): out.append((lambda P, sx=sx: cap(P, (x + sx * 0.14, H + 0.2, z), (x + sx * 0.36, H + 0.5, z - 0.05), 0.045, 0.01), BONE))   # 角
    out.append((lambda P: rbox(P, (x + 0.12, H - 0.45, z + 0.03), (0.13, 0.28, 0.012), 0.008, 0.2), RED))   # 布
    out.append((lambda P: np.hypot(np.hypot(P[..., 0] - x, P[..., 2] - z) - 0.075, P[..., 1] - (H - 0.15)) - 0.02, ROPE))
    for k in range(3): out += skull((x + 0.12 * np.cos(k * 2.1), 0.12, z + 0.12 * np.sin(k * 2.1) + 0.15), 0.6) if k == 0 else []
    return out

def rack(x, z, ry):   # 武器立て：横木に槍と斧
    cs, sn = np.cos(ry), np.sin(ry); T = lambda u, y, w: (x + u * cs + w * sn, y, z - u * sn + w * cs)
    out = []
    for u in (-0.55, 0.55): out.append((lambda P, u=u: cap(P, T(u, 0, 0), T(u, 1.0, 0), 0.05), WOOD))
    out.append((lambda P: cap(P, T(-0.62, 0.86, 0), T(0.62, 0.86, 0), 0.04), WOOD2))
    for k, u in enumerate((-0.35, -0.05, 0.28)):
        top = T(u + 0.05, 1.6 if k != 1 else 1.3, -0.12); out.append((lambda P, u=u, top=top: cap(P, T(u, 0, 0.18), top, 0.025), WOOD2))
        if k != 1: out.append((lambda P, top=top: ell(P, top, (0.04, 0.16, 0.04)), IRON))   # 槍の穂
        else: out.append((lambda P, top=top: rbox(P, (top[0], top[1] - 0.08, top[2]), (0.16, 0.11, 0.02), 0.01, ry), IRON))   # 斧の刃
    return out

def bedroll(x, z, ry):
    return [(lambda P: cap(P, (x - 0.45 * np.cos(ry), 0.1, z + 0.45 * np.sin(ry)), (x + 0.45 * np.cos(ry), 0.1, z - 0.45 * np.sin(ry)), 0.1), STRAW),
            (lambda P: np.hypot(np.hypot(P[..., 1] - 0.1, (P[..., 2] - z) * np.cos(ry) + (P[..., 0] - x) * np.sin(ry)) - 0.105, (P[..., 0] - x) * np.cos(ry) - (P[..., 2] - z) * np.sin(ry)) - 0.02, ROPE)]

def stakes(n, R, a0, a1, h):   # とがった杭の柵
    out = []
    for k in range(n):
        a = a0 + (a1 - a0) * k / (n - 1); x, z = np.sin(a) * R, np.cos(a) * R; hh = h * (0.85 + 0.25 * ((k * 7) % 3) / 2)
        out.append((lambda P, x=x, z=z, hh=hh: cap(P, (x, 0, z), (x * 1.03, hh, z * 1.03), 0.06, 0.005), WOOD))
    am = (a0 + a1) / 2; aw = (a1 - a0) / 2
    def rope(P):   # 杭と杭のあいだだけ縄を張る
        th = np.arctan2(P[..., 0], P[..., 2]); dth = np.abs((th - am + np.pi) % (2 * np.pi) - np.pi)
        return np.maximum(np.hypot(np.hypot(P[..., 0], P[..., 2]) - R, P[..., 1] - h * 0.5) - 0.03, (dth - aw) * R)
    out.append((rope, ROPE))
    return out

def gob(lv):
    if lv == 1:
        P = tent(1.15, 2.0, 5, 1) + campfire(1.3, 1.0, False) + bedroll(-1.25, 0.9, 0.5)
    elif lv == 2:
        P = tent(1.4, 2.5, 6, 2) + campfire(1.55, 1.25, True) + crate(-1.55, 0.7, 0.28, 0.4) + crate(-1.85, 0.05, 0.22, -0.2) + offset(crate(0, 0, 0.19, 0.9), (-1.5, 0.56, 0.72)) + bedroll(1.2, -1.2, 1.2)
    else:
        P = tent(1.6, 2.9, 7, 3) + offset(tent(0.75, 1.35, 5, 4, door=True), (-1.75, 0, -1.0)) + campfire(1.75, 1.35, True) + crate(-1.6, 1.0, 0.28, 0.4) + offset(crate(0, 0, 0.2, 0.9), (-1.55, 0.56, 1.05)) \
            + totem(0.9, -1.75, 2.3) + rack(-0.2, 1.95, 0.0) + stakes(9, 2.55, 2.2, 4.1, 1.0)
    return P

# ---------- 網にする ----------
def bake(parts, h):
    g = np.mgrid[-3.2:3.2:0.08, -0.2:3.8:0.08, -3.2:3.2:0.08].reshape(3, -1).T
    d = np.full(len(g), 1e9)
    for f, c in parts: d = np.minimum(d, f(g))
    pts = g[d < 0.08]; lo = pts.min(0) - 0.06; hi = pts.max(0) + 0.06; lo[1] = max(lo[1], -0.02)
    xs = np.arange(lo[0], hi[0], h); ys = np.arange(lo[1], hi[1], h); zs = np.arange(lo[2], hi[2], h)
    G = np.stack(np.meshgrid(xs, ys, zs, indexing='ij'), -1).reshape(-1, 3)
    D = np.full(len(G), 1e9)
    for f, c in parts: D = np.minimum(D, f(G))
    D = np.maximum(D, -(G[:, 1] - 0.0))   # 地面で切る（底は出さない）
    D = D.reshape(len(xs), len(ys), len(zs))
    V, F, _, _ = measure.marching_cubes(D, 0.0, spacing=(h, h, h)); V = V + lo; F = F[:, ::-1]
    dm = np.stack([f(V) for f, c in parts]); idx = np.argmin(dm, 0)
    C = np.zeros((len(V), 3))
    for k, (f, c) in enumerate(parts):
        m = idx == k
        if not m.any(): continue
        C[m] = c(V[m]) if callable(c) else np.array(c, float)
    e = 0.004; Nv = np.zeros_like(V)
    def D1(Q):
        d = np.full(len(Q), 1e9)
        for f, c in parts: d = np.minimum(d, f(Q))
        return d
    for i in range(3):
        o = np.zeros(3); o[i] = e; Nv[:, i] = D1(V + o) - D1(V - o)
    Nv /= np.linalg.norm(Nv, axis=1, keepdims=True) + 1e-9
    return V, Nv, C, F

def encode(name, V, N, C, F):
    b = struct.pack('<B', len(name)) + name.encode() + struct.pack('<II', len(V), len(F))
    b += np.round(V * 4000).clip(-32767, 32767).astype('<i2').tobytes() + np.round(N * 127).astype(np.int8).tobytes() + C.clip(0, 255).astype(np.uint8).tobytes() + F.astype('<u2').tobytes()
    return b

if __name__ == '__main__':
    J = []
    for lv, tgt in ((1, 3000), (2, 4500), (3, 7000)):
        if len(sys.argv) > 1 and str(lv) not in sys.argv[1:]: continue
        V, N, C, F = bake(gob(lv), 0.028 if lv < 3 else 0.034)
        WP = np.zeros(len(V), np.uint8); keep, F2 = qem.simplify(V.astype(np.float64), C.astype(np.float64), F.astype(np.int64), WP, tgt, 0.02)
        V2, N2, C2 = V[keep], N[keep], C[keep]
        fn_ = np.cross(V2[F2[:, 1]] - V2[F2[:, 0]], V2[F2[:, 2]] - V2[F2[:, 0]]); sg = (fn_ * (N2[F2[:, 0]] + N2[F2[:, 1]] + N2[F2[:, 2]])).sum(1)
        F2 = np.where((sg < 0)[:, None], F2[:, ::-1], F2)
        J.append(encode('gob%d' % lv, V2, N2, C2, F2)); print('gob', lv, len(V), '->', len(V2), len(F2), flush=True)
    blob = b'DRM1' + struct.pack('<I', len(J)) + b''.join(J)
    gzip.open('../lite/dorm30.bin.gz', 'wb', 9).write(blob); print('bytes', len(gzip.compress(blob, 9)))
