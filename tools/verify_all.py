#!/usr/bin/env python3
"""거래별 MD ↔ PROGRAM_LIST.md ↔ CREATE_TABLES.sql 교차 검증 도구.

사용법: python3 tools/verify_all.py   (프로젝트 어디서 실행해도 됨)
확인 항목: MD 필수 섹션 6개 순서, Query ID 영역·연속 번호·등록부 설명 일치, 없는 테이블·ID 참조,
고정 7색 외 색상, 비밀 값 패턴, 삭제된 TB_TASK_FILE 사용, TB_PGM_MGMT 문서 경로 존재,
ID 형식 {W|A}_Dawon_대_중_소_일련번호(2026-12-21, D-26)·제품과 대분류·MD 폴더 일치, 옛 형식 APP_/WEB_ ID 잔존.
오류가 있으면 종료 코드 1을 돌려줍니다.
"""
import os,re,glob,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
rd=lambda p: open(p,encoding="utf-8").read()
pl=rd("docs/Program/PROGRAM_LIST.md"); sql=rd("docs/Table/CREATE_TABLES.sql")
tables=set(re.findall(r"CREATE TABLE IF NOT EXISTS (TB_[A-Z_]+)",sql))
DAWON={"PRJ","HOM","AUT","SYS","CHT","TSK","DLV","MBR"}  # D-29: 제품은 공간다원 하나
IDRE=r"(?:A|W|I)_Dawon_[A-Z]{3}_[A-Z]{3}_[A-Z]{3}_\d{6}"
OLDRE=r"(?<![A-Za-z0-9])(?:APP|WEB)_[A-Z]{3}_[A-Z]{3}_[A-Z]{3}_\d{6}"
def svc_ok(i):
    p=i.split("_"); return p[1]=="Dawon" and p[2] in DAWON
plq={}
for l in pl.split("\n"):
    m=re.match(r"^\| [^|]*\| `(Query_[A-Za-z_0-9]+)` \| (.*?) \| ([^|]*) \| (\w+) \|$",l)
    if m: assert m.group(1) not in plq, m.group(1); plq[m.group(1)]=m.group(2)
pl_ids=set(re.findall(r"`("+IDRE+r")`",pl))
pgm=re.findall(r"\('("+IDRE+r")', '(FE|BE)',[^\n]*'(docs/[^']+)', '(\w+)'",sql)
COL={"#D99B52","#3D2B1F","#FF5A5F","#10B981","#FFF8EE","#FFFFFF","#F0E4D4","#2563EB","#1E293B","#F8FAFC","#E2E8F0"}  # 뒤 4개는 직원 화면 색(D-51)
HEADS=["## 1.","## 2.","## 3.","## 4.","## 5.","## 6."]
err=[];E=err.append;mdq=0;files=0
for p in sorted(glob.glob("docs/App/*/*/*.md")+glob.glob("docs/Web/*/*.md")):
    files+=1; s=rd(p); i=os.path.basename(p).split(" ")[0]
    if not re.fullmatch(IDRE,i) or not svc_ok(i): E("ID 형식·제품 "+p)
    d=p.replace("\\","/").split("/")
    want={"A":["App","Dawon","android"],"I":["App","Dawon","ios"],"W":["Web","Dawon"]}.get(i[0])  # D-72
    if d[1:-1]!=want: E("MD 폴더 "+p)
    for x in set(re.findall(OLDRE,"\n".join(l for l in s.split("\n") if "D-26" not in l))): E(f"옛 형식 ID {x} in {i}")  # D-26 이력 행의 옛 ID 표기는 제외
    pos=[s.find("\n"+h) for h in HEADS]
    if -1 in pos or pos!=sorted(pos): E("섹션 "+p)
    qs=re.findall(r"^\| Query \| `(Query_[^`]+)` \| (.*?) \|$",s,re.M)
    for q,d in qs:
        if not q.startswith(f"Query_{i}_"): E("타 영역 "+q)
        if q not in plq: E("PL 미등록 "+q)
        elif plq[q]!=d: E(f"설명 불일치 {q}: MD='{d}' PL='{plq[q]}'")
    nums=[int(q[-6:]) for q,_ in qs]
    if nums!=list(range(1,len(nums)+1)): E("번호 연속 아님 "+i)
    mdq+=len(qs)
    for t in set(re.findall(r"`(TB_[A-Z_]+)`",s)):
        if t not in tables and t!="TB_TASK_FILE": E(f"없는 테이블 {t} {i}")
    for x in set(re.findall(r"\b("+IDRE+r")\b",s)):
        if x not in pl_ids: E(f"미등록 ID {x} in {i}")
    for c in set(re.findall(r"#[0-9A-Fa-f]{6}\b",s)):
        if c.upper() not in COL: E(f"색상 {c} {i}")
    for n in re.findall(r"`_0000(\d\d)`",s):
        if int(n)>len(qs): E(f"없는 Query _0000{n} in {i}")
    if i.startswith("W_") and int(i[-6:-4])<=50 and re.search(r"/api/(app|android|ios)/",s): E("WEB에 APP API "+i)
    if re.search(r"sk-ant|SECRET=|API_KEY=",s): E("비밀값 "+i)
    for l in s.split("\n"):
        if "TB_TASK_FILE" in l and not re.search(r"삭제|전환",l): E("TB_TASK_FILE 사용 "+i)
print("files",files,"MD queries",mdq,"PL queries",len(plq))
for i,_,d,_ in pgm:
    if not svc_ok(i) or ({"A":"/Dawon/android/","I":"/Dawon/ios/","W":"/Dawon/"}[i[0]]+i) not in d: E(f"PGM ID·문서 경로 불일치 {i} {d}")
docs={d for _,_,d,_ in pgm}
for d in docs:
    if not os.path.exists(d): E("PGM 문서 없음 "+d)
print("PGM 문서 경로 행",len(pgm),"(정확한 행 수·상태는 tools/dbcheck.sh로 확인)")
print("ERRORS",len(err)); [print(" -",e) for e in err[:40]]
sys.exit(1 if err else 0)
