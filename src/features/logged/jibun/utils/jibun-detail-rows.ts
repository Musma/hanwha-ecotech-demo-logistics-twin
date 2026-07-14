import {
  findById,
  formatStartPhysicalJibun,
  getDisplayAreaSquareMeters,
} from './jibun-utils'
import { INDOOR_LABEL, PAVE_LABEL, USE_LABEL } from '../constants/jibun-data'

import type { Jibun } from '../types/jibun'

/** 값이 없을 때 표시할 문자열 */
const EMPTY = '-'

export interface JibunDetailRow {
  label: string
  value: string
  /** 값 아래에 덧붙는 보조 링크 문구 */
  note?: string
}

function text(value: string | null | undefined): string {
  return value != null && value !== '' ? value : EMPTY
}

function num(value: number | null | undefined): string {
  return value != null ? value.toLocaleString() : EMPTY
}

function codeLabel(
  value: string | null | undefined,
  labelMap: Record<string, string>,
): string {
  if (!value) return EMPTY
  return labelMap[value] ?? value
}

/**
 * 지번 상세 화면에 표시할 고정 컬럼 목록을 만든다.
 * 표시 컬럼과 순서는 디자인에 정의된 것만 사용한다.
 */
export function buildJibunDetailRows(
  jibun: Jibun,
  jibuns: Jibun[],
): JibunDetailRow[] {
  const parent = jibun.parent != null ? findById(jibuns, jibun.parent) : null
  const area = getDisplayAreaSquareMeters(jibun, jibuns)

  return [
    { label: 'ID', value: String(jibun.id) },
    {
      label: '상위 ID',
      value: jibun.parent != null ? String(jibun.parent) : EMPTY,
    },
    { label: '상위지번', value: parent ? parent.abbr : '없음' },
    { label: '지번', value: text(jibun.abbr) },
    { label: '명칭', value: text(jibun.name) },
    { label: '시작\n물리지번', value: text(formatStartPhysicalJibun(jibun)) },
    { label: '용도구분', value: codeLabel(jibun.use, USE_LABEL) },
    { label: '옥내구분', value: codeLabel(jibun.indoor, INDOOR_LABEL) },
    { label: '포장구분', value: codeLabel(jibun.pave, PAVE_LABEL) },
    { label: '최대길이(m)', value: num(jibun.maxL) },
    { label: '최대폭(m)', value: num(jibun.maxW) },
    { label: '최대높이(m)', value: num(jibun.maxH) },
    { label: 'Max중량(t)', value: num(jibun.maxT) },
    { label: '면적(㎡)', value: num(area) },
    { label: '물류원가', value: num(jibun.cost) },
    { label: '관할부서', value: text(jibun.org) },
    { label: '생성일자', value: text(jibun.createdAt) },
    { label: '생성자', value: text(jibun.createdBy) },
    { label: '최근수정일', value: text(jibun.updatedAt), note: '내역확인 >' },
    { label: '수정자', value: text(jibun.updatedBy) },
  ]
}
