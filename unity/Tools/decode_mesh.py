"""rt版の3Dの形（lab/lite/*.bin.gz, rt/hero134/*.bin.gz）を読む参照実装。
rt/index.html の loadMon / WPM30 の読みこみと同じ手順。Unity 側の C# はこれと同じ結果になること。
使い方: python3 decode_mesh.py <file.bin.gz> [...]  → 形式・頂点数・面数・チェックサムを出す"""
import gzip, struct, sys, hashlib, array

def _arr(code, b):
    a = array.array(code); a.frombytes(b); return a

def decode_mon(buf):
    mg = buf[:4].decode('latin1')
    M = {'fmt': mg}
    if mg == 'GB03':
        NV, NT = struct.unpack_from('<II', buf, 4); fl = buf[12]; o = 13
        M['pt'] = fl == 1; M['hasW'] = fl == 2
        q = []
        for _ in range(3):
            q.append(_arr('h', buf[o:o+NV*2])); o += NV*2
        P = [0.0]*(NV*3); ax = ay = az = 0
        for i in range(NV):
            ax += q[0][i]; ay += q[1][i]; az += q[2][i]
            # JS は Float32Array に入れるので float32 に丸める
            P[i*3], P[i*3+1], P[i*3+2] = ax*0.0005, ay*0.0005, az*0.0005
        nn = []
        for _ in range(3):
            nn.append(_arr('b', buf[o:o+NV])); o += NV
        N = [0.0]*(NV*3)
        for i in range(NV):
            for k in range(3): N[i*3+k] = nn[k][i]/127
        cc = []
        for _ in range(3):
            cc.append(buf[o:o+NV]); o += NV
        C = bytearray(NV*3)
        for i in range(NV):
            for k in range(3): C[i*3+k] = cc[k][i]
        b0 = buf[o:o+NV]; o += NV; b1 = buf[o:o+NV]; o += NV
        B = bytearray(NV*2)
        for i in range(NV): B[i*2] = b0[i]; B[i*2+1] = b1[i]
        W = buf[o:o+NV]; o += NV
        WP = None
        if M['hasW']:
            WP = buf[o:o+NV]; o += NV
        I = [0]*(NT*3); pos = o; prev = 0
        for i in range(NT*3):
            v = 0; sh = 0
            while True:
                b = buf[pos]; pos += 1
                v += (b & 127) << sh; sh += 7
                if not (b & 128): break
            d = -(v+1)//2 if v % 2 else v//2
            prev += d; I[i] = prev & 0xFFFF
        M.update(NV=NV, NT=NT, P=P, N=N, C=bytes(C), B=bytes(B), W=bytes(W), WP=WP, I=I)
        return M
    # GB01 / GB02 / GB1W（細かい版）
    M['pt'] = mg == 'GB02'; M['hasW'] = mg == 'GB1W'
    NV, NT = struct.unpack_from('<II', buf, 4); o = 12
    P = list(_arr('f', buf[o:o+NV*12])); o += NV*12
    N = [v/127 for v in _arr('b', buf[o:o+NV*3])]; o += NV*3
    C = buf[o:o+NV*3]; o += NV*3
    B = buf[o:o+NV*2]; o += NV*2
    W = buf[o:o+NV]; o += NV
    I = list(_arr('H', buf[o:o+NT*6])); o += NT*6
    WP = buf[o:o+NV] if M['hasW'] else None
    M.update(NV=NV, NT=NT, P=P, N=N, C=bytes(C), B=bytes(B), W=bytes(W), WP=WP, I=I)
    return M

def decode_wpn(buf):
    """lab/lite/wpn30.bin.gz：先頭4字・個数u32、1個ずつ［名前長u8・名前・NV・NT・位置int16×3(/4000)・法線int8×3(/127)・材質u8・Sh u8・面u16×3］"""
    n, = struct.unpack_from('<I', buf, 4); o = 8; out = {}
    for _ in range(n):
        L = buf[o]; o += 1; nm = buf[o:o+L].decode('utf8'); o += L
        NV, NT = struct.unpack_from('<II', buf, o); o += 8
        P = [v/4000 for v in _arr('h', buf[o:o+NV*6])]; o += NV*6
        N = [v/127 for v in _arr('b', buf[o:o+NV*3])]; o += NV*3
        Mt = buf[o:o+NV]; o += NV; Sh = buf[o:o+NV]; o += NV
        I = list(_arr('H', buf[o:o+NT*6])); o += NT*6
        out[nm] = dict(NV=NV, NT=NT, P=P, N=N, Mt=Mt, Sh=Sh, I=I)
    assert o == len(buf), (o, len(buf))
    return out

def decode_drm(buf):
    """lab/lite/dorm30.bin.gz（宿舎）：'DRM1'・個数u32、1個ずつ［名前長u8・名前・NV u32・NT u32・位置int16×3(/4000)・法線int8×3(/127)・色u8×3・面u16×3］"""
    n, = struct.unpack_from('<I', buf, 4); o = 8; out = {}
    for _ in range(n):
        L = buf[o]; o += 1; nm = buf[o:o+L].decode('utf8'); o += L
        NV, NT = struct.unpack_from('<II', buf, o); o += 8
        P = [v/4000 for v in _arr('h', buf[o:o+NV*6])]; o += NV*6
        N = [v/127 for v in _arr('b', buf[o:o+NV*3])]; o += NV*3
        C = buf[o:o+NV*3]; o += NV*3
        I = list(_arr('H', buf[o:o+NT*6])); o += NT*6
        out[nm] = dict(NV=NV, NT=NT, P=P, N=N, C=C, I=I)
    assert o == len(buf), (o, len(buf))
    return out

def digest(M):
    """float32 に丸めてから要約する（C# 側も float で同じ値になる）"""
    h = hashlib.sha1()
    h.update(array.array('f', M['P']).tobytes()); h.update(array.array('f', M['N']).tobytes())
    for k in ('C', 'B', 'W'): h.update(M[k])
    if M.get('WP'): h.update(M['WP'])
    h.update(array.array('H', M['I']).tobytes())
    return h.hexdigest()[:16]

if __name__ == '__main__':
    for f in sys.argv[1:]:
        buf = gzip.open(f).read()
        if buf[:4] in (b'GB01', b'GB02', b'GB03', b'GB1W'):
            M = decode_mon(buf)
            mx = max(M['I']) if M['I'] else 0
            assert mx < M['NV'], (f, mx, M['NV'])
            print(f"{f}\t{M['fmt']}\tNV={M['NV']}\tNT={M['NT']}\tmaxIdx={mx}\tpt={int(M['pt'])}\thasW={int(M['hasW'])}\t{digest(M)}")
        else:
            out = decode_drm(buf) if buf[:4] == b'DRM1' else decode_wpn(buf)
            for k, v in out.items(): assert max(v['I']) < v['NV'], k
            print(f"{f}\t{buf[:4]!r}\tparts={len(out)}\t" + ','.join(out)[:200])
