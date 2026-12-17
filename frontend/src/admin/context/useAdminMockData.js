import { useContext } from 'react'
import AdminMockDataContext from './AdminMockDataContext.js'

export default function useAdminMockData() {
  const context = useContext(AdminMockDataContext)
  if (!context) throw new Error('useAdminMockData must be used within AdminMockDataProvider.')
  return context
}
