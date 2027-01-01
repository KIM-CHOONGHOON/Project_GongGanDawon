// 일자별 막대·지표 카드 — 공통 인프라 (관리자 현황 화면, 2027-01-01, D-66)
// 색은 상태·직원 화면 토큰만 쓰고, 색만으로 구분하지 않도록 이름을 함께 적습니다. 값은 막대에 올리면 보입니다.
import Card from './Card.jsx';
import ui from './AdminPage.module.css';
import styles from './DayChart.module.css';

/** 조회 기간 첫 값 — 한국 날짜, 오늘까지 days 일 */
export const kstDay = (offset = 0) => new Date(Date.now() + 9 * 3600 * 1000 + offset * 86400 * 1000).toISOString().slice(0, 10);
export const lastDays = (days) => ({ fromDt: kstDay(1 - days), toDt: kstDay() });

/** series: [[키, 이름, 'primary'|'success'|'warn'|'alert'|'gray'], …] — 첫 항목이 맨 아래 */
export function DayChart({ title, days, series, unit = '건' }) {
  const sum = (d) => series.reduce((n, [k]) => n + d[k], 0);
  const max = Math.max(1, ...days.map(sum));
  const any = days.some((d) => sum(d) > 0);
  const step = Math.ceil(days.length / 10);
  return (
    <Card>
      <h2 className={ui.h2}>{title}</h2>
      {series.length > 1 && <p className={styles.legend}>{series.map(([k, nm, tone]) => <span key={k}><i className={styles[tone]} aria-hidden="true" />{nm}</span>)}</p>}
      <p className={ui.caption}>{any ? `가장 많은 날 ${max.toLocaleString('ko-KR')}${unit}` : '이 기간에는 기록이 없습니다'}</p>
      <div className={styles.chart} role="img" aria-label={`${title}: ${days.filter((d) => sum(d)).map((d) => `${d.dt} ${series.map(([k, nm]) => `${nm} ${d[k]}`).join(' ')}`).join(', ') || '기록 없음'}`}>
        {days.map((d, i) => (
          <div key={d.dt} className={styles.col} title={[d.dt, ...series.map(([k, nm]) => `${nm} ${d[k]}${unit}`)].join(' · ')}>
            <div className={styles.track}>{[...series].reverse().map(([k, , tone]) => d[k] > 0 && <span key={k} className={styles[tone]} style={{ height: `${(d[k] / max) * 100}%` }} />)}</div>
            <span className={styles.tick}>{i % step === 0 ? d.dt.slice(5) : ''}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

/** items: [{ label, value, sub, tone, onClick }] */
export function KpiCards({ items }) {
  return (
    <div className={styles.kpis} style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((k) => (
        <Card key={k.label} className={styles.kpi}>
          <span className={`${styles.bar} ${styles[k.tone]}`} aria-hidden="true" />
          <p className={ui.caption}>{k.label}</p>
          <p className={styles.number}>{typeof k.value === 'number' ? k.value.toLocaleString('ko-KR') : k.value}</p>
          <p className={ui.caption}>{k.sub || '\u00a0'}</p>
        </Card>
      ))}
    </div>
  );
}

/** 기간 두 칸 — maxDays 는 안내 글에만 씀(확인은 서버) */
export function PeriodFields({ value, onChange, maxDays = 90 }) {
  return (
    <>
      <label className={ui.field}><span className={ui.fieldLabel}>시작일</span><input className={ui.input} type="date" required value={value.fromDt} max={value.toDt} onChange={(e) => onChange({ ...value, fromDt: e.target.value })} /></label>
      <label className={ui.field}><span className={ui.fieldLabel}>종료일 (최대 {maxDays}일)</span><input className={ui.input} type="date" required value={value.toDt} min={value.fromDt} onChange={(e) => onChange({ ...value, toDt: e.target.value })} /></label>
    </>
  );
}
