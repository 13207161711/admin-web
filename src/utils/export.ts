import * as XLSX from 'xlsx'

/**
 * 导出数据到 Excel
 * @param data 要导出的数据数组
 * @param filename 文件名（不含扩展名）
 * @param sheetName 工作表名称
 */
export function exportToExcel<T extends Record<string, any>>(
  data: T[],
  filename: string,
  sheetName: string = 'Sheet1'
) {
  if (data.length === 0) {
    return false
  }

  // 创建工作簿
  const wb = XLSX.utils.book_new()
  
  // 创建工作表
  const ws = XLSX.utils.json_to_sheet(data)
  
  // 设置列宽（自动根据内容调整）
  const colWidths: number[] = []
  const keys = Object.keys(data[0])
  
  keys.forEach((key, idx) => {
    // 计算最大宽度
    const headerWidth = key.length * 2
    const maxDataWidth = data.reduce((max, row) => {
      const val = row[key]
      const str = val !== null && val !== undefined ? String(val) : ''
      return Math.max(max, str.length)
    }, 0)
    colWidths[idx] = Math.min(Math.max(headerWidth, maxDataWidth) + 2, 50)
  })
  
  ws['!cols'] = colWidths.map(w => ({ wch: w }))
  
  // 添加工作表到工作簿
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  
  // 导出文件
  const date = new Date().toISOString().split('T')[0]
  XLSX.writeFile(wb, `${filename}_${date}.xlsx`)
  
  return true
}

/**
 * 格式化数据用于导出
 */
export function formatExportData<T extends Record<string, any>>(
  data: T[],
  columns: { key: keyof T; label: string; formatter?: (val: any, row: T) => string }[]
) {
  return data.map(row => {
    const obj: Record<string, string> = {}
    columns.forEach(col => {
      const val = row[col.key]
      obj[col.label] = col.formatter ? col.formatter(val, row) : String(val ?? '')
    })
    return obj
  })
}
