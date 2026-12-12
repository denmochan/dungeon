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

# ---------- ほかの系統（12/12 本人「1 かなりいい」→ 残り7系統も同じくらい作り込む）----------
# どれも「土台・入口の中が光る・中に寝床・入口に看板（系統の印の浮き彫り）・外に暮らしの物」をそろえる
WATER = (70, 150, 220); WATER2 = (140, 205, 250); GLOWB = (150, 225, 255); MOSS = (90, 120, 60); DIRT = (104, 78, 54); DIRT2 = (84, 62, 44)
GREEN = (130, 255, 160); TOMB = (118, 114, 120); TOMB2 = (92, 90, 98); CAPR = (196, 70, 58); CAPW = (240, 232, 214); STEM = (222, 208, 180); GLOWG = (170, 255, 190)
GOLD = (236, 190, 70); GEMB = (90, 170, 255); LAVA = (255, 120, 40); LAVA2 = (255, 190, 80); BASALT = (64, 58, 60); EGG = (226, 210, 170); FEATH = (200, 190, 170)

def plate(sc, w, h, col, emblem, ry=0.0):   # 看板：板＋浮き彫りの印（emblem(fz) が部品を返す）
    out = [(lambda P: rbox(P, sc, (w, h, 0.035), 0.02, ry), col)]
    out += emblem(sc, sc[2] + 0.04); return out

def em_slime(sc, fz):   # しずく形の顔
    f = lambda P: smin(ell(P, (sc[0], sc[1] - 0.03, fz), (0.13, 0.1, 0.04)), cap(P, (sc[0], sc[1] - 0.02, fz), (sc[0], sc[1] + 0.13, fz), 0.07, 0.01), 0.04)
    return [(f, WATER2), (lambda P: ball(P, (sc[0] - 0.045, sc[1] - 0.03, fz + 0.035), 0.02), INNER), (lambda P: ball(P, (sc[0] + 0.045, sc[1] - 0.03, fz + 0.035), 0.02), INNER)]
def em_paw(sc, fz):   # 足あと
    out = [(lambda P: ell(P, (sc[0], sc[1] - 0.04, fz), (0.08, 0.065, 0.03)), BONE)]
    for k, (dx, dy) in enumerate([(-0.09, 0.05), (-0.035, 0.1), (0.035, 0.1), (0.09, 0.05)]): out.append((lambda P, dx=dx, dy=dy: ell(P, (sc[0] + dx, sc[1] + dy, fz), (0.03, 0.035, 0.03)), BONE))
    return out
def em_skull(sc, fz):
    f = lambda P: np.maximum(smin(ell(P, (sc[0], sc[1] + 0.01, fz), (0.11, 0.1, 0.04)), ell(P, (sc[0], sc[1] - 0.075, fz), (0.065, 0.04, 0.035)), 0.03), -ell(P, (sc[0] - 0.042, sc[1] + 0.01, fz + 0.035), (0.03, 0.028, 0.03)))
    f2 = lambda P: np.maximum(f(P), -ell(P, (sc[0] + 0.042, sc[1] + 0.01, fz + 0.035), (0.03, 0.028, 0.03)))
    return [(f2, BONE), (lambda P: ball(P, (sc[0] - 0.042, sc[1] + 0.01, fz + 0.01), 0.022), GREEN), (lambda P: ball(P, (sc[0] + 0.042, sc[1] + 0.01, fz + 0.01), 0.022), GREEN)]
def em_shroom(sc, fz):
    return [(lambda P: np.maximum(ell(P, (sc[0], sc[1] + 0.0, fz), (0.15, 0.1, 0.04)), sc[1] - 0.01 - P[..., 1]), CAPR), (lambda P: cap(P, (sc[0], sc[1] - 0.11, fz), (sc[0], sc[1], fz), 0.04), STEM),
            (lambda P: ball(P, (sc[0] - 0.06, sc[1] + 0.05, fz + 0.03), 0.02), CAPW), (lambda P: ball(P, (sc[0] + 0.05, sc[1] + 0.06, fz + 0.03), 0.018), CAPW)]
def em_coin(sc, fz):
    return [(lambda P: np.maximum(np.hypot(P[..., 0] - sc[0], P[..., 1] - sc[1]) - 0.12, np.abs(P[..., 2] - fz) - 0.03), GOLD), (lambda P: np.maximum(np.hypot(P[..., 0] - sc[0], P[..., 1] - sc[1]) - 0.06, np.abs(P[..., 2] - fz - 0.03) - 0.02), (200, 150, 50))]
def em_flame(sc, fz):
    f = lambda P: smin(ell(P, (sc[0], sc[1] - 0.05, fz), (0.09, 0.08, 0.035)), cap(P, (sc[0], sc[1] - 0.04, fz), (sc[0] + 0.02, sc[1] + 0.15, fz), 0.07, 0.005), 0.04)
    return [(f, LAVA2), (lambda P: ell(P, (sc[0], sc[1] - 0.05, fz + 0.02), (0.045, 0.045, 0.03)), (255, 240, 180))]
