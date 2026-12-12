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

# ---------- 宿舎らしさ（12/12 本人「しっかり宿舎やなーって一目でわかるくらい」）----------
# 一目で「住まい」に見せる手がかり：木の床の上に建つ・入口が開いて中が暖かく光る・中に寝床が並ぶ・入口に看板と灯り・外に生活の物（洗濯物・たる・なべ）
CANVAS = (176, 150, 104); CANVAS2 = (120, 132, 78); CANVAS3 = (160, 96, 62); WARM = (150, 92, 50); LAMP = (255, 214, 120); PLANK = (126, 92, 58); PLANK2 = (98, 70, 44); PAINT = (176, 40, 34); RAG1 = (150, 60, 50); RAG2 = (90, 110, 150); RAG3 = (200, 186, 140)

def rtent(L, W, H, ribs, seed, z0=0.0, x0=0.0, sign=True):
    """棟のあるテント（入口は +Z の妻側）。骨組みのあいだで布がたるむ。中は暖かい色"""
    hw = W / 2
    def half(P):   # 断面の半分の幅（高さ y で）
        y = P[..., 1]; t = cl(y / H, 0, 1); zz = (P[..., 2] - z0) / L + 0.5
        sag = np.sin(np.pi * ((zz * ribs) % 1)) ** 2   # 骨と骨のあいだ
        return hw * (1 - t) * (1 - 0.05 * sag) + 0.06 * np.exp(-y / 0.12) + 0.012 * noise3(P, 7)
    def outer(P):
        x = P[..., 0] - x0; y = P[..., 1]; z = P[..., 2] - z0
        return np.maximum(np.maximum((np.abs(x) - half(P)) * 0.8, np.abs(z) - L / 2), np.maximum(-y, y - H))
    def inner(P):
        x = P[..., 0] - x0; y = P[..., 1]; z = P[..., 2] - z0
        return np.maximum(np.maximum((np.abs(x) - half(P) + 0.06) * 0.8, np.abs(z) - L / 2 + 0.06), np.maximum(-y - 0.1, y - H + 0.08))
    def door(P):
        x = P[..., 0] - x0; y = P[..., 1]; z = P[..., 2] - z0; hd = H * 0.86
        return np.maximum(np.maximum(np.abs(x) - (hw * 0.78 * cl(1 - y / hd, 0, 1) + 0.03), y - hd), L / 2 - 0.12 - z)
    def shell(P): return np.maximum(np.maximum(outer(P), -inner(P)), -door(P))
    def col(V):
        x = V[:, 0] - x0; y = V[:, 1]; z = V[:, 2] - z0; c = np.tile(np.array(CANVAS, float), (len(V), 1))
        rg = np.random.default_rng(seed + 11); sd = np.sign(x)   # 継ぎはぎ：大きさのちがう当て布を数枚（左右べつべつ）
        for k in range(10):
            zc = rg.uniform(-0.45, 0.45) * L; yc = rg.uniform(0.12, 0.7) * H; w = rg.uniform(0.2, 0.5); h2 = rg.uniform(0.15, 0.32); side = rg.choice([-1, 1]); pc = [CANVAS2, CANVAS3, (140, 120, 84)][k % 3]
            m = (np.abs(z - zc) < w) & (np.abs(y - yc) < h2) & (sd == side); edge = m & ((np.abs(np.abs(z - zc) - w) < 0.025) | (np.abs(np.abs(y - yc) - h2) < 0.025))
            c[m] = pc; c[edge] *= 0.62   # 縫い目
        rib = np.abs(((z / L + 0.5) * ribs) % 1 - 0.5) > 0.47; c[rib] *= 0.8   # 骨の線
        c *= (0.9 + 0.1 * np.sin(y * 13 + z * 3))[:, None]   # 布の色むら
        hem = y < 0.16; c[hem] *= 0.8
        din = inner(V); dout = outer(V); ins = np.abs(din) < np.abs(dout) - 0.004
        lamp = np.exp(-np.linalg.norm(V - np.array([x0, H * 0.62, z0 + L * 0.1]), axis=1) / 1.1)
        c[ins] = (np.array(WARM, float) * (0.55 + 0.9 * lamp[ins, None])).clip(0, 255)   # 中は灯りで暖かい
        c *= (0.93 + 0.07 * noise3(V, 9))[:, None]; return c
    parts = [(shell, col)]
    # 骨組み：両方の妻に A の字の柱（上で交差して突き出る）・棟木
    for zz in (z0 - L / 2 - 0.02, z0 + L / 2 + 0.02):
        for sx in (-1, 1):
            parts.append((lambda P, zz=zz, sx=sx: cap(P, (x0 + sx * (hw + 0.05), 0, zz), (x0 - sx * 0.22, H + 0.28, zz), 0.05, 0.04), WOOD2))
    parts.append((lambda P: cap(P, (x0, H + 0.02, z0 - L / 2 - 0.3), (x0, H + 0.02, z0 + L / 2 + 0.3), 0.045), WOOD))
    if sign:   # 棟の先に赤い三角の旗
        def pen(P):
            x = P[..., 0] - x0; y = P[..., 1] - (H + 0.02); z = -(P[..., 2] - (z0 - L / 2 - 0.3))
            t = cl(z / 0.7, 0, 1); return np.maximum(np.maximum(np.abs(x - 0.03 * np.sin(z * 8)) - 0.012, np.abs(y + 0.22 * (1 - t) - 0.0) - 0.2 * (1 - t) - 0.005), np.maximum(-z, z - 0.7))
        parts.append((pen, PAINT))
    for zz in (z0 - L / 2 - 0.02, z0 + L / 2 + 0.02):   # 交差を縛る縄
        parts.append((lambda P, zz=zz: np.hypot(np.hypot(P[..., 0] - x0, P[..., 1] - H - 0.02) - 0.07, P[..., 2] - zz) - 0.03, ROPE))
    # 張り綱と杭（左右）
    for zz in np.linspace(z0 - L / 2 + 0.2, z0 + L / 2 - 0.2, 2):
        for sx in (-1, 1):
            a = (x0 + sx * hw * 0.55, H * 0.45, zz); b = (x0 + sx * (hw + 0.75), 0.05, zz)
            parts.append((lambda P, a=a, b=b: cap(P, a, b, 0.012), ROPE)); parts.append((lambda P, b=b: cap(P, (b[0], 0, b[2]), (b[0] + 0.03 * np.sign(b[0] - x0), 0.22, b[2]), 0.035, 0.015), WOOD2))
    # 入口の布：両側にめくって縛ってある
    hd = H * 0.86
    for sx in (-1, 1):   # 入口の布：両側に巻き上げて縄で留めてある
        ex = x0 + sx * (hw * 0.78 + 0.08); zz = z0 + L / 2 + 0.05
        parts.append((lambda P, ex=ex, zz=zz, sx=sx: cap(P, (ex + sx * 0.02, 0.12, zz), (ex - sx * hw * 0.62, hd * 0.92, zz), 0.075, 0.045), CANVAS3))
        for t in (0.35, 0.7):
            px = ex - sx * hw * 0.62 * t + sx * 0.02 * (1 - t); py = 0.12 + (hd * 0.92 - 0.12) * t
            parts.append((lambda P, px=px, py=py, zz=zz: np.hypot(np.hypot(P[..., 0] - px, P[..., 2] - zz) - 0.08, P[..., 1] - py) - 0.02, ROPE))
    # 中：寝床（左右に並ぶ）・まん中に吊るした灯り
    nb = max(1, int(L / 1.1))
    for k in range(nb):
        zz = z0 - L / 2 + 0.55 + k * (L - 1.1) / max(1, nb - 1) if nb > 1 else z0 - 0.2
        for sx in (-1, 1):
            bx = x0 + sx * (hw * 0.55)
            parts.append((lambda P, bx=bx, zz=zz: rbox(P, (bx, 0.16, zz), (0.24, 0.07, 0.42), 0.02), PLANK2))
            parts.append((lambda P, bx=bx, zz=zz: rbox(P, (bx, 0.27, zz), (0.21, 0.06, 0.38), 0.05), STRAW))
            parts.append((lambda P, bx=bx, zz=zz: ell(P, (bx, 0.33, zz - 0.28), (0.13, 0.06, 0.08)), RAG3))   # まくら
    parts.append((lambda P: cap(P, (x0, H - 0.05, z0 + L * 0.1), (x0, H * 0.7, z0 + L * 0.1), 0.012), ROPE))
    parts.append((lambda P: ball(P, (x0, H * 0.62, z0 + L * 0.1), 0.11), LAMP))
    # 看板：入口の上、A の字の交差に釘で打った板。赤いゴブリンの印（角の生えた顔）
    if sign:
        sc = (x0, H * 0.93, z0 + L / 2 + 0.1)
        def board(P): return rbox(P, sc, (0.46, 0.22, 0.035), 0.02, 0.0)
        def bcol(V):
            c = np.tile(np.array(PAINT, float), (len(V), 1)); edge = (np.abs(V[:, 0] - sc[0]) > 0.39) | (np.abs(V[:, 1] - sc[1]) > 0.15); c[edge] = PLANK2; return c
        fz = sc[2] + 0.04   # 印は浮き彫り（板の上に骨色の顔・角・目のあな）
        def face(P):
            d = smin(ell(P, (sc[0], sc[1] + 0.01, fz), (0.13, 0.12, 0.04)), ell(P, (sc[0], sc[1] - 0.08, fz + 0.005), (0.08, 0.05, 0.035)), 0.03)
            for sx in (-1, 1): d = np.maximum(d, -ell(P, (sc[0] + sx * 0.05, sc[1] + 0.02, fz + 0.035), (0.035, 0.03, 0.03)))
            return d
        parts.append((face, BONE))
        for sx in (-1, 1):
            parts.append((lambda P, sx=sx: cap(P, (sc[0] + sx * 0.1, sc[1] + 0.07, fz), (sc[0] + sx * 0.27, sc[1] + 0.2, fz + 0.01), 0.03, 0.008), BONE))
            parts.append((lambda P, sx=sx: ball(P, (sc[0] + sx * 0.05, sc[1] + 0.02, fz + 0.012), 0.022), INNER))
        for k in range(4): parts.append((lambda P, k=k: rbox(P, (sc[0] - 0.045 + k * 0.03, sc[1] - 0.105, fz + 0.03), (0.01, 0.015, 0.012), 0.004), INNER))
        parts.append((board, bcol))
        for sx in (-1, 1): parts.append((lambda P, sx=sx: ball(P, (sc[0] + sx * 0.38, sc[1] + 0.13, sc[2] + 0.035), 0.025), IRON))
    return parts

