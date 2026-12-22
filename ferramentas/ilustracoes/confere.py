import json,meta,difflib,re,ast
db={e['name']:e for e in json.load(open('/home/user/yuhonas/free-exercise-db/dist/exercises.json'))}
P={'chest':'peito','lats':'costas','middle back':'costas','lower back':'lombar','traps':'trapezio','shoulders':'ombros','biceps':'biceps','triceps':'triceps','forearms':'antebracos','abdominals':'abdomen','glutes':'gluteos','quadriceps':'quadriceps','hamstrings':'posteriores','adductors':'adutores','abductors':'gluteos','calves':'panturrilhas','neck':'trapezio'}
ok=0
for i,(n,q,a,b) in meta.M.items():
    r=meta.INFO[i]['ref']
    if not r: continue
    if r not in db: print('SEM',i,r,difflib.get_close_matches(r,db,3,.6));continue
    e=db[r];p={P[x] for x in e['primaryMuscles']};s={P[x] for x in e['secondaryMuscles']}
    if p<=set(a): ok+=1
    else: print('DIF',i,a,b,'| base:',p,s)
print('ok',ok,'de',len(meta.M))
ids=set()
for m in 'abcd': 
    for t in re.findall(r"(?:\bex|_s|_af)\('([\w-]+)'",open(f'ex_{m}.py').read()): ids.add(t)
ids|={'desenvolvimento-barra','desenvolvimento-halteres','desenvolvimento-maquina','arnold-press','panturrilha-pe','panturrilha-halteres','panturrilha-smith','panturrilha-livre'}
print('sem texto',ids-set(meta.M),'sem mov',set(meta.M)-ids)
old=set(re.findall(r"^\s+\['([\w-]+)', '[^']+', '[^']+', \[",open('/home/user/gym-app/mobile/src/domain/catalogo.ts').read(),re.M));print('antigos fora',old-set(meta.M))
