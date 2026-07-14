export function formatAlarmDateTime(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')

  return `${year}/${month}/${day} ${hour}:${minute}`
}

export function getRelativeAlarmDateTime(
  daysAgo: number,
  hour: number,
  minute = 0,
  today = new Date(),
): string {
  const date = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - daysAgo,
    hour,
    minute,
  )

  return formatAlarmDateTime(date)
}