def deck(w, d, z0=0.0, x0=0.0):   # 木の床（宿舎の土台）と入口の段
    def f(P): return rbox(P, (x0, 0.06, z0), (w, 0.07, d), 0.02)
    def col(V):
        c = np.tile(np.array(PLANK, float), (len(V), 1)); u = (V[:, 0] - x0 + w) / 0.26; c[(np.abs(u % 1 - 0.5) > 0.45)] = (40, 30, 22)
        c[(np.floor(u).astype(int) % 3) == 1] *= 0.86; c *= (0.92 + 0.08 * noise3(V, 11))[:, None]; return c
    step = (lambda P: rbox(P, (x0, 0.035, z0 + d + 0.2), (0.45, 0.04, 0.2), 0.02), PLANK2)
    return [(f, col), step]

def lanternpost(x, z):   # 入口の灯り
    return [(lambda P: cap(P, (x, 0, z), (x, 1.7, z), 0.045), WOOD2), (lambda P: cap(P, (x, 1.62, z), (x + 0.35, 1.68, z), 0.03), WOOD2),
            (lambda P: cap(P, (x + 0.33, 1.66, z), (x + 0.33, 1.52, z), 0.008), ROPE), (lambda P: rbox(P, (x + 0.33, 1.5, z), (0.1, 0.025, 0.1), 0.01), IRON), (lambda P: rbox(P, (x + 0.33, 1.25, z), (0.1, 0.025, 0.1), 0.01), IRON),
            (lambda P: rbox(P, (x + 0.33, 1.375, z), (0.085, 0.11, 0.085), 0.03), LAMP)]

