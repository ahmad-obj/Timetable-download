"""Offline adapter for FAST Islamabad Fall 2026 final schedule (8 Dec 2026).
Usage: python scripts/import/islamabad.py WORKBOOK.xlsx --out src/data/islamabad-fall-2026.json
Uses OOXML directly, preserving source coordinates and avoiding spreadsheet dependencies.
"""
import argparse, datetime as dt, hashlib, json, re, zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
SHEETS = {'FSC Final': 'Computing', 'FSM Final': 'Management', 'FSE Final': 'Engineering'}
CODE = re.compile(r'^\s*([A-Z]{2,3}\s*\d{4}(?:\s*/\s*(?:[A-Z]{2,3}\s*)?\d{4})?)\s*[-–]?\s*')
PROGRAM = re.compile(r'\b(?:BS\s*\(\s*[A-Z]+\s*\)|MS\s*\(\s*[A-Z]+\s*\)|PhD(?:\s*\([^)]*\))?|BSBA|MSBA|BBA|BAF|BFT|BCS|BSE|BCE|BEE|BA\(AI\)|MSEE|MEE|PMG|MB)(?=\s|[-–,(]|$|[A-Z](?:[,\s]|$))', re.I)
YEAR = re.compile(r'\b20(?:2[0-9]|3[0-9])\b')
SECTION = re.compile(r'^(?:[1-9]\d*)?([A-Z])([1-9]\d*)?$')
ALIASES = {'BCS':'BS(CS)','BSE':'BS(SE)','BAF':'BS(AF)','BFT':'BS(FT)','BSBA':'BS(BA)','BCE':'BS(CE)','BEE':'BS(EE)'}
DEFAULTS = {'B': ('09:00','12:00'), 'D': ('13:00','16:00'), 'F': ('17:30','20:30')}
OVERRIDE = re.compile(r'(\d{1,2}:\d{2})\s*(AM|PM)\s*(?:to|[-–])\s*(\d{1,2}:\d{2})\s*(AM|PM)',re.I)

def time24(s, meridiem):
    return dt.datetime.strptime(s+' '+meridiem.upper(), '%I:%M %p').strftime('%H:%M')

def extract_cells(path):
    with zipfile.ZipFile(path) as z:
        w = ET.fromstring(z.read('xl/workbook.xml'))
        rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
        targets = {x.attrib['Id']: x.attrib['Target'] for x in rels}
        strings = []
        if 'xl/sharedStrings.xml' in z.namelist():
            strings = [''.join(t.text or '' for t in si.findall('.//m:t',NS)) for si in ET.fromstring(z.read('xl/sharedStrings.xml'))]
        for sh in w.findall('m:sheets/m:sheet',NS):
            name = sh.attrib['name']
            if name not in SHEETS: continue
            rid = sh.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']
            target = targets[rid]
            target = target.lstrip('/') if target.startswith('/') else 'xl/'+target
            cells = {}
            for c in ET.fromstring(z.read(target)).findall('.//m:sheetData/m:row/m:c',NS):
                v = c.find('m:v',NS)
                if c.get('t') == 'inlineStr': val = ''.join(t.text or '' for t in c.findall('.//m:t',NS))
                elif v is None or v.text is None: continue
                elif c.get('t') == 's': val = strings[int(v.text)]
                else: val = v.text
                if val.strip(): cells[c.attrib['r']] = val.strip()
            yield name,cells

def normalize_program(s):
    p = re.sub(r'\s+','',s).upper()
    return ALIASES.get(p,p)

