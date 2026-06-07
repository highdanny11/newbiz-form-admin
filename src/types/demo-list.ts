export interface SearchParams {
  keyword?:   string
  status?:    string
  creator?:   string
  dateStart?: string
  dateEnd?:   string
}

export interface PaginationParams {
  page:     number
  pageSize: number
}

export type ListQuery = SearchParams & PaginationParams

export type FormStatus = '待審核' | '審核中' | '已完成' | '已退回'

export interface FormRecord {
  id:        string
  title:     string
  status:    FormStatus
  creator:   string
  createdAt: string
}
