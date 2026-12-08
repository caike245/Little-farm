#!/usr/bin/env python3
"""Render original Little Farm weather loops with GeneralUser GS and FluidSynth.
Usage: python3 tools/render-weather-score.py /path/to/GeneralUser-GS.sf2 [weather ...]
Requires NumPy, SciPy, libfluidsynth and FFmpeg. No instrument bank is shipped.
"""
import ctypes as C
import ctypes.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import numpy as np
from scipy.io.wavfile import write

SR = 44100
DEST = Path("assets/audio/weather")
F = C.CDLL(ctypes.util.find_library("fluidsynth"))
P, I, S, D = C.c_void_p, C.c_int, C.c_char_p, C.c_double
def fn(name, args, result=I):
    f = getattr(F, name)
    f.argtypes, f.restype = args, result
    return f
new_settings = fn("new_fluid_settings",[],P)
delete_settings = fn("delete_fluid_settings",[P],None)
set_num = fn("fluid_settings_setnum",[P,S,D])
new_synth = fn("new_fluid_synth",[P],P)
delete_synth = fn("delete_fluid_synth",[P],None)
load = fn("fluid_synth_sfload",[P,S,I])
select = fn("fluid_synth_program_select",[P,I,I,I,I])
cc = fn("fluid_synth_cc",[P,I,I,I])
note_on = fn("fluid_synth_noteon",[P,I,I,I])
note_off = fn("fluid_synth_noteoff",[P,I,I])
render = fn("fluid_synth_write_float",[P,I,P,I,I,P,I,I])

def make_score(config, bank, output):
    settings = new_settings()
    set_num(settings,b"synth.sample-rate",SR)
    set_num(settings,b"synth.gain",.66)
    synth = new_synth(settings)
    try:
        sf = load(synth,str(bank).encode(),1)
        if sf<0:
            raise RuntimeError("Could not load instrument bank")
        channels = dict(zip(config["instruments"],[n for n in range(16) if n!=9]))
        for part,ch in channels.items():
            spec=config["instruments"][part]
            if select(synth,ch,sf,0,spec["program"])<0:
                raise ValueError((part,spec))
            for ctl,val in [(10,spec.get("pan",64)),(7,spec.get("volume",88)),(91,spec.get("reverb",44)),(93,spec.get("chorus",0))]:
                cc(synth,ch,ctl,val)
        pulse=60*SR/config["bpm"]
        beats=config["beats"]*config["bars"]
        size=round(beats*pulse)
        events=[]
        for part,on,midi,duration,velocity in config["notes"]:
            if not 0<=on<beats or duration<=0 or not 0<=midi<=127 or not 1<=velocity<=127:
                raise ValueError((part,on,midi,duration,velocity))
            start=round(on*pulse)
            end=round((on+duration)*pulse)
            for i in range(3):
                events.append((i*size+start,channels[part],midi,velocity))
                events.append((i*size+end,channels[part],midi,0))
        events.sort(key=lambda event:(event[0],event[3]>0))
        raw=np.zeros((size*2+4096,2),dtype=np.float32)
        point=0
        def advance(at):
            nonlocal point
            if at>point:
                p=raw[point:at].ctypes.data
                render(synth,at-point,p,0,2,p,1,2)
                point=at
        for at,ch,midi,vel in events:
            if at>=len(raw):break
            advance(at)
            if vel:note_on(synth,ch,midi,vel)
            else:note_off(synth,ch,midi)
        advance(len(raw))
        # Start from settled instrument/reverb state and bridge the exact seam.
        pcm=raw[size:2*size].copy()
        k=round(.045*SR); weight=np.sin(np.linspace(0,np.pi/2,k))[:,None]**2
        pcm[:k]=raw[2*size:2*size+k]*(1-weight)+pcm[:k]*weight
        # Equalise perceived level conservatively; preserve expression.
        rms=np.sqrt(np.mean(pcm.astype(np.float64)**2))
        if not np.isfinite(rms) or rms<.0001:
            raise ValueError("Score rendered silent")
        pcm*=min(.88/np.max(np.abs(pcm)),.093/rms)
        with tempfile.TemporaryDirectory() as tmp:
            wav=Path(tmp)/"weather.wav"
            write(wav,SR,np.asarray(np.clip(pcm,-1,1)*32767,dtype=np.int16))
            subprocess.run(["ffmpeg","-v","error","-y","-i",str(wav),"-codec:a","libmp3lame","-b:a","56k",
                            "-metadata","title="+config["title"],"-metadata","album=Little Farm",str(output)],check=True)
        print(f'{output.stem}: {config["title"]}, {size/SR:.2f} s, {output.stat().st_size} bytes')
    finally:
        delete_synth(synth)
        delete_settings(settings)

if __name__=="__main__":
    bank=Path(sys.argv[1])
    scores=json.loads((DEST/"score.json").read_text())
    for kind in (sys.argv[2:] or scores.keys()):
        make_score(scores[kind],bank,DEST/f"{kind}.mp3")
