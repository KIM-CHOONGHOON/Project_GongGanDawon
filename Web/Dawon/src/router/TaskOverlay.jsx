// 일정 창 그리기 — 공통 인프라 (2027-01-01, D-63). 화면끼리 서로 가져다 쓰지 않게 라우터가 겹쳐 그립니다.
import { useSearchParams } from 'react-router-dom';
import { useAuth } from './useAuth.js';
import { useTaskOverlay } from './taskOverlay.js';
import W_Dawon_TSK_SHR_REG_010000 from '../pages/user/tsk/W_Dawon_TSK_SHR_REG_010000.jsx';
import W_Dawon_TSK_STS_REG_010200 from '../pages/user/tsk/W_Dawon_TSK_STS_REG_010200.jsx';
import W_Dawon_TSK_TEM_REG_030000 from '../pages/user/tsk/W_Dawon_TSK_TEM_REG_030000.jsx';

export default function TaskOverlay() {
  const { isLoggedIn } = useAuth();
  const [params] = useSearchParams();
  const { open, close } = useTaskOverlay();
  if (!isLoggedIn) return null;
  const task = params.get('task');
  const form = params.get('taskForm');
  const teams = params.get('teams');
  if (task) return <W_Dawon_TSK_STS_REG_010200 key={task} taskId={task} onClose={close} onEdit={() => open({ taskForm: task })} />;
  if (form) {
    return (
      <W_Dawon_TSK_SHR_REG_010000 key={form} roomId={form.startsWith('R') ? form : null} taskId={form.startsWith('T') ? form : null}
        date={params.get('taskDate')} onClose={close} />
    );
  }
  if (teams) return <W_Dawon_TSK_TEM_REG_030000 key={teams} roomId={teams} onClose={close} />;
  return null;
}
