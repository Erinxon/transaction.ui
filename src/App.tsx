import { useEffect, useState, type ReactNode } from 'react'
import './App.css'
import { Alert } from './components'
import { API_RATE_LIMIT_EVENT } from './core/api/axios'
import { useI18n } from './core/i18n/useI18n'

interface Props {
  children: ReactNode
}

function App({ children }: Props) {
  const { t } = useI18n()
  const [isRateLimited, setIsRateLimited] = useState(false)

  useEffect(() => {
    const showRateLimitNotice = () => setIsRateLimited(true)
    window.addEventListener(API_RATE_LIMIT_EVENT, showRateLimitNotice)
    return () => window.removeEventListener(API_RATE_LIMIT_EVENT, showRateLimitNotice)
  }, [])

  return (
    <>
      {children}
      {isRateLimited && (
        <div className="fixed inset-x-0 top-4 z-[100] mx-auto w-[calc(100%-2rem)] max-w-2xl">
          <Alert
            type="warning"
            message={t('api_rate_limited')}
            className="shadow-lg"
            onClose={() => setIsRateLimited(false)}
          />
        </div>
      )}
    </>
  )
}

export default App;