def em_wing(sc, fz):
    out = []
    for sx in (-1, 1):
        for k in range(3): out.append((lambda P, sx=sx, k=k: cap(P, (sc[0] + sx * 0.02, sc[1] - 0.02, fz), (sc[0] + sx * (0.16 - 0.03 * k), sc[1] + 0.12 - 0.06 * k, fz), 0.03, 0.012), FEATH))
    out.append((lambda P: ell(P, (sc[0], sc[1] - 0.02, fz), (0.04, 0.06, 0.035)), (90, 70, 60))); return out

def doorglow(c, r, col=LAMP): return [(lambda P: ball(P, c, r), col)]

def bedpile(x, z, ry, col=STRAW):   # 寝わらの山
    return [(lambda P: ell(P, (x, 0.12, z), (0.42, 0.13, 0.32)), col), (lambda P: ell(P, (x + 0.1 * np.cos(ry), 0.2, z), (0.25, 0.1, 0.2)), (min(255, col[0] + 25), min(255, col[1] + 25), col[2]))]

# --- スライム：石で囲んだ泉と、丸屋根のあずまや ---
def slime(lv):
    R = [1.25, 1.5, 1.75][lv - 1]
    def basin(P): return np.maximum(np.hypot(P[..., 0], P[..., 2]) - R - 0.18, np.abs(P[..., 1] - 0.15) - 0.15)
    def bcol(V):
        c = np.tile(np.array(STONE, float), (len(V), 1)); th = np.arctan2(V[:, 0], V[:, 2]); c[np.abs((th / (2 * np.pi) * 16) % 1 - 0.5) > 0.44] *= 0.72; c[V[:, 1] < 0.12] = MOSS; return c
    def pool(P): return np.maximum(np.hypot(P[..., 0], P[..., 2]) - R, -P[..., 1] + 0.18) * 1.0
    out = [(lambda P: np.maximum(basin(P), -pool(P)), bcol), (lambda P: np.maximum(np.hypot(P[..., 0], P[..., 2]) - R, np.abs(P[..., 1] - 0.2) - 0.03), WATER)]
    out += [(lambda P: ell(P, (0.2, 0.26, -0.3), (0.42, 0.1, 0.36)), GLOWB), (lambda P: ell(P, (-0.55, 0.25, 0.25), (0.34, 0.08, 0.3)), WATER2)]   # ぷるぷるの寝床（浮かぶ）
    for k in range(5 + 2 * lv): a = k * 2.4; out.append((lambda P, a=a, k=k: ball(P, (np.cos(a) * R * 0.6, 0.28 + 0.06 * (k % 3), np.sin(a) * R * 0.6), 0.05 + 0.02 * (k % 2)), GLOWB))   # 泡
    sc = (0, 1.05, R + 0.25); out += [(lambda P: cap(P, (-0.42, 0, R + 0.22), (-0.42, 1.15, R + 0.22), 0.04), WOOD2), (lambda P: cap(P, (0.42, 0, R + 0.22), (0.42, 1.15, R + 0.22), 0.04), WOOD2)] + plate(sc, 0.4, 0.2, (60, 100, 150), em_slime)
    out += lanternpost(R + 0.55, 0.9) + [(lambda P: np.maximum(np.hypot(P[..., 0] + R - 0.2, P[..., 2] - R + 0.1) - 0.17, np.abs(P[..., 1] - 0.2) - 0.2), WOOD), (lambda P: cap(P, (-R + 0.2, 0.4, R - 0.1), (-R + 0.55, 0.62, R - 0.1), 0.02), WOOD2)]   # 手おけ
    if lv >= 2:   # ふち石の輪・噴き出し口
        for k in range(12): a = k / 12 * 2 * np.pi; out.append((lambda P, a=a, k=k: ell(P, (np.sin(a) * (R + 0.42), 0.12, np.cos(a) * (R + 0.42)), (0.17, 0.13 + 0.03 * (k % 2), 0.14)), STONE))
        out += [(lambda P: cap(P, (0, 0.2, -R + 0.25), (0, 0.85, -R + 0.25), 0.12, 0.08), STONE), (lambda P: ball(P, (0, 0.9, -R + 0.25), 0.13), GLOWB)]
    if lv >= 3:   # 丸屋根のあずまや（4本柱）
        for a in (0.785, 2.356, 3.927, 5.498): out.append((lambda P, a=a: cap(P, (np.sin(a) * (R + 0.1), 0.25, np.cos(a) * (R + 0.1)), (np.sin(a) * (R + 0.1), 2.3, np.cos(a) * (R + 0.1)), 0.11), STONE))
        out.append((lambda P: np.maximum(np.maximum(ell(P, (0, 2.25, 0), (R + 0.4, 0.75, R + 0.4)), -ell(P, (0, 2.25, 0), (R + 0.28, 0.63, R + 0.28))), 2.25 - P[..., 1]), (80, 120, 160)))   # 低い丸屋根
        out.append((lambda P: np.hypot(np.hypot(P[..., 0], P[..., 2]) - (R + 0.2), P[..., 1] - 2.28) - 0.08, STONE))
        out += [(lambda P: cap(P, (0, 2.95, 0), (0, 3.35, 0), 0.05), STONE), (lambda P: ball(P, (0, 3.45, 0), 0.13), GLOWB)]
    return out

