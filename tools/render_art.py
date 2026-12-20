"""Draws the clay-style 3D pictures on study-abroad.html (our own scenes, no lettering).
A small ray-marcher runs in headless Chromium. Run: python tools/render_art.py"""
import base64, io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

OUT = Path(__file__).resolve().parents[1] / "assets" / "abroad"
C = {"green": "0.08,0.29,0.25", "sage": "0.38,0.58,0.47", "gold": "0.83,0.60,0.20", "red": "0.56,0.11,0.11",
     "cream": "0.93,0.88,0.76", "white": "0.97,0.96,0.92", "blue": "0.20,0.40,0.62", "skin": "0.85,0.60,0.42",
     "dark": "0.16,0.17,0.19", "tan": "0.80,0.62,0.38"}

def f(v): return f"{float(v):.4f}"
def v3(p): return "vec3(" + ",".join(f(x) for x in p) + ")"
def part(d, col): return (d, C[col])
def rot(p, c, rx=0, ry=0, rz=0): return f"rot({p}-{v3(c)},{v3((rx, ry, rz))})"
def box(c, s, col, r=.06, **a): return part(f"box({rot('p', c, **a)},{v3(s)},{f(r)})", col)
def ball(c, r, col): return part(f"(length(p-{v3(c)})-{f(r)})", col)
def rod(a, b, r, col): return part(f"cap(p,{v3(a)},{v3(b)},{f(r)})", col)
def disc(c, r, h, col, **a): return part(f"cyl({rot('p', c, **a)},{f(r)},{f(h)})", col)
def ring(c, R, r, col, **a): return part(f"tor({rot('p', c, **a)},{f(R)},{f(r)})", col)

def cap_hat(x, y, z, s=1.0):
    return [disc((x, y, z), .34*s, .14*s, "dark"), box((x, y+.17*s, z), (.62*s, .045*s, .62*s), "dark", .02, ry=.75),
            ball((x, y+.24*s, z), .06*s, "gold"), rod((x, y+.24*s, z), (x+.5*s, y+.18*s, z+.25*s), .02*s, "gold"),
            rod((x+.5*s, y+.18*s, z+.25*s), (x+.52*s, y-.18*s, z+.27*s), .035*s, "gold")]

def coins(x, z, n):
    return [disc((x, -.93+i*.13, z), .3, .05, "gold") for i in range(n)]

def person(x, z, shirt, s=1.0):
    return [disc((x, -.55, z), .34*s, .42*s, shirt), ball((x, -.13, z), .34*s, shirt), ball((x, .42*s-.02, z), .3*s, "skin"),
            ball((x, .55*s, z-.06), .29*s, "dark")]

def globe(x, y, z, r):
    s = [ball((x, y, z), r, "blue")]
    for dx, dy, dz, k in ((-.45, .45, .7, .34), (.35, .1, .85, .3), (.1, -.55, .72, .26), (-.8, -.1, .45, .24), (.55, .65, .4, .22)):
        s.append(ball((x+dx*r*.82, y+dy*r*.82, z+dz*r*.82), k*r, "sage"))
    return s + [ring((x, y, z), r+.2, .025, "gold", rx=.35, rz=.45), disc((x, y-r-.2, z), .08, .18, "gold"),
                disc((x, y-r-.38, z), .45, .06, "green")]

def plane(x, y, z):
    return [rod((x-.34, y-.08, z), (x+.3, y+.08, z), .09, "white"), box((x-.02, y, z), (.1, .025, .42), "red", .02, rz=.24, ry=.25),
            box((x-.31, y+.06, z), (.05, .14, .02), "red", .01, rz=.45)]

def books(x, z):
    return [box((x, -.88, z), (.62, .12, .42), "green", .03, ry=.2), box((x+.03, -.63, z), (.55, .12, .38), "red", .03, ry=-.12),
            box((x-.02, -.39, z), (.48, .11, .34), "tan", .03, ry=.3)]

def sheet(c, w, h, **a):
    return [box(c, (w, h, .03), "white", .02, **a)]

