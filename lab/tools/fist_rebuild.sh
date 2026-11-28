#!/bin/bash
# 握った手で取り直す（11/29 夜）。種族ごとの決まりは rebuild_clip.sh と noface_all.sh と同じ
cd "$(dirname "$0")"
NF=" bogtroll fungus gargoyle ghostslime ifrit imp mage rotlord rotslime sapper shaman webgoblin myconid lord human orc gobx minerorc berserker ogremage "
for sp in "$@"; do
  SH=$sp; [ $sp = jackal ] && SH=kobold
  XT=""; [ -f xtra/$sp.glsl ] && XT=xtra/$sp.glsl
  T=$(python3 -c "import json;print(json.load(open('../mon_index.json'))['$sp']['verts'])")
  G=${GSX:-0.017}; [ $sp = slimeknight ] && G=0.019
  NFV=""; [[ "$NF" == *" $sp "* ]] && NFV=1
  echo "== $sp SH=$SH XT=$XT T=$T G=$G NOFACE=$NFV"
  NOFACE=$NFV GS=$G ./rebuild.sh $sp $SH "$XT" $T 2>&1 | grep -iE "^mon_|error|TOO|NV " | tail -3
done
