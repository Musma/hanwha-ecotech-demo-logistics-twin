/** 헤더 알림 목록에서 사용하는 데이터 정의. */

/** 알림 강조 수준. none 은 점 표시가 없다. */
export type NotificationTone = 'urgent' | 'warning' | 'none'

export interface AppNotification {
  id: string
  /** 알림 본문 */
  message: string
  /** 상대 시각 표기 */
  time: string
  tone: NotificationTone
}

/** tone 별 점 색상 유틸리티 클래스 */
export const NOTIFICATION_DOT_CLASS: Record<
  Exclude<NotificationTone, 'none'>,
  string
> = {
  urgent: 'bg-hw-red-main',
  warning: 'bg-hw-orange-main',
}

/**
 * 알림 표본 데이터.
 * 실제 알림 API 연동 전까지 사용한다.
 */
export const APP_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'noti-1',
    message: '돌발배차 요청이 접수되었습니다. TP-02 · A-12 → C-07',
    time: '방금 전',
    tone: 'urgent',
  },
  {
    id: 'noti-2',
    message: '방해요소가 제보되었습니다. 2야드 중앙로 · 자재 적치',
    time: '5분 전',
    tone: 'warning',
  },
  {
    id: 'noti-3',
    message: '블록 B-2104-P03 출고예정이 오늘 14:00로 변경되었습니다.',
    time: '32분 전',
    tone: 'none',
  },
]