def barrel(x, z, s=1.0):
    def f(P):
        q = P - np.array([x, 0.42 * s, z]); r = 0.27 * s * (1 + 0.12 * np.cos(q[..., 1] / (0.42 * s) * np.pi / 2)); return np.maximum(np.hypot(q[..., 0], q[..., 2]) - r, np.abs(q[..., 1]) - 0.42 * s)
    def col(V):
        c = np.tile(np.array(WOOD, float), (len(V), 1)); y = (V[:, 1] / s - 0.42); c[np.abs(np.abs(y) - 0.26) < 0.035] = IRON
        th = np.arctan2(V[:, 0] - x, V[:, 2] - z); c[np.abs((th / (2 * np.pi) * 12) % 1 - 0.5) > 0.45] *= 0.7; return c
    return [(f, col)]

def laundry(a, b, h):   # 洗濯物の綱とぼろ布
    out = [(lambda P: cap(P, (a[0], 0, a[1]), (a[0], h + 0.1, a[1]), 0.035), WOOD2), (lambda P: cap(P, (b[0], 0, b[1]), (b[0], h + 0.1, b[1]), 0.035), WOOD2)]
    def line(P):   # たるんだ綱
        A = np.array([a[0], h, a[1]]); B = np.array([b[0], h, b[1]]); ab = B - A; t = cl(((P - A) @ ab) / (ab @ ab), 0, 1)
        Q = A + t[..., None] * ab; Q = Q - np.stack([0 * t, 0.12 * np.sin(np.pi * t), 0 * t], -1); return np.linalg.norm(P - Q, axis=-1) - 0.01
    out.append((line, ROPE))
    for k, (t, w, hh, c) in enumerate([(0.25, 0.16, 0.34, RAG1), (0.5, 0.2, 0.26, RAG2), (0.74, 0.13, 0.4, RAG3)]):
        px = a[0] + (b[0] - a[0]) * t; pz = a[1] + (b[1] - a[1]) * t; py = h - 0.12 * np.sin(np.pi * t)
        ang = np.arctan2(b[1] - a[1], b[0] - a[0])
        out.append((lambda P, px=px, py=py, pz=pz, w=w, hh=hh, ang=ang: rbox(P, (px, py - hh, pz), (w, hh, 0.018), 0.008, -ang), c))
    return out

