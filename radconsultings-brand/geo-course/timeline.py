# Regenerates the timeline SVG in <lang>.html between TIMELINE markers. Usage: python3 timeline.py en|sr
import sys,re
lang=sys.argv[1]
T={'en':[('1998','Google launches','10 blue links'),('2012','Knowledge Graph:','"things, not strings"'),('2014','Featured snippets:','first direct answers'),('2019','BERT: Google reads','full natural sentences'),('2022','ChatGPT','launches'),('2024','AI Overviews and','ChatGPT search launch'),('2025','2B+ monthly','AI Overview users')],
   'sr':[('1998','Google počinje sa radom','10 plavih linkova'),('2012','Knowledge Graph:','„stvari, ne nizovi reči”'),('2014','Featured snippets:','prvi direktni odgovori'),('2019','BERT: Google razume','cele prirodne rečenice'),('2022','ChatGPT','je lansiran'),('2024','AI Overviews i','ChatGPT pretraga'),('2025','2+ milijarde mesečnih','korisnika AI Overviews')]}
note={'en':'Words → things → answers. Each step rewards clear facts and clear structure a little more.','sr':'Reči → stvari → odgovori. Svaki korak sve više nagrađuje jasne činjenice i jasnu strukturu.'}
xs=[70,160,250,340,430,520,610]
o=['<svg viewBox="0 0 680 200" role="img" aria-label="Timeline 1998–2025"><g font-family="Inter, sans-serif">',
 '<defs><linearGradient id="tl" x1="0" x2="1"><stop offset="0" stop-color="#C9D3FF"/><stop offset="1" stop-color="#2F5BFF"/></linearGradient></defs>',
 '<rect x="40" y="94" width="600" height="6" rx="3" fill="url(#tl)"/><g font-size="10" fill="#0B1222">']
for i,(y,a,b) in enumerate(T[lang]):
    x=xs[i]
    if i==6: o.append(f'<circle cx="{x}" cy="97" r="11" fill="#C6F36B" stroke="#0B1222" stroke-width="2"/>')
    elif i==5: o.append(f'<circle cx="{x}" cy="97" r="9" fill="#2F5BFF"/>')
    else: o.append(f'<circle cx="{x}" cy="97" r="8" fill="#fff" stroke="#2F5BFF" stroke-width="3"/>')
    if i%2==0:
        o.append(f'<text x="{x}" y="40" text-anchor="middle" fill="#5A6378">{a}</text><text x="{x}" y="54" text-anchor="middle" fill="#5A6378">{b}</text><text x="{x}" y="74" text-anchor="middle" font-weight="700" font-family="Space Grotesk">{y}</text>')
    else:
        o.append(f'<text x="{x}" y="128" text-anchor="middle" font-weight="700" font-family="Space Grotesk">{y}</text><text x="{x}" y="144" text-anchor="middle" fill="#5A6378">{a}</text><text x="{x}" y="158" text-anchor="middle" fill="#5A6378">{b}</text>')
o.append(f'</g><text x="40" y="188" font-size="9.5" fill="#5A6378">{note[lang]}</text></g></svg>')
p=f'{lang}.html'; h=open(p).read()
h=re.sub(r'<svg viewBox="0 0 680 200" role="img" aria-label="Timeline.*?</svg>', ''.join(o).replace('\\','\\\\'), h, count=1, flags=re.S)
open(p,'w').write(h); print('ok')
