export {}

interface Database {
  cards: any[]
  seq: number
  deductRecords: any[]
  deductSeq: number
}

declare global {
  interface Window {
    desktop?: {
      getVersion: () => Promise<string>
      // 数据存储接口
      db?: {
        get: () => Promise<Database>
        set: (data: Database) => Promise<boolean>
        update: (key: keyof Database, value: any) => Promise<boolean>
      }
    }
  }
}