def gob(lv):
    if lv == 1:
        P = deck(1.35, 1.55) + rtent(2.4, 2.0, 1.85, 3, 1) + lanternpost(1.25, 1.75) + campfire(1.55, 2.35, False) + barrel(-1.15, 1.6, 0.8)
    elif lv == 2:
        P = deck(1.65, 2.0) + rtent(3.3, 2.5, 2.2, 4, 2) + lanternpost(1.5, 2.25) + campfire(1.9, 2.9, True) + barrel(-1.45, 2.05) + crate(-2.0, 1.2, 0.26, 0.3) + offset(crate(0, 0, 0.18, 0.8), (-2.0, 0.52, 1.2)) \
            + laundry((-2.3, -1.6), (-2.3, 0.6), 1.45)
    else:
        P = deck(2.0, 2.3) + rtent(3.9, 2.9, 2.6, 5, 3) + offset(rtent(1.8, 1.5, 1.4, 2, 4, sign=False), (-2.65, 0, -0.9)) + lanternpost(1.75, 2.55) + lanternpost(-1.75, 2.55)[:0] + campfire(2.15, 3.15, True) \
            + barrel(-1.65, 2.3) + barrel(-2.05, 2.55, 0.8) + crate(-2.35, 1.4, 0.26, 0.3) + totem(2.2, -1.9, 2.6) + rack(0.2, -2.75, 3.14) + laundry((2.45, -0.9), (2.45, 1.4), 1.6) \
            + stakes(13, 3.6, 0.7, 5.6, 1.15)
    return P

# ---------- 網にする ----------
def bake(parts, h):
    g = np.mgrid[-4.2:4.2:0.08, -0.2:3.8:0.08, -4.2:4.2:0.08].reshape(3, -1).T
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
    for lv, tgt in ((1, 10000), (2, 13000), (3, 17000)):
        if len(sys.argv) > 1 and str(lv) not in sys.argv[1:]: continue
        V, N, C, F = bake(gob(lv), 0.02 if lv < 3 else 0.024)
        WP = np.zeros(len(V), np.uint8); keep, F2 = qem.simplify(V.astype(np.float64), C.astype(np.float64), F.astype(np.int64), WP, tgt, 0.15)
        V2, N2, C2 = V[keep], N[keep], C[keep]
        fn_ = np.cross(V2[F2[:, 1]] - V2[F2[:, 0]], V2[F2[:, 2]] - V2[F2[:, 0]]); sg = (fn_ * (N2[F2[:, 0]] + N2[F2[:, 1]] + N2[F2[:, 2]])).sum(1)
        F2 = np.where((sg < 0)[:, None], F2[:, ::-1], F2)
        J.append(encode('gob%d' % lv, V2, N2, C2, F2)); print('gob', lv, len(V), '->', len(V2), len(F2), flush=True)
    blob = b'DRM1' + struct.pack('<I', len(J)) + b''.join(J)
    gzip.open('../lite/dorm30.bin.gz', 'wb', 9).write(blob); print('bytes', len(gzip.compress(blob, 9)))
