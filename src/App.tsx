import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import Test from './pages/Test'
import Result from './pages/Result'
import Stats from './pages/Stats'

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-svh w-full justify-center bg-gradient-to-br from-brand-100 via-white to-brand-50">
        <div className="relative flex w-full max-w-[480px] flex-col bg-white shadow-[0_0_40px_rgba(124,111,240,0.12)]">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/test" element={<Test />} />
            <Route path="/result/:type" element={<Result />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
