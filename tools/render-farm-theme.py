#!/usr/bin/env python3
"""Render Little Farm's original Entre Canteiros loop (NumPy, SciPy, FFmpeg).
No third-party instrument recordings or samples. From the repo root:
    python3 tools/render-farm-theme.py assets/audio/entre-canteiros.mp3
"""
from pathlib import Path
import math
import subprocess
import sys
import tempfile

import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io.wavfile import write

SR = 44100
PULSE = .49
BARS = 32
LENGTH = round(PULSE * 6 * BARS * SR)
R = np.random.default_rng(84317)
STEREO = np.zeros((LENGTH, 2), dtype=np.float64)

# Open voicings for the fingerpicked guitar, in standard guitar register.
VOICINGS = {
    "D": [50, 57, 62, 66, 69, 64], "D/F#": [42, 57, 62, 66, 69, 64],
    "D/A": [45, 57, 62, 66, 69, 64], "A": [45, 52, 57, 61, 64, 59],
    "A/C#": [49, 57, 61, 64, 69, 59], "Asus": [45, 52, 57, 62, 64, 69],
    "Bm7": [47, 54, 57, 62, 66, 69], "F#m7": [42, 52, 57, 61, 64, 66],
    "Gmaj7": [43, 50, 55, 59, 66, 69], "G": [43, 50, 55, 59, 62, 67],
    "Em7": [40, 47, 55, 59, 62, 66], "Em/G": [43, 52, 55, 59, 62, 66]
}
CHORDS = [
    "D","A/C#","Bm7","Gmaj7", "D/F#","Em7","Asus","A",
    "D","A/C#","Bm7","G", "D/F#","Em7","A","D",
    "Gmaj7","D/F#","Em7","Bm7", "G","D/A","Em/G","Asus",
    "D","A/C#","Bm7","Gmaj7", "D/F#","Em7","A","D"
]
# Pulse, MIDI pitch, held pulses. Repeated motifs change rhythm and answer.
MELODY = {
    1:[(2,69,1.6),(4,73,1.4)],
    2:[(0,74,2.4),(3,76,1.35),(4.5,74,1.25)],
    3:[(0,71,3.1),(4,69,1.6)],
    4:[(.5,66,1.7),(2.5,69,1.4),(4,71,1.65)],
    5:[(0,67,2.8),(3.25,66,2.25)],
    6:[(1,64,2.1),(4,66,1.35)],
    7:[(0,69,2.85),(4,64,1.2)],
    8:[(1,66,1.75),(3,69,1.45),(4.5,76,1.2)],
    9:[(0,73,2.8),(4,71,1.5)],
    10:[(.5,69,1.3),(2,66,1.3),(4,74,1.8)],
    11:[(0,71,2.2),(3,69,1.2),(4.5,67,1.25)],
    12:[(0,66,2.8),(4,69,1.5)],
    13:[(0,71,1.6),(2,67,1.35),(4,66,1.6)],
    14:[(0,64,2.0),(3,61,1.2),(4.5,64,1.15)],
    15:[(0,62,3.8),(4.7,66,1.1)],
    16:[(0,71,2.75),(3,74,2.45)],
    17:[(1,73,2.1),(4,69,1.6)],
    18:[(0,71,1.55),(2,67,1.15),(3.5,66,1.9)],
    19:[(0,69,3.2),(4,66,1.35)],
    20:[(0,67,1.6),(2,71,1.4),(4,74,1.65)],
    21:[(0,76,2.7),(3.25,74,2.0)],
    22:[(0,71,2.5),(3,67,1.2),(4.5,66,1.15)],
    23:[(0,64,3.2),(4,69,1.4)],
    24:[(0,66,1.5),(2,69,1.35),(4,74,1.65)],
    25:[(0,73,2.4),(3,71,1.25),(4.5,69,1.25)],
    26:[(0,66,2.95),(3.5,69,1.7)],
    27:[(0,67,2.1),(3,71,1.45),(4.5,69,1.1)],
    28:[(0,66,2.8),(4,69,1.25)],
    29:[(0,67,2.4),(3,66,1.2),(4.5,64,1.2)],
    30:[(0,64,2.35),(3,61,1.8)],
    31:[(0,62,3.4)]
}

def hz(note):
    return 440 * 2 ** ((note-69)/12)

def ramp(t, duration):
    return np.sin(np.pi/2*np.clip(t/duration,0,1)) ** 2

def filter_hz(x, cutoff, kind):
    return sosfilt(butter(2,cutoff,kind,fs=SR,output="sos"), x)

def place(x, t, level, pan):
    # Wrapped note and room tails: the loop seam carries the same ambience.
    i = round(t*SR) % LENGTH
    d = x[:, None] * level * np.array([math.cos((pan+1)*math.pi/4), math.sin((pan+1)*math.pi/4)])
    n = min(len(d), LENGTH-i)
    STEREO[i:i+n] += d[:n]
    STEREO[:len(d)-n] += d[n:]

def guitar(note, hold, bright):
    f=hz(note); t=np.arange(round((hold+.45)*SR))/SR
    pluck=.19+R.uniform(-.035,.035)
    y=np.zeros_like(t)
    for k in range(1,min(23,int(10500/f))):
        amp=np.sin(k*np.pi*pluck)/(k**(1.22-.18*bright))
        decay=(1.05+.39*k)*(1+max(0,f-195)*.00062)
        shift=1+.000031*k*k
        y+=amp*np.sin(2*np.pi*f*k*shift*t)*np.exp(-decay*t)
    # Quiet string noise and resonant body; only at the picking transient.
    grit=filter_hz(R.normal(0,1,len(t)),3200,"lowpass")
    y+=.033*grit*np.exp(-t*114)+.025*np.sin(2*np.pi*(f*1.013)*t)*np.exp(-9*t)
    return y*ramp(t,.007)*np.exp(-np.maximum(0,t-hold)*11)*(1-ramp(t-(hold+.28),.17))

