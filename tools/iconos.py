"""Dibuja los iconos de la app (public/). Uso: python3 tools/iconos.py"""
import cairocffi as c, math
def icon(sz, pad, out, rounded):
    s=c.ImageSurface(c.FORMAT_ARGB32,sz,sz); x=c.Context(s); x.scale(sz/512,sz/512)
    if rounded:
        r=112; x.new_path(); x.arc(512-r,r,r,-math.pi/2,0); x.arc(512-r,512-r,r,0,math.pi/2); x.arc(r,512-r,r,math.pi/2,math.pi); x.arc(r,r,r,math.pi,1.5*math.pi); x.close_path(); x.clip()
    for i in range(6):
        x.rectangle(i*86,0,87,512); x.set_source_rgb(*((.10,.32,.18) if i%2 else (.12,.38,.21))); x.fill()
    k=1-pad; x.translate(256,256); x.scale(k,k); x.translate(-256,-256)
    x.set_source_rgba(1,1,1,.8); x.set_line_width(12); x.move_to(-400,256); x.line_to(900,256); x.stroke()
    x.arc(256,256,186,0,2*math.pi); x.stroke()
    x.set_source_rgb(.718,.933,.306); x.arc(256,256,126,0,2*math.pi); x.fill()
    x.set_source_rgb(.05,.12,.07)
    def pent(cx,cy,r,a):
        for i in range(5):
            t=a+i*2*math.pi/5; (x.move_to if i==0 else x.line_to)(cx+r*math.cos(t),cy+r*math.sin(t))
        x.close_path()
    pent(256,256,47,-math.pi/2); x.fill(); x.set_line_width(12)
    x.save(); x.arc(256,256,126,0,2*math.pi); x.clip()
    for i in range(5):
        t=-math.pi/2+i*2*math.pi/5; x.move_to(256+44*math.cos(t),256+44*math.sin(t)); x.line_to(256+95*math.cos(t),256+95*math.sin(t)); x.stroke(); pent(256+126*math.cos(t),256+126*math.sin(t),40,t+math.pi); x.fill()
    x.restore(); s.write_to_png(out)
icon(512,0,'public/icon-512.png',True); icon(192,0,'public/icon-192.png',True); icon(512,.2,'public/icon-maskable.png',False); icon(180,.1,'public/apple-touch-icon.png',False)
