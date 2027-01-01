// 첫 직원 관리자 지정 — npm run ops:make-admin (2027-01-01, D-71)
// 직원 관리자가 한 명도 없을 때만 쓸 수 있습니다. 그다음부터는 관리 화면(W_Dawon_MBR_GRP_REG_510100)에서 지정합니다.
import { ask, die, ENV_FILE, main } from './lib.mjs';

main(async () => {
  process.env.GDW_ENV_FILE = ENV_FILE;
  const { withTransaction } = await import('../src/common/db.js');
  const { emailHash } = await import('../src/common/crypto.js');
  const email = await ask('가입한 회원의 이메일', { envName: 'GDW_ADMIN_EMAIL' });
  await withTransaction(async (tx) => {
    const [{ cnt }] = await tx.query("SELECT COUNT(*) AS cnt FROM TB_USER WHERE USER_ROLE_CD = 'ADMIN' AND USER_TYPE_CD = 'STAFF' AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N' FOR UPDATE");
    if (Number(cnt)) die('직원 관리자가 이미 있습니다. 관리 화면에서 지정해 주세요.');
    const r = await tx.query("UPDATE TB_USER SET USER_ROLE_CD = 'ADMIN', USER_TYPE_CD = 'STAFF', MOD_USER_ID = 'SYSTEM' WHERE EMAIL_HASH = ? AND USER_STS_CD = 'ACTIVE' AND DEL_YN = 'N'", [emailHash(email)]);
    if (!r.affectedRows) die('그 이메일로 가입한 회원이 없습니다.');
  });
  console.log('직원 관리자로 지정했습니다. 다시 로그인하면 관리 메뉴가 보입니다.');
});
