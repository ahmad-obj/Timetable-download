"""Copy the four supplied original images into the local asset folder.
Usage: python scripts/install-gotham-artwork.py /path/to/image-directory
Use only artwork you have the right to use; this does not publish anything.
"""
import argparse, shutil
from pathlib import Path
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('source',type=Path)
args=parser.parse_args()
files={'1383806.jpg':'knight-signal.jpg','wallpapersden.com_batman-emblem-over-dark-gotham-city_5824x3264.jpg':'gotham-eclipse.jpg','wallpaperset-61540.jpg':'crimson-ledge.jpg','wallpaperset-61505.jpg':'silent-descent.jpg'}
missing=[name for name in files if not (args.source/name).is_file()]
if missing:parser.error('Missing source files: '+', '.join(missing))
for name in files:
 with (args.source/name).open('rb') as f:
  if f.read(3)!=b'\xff\xd8\xff':parser.error(name+' is not a JPEG')
dest=Path(__file__).resolve().parents[1]/'src/engine/themes/assets';dest.mkdir(parents=True,exist_ok=True)
for name,target in files.items():shutil.copyfile(args.source/name,dest/target);print(target)
print('Serve the repository root and open the normal gallery. Verify reuse rights before public distribution.')
