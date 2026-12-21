#!/usr/bin/env bash
# docs/Table/CREATE_TABLES.sql 을 임시 MariaDB에 적재해 오류 여부와 건수를 확인합니다.
# 사용법: bash tools/dbcheck.sh
# 준비: MariaDB 설치 (macOS: brew install mariadb). 실행 중인 DB 서비스는 건드리지 않고,
#       임시 폴더에 별도 서버를 띄웠다가 확인 후 종료·삭제합니다(운영·개발 DB와 무관).
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
for b in mariadb-install-db mariadbd mariadb; do
  command -v "$b" >/dev/null 2>&1 || { echo "MariaDB 명령($b)을 찾을 수 없습니다. 예: brew install mariadb"; exit 2; }
done
D="$(mktemp -d)"
cleanup() { [ -f "$D/p.pid" ] && kill "$(cat "$D/p.pid")" 2>/dev/null; sleep 1; rm -rf "$D"; }
trap cleanup EXIT
mariadb-install-db --datadir="$D/data" --auth-root-authentication-method=normal --skip-test-db >/dev/null 2>&1
mariadbd --datadir="$D/data" --socket="$D/s.sock" --skip-networking --pid-file="$D/p.pid" --log-error="$D/err.log" >/dev/null 2>&1 &
for i in $(seq 1 40); do [ -S "$D/s.sock" ] && break; sleep 0.5; done
M() { mariadb -uroot --socket="$D/s.sock" "$@"; }
M -e "CREATE DATABASE MK CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
if M MK < "$ROOT/docs/Table/CREATE_TABLES.sql"; then echo "적재 성공"; else echo "적재 실패"; exit 1; fi
M MK -N -e "
SELECT '테이블', COUNT(*) FROM information_schema.tables WHERE table_schema='MK';
SELECT '코드 그룹', COUNT(*) FROM TB_COMM_CODE_GRP;
SELECT '코드 상세', COUNT(*) FROM TB_COMM_CODE_DTL;
SELECT '프로그램', PGM_STS_CD, COUNT(*) FROM TB_PGM_MGMT GROUP BY PGM_STS_CD;
SELECT '화면 권한', USER_TYPE_CD, COUNT(*) FROM TB_PGM_AUTH GROUP BY USER_TYPE_CD;"
