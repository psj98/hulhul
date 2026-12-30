# 한국어 글꼴을 자주 쓰는 한글 2350자(KS X 1001), 자모(ㅋㅋ·ㅠㅠ), 영문·기호와 앱에 쓴 글자만 남겨 줄여요 (굵기마다 2.7MB → 약 0.7MB).
# 목록에 없는 드문 글자(똠·햏·뷁 등)는 폰 기본 글꼴로 보여요
# 다시 만들기 (mobile 폴더에서): python3 scripts/subset-ko-font.py   (pip install fonttools 필요)
import glob, subprocess
chars = set(chr(c) for c in range(0x20, 0x7F)) | set(chr(c) for c in range(0xA0, 0x100))
chars |= set(chr(c) for c in range(0x3131, 0x318F))  # 호환 자모 ㄱ~ㆎ
chars |= set(chr(c) for c in range(0x2010, 0x2070)) | set(chr(c) for c in range(0x2190, 0x2200))  # 문장 부호, 화살표
for hi in list(range(0xA1, 0xAD)) + list(range(0xB0, 0xC9)):  # KS X 1001: 기호·전각 문자, 한글 2350자
    for lo in range(0xA1, 0xFF):
        try: chars.add(bytes([hi, lo]).decode('euc_kr'))
        except UnicodeDecodeError: pass
for f in glob.glob('app/**/*.tsx', recursive=True) + glob.glob('src/**/*.ts*', recursive=True):
    chars |= set(open(f, encoding='utf-8').read())
open('/tmp/ko-chars.txt', 'w', encoding='utf-8').write(''.join(sorted(c for c in chars if c.isprintable())))
for w in ['400Regular', '500Medium', '700Bold']:
    src = f'node_modules/@expo-google-fonts/ibm-plex-sans-kr/{w}/IBMPlexSansKR_{w}.ttf'
    subprocess.run(['pyftsubset', src, '--text-file=/tmp/ko-chars.txt', '--layout-features=*', '--no-hinting', f'--output-file=assets/fonts/IBMPlexSansKR_{w}.ttf'], check=True)
