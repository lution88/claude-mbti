import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import Landing from './pages/Landing'
import Test from './pages/Test'
import Result from './pages/Result'
import Stats from './pages/Stats'

function App() {
  return (
    <HashRouter>
      <div className="flex min-h-svh w-full justify-center bg-paper">
        <div className="relative flex w-full max-w-[480px] flex-col border-x border-line">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/test" element={<Test />} />
            <Route path="/result/:type" element={<Result />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </HashRouter>
  )
}

export default App
