#!/usr/bin/env python3
"""Apply the HD hero rendering patch to src/render.js and src/main.js.

Each edit is an exact single-match text replacement, so a changed anchor stops
the run instead of writing a half-applied change.
"""
import sys

HERO_METHOD = 'drawHero(l,e,t,i,a,o={}){const r=this.sprite(e);if(!r)return!1;const f=o.facing||1,at=o.attack||0,mv=!!o.moving,ph=o.phase||0,ds=o.dash||0;let rot=0,dx=0,dy=0,sx=1,sy=1;if(ds>0)rot+=.20*ds,sy*=.94,sx*=1.03;else if(mv){const s=Math.sin(1.6*ph);dy=-Math.abs(s)*2.4,rot+=.05*s,sx=1+.022*Math.abs(s),sy=1-.022*Math.abs(s)}else{const b=Math.sin(performance.now()/820);dy=.45*b,sy=1+.012*b}if(at>0){if(at<.35){const k=at/.35;rot-=.11*k,dx-=3.5*k,dy+=1.3*k,sy-=.04*k}else if(at<.6){const k=(at-.35)/.25;rot+=-.11+.30*k,dx+=-3.5+12*k,dy+=1.3-2.8*k}else{const k=(at-.6)/.4;rot+=.19*(1-k),dx+=8.5*(1-k),dy+=-1.5*(1-k)}}l.save(),l.translate(t+dx*f,i+dy),l.scale(f,1),l.rotate(rot),l.scale(sx,sy),l.globalAlpha=void 0===o.alpha?1:o.alpha,o.flash?l.filter="brightness(2.3) saturate(0.25)":o.rare?l.filter="sepia(.7) saturate(2.4) brightness(1.16)":o.ghost&&(l.globalAlpha*=.82);const w=a*(r.width/r.height);if(l.drawImage(r,-w/2,2-a,w,a),l.filter="none",l.restore(),at>.38&&at<.72){const k=(at-.38)/.34,c=o.weaponColor||"rgba(255,238,190,";l.save(),l.translate(t,i),l.scale(f,1),l.globalAlpha=.5*Math.sin(Math.PI*k),l.strokeStyle=c+"0.85)",l.lineWidth=2,l.beginPath(),l.arc(4,-a*.5,a*.42,-1.1+.6*k,.85+.6*k),l.stroke(),l.restore()}return!0}'

DRAW_NEW = '"immortal"===e.classId?70:62;this.drawHero(l,this.playerSprite(e),e.x,e.y+i+4,o,{facing:e.facing,flash:e.hitFlash>0,attack:t,moving:a,phase:e.walkPhase,dash:e.dashTime>0?Math.min(1,e.dashTime/.2):0})'

DRAW_OLD = '"immortal"===e.classId?64:56;this.drawSprite(l,this.playerSprite(e),e.x,e.y+i+4,o,{facing:e.facing,flash:e.hitFlash>0,lunge:t>.35?5:0})'

SMOOTH_NEW = 't.setTransform(o,0,0,o,0,0),t.imageSmoothingEnabled=!0,t.imageSmoothingQuality="high",t.clearRect(0,0,i,a);'

SMOOTH_OLD = 't.setTransform(o,0,0,o,0,0),t.clearRect(0,0,i,a);'

CFG_NEW = '// Hero art must stay sharp. The state frame packs are about 40 px tall, so they\n// blur when drawn at game size; skip anything under HD_FRAME_MIN and draw the HD\n// class sprite (assets/sprites/<hero>.png) instead. A sharper frame pack turns\n// the animation back on with no other change.\nconst HD_FRAME_MIN = 96;\nrenderer.playerSprite = (p) => {\n  const frame = heroFrame(p.classId, heroAnimState(p));\n  return frame && frame.naturalHeight >= HD_FRAME_MIN ? frame : p.classId;\n};'

CFG_OLD = 'renderer.playerSprite = (p) => heroFrame(p.classId, heroAnimState(p)) || p.classId;'


def patch(path, edits):
    text = open(path, encoding="utf-8").read()
    for old, new in edits:
        if old not in text:
            if new in text:
                print("already applied in " + path)
                continue
            sys.exit("anchor missing in " + path + ": " + old[:60])
        if text.count(old) != 1:
            sys.exit("anchor not unique in " + path + ": " + old[:60])
        text = text.replace(old, new)
    open(path, "w", encoding="utf-8").write(text)
    print("patched " + path)


def main():
    patch("src/render.js", [
        ("drawPlayer(l,e){const t=e.attackAnim", HERO_METHOD + "drawPlayer(l,e){const t=e.attackAnim"),
        ("const o=" + DRAW_OLD, "const o=" + DRAW_NEW),
        (SMOOTH_OLD, SMOOTH_NEW),
    ])
    patch("src/main.js", [
        (CFG_OLD, CFG_NEW),
    ])


if __name__ == "__main__":
    main()