SCENES = {
    "hero": (1200, 760, 2.0, globe(0, .12, -.2, .82) + plane(1.05, .95, .3) + books(-1.45, .2) + cap_hat(-1.45, -.11, .2, .85)
             + coins(1.35, .5, 4) + coins(1.9, .15, 2) + [box((.75, -.82, .95), (.3, .2, .05), "red", .04, rx=-.35, ry=-.3),
             disc((.75, -.8, 1.02), .08, .01, "gold", rx=1.22, ry=-.3)]),
    "situation": (640, 520, 1.45, [box((0, -.02, -.1), (.72, .95, .07), "tan", .05, ry=.35), box((-.02, -.05, .03), (.6, .8, .02), "white", .02, ry=.35),
                  box((0, .93, -.02), (.26, .09, .1), "gold", .04, ry=.35), ball((-.2, .34, .12), .19, "sage"),
                  rod((-.36, -.14, .22), (.3, -.14, -.02), .045, "green"), rod((-.36, -.4, .22), (.3, -.4, -.02), .045, "cream"),
                  rod((-.36, -.62, .22), (.12, -.62, .05), .045, "cream"), rod((.75, -.85, .45), (1.05, .2, .2), .07, "red")]),
    "money": (640, 520, 1.45, [box((-.2, -.5, -.2), (.85, .45, .4), "cream", .03), box((-.2, .02, -.2), (.95, .07, .48), "white", .02),
              box((-.2, .2, -.2), (.55, .1, .3), "cream", .02), ball((-.2, .36, -.2), .3, "green"), rod((-.2, .6, -.2), (-.2, .92, -.2), .025, "gold"),
              box((-.05, .82, -.2), (.14, .09, .015), "red", .01)] + [rod((x, -.85, .25), (x, -.12, .25), .07, "white") for x in (-.85, -.42, .02, .45)]
              + [box((-.2, -.92, .1), (1.0, .06, .7), "sage", .02)] + coins(1.02, .55, 5) + coins(.6, .85, 2)),
    "professor": (640, 520, 1.45, person(-.55, -.2, "green", 1.1) + person(.78, .15, "gold", .92) + cap_hat(-.55, .72, -.2, .62)
                  + [box((.12, -.78, .55), (1.25, .07, .42), "tan", .03), box((.12, -.62, .6), (.3, .02, .22), "white", .01, ry=.2)]),
    "cv": (640, 520, 1.45, sheet((-.12, 0, 0), .68, .95, ry=.3, rz=.06) + [ball((-.4, .52, .02), .17, "blue"),
           box((-.4, .25, .05), (.18, .09, .05), "blue", .08, ry=.3, rz=.06)]
           + [rod((-.05, y, -.02), (.35, y+.02, -.15), .04, "green") for y in (.6, .42)]
           + [rod((-.55, y, .22), (.35, y+.04, -.09), .035, "tan") for y in (-.04, -.27, -.5)]
           + [box((.82, -.45, .35), (.42, .3, .05), "cream", .03, ry=-.3), disc((.82, -.45, .42), .1, .015, "red", rx=1.5708, ry=-.3),
              rod((.62, .25, .45), (1.1, .75, .15), .075, "gold")]),
    "documents": (640, 520, 1.45, [box((-.35, -.05, -.35), (.8, .72, .05), "gold", .04, ry=.25), box((-.33, .08, -.22), (.68, .68, .03), "white", .02, ry=.25),
                  box((-.28, -.28, 0), (.8, .55, .06), "tan", .04, ry=.25), box((.72, -.38, .45), (.55, .5, .08), "white", .05, ry=-.3),
                  box((.72, .02, .5), (.57, .13, .09), "red", .04, ry=-.3), ball((-.2, -.3, .2), .14, "red")]
                  + [box((.72+i*.26, -.38+j*.24, .55+i*.08), (.08, .07, .04), "gold" if (i, j) == (1, 0) else "sage", .02, ry=-.3)
                     for i in (-1, 0, 1) for j in (-1, 0)]),
    "agent": (420, 340, 1.6, [box((0, .05, 0), (.72, .55, .45), "white", .24), box((0, .06, .43), (.55, .34, .05), "dark", .16),
              ball((-.22, .1, .5), .1, "sage"), ball((.22, .1, .5), .1, "sage"), rod((-.16, -.12, .5), (.16, -.12, .5), .03, "gold"),
              rod((0, .6, 0), (0, .92, 0), .035, "gold"), ball((0, .98, 0), .11, "red"), disc((-.78, .05, 0), .2, .08, "green", rz=1.5708),
              disc((.78, .05, 0), .2, .08, "green", rz=1.5708), box((0, -.72, 0), (.5, .22, .34), "green", .16)]),
    "prompt": (420, 340, 1.6, [box((-.12, .1, -.1), (.92, .62, .16), "green", .22), rod((-.6, -.4, -.1), (-.85, -.82, -.05), .13, "green")]
               + [rod((-.68, y, .1), (x, y, .1), .06, "cream") for y, x in ((.38, .45), (.1, .28), (-.18, .05))]
               + [box((.78, -.52, .4), (.34, .4, .08), "gold", .08), box((.78, -.14, .4), (.17, .07, .09), "dark", .03)]),
    "result": (420, 340, 1.6, [box((-.1, 0, -.1), (.68, .88, .06), "white", .05, ry=.3), disc((.62, -.45, .42), .4, .07, "sage", rx=1.5708),
               rod((.46, -.45, .52), (.58, -.58, .52), .06, "white"), rod((.58, -.58, .52), (.82, -.3, .52), .06, "white")]
               + [rod((-.52, y, .14), (.28, y+.02, -.1), .045, c) for y, c in ((.5, "green"), (.2, "tan"), (-.08, "tan"), (-.36, "tan"))]),
}

