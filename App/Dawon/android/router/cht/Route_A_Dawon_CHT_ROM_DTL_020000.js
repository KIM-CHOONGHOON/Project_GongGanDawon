// Route_A_Dawon_CHT_ROM_DTL_020000 — 실시간 대화방 메인 (안드로이드, 2027-01-01 D-72)
// 거래별 MD: docs/App/Dawon/android/A_Dawon_CHT_ROM_DTL_020000 (실시간 대화방 메인).md §3
// 주소 연결과 로그인·권한·요청 한도만 둡니다. 입력 확인은 restAPI, 업무 처리는 service.
import { requireAuth, requirePgmAuth, Router } from '../../backend/kit.js';
import * as api from '../../restAPI/cht/RestApi_A_Dawon_CHT_ROM_DTL_020000.js';

export const basePath = '/api/android/dawon/cht/rom/dtl/020000';
export const router = Router();
router.use(requireAuth, requirePgmAuth('A_Dawon_CHT_ROM_DTL_020000'));
router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

/** 3.1 초기 정보 */
router.get('/', api.getRoom);
/** 3.2 GET /messages?roomId=&beforeMsgId=|afterMsgId= */
router.get('/messages', api.getMessages);
/** 할 일 탭 (2027-01-01, D-63) */
router.get('/tasks', api.getTasks);
/** 읽음 위치 (소켓이 끊겼을 때) */
router.put('/read', api.markRead);
/** 내 대화명 (이 방·기본) D-32 */
router.put('/nick', api.updateNick);
/** 방 이름 변경 (방장, D-34) */
router.put('/room-name', api.renameRoom);
/** 대화방 나가기 D-32 */
router.put('/leave', api.leave);