# --- 獣：土を盛った巣穴。丸太の枠の大きな入口、中が光る ---
def beast(lv):
    S = [1.0, 1.2, 1.45][lv - 1]
    def mound(P):
        d = ell(P, (0, -0.2, -0.2), (1.55 * S, 1.45 * S, 1.45 * S)) + 0.04 * noise3(P, 4)
        if lv >= 2: d = smin(d, ell(P, (-1.25 * S, -0.2, -0.6), (0.9 * S, 0.95 * S, 0.9 * S)), 0.3)
        return d
    def hole(P): return np.maximum(ell(P, (0, 0.55 * S, 1.0 * S), (0.55 * S, 0.62 * S, 1.2 * S)), -P[..., 1] + 0.02)
    def mcol(V):
        c = np.tile(np.array(DIRT, float), (len(V), 1)); c[V[:, 1] > 1.05 * S] = MOSS; c[(noise3(V, 5) > 0.35)] = DIRT2; ins = hole(V) > -0.06; ins &= (V[:, 2] < 1.0 * S); c[ins & (ell(V, (0, 0.55 * S, 0.2 * S), (0.5 * S, 0.55 * S, 0.9 * S)) < 0.08)] = WARM; return c
    out = [(lambda P: np.maximum(mound(P), -hole(P)), mcol)]
    zf = 1.0 * S + 0.25   # 丸太の入口の枠
    for sx in (-1, 1): out.append((lambda P, sx=sx: cap(P, (sx * 0.55 * S, 0, zf - 0.1), (sx * 0.5 * S, 1.15 * S, zf - 0.15), 0.08), WOOD2))
    out.append((lambda P: cap(P, (-0.75 * S, 1.12 * S, zf - 0.15), (0.75 * S, 1.12 * S, zf - 0.15), 0.08), WOOD))
    out += doorglow((0, 0.45 * S, 0.15), 0.18) + bedpile(0, 0.2, 0.3)
    out += [(lambda P: cap(P, (0.9 * S + 0.3, 0, zf + 0.3), (0.9 * S + 0.3, 1.5, zf + 0.3), 0.05), WOOD2)] + skull((0.9 * S + 0.3, 1.62, zf + 0.33), 1.1)   # 入口の骨の看板
    out += plate((0, 1.12 * S + 0.3, zf - 0.08), 0.32, 0.16, PLANK, em_paw)
    for k in range(4 + 2 * lv): a = k * 1.9; out.append((lambda P, a=a: cap(P, (np.cos(a) * 1.6 * S + 0.3, 0.04, zf + np.sin(a) * 0.5), (np.cos(a) * 1.6 * S + 0.3 + 0.25 * np.cos(a * 3), 0.05, zf + np.sin(a) * 0.5 + 0.25 * np.sin(a * 3)), 0.035), BONE))   # 骨
    out.append((lambda P: np.maximum(np.maximum(rbox(P, (-1.0 * S, 0.12, zf + 0.25), (0.35, 0.12, 0.2), 0.04), -rbox(P, (-1.0 * S, 0.2, zf + 0.25), (0.3, 0.1, 0.15), 0.03)), 0), WOOD))   # えさ箱
    out.append((lambda P: ell(P, (-1.0 * S, 0.17, zf + 0.25), (0.26, 0.05, 0.12)), (150, 60, 50)))   # 肉
    for k in range(2 + lv): out.append((lambda P, k=k: cap(P, (0.3 * k - 0.3, 0.05, zf + 0.1), (0.3 * k - 0.1, 0.25, zf + 0.45), 0.05, 0.02), STRAW))   # はみ出たわら
    if lv >= 3: out += totem(-1.5 * S, zf - 0.2, 2.2) + [(lambda P: ell(P, (1.4 * S, 0.0, -1.2), (0.6, 0.5, 0.5)), DIRT2)]
    return out