def shader(parts, w, h, zoom):
    mapping = "".join(f"r=U(r,vec4({col},{d}));\n" for d, col in parts)
    return """#version 300 es
precision highp float;
out vec4 O;
vec3 rot(vec3 p,vec3 a){float c,s;c=cos(a.y);s=sin(a.y);p.xz=mat2(c,s,-s,c)*p.xz;c=cos(a.x);s=sin(a.x);p.yz=mat2(c,-s,s,c)*p.yz;c=cos(a.z);s=sin(a.z);p.xy=mat2(c,-s,s,c)*p.xy;return p;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))-r;}
float cyl(vec3 p,float r,float h){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h)+.03;return min(max(d.x,d.y),0.)+length(max(d,0.))-.03;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
vec4 U(vec4 a,vec4 b){return a.w<b.w?a:b;}
vec4 map(vec3 p){vec4 r=vec4(.95,.91,.82,p.y+1.0);
""" + mapping + """return r;}
vec3 nrm(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy).w+e.yyx*map(p+e.yyx).w+e.yxy*map(p+e.yxy).w+e.xxx*map(p+e.xxx).w);}
float shadow(vec3 o,vec3 l){float r=1.,t=.03;for(int i=0;i<60;i++){float d=map(o+l*t).w;r=min(r,7.*d/t);t+=clamp(d,.02,.18);if(r<.005||t>5.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<6;i++){float h=.05*float(i);o+=(h-map(p+n*h).w)*s;s*=.75;}return clamp(1.-1.8*o,0.,1.);}
void main(){
 vec2 res=vec2(""" + f"{w}.,{h}." + """);
 vec3 ro=vec3(1.1,2.3,6.2),ta=vec3(0.,-.12,0.);
 vec3 fw=normalize(ta-ro),ri=normalize(cross(fw,vec3(0,1,0))),up=cross(ri,fw);
 vec2 uv=(gl_FragCoord.xy-.5*res)/res.y*2.;
 vec3 rd=normalize(fw*""" + f(14.0/(2*zoom)*0.8) + """+ri*uv.x+up*uv.y);
 vec3 bg=vec3(.984,.969,.929);
 float t=0.;vec4 h;bool hit=false;
 for(int i=0;i<200;i++){h=map(ro+rd*t);if(h.w<.001){hit=true;break;}t+=h.w*.9;if(t>30.)break;}
 vec3 col=bg;
 if(hit){vec3 p=ro+rd*t,n=nrm(p),l=normalize(vec3(-.55,.85,.55));
  float sh=shadow(p+n*.004,l),occ=ao(p,n),dif=clamp(dot(n,l),0.,1.)*sh;
  vec3 li=vec3(.80,.74,.64)*dif+vec3(.48,.50,.54)*(.55+.45*n.y)*occ+vec3(.16,.13,.10)*clamp(dot(n,normalize(vec3(.7,.2,.6))),0.,1.)*occ;
  col=h.rgb*li*1.18+vec3(.10)*pow(clamp(dot(reflect(rd,n),l),0.,1.),24.)*sh;
  if(p.y<-.995){float k=(.55+.45*sh)*(.5+.5*occ);col=bg*mix(1.,k,.75);col=mix(col,bg,smoothstep(1.4,2.9,length(p.xz)));}
  col=mix(col,min(col,vec3(1.)),1.);}
 O=vec4(col,1.);}"""

JS = """([src,w,h])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('webgl2',{preserveDrawingBuffer:true});
const mk=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,35713))throw new Error(g.getShaderInfoLog(x));return x};
const p=g.createProgram();g.attachShader(p,mk(35633,'#version 300 es\\nvoid main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}'));
g.attachShader(p,mk(35632,src));g.linkProgram(p);g.useProgram(p);g.enable(3089);
for(let y=0;y<h;y+=80){g.scissor(0,y,w,80);g.drawArrays(4,0,3);g.finish()}return c.toDataURL('image/png')}"""

def main(only=None):
    OUT.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist"])
        pg = b.new_page()
        for name, (w, h, zoom, parts) in SCENES.items():
            if only and name not in only:
                continue
            W, H = w*2, h*2  # drawn double size, then shrunk, for smooth edges
            url = pg.evaluate(JS, [shader(parts, W, H, zoom), W, H])
            im = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGB").resize((w, h), Image.LANCZOS)
            im.save(OUT / f"{name}.webp", quality=86)
            print(name, (OUT / f"{name}.webp").stat().st_size)
        b.close()

if __name__ == "__main__":
    import sys
    main(sys.argv[1:])
