import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Landing from './pages/Landing'
import PatternInstructions from './pages/PatternInstructions'
import StepReader from './pages/StepReader'
import Patterns from './pages/Patterns'
import Resource from './pages/Resource'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/projects" element={<Patterns />} />
        <Route
          path="/projects/:slug/instructions"
          element={<PatternInstructions />}
        />
        <Route
          path="/projects/:slug/instructions/:step"
          element={<StepReader />}
        />
        <Route path="/resources/:slug" element={<Resource />} />
        {/* Any other path, such as an old sign-in link, goes home. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