def parse_label(raw):
    flat = ' '.join(raw.split())
    m = CODE.match(flat)
    if not m: return None
    code = re.sub(r'\s+','',m[1]); tail = flat[m.end():]
    programs = list(PROGRAM.finditer(tail))
    title = (tail[:programs[0].start()] if programs else tail).strip(' -–,')
    flags = set(); cohorts = []
    if not title: flags.add('missing_title')
    if '/' in code or re.search(r'Quran|World Religions|Comparative Study of Religions',title,re.I): flags.add('registration_confirmation')
    if 'SS1022' in code and 'Quran I/' in title: flags.add('source_title_inconsistency')
    years = set(YEAR.findall(tail))
    standalone_years = {line.strip() for line in raw.splitlines() if YEAR.fullmatch(line.strip())}
    global_year = int(next(iter(standalone_years))) if len(standalone_years)==1 and len(years)==1 else None
    for i,p in enumerate(programs):
        prog = normalize_program(p[0]); segment = tail[p.end():programs[i+1].start() if i+1<len(programs) else len(tail)]
        # Time overrides and eligibility notes are not section text.
        segment = re.split(r'\(\s*\d+(?:\.\d+)?\s*Hours|\(For Non Muslim',segment,flags=re.I)[0]
        local = set(YEAR.findall(segment)); batch = int(next(iter(local))) if len(local)==1 else global_year if not local else None
        cleaned = YEAR.sub('',segment).strip(' -–,()&')
        if not batch: flags.add('missing_batch')
        if prog=='BA(AI)': flags.add('unrecognized_program')
        if not cleaned:
            flags.add('missing_section'); cohorts.append({'program':prog,'batch':batch,'section':None,'group':None}); continue
        for token in cleaned.split(','):
            token = token.strip(' -–()&').upper()
            if not token: continue
            sec = SECTION.fullmatch(token)
            if not sec:
                flags.add('unparsed_eligibility'); continue
            # Prefix-only digits can mean semester (3Z/9A), not lab group.
            group = token if sec[2] else None
            if re.match(r'^\d',token) and not group: flags.add('semester_label_confirmation')
            cohorts.append({'program':prog,'batch':batch,'section':sec[1],'group':group})
    if not cohorts: flags.add('missing_eligibility')
    if not programs: flags.add('missing_program')
    kind = 'lab' if re.search(r'\bLab\b',title,re.I) else 'unknown' if re.match(r'^[A-Z]L\d',code) else 'theory'
    if kind=='unknown': flags.add('kind_confirmation')
    if any(c['group'] for c in cohorts): flags.add('lab_group_confirmation')
    return code,title,kind,cohorts,sorted(flags)

def build(path):
    exams=[]; notes=[]; skipped=[]; counts={}
    for name,cells in extract_cells(path):
        current=None; entries=[]; friday=set(); school=SHEETS[name]
        assert '8-Dec-26' in ' '.join(cells.values()), 'Unexpected workbook version'
        for cell,raw in sorted(cells.items(),key=lambda a:(int(re.search(r'\d+',a[0])[0]),a[0])):
            col=re.match(r'[A-Z]+',cell)[0]; row=int(re.search(r'\d+',cell)[0])
            if row<=5: continue
            if col=='A' and raw.isdigit():
                current=(dt.date(1899,12,30)+dt.timedelta(days=int(raw))).isoformat(); continue
            if not current: continue
            if 'On Friday these exams' in raw:
                friday.add(current); notes.append({'sheet':name,'cell':cell,'date':current,'text':raw}); continue
            if col=='A':
                notes.append({'sheet':name,'cell':cell,'date':current,'text':raw}); continue
            if col not in DEFAULTS: continue
            parsed=parse_label(raw)
            if not parsed:
                if raw not in ('Abdul Hameed','Manager Academics'): skipped.append({'sheet':name,'cell':cell,'date':current,'text':raw})
                continue
            entries.append((cell,col,current,raw,parsed))
        for cell,col,date,raw,parsed in entries:
            code,title,kind,cohorts,flags=parsed
            start,end=DEFAULTS[col]; time_source='column_header'
            if col=='D' and date in friday: start,end='13:30','16:30';time_source='friday_note'
            match=OVERRIDE.search(raw)
            if match: start,end=time24(match[1],match[2]),time24(match[3],match[4]);time_source='explicit_cell'
            assert start<end and '2026-12-14'<=date<='2027-01-08', (name,cell,date,start,end)
            exams.append({'id':name.split()[0].lower()+'-'+cell.lower(),'code':code,'title':title,'kind':kind,'date':date,'start':start,'end':end,'cohorts':cohorts,'flags':flags,'source':{'sheet':name,'cell':cell,'school':school,'timeSource':time_source},'raw':raw})
        counts[school]=len(entries)
    if set(counts)!=set(SHEETS.values()): raise ValueError('Missing required sheets')
    exams.sort(key=lambda e:(e['date'],e['start'],e['id']))
    assert len({e['id'] for e in exams})==len(exams)
    return {'manifest':{'id':'islamabad-fall-2026-final-2026-12-08','campus':'Islamabad','term':'Fall 2026','issued':'2026-12-08','timezone':'Asia/Karachi','sourceFile':Path(path).name,'sourceSha256':hashlib.sha256(Path(path).read_bytes()).hexdigest(),'reviewState':'imported-needs-review','counts':counts},'exams':exams,'audit':{'notes':notes,'unparsedCells':skipped,'flaggedCount':sum(bool(e['flags']) for e in exams)}}

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('workbook');parser.add_argument('--out',required=True);args=parser.parse_args()
    data=build(args.workbook); dest=Path(args.out);dest.parent.mkdir(parents=True,exist_ok=True);dest.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
    print(json.dumps({'counts':data['manifest']['counts'],'flagged':data['audit']['flaggedCount'],'unparsed':data['audit']['unparsedCells']},ensure_ascii=False,indent=2))