# --- アンデッド：石の小さな霊廟。鉄の扉が少し開いて緑に光る。外に墓石と棺 ---
def undead(lv):
    W, D, H = [(0.9, 1.0, 1.4), (1.1, 1.2, 1.7), (1.3, 1.5, 2.0)][lv - 1]
    def hut(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; body = rbox(P, (0, H / 2, 0), (W, H / 2, D), 0.04)
        roof = np.maximum(np.maximum(np.abs(x) * 0.8 + (y - H - 0.65 * W) * 0.6, np.abs(z) - D - 0.15), H - 0.05 - y)
        return np.minimum(body, roof)
    def door(P): return rbox(P, (0, 0.62, D + 0.05), (0.32, 0.62, 0.2), 0.02)
    def hcol(V):
        c = np.tile(np.array(TOMB, float), (len(V), 1)); c[(np.abs((V[:, 1] / 0.28) % 1 - 0.5) > 0.44)] *= 0.72; c[V[:, 1] > H - 0.02] = TOMB2; c[(noise3(V, 4) > 0.45) & (V[:, 1] < 0.6)] = MOSS
        c[(np.abs(V[:, 0]) < 0.3) & (V[:, 2] > D - 0.15) & (V[:, 1] < 1.2) & (V[:, 2] < D + 0.02)] = (40, 70, 50); return c
    out = [(lambda P: np.maximum(hut(P), -door(P)), hcol)] + doorglow((0.0, 0.55, D - 0.25), 0.22, GREEN)
    out.append((lambda P: rbox(P, (0.36, 0.6, D + 0.25), (0.03, 0.6, 0.3), 0.01, 0.9), IRON))   # 少し開いた鉄の扉
    out += plate((0, H + 0.15, D + 0.08), 0.3, 0.14, (70, 66, 76), em_skull)
    out += [(lambda P: rbox(P, (0, 0.04, D + 0.45), (0.5, 0.05, 0.35), 0.02), TOMB2)]   # 入口の石段
    def tomb(x, z, w, h, r): return [(lambda P: np.minimum(rbox(P, (x, h / 2, z), (w, h / 2, 0.09), 0.02, r), cap(P, (x - w * 0.95 * np.cos(r), h, z + w * 0.95 * np.sin(r)), (x + w * 0.95 * np.cos(r), h, z - w * 0.95 * np.sin(r)), w * 0.25)), TOMB)]
    def coffin(x, z, r, op):
        out2 = [(lambda P: rbox(P, (x, 0.18, z), (0.25, 0.17, 0.6), 0.03, r), WOOD2)]
        if op: out2.append((lambda P: rbox(P, (x + 0.35 * np.cos(r), 0.3, z - 0.35 * np.sin(r)), (0.24, 0.03, 0.58), 0.02, r + 0.3), WOOD))
        else: out2.append((lambda P: rbox(P, (x, 0.37, z), (0.26, 0.03, 0.62), 0.02, r), WOOD))
        return out2
    out += tomb(-1.3, 0.6, 0.28, 0.8, 0.2) + tomb(1.35, 0.3, 0.24, 0.65, -0.3) + coffin(-1.2, -0.6, 0.15, True)
    for k in range(3 + lv): out.append((lambda P, k=k: cap(P, (1.0 + 0.12 * k, 0, D + 0.4 + 0.1 * (k % 2)), (1.0 + 0.12 * k, 0.18 + 0.06 * (k % 3), D + 0.4 + 0.1 * (k % 2)), 0.035), CAPW)); out.append((lambda P, k=k: ball(P, (1.0 + 0.12 * k, 0.24 + 0.06 * (k % 3), D + 0.4 + 0.1 * (k % 2)), 0.025), LAMP))   # ろうそく
    if lv >= 2:
        out += tomb(-1.6, -0.2, 0.22, 0.6, 0.5) + coffin(1.3, -0.8, -0.2, False)
        for k in range(11): a = 1.2 + k / 10 * 3.9; out.append((lambda P, a=a: cap(P, (np.sin(a) * 2.3, 0, np.cos(a) * 2.3), (np.sin(a) * 2.3, 0.85, np.cos(a) * 2.3), 0.025), IRON)); out.append((lambda P, a=a: cap(P, (np.sin(a) * 2.3, 0.85, np.cos(a) * 2.3), (np.sin(a) * 2.3, 0.98, np.cos(a) * 2.3), 0.04, 0.0), IRON))
        out.append((lambda P: np.maximum(np.hypot(np.hypot(P[..., 0], P[..., 2]) - 2.3, P[..., 1] - 0.7) - 0.02, np.cos(np.arctan2(P[..., 0], P[..., 2])) - 0.35), IRON))
    if lv >= 3:
        for sx in (-1, 1): out += [(lambda P, sx=sx: cap(P, (sx * (W + 0.25), 0, D + 0.3), (sx * (W + 0.25), H + 0.2, D + 0.3), 0.12), TOMB2), (lambda P, sx=sx: rbox(P, (sx * (W + 0.25), H + 0.3, D + 0.3), (0.17, 0.08, 0.17), 0.02), TOMB2), (lambda P, sx=sx: ball(P, (sx * (W + 0.25), H + 0.55, D + 0.3), 0.14), GREEN)]
    return out

# --- キノコ・蜘蛛：大きなキノコの家。軸に扉と丸い窓、窓が光る ---
def nature(lv):
    S = [1.0, 1.15, 1.3][lv - 1]
    def house(x, z, s, capc):
        def stem(P): return cap(P, (x, 0, z), (x, 1.5 * s, z), 0.6 * s, 0.45 * s) + 0.02 * noise3(P, 6)
        def door(P): return np.maximum(ell(P, (x, 0.45 * s, z + 0.6 * s), (0.22 * s, 0.45 * s, 0.25 * s)), -P[..., 1])
        def win(P): return ell(P, (x + 0.38 * s, 0.95 * s, z + 0.38 * s), (0.11 * s, 0.11 * s, 0.2 * s))
        def capf(P): return np.maximum(ell(P, (x, 1.45 * s, z), (1.15 * s, 0.75 * s, 1.15 * s)), 1.25 * s - P[..., 1])
        def ccol(V):
            c = np.tile(np.array(capc, float), (len(V), 1)); sp = np.sin(V[:, 0] * 9 / s) * np.sin(V[:, 2] * 9 / s) * np.sin(V[:, 1] * 7 / s) > 0.55; c[sp] = CAPW; c[V[:, 1] < 1.3 * s] = (220, 200, 170); return c
        out = [(lambda P: np.maximum(np.maximum(stem(P), -door(P)), -win(P)), STEM), (capf, ccol)]
        out += doorglow((x, 0.5 * s, z + 0.3 * s), 0.2 * s) + doorglow((x + 0.3 * s, 0.95 * s, z + 0.3 * s), 0.1 * s)
        out.append((lambda P: rbox(P, (x + 0.2 * s, 0.42 * s, z + 0.72 * s), (0.02, 0.42 * s, 0.17 * s), 0.01, 1.1), WOOD))   # 開いた扉
        return out
    out = house(0, 0, S, CAPR)
    out += plate((0, 1.0 * S + 0.25, 0.72 * S + 0.05), 0.3, 0.14, PLANK, em_shroom)
    def small(x, z, h, r, col, gl=False): return [(lambda P: cap(P, (x, 0, z), (x, h, z), r * 0.3, r * 0.25), STEM), (lambda P: np.maximum(ell(P, (x, h, z), (r, r * 0.6, r)), h - r * 0.15 - P[..., 1]), GLOWG if gl else col)]
    out += small(1.2, 0.8, 0.55, 0.32, CAPR) + small(-1.1, 0.9, 0.42, 0.26, (200, 140, 80)) + small(-1.3, -0.5, 0.7, 0.36, CAPR)
    out += [(lambda P: rbox(P, (0, 0.03, 1.15 * S), (0.35, 0.03, 0.5), 0.02), PLANK2)]   # 入口の板の道
    for k in range(4): out.append((lambda P, k=k: ell(P, (0.12 * (k - 1.5), 0.07, 1.25 * S + 0.18 * (k % 2)), (0.07, 0.06, 0.07)), STONE))
    if lv >= 2: out += small(0.9, -1.0, 0.5, 0.3, (0, 0, 0), True) + small(-0.6, 1.4, 0.35, 0.22, (0, 0, 0), True) + house(1.55, -0.8, 0.55, (170, 110, 70))
    if lv >= 3:
        out += house(-1.6, -0.9, 0.62, (120, 90, 170))
        def web(P):   # 蜘蛛の巣のハンモック（キノコとキノコのあいだ）
            A = np.array([0.0, 1.6 * S, 0.0]); B = np.array([-1.6, 1.1, -0.9]); ab = B - A; t = cl(((P - A) @ ab) / (ab @ ab), 0, 1); Q = A + t[..., None] * ab; Q[..., 1] -= 0.35 * np.sin(np.pi * t)
            return np.linalg.norm(P - Q, axis=-1) - 0.13 * np.sin(np.pi * t) - 0.01
        out.append((web, (230, 230, 240)))
    return out

# --- ゴーレム・ミミック：石と木の倉。両開きの扉、木箱とたる、金貨の山 ---
def matter(lv):
    W, D, H = [(1.0, 1.0, 1.3), (1.25, 1.2, 1.5), (1.5, 1.4, 1.75)][lv - 1]
    def hut(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; body = rbox(P, (0, H / 2, 0), (W, H / 2, D), 0.05)
        roof = np.maximum(np.maximum(np.abs(x) * 0.62 + (y - H - 0.5 * W) * 0.78, np.abs(z) - D - 0.22), H - 0.05 - y)
        return np.minimum(body, roof)
    def door(P): return rbox(P, (0, 0.6, D + 0.05), (0.45, 0.6, 0.2), 0.03)
    def hcol(V):
        c = np.tile(np.array(STONE, float), (len(V), 1)); row = np.floor(V[:, 1] / 0.3); brick = np.abs(((V[:, 0] + V[:, 2] + row * 0.2) / 0.45) % 1 - 0.5) > 0.45; c[brick | (np.abs((V[:, 1] / 0.3) % 1 - 0.5) > 0.44)] *= 0.7
        rf = V[:, 1] > H - 0.02; c[rf] = PLANK; c[rf & (np.abs((V[:, 2] / 0.25) % 1 - 0.5) > 0.42)] = PLANK2
        c[(np.abs(V[:, 0]) < 0.45) & (V[:, 2] > D - 0.18) & (V[:, 1] < 1.2) & (V[:, 2] < D + 0.02)] = WARM; return c
    out = [(lambda P: np.maximum(hut(P), -door(P)), hcol)] + doorglow((0, 0.55, D - 0.3), 0.22)
    for sx in (-1, 1): out.append((lambda P, sx=sx: rbox(P, (sx * 0.72, 0.6, D + 0.3), (0.03, 0.58, 0.24), 0.01, sx * 1.0), WOOD))   # 開いた両扉
    out += plate((0, H + 0.12, D + 0.1), 0.3, 0.14, PLANK, em_coin)
    out += crate(-1.35, 0.5, 0.28, 0.3) + crate(1.4, 0.6, 0.24, -0.4) + offset(crate(0, 0, 0.2, 0.7), (-1.35, 0.56, 0.5)) + barrel(1.5, -0.4)
    def coins(x, z, r): return [(lambda P: np.maximum(ell(P, (x, 0.0, z), (r, r * 0.6, r)) + 0.02 * np.sin(P[..., 0] * 40) * np.sin(P[..., 2] * 40), -P[..., 1]), GOLD)]
    out += coins(0.6, D + 0.55, 0.3) + lanternpost(-W - 0.35, D + 0.4)
    if lv >= 2: out += coins(-0.7, D + 0.6, 0.22) + [(lambda P: np.maximum(rbox(P, (1.1, 0.25, D + 0.5), (0.3, 0.22, 0.22), 0.04, -0.3), -(P[..., 1] - 0.25 + 10)), (140, 90, 50)), (lambda P: rbox(P, (1.1, 0.5, D + 0.5), (0.31, 0.04, 0.23), 0.03, -0.3), GOLD)]   # 宝箱
    if lv >= 3:
        for k in range(5): a = k * 1.3; out.append((lambda P, a=a: ell(P, (0.6 + 0.2 * np.cos(a), 0.22 + 0.05 * k, D + 0.55 + 0.2 * np.sin(a)), (0.06, 0.08, 0.06)), GEMB))   # 宝石
        out += [(lambda P: cap(P, (W + 0.4, 0, -0.6), (W + 0.4, 1.0, -0.6), 0.25, 0.2), STONE), (lambda P: ball(P, (W + 0.4, 1.15, -0.6), 0.22), STONE), (lambda P: ball(P, (W + 0.47, 1.18, -0.42), 0.05), GEMB)]   # 小さな石の見張り
    return out

# --- 竜・イフリート：玄武岩のアーチの下に、溶岩で温まる巣。卵と金 ---
def dragon(lv):
    S = [1.0, 1.2, 1.45][lv - 1]
    def arch(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; q = np.hypot(x / (1.5 * S), (y) / (1.7 * S)); ring = np.maximum(np.abs(q - 1) * 1.4 * S - 0.32 * S, np.abs(z + 0.6 * S) - 0.5 * S)
        return np.maximum(ring, -y) + 0.05 * noise3(P, 3)
    out = [(arch, BASALT)]
    def nest(P): return np.maximum(np.maximum(ell(P, (0, 0.05, 0.1), (1.2 * S, 0.35 * S, 1.0 * S)), -ell(P, (0, 0.3 * S, 0.1), (1.0 * S, 0.35 * S, 0.8 * S))), -P[..., 1])
    def ncol(V): c = np.tile(np.array(BASALT, float), (len(V), 1)); c[ell(V, (0, 0.3 * S, 0.1), (1.0 * S, 0.35 * S, 0.8 * S)) < 0.05] = (120, 60, 40); return c
    out += [(nest, ncol), (lambda P: np.maximum(ell(P, (0, 0.1 * S, 0.1), (0.95 * S, 0.06, 0.75 * S)), -P[..., 1]), LAVA)]
    for k in range(1 + lv): a = k * 2.2 + 0.4; out.append((lambda P, a=a: ell(P, (np.cos(a) * 0.35 * S, 0.3 * S, 0.1 + np.sin(a) * 0.3 * S), (0.16, 0.22, 0.16)), EGG))
    for k in range(9): a = k / 9 * 2 * np.pi; out.append((lambda P, a=a: cap(P, (np.cos(a) * 1.25 * S, 0, 0.1 + np.sin(a) * 1.05 * S), (np.cos(a) * 1.45 * S, 0.55 + 0.15 * (k % 2), 0.1 + np.sin(a) * 1.25 * S), 0.09, 0.0), BASALT))   # 黒いトゲの輪
    out += plate((1.5 * S + 0.1, 1.1, 0.6), 0.28, 0.14, BASALT, em_flame) + [(lambda P: cap(P, (1.5 * S + 0.1, 0, 0.55), (1.5 * S + 0.1, 1.0, 0.55), 0.05), BASALT)]
    def coins(x, z, r): return [(lambda P: np.maximum(ell(P, (x, 0.0, z), (r, r * 0.55, r)) + 0.02 * np.sin(P[..., 0] * 40) * np.sin(P[..., 2] * 40), -P[..., 1]), GOLD)]
    out += coins(-1.35 * S, 0.9, 0.3)
    for k in range(3): out.append((lambda P, k=k: cap(P, (-1.0 + 0.3 * k, 0.03, 1.4 * S), (-0.8 + 0.3 * k, 0.06, 1.65 * S), 0.04), BONE))
    if lv >= 2: out += coins(1.3 * S, 1.1, 0.25) + [(lambda P: np.maximum(ell(P, (-1.6 * S, 0.02, -0.3), (0.4, 0.05, 0.35)), -P[..., 1]), LAVA2)]
    if lv >= 3:
        for sx in (-1, 1): out.append((lambda P, sx=sx: cap(P, (sx * 1.2 * S, 1.3 * S, -0.6 * S), (sx * 1.9 * S, 2.6 * S, -0.8 * S), 0.22 * S, 0.02), BONE))   # 角
        out += [(lambda P: ell(P, (0, 1.85 * S, -0.3 * S), (0.4 * S, 0.3 * S, 0.3 * S)), BASALT), (lambda P: ball(P, (-0.14 * S, 1.9 * S, -0.02 * S), 0.07 * S), LAVA2), (lambda P: ball(P, (0.14 * S, 1.9 * S, -0.02 * S), 0.07 * S), LAVA2)]   # アーチの上の竜の頭骨
    return out

# --- 空を飛ぶ子：止まり木の塔。腕の先に巣箱（三角屋根・丸い穴の中が光る）、穴の下に止まり木 ---
def perch(lv):
    H = [2.5, 3.1, 3.7][lv - 1]
    out = [(lambda P: cap(P, (0, 0, 0), (0, H, 0), 0.15, 0.1) + 0.01 * noise3(P, 8), WOOD2)]
    for k in range(3): a = k / 3 * 2 * np.pi + 0.5; out.append((lambda P, a=a: cap(P, (np.cos(a) * 0.65, 0, np.sin(a) * 0.65), (0, 0.85, 0), 0.06), WOOD))
    def house(y, ry, s, col=PLANK):
        cx, cz = np.sin(ry) * (0.45 + 0.2 * s), np.cos(ry) * (0.45 + 0.2 * s)
        def loc(P):
            q = P - np.array([cx, y, cz]); u = q[..., 0] * np.cos(ry) - q[..., 2] * np.sin(ry); w = q[..., 0] * np.sin(ry) + q[..., 2] * np.cos(ry); return u, q[..., 1], w
        def body(P):
            u, v, w = loc(P); b = np.maximum(np.maximum(np.abs(u) - 0.22 * s, np.abs(v) - 0.22 * s), np.abs(w) - 0.2 * s)
            r = np.maximum(np.maximum(np.abs(u) * 0.8 + v - 0.45 * s, 0.2 * s - v), np.abs(w) - 0.26 * s)
            hole = np.hypot(np.hypot(u, v - 0.03 * s), np.maximum(w - 0.2 * s, 0) * 0 + (w - 0.2 * s)) - 0.085 * s
            return np.maximum(np.minimum(b, r), -np.maximum(np.hypot(u, v - 0.03 * s) - 0.085 * s, 0.05 * s - w))
        def bcol(V):
            u, v, w = loc(V); c = np.tile(np.array(col, float), (len(V), 1)); c[v > 0.21 * s] = (150, 70, 50); c[np.abs((u / (0.11 * s)) % 1 - 0.5) > 0.44] *= 0.8; return c
        out2 = [(body, bcol), (lambda P: ball(P, (cx + np.sin(ry) * 0.05 * s, y + 0.03 * s, cz + np.cos(ry) * 0.05 * s), 0.09 * s), LAMP)]
        px, pz = cx + np.sin(ry) * 0.32 * s, cz + np.cos(ry) * 0.32 * s
        out2.append((lambda P: cap(P, (cx + np.sin(ry) * 0.18 * s, y - 0.1 * s, cz + np.cos(ry) * 0.18 * s), (px, y - 0.1 * s, pz), 0.02), WOOD))   # 止まり木
        out2.append((lambda P: cap(P, (0, y - 0.25 * s, 0), (cx, y - 0.2 * s, cz), 0.04), WOOD2))   # 腕
        return out2
    hs = [(0.42, 0.3, 1.25), (0.66, 2.4, 1.05), (0.85, 4.4, 0.95), (0.3, 3.6, 0.9)][:[2, 3, 4][lv - 1]]
    for t, ry, s2 in hs: out += house(H * t, ry, s2)
    out += plate((0, 1.2, 0.2), 0.28, 0.14, PLANK, em_wing)
    def ladder(P):   # 縄ばしご
        x, y, z = P[..., 0] + 0.0, P[..., 1], P[..., 2] + 0.3; side = np.minimum(np.hypot(x - 0.17, z), np.hypot(x + 0.17, z)) - 0.015; rung = np.maximum(np.hypot(np.abs(((y + 0.1) % 0.3) - 0.15), z) - 0.02, np.abs(x) - 0.17)
        return np.maximum(np.minimum(side, rung), np.maximum(-y + 0.05, y - H * 0.6))
    out.append((ladder, ROPE))
    for k in range(5 + lv): a = k * 2.3; out.append((lambda P, a=a: ell(P, (np.cos(a) * 0.95, 0.02, np.sin(a) * 0.95), (0.09, 0.02, 0.035)), FEATH))   # 落ちた羽
    out += bedpile(1.0, -0.4, 0.0, (150, 130, 100))
    out += [(lambda P: np.hypot(np.hypot(P[..., 0], P[..., 2]) - 0.42, P[..., 1] - H) - 0.07, WOOD), (lambda P: ell(P, (0, H + 0.06, 0), (0.4, 0.09, 0.4)), STRAW)]   # てっぺんの巣
    if lv >= 2: out += lanternpost(-0.9, 0.6)
    if lv >= 3:
        out += [(lambda P: np.maximum(np.hypot(P[..., 0], P[..., 2]) - 0.85, np.abs(P[..., 1] - H * 0.55) - 0.04), PLANK2)]   # 見張り台
        for k in range(8): a = k / 8 * 2 * np.pi; out.append((lambda P, a=a: cap(P, (np.cos(a) * 0.8, H * 0.55, np.sin(a) * 0.8), (np.cos(a) * 0.8, H * 0.55 + 0.45, np.sin(a) * 0.8), 0.025), WOOD))
        out.append((lambda P: np.hypot(np.hypot(P[..., 0], P[..., 2]) - 0.8, P[..., 1] - H * 0.55 - 0.45) - 0.03, WOOD))
        def flag(P):
            x, y, z = P[..., 0], P[..., 1] - (H + 0.5), P[..., 2]; t = cl(x / 0.6, 0, 1); return np.maximum(np.maximum(np.abs(z - 0.03 * np.sin(x * 8)) - 0.012, np.abs(y) - 0.18 * (1 - t) - 0.01), np.maximum(-x, x - 0.6))
        out += [(lambda P: cap(P, (0, H, 0), (0, H + 0.75, 0), 0.03), WOOD2), (flag, PAINT)]
    return out

FAMS = {'gob': gob, 'slime': slime, 'beast': beast, 'undead': undead, 'nature': nature, 'matter': matter, 'dragon': dragon, 'perch': perch}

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
    import os
    os.makedirs('dorm_parts', exist_ok=True)
    want = sys.argv[1:] or list(FAMS)
    for key in want:   # 例：gob slime3（数字なしは Lv1〜3 ぜんぶ）
        fam = key.rstrip('123'); lvs = [int(key[-1])] if key[-1] in '123' else [1, 2, 3]
        for lv in lvs:
            tgt = {1: 8000, 2: 10000, 3: 13000}[lv]
            QK = os.environ.get('QUICK'); V, N, C, F = bake(FAMS[fam](lv), 0.05 if QK else (0.022 if lv < 3 else 0.026)); tgt = 2500 if QK else tgt
            WP = np.zeros(len(V), np.uint8); keep, F2 = qem.simplify(V.astype(np.float64), C.astype(np.float64), F.astype(np.int64), WP, tgt, 0.15)
            V2, N2, C2 = V[keep], N[keep], C[keep]
            fn_ = np.cross(V2[F2[:, 1]] - V2[F2[:, 0]], V2[F2[:, 2]] - V2[F2[:, 0]]); sg = (fn_ * (N2[F2[:, 0]] + N2[F2[:, 1]] + N2[F2[:, 2]])).sum(1)
            F2 = np.where((sg < 0)[:, None], F2[:, ::-1], F2)
            open('dorm_parts/%s%d.bin' % (fam, lv), 'wb').write(encode('%s%d' % (fam, lv), V2, N2, C2, F2)); print(fam, lv, len(V), '->', len(V2), len(F2), flush=True)
    J = [open('dorm_parts/' + f, 'rb').read() for f in sorted(os.listdir('dorm_parts'))]
    blob = b'DRM1' + struct.pack('<I', len(J)) + b''.join(J)
    gzip.open('../lite/dorm30.bin.gz', 'wb', 9).write(blob); print('bytes', len(gzip.compress(blob, 9)), len(J))
