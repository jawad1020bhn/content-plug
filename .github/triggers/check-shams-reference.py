import glob,json,numpy as np,subprocess

def decode(f):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i',f,'-map','0:a:0','-ac','1','-ar','8000','-f','f32le','-']), dtype='<f4')
x=decode(glob.glob('assets/quran/012*/091.mp3')[0]); N=2**int(np.ceil(np.log2(len(x)*2))); xx=np.fft.rfft(x,N)
power=np.cumsum(np.r_[0.,x**2],dtype=np.float64)
def align(y):
 z=np.fft.irfft(xx*np.fft.rfft(y,N).conj(),N)[:len(x)-len(y)]
 z=z/np.sqrt((power[len(y):-1]-power[:-len(y)-1])*np.sum(y**2)+1e-12); i=int(np.argmax(z)); return [round(i/8000,4),round(float(z[i]),4)]
out={}
for f in sorted(glob.glob('reference/*.mp3')):
 y=decode(f); windows=[0,.15,.3,.55,.8,1.1,1.5,2] if 'alternate' not in f else [1,8,15,29,36,44,60,71]
 out[f]={'duration':round(len(y)/8000,4),'windows':[[t,*align(y[round(8000*t):round(8000*t)+4000])] for t in windows if t+.5<=len(y)]}
print(json.dumps(out,indent=2))
