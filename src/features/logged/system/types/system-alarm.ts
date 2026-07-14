export type AlarmGrade = '일반' | '주의' | '긴급'
export type AlarmStatus = '미확인' | '처리중' | '처리완료'

export interface AlarmRow {
  id: number
  grade: AlarmGrade
  type: string
  content: string
  occurredAt: string
  completedAt: string
  manager: string
  status: AlarmStatus
}

export interface AlarmFilter {
  grade: string
  type: string
  content: string
  manager: string
  status: string
  dateFrom: string
  dateTo: string
}
