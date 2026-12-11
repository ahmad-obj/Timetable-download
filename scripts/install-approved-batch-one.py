#!/usr/bin/env python3
"""Install the exact approved artwork files from a local directory.
Use only originals you are authorized to use. Never downloads or substitutes art.
JPEG originals are preserved byte-for-byte when within renderer limits.
Other supported raster images can be normalized to JPEG with Pillow installed.
"""
from pathlib import Path
import argparse, shutil, tempfile
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('directory',type=Path,help='Folder containing authorized named originals with .jpg/.jpeg/.png/.webp extensions')
p.add_argument('--batch',choices=['1','2','3','4','5'],default='1',help='Approved artwork batch')
p.add_argument('--partial',action='store_true',help='Install only present originals; leave missing artwork disabled')
a=p.parse_args()
try:
 from PIL import Image, ImageOps
except ImportError:
 p.error('Install Pillow first: python3 -m pip install Pillow')
keys={'1':['heavy-rain','red-ink','sketchbook','sentinel'],'2':['leap-of-faith','winter-watch','scarlet-shadow','pixel-brooklyn'],'3':['malevolent-shrine','crimson-departure','blade-outline'],'4':['solitude','joy-boy','dawn-of-freedom','city-of-tears','silksong'],'5':['arrakis','imperial-vector','event-horizon','orange-dystopia','neon-metropolis']}[a.batch]
files={}
for key in keys:
 matches=[f for f in a.directory.glob(key+'.*') if f.suffix.lower() in ('.jpg','.jpeg','.png','.webp') and f.is_file()]
 if not matches and a.partial:continue
 if len(matches)!=1:p.error(f'Expected exactly one original raster for {key}; found {len(matches)}')
 files[key]=matches[0]
if not files:p.error('No matching originals found')
dest=Path(__file__).resolve().parents[1]/'src/engine/themes/assets/approved'
with tempfile.TemporaryDirectory() as tmp:
 for key,src in files.items():
  target=Path(tmp)/(key+'.jpg')
  with Image.open(src) as im:
   if im.format not in ('JPEG','PNG','WEBP'):p.error(f'{src.name}: not a supported raster image')
   im.load()
   if im.format=='JPEG' and im.width*im.height<=24_000_000 and src.stat().st_size<=8*1024*1024 and im.getexif().get(274,1)==1:
    shutil.copyfile(src,target)
   else:
    im=ImageOps.exif_transpose(im).convert('RGB')
    im.thumbnail((5500,4300),Image.Resampling.LANCZOS)
    for quality in (96,93,90,85,80):
     im.save(target,'JPEG',quality=quality,subsampling=0,optimize=True)
     if target.stat().st_size<=8*1024*1024:break
    else:p.error(f'{src.name}: exceeds renderer size limit')
 dest.mkdir(parents=True,exist_ok=True)
 for key in files:shutil.copyfile(Path(tmp)/(key+'.jpg'),dest/(key+'.jpg'))
print('Installed the supplied original artworks. Refresh the local gallery. Verify framing, authorship and rights before publication.')