def piano(note,hold,velocity):
    f=hz(note); t=np.arange(round((hold+.88)*SR))/SR
    y=np.zeros_like(t)
    for k,w in enumerate([1,.44,.22,.118,.063,.032,.020,.013,.008],1):
        partial=f*k*np.sqrt(1+.00017*k*k)
        dl=1.10+.56*(k-1)**1.16
        tone=.61*np.sin(2*np.pi*partial*t)+.24*np.sin(2*np.pi*(partial+.35+.075*k)*t)+.15*np.sin(2*np.pi*(partial-.51-.041*k)*t)
        y+=w*tone*np.exp(-t*dl)*(1+velocity*.4*(k-1))
    hammer=filter_hz(R.normal(0,1,len(t)),2650,"lowpass")
    y+=.045*hammer*np.exp(-t*105)
    return y*ramp(t,.011)*np.exp(-np.maximum(0,t-hold)*5.4)*(1-ramp(t-(hold+.66),.22))

def bowed(note,hold):
    f=hz(note); t=np.arange(round((hold+.59)*SR))/SR
    vibrato=.14*np.sin(2*np.pi*4.45*t)*(1-np.exp(-2*t))
    phase=2*np.pi*f*t+vibrato
    y=sum(w*np.sin(k*phase+np.sin(t*3.7)*.07*k) for k,w in enumerate([.75,.40,.24,.106,.044,.022],1))
    return y*ramp(t,.47)*(1-ramp(t-(hold-.35),.94))*(1+.14*np.sin(t*1.7))

def cue(bar,pulse,note,length,bus,level):
    at=(bar*6+pulse)*PULSE
    offset=R.uniform(-.019,.021)
    a=level*R.uniform(.90,1.08)
    if bus=="guitar":
        place(guitar(note,length*PULSE,.45+level),at+offset,a,-.36+(note-58)*.007)
    elif bus=="piano":
        place(piano(note,length*PULSE,level),at+offset+.016,a,.23+(note-67)*.008)
    else:
        place(bowed(note,length*PULSE),at,a,.05)

for bar,key in enumerate(CHORDS):
    chord=VOICINGS[key]
    # 6/8 with alternating up-picks, small timing/velocity variation, and breathing.
    arp=[0,2,3,1,4,2] if bar%4!=3 else [0,2,4,1,3,5]
    if bar in (8,12,20,24,28): arp=[0,3,4,1,2,3]
    if bar==31: arp=[0,2,3,1,4,None]
    for p,i in enumerate(arp):
        if i is None:continue
        cue(bar,p,chord[i],1.73 if p in (0,3) else 1.29,"guitar", [.135,.072,.077,.103,.093,.063][p]*(.89 if bar in (0,31) else 1))
    if bar in (3,7,11,15,19,23,27):
        cue(bar,5.55,chord[2],.68,"guitar",.043)
    for pulse,note,length in MELODY.get(bar,[]):
        swell=1.03 if 16<=bar<24 else .95 if bar>=29 else 1
        cue(bar,pulse,note,length,"piano",(.092 if pulse%3==0 else .074)*swell)
    # Warm low notes and occasional upper harmony enter and leave in phrases.
    if 4<=bar<=30 and bar not in (7,14,15,23,30):
        bass=chord[0] if chord[0]<=45 else chord[0]-12
        cue(bar,.2,bass,5.55,"bow",.034 if 16<=bar<24 else .024)
    if bar in (10,12,16,18,20,22,25,27,29):
        cue(bar,2.95,chord[3]+12,2.35,"piano",.026)
    if bar in (7,15,23,31):
        cue(bar,1.5,chord[1],3.1,"piano",.031)

# Warm, diffuse room. Circular delays have no start/end reset.
dry=STEREO.copy()
for j,delay in enumerate([.027,.041,.063,.087,.119,.163,.208,.267,.33,.421,.53,.641,.79,.96,1.14,1.36,1.58]):
    decay=.090*math.exp(-delay*3.2)
    src=filter_hz(dry[:,::-1] if j%2 else dry, max(1100,5100-delay*2300),"lowpass")
    STEREO+=np.roll(src,round(delay*SR),axis=0)*decay*(.88 if j%4==3 else 1)
STEREO=filter_hz(np.concatenate([STEREO[-SR:],STEREO]),38,"highpass")[SR:]
# Soft saturation only on peaks, leave dynamic contrast between phrases.
STEREO=np.tanh(STEREO*2)
STEREO*=min(.82/np.max(np.abs(STEREO)),.113/np.sqrt(np.mean(STEREO**2)))
output=Path(sys.argv[1] if len(sys.argv)>1 else "assets/audio/entre-canteiros.mp3")
output.parent.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    pcm=Path(tmp)/"loop.wav"
    write(pcm,SR,np.asarray(np.clip(STEREO,-1,1)*32767,np.int16))
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(pcm),"-codec:a","libmp3lame","-b:a","64k",
                    "-metadata","title=Entre Canteiros","-metadata","album=Little Farm",str(output)],check=True)
print(f"{LENGTH/SR:.2f} s; {output.stat().st_size} bytes; peak {np.max(np.abs(STEREO)):.3f}")
