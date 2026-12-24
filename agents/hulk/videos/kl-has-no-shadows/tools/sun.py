import math,datetime as dt
LAT,LON=3.139,101.6869
def sun(t):  # t UTC -> declination, equation of time (deg, min), NOAA
    jd=t.timestamp()/86400+2440587.5; T=(jd-2451545)/36525
    L=(280.46646+T*(36000.76983+.0003032*T))%360; M=math.radians(357.52911+T*(35999.05029-.0001537*T)); e=.016708634-T*.000042037
    C=math.sin(M)*(1.914602-T*.004817)+math.sin(2*M)*.019993+math.sin(3*M)*.000289
    lam=math.radians(L+C-.00569-.00478*math.sin(math.radians(125.04-1934.136*T))); ep=math.radians(23.439291-.0130042*T+.00256*math.cos(math.radians(125.04-1934.136*T)))
    d=math.asin(math.sin(ep)*math.sin(lam)); y=math.tan(ep/2)**2; Lr=math.radians(L)
    E=4*math.degrees(y*math.sin(2*Lr)-2*e*math.sin(M)+4*e*y*math.sin(M)*math.cos(2*Lr)-.5*y*y*math.sin(4*Lr)-1.25*e*e*math.sin(2*M)); return math.degrees(d),E
def noon(day):
    t=dt.datetime(day.year,day.month,day.day,5,18,tzinfo=dt.timezone.utc)
    for _ in range(3): d,E=sun(t); m=720-4*LON-E; t=dt.datetime(day.year,day.month,day.day,tzinfo=dt.timezone.utc)+dt.timedelta(minutes=m)
    return t+dt.timedelta(hours=8),d
for y in (2027,):
    n=0
    for k in range(365):
        day=dt.date(y,1,1)+dt.timedelta(k); t,d=noon(day); z=LAT-d; n+=z<0
        if abs(z)<.8: print(day,t.strftime('%H:%M'),'sun off zenith %.2f deg'%z,'shadow of a 1.7 m person %.1f cm'%(170*math.tan(math.radians(abs(z)))))
    print('days with noon sun north',n)
# clear-sky beam on four walls over a year, simple air mass model, and roof
def wall():
    S=dict(N=0,E=0,S=0,W=0,roof=0)
    for k in range(0,365,3):
        day=dt.datetime(2027,1,1,tzinfo=dt.timezone.utc)+dt.timedelta(k)
        for q in range(0,96):
            t=day+dt.timedelta(minutes=15*q-480); d,E=sun(t); h=math.radians(((t.hour*60+t.minute)+E+4*LON)/4-180); la=math.radians(LAT); d=math.radians(d)
            sa=math.sin(la)*math.sin(d)+math.cos(la)*math.cos(d)*math.cos(h)
            if sa<=.02: continue
            I=1.353*.7**((1/sa)**.678); e=-math.cos(d)*math.sin(h); n=math.cos(la)*math.sin(d)-math.sin(la)*math.cos(d)*math.cos(h)
            for key,v in dict(N=n,E=e,S=-n,W=-e,roof=sa).items(): S[key]+=max(v,0)*I*.25*3/365
    return {k:round(v,2) for k,v in S.items()}
print('clear-sky beam kWh/m2/day',wall())
