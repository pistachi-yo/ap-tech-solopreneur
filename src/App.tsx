import { BrowserRouter, Route, Routes } from 'react-router'
import Landing from './pages/Landing'
import PatternInstructions from './pages/PatternInstructions'
import StepReader from './pages/StepReader'
import Patterns from './pages/Patterns'
import Resource from './pages/Resource'
import Profile from './pages/Profile'
import SignIn from './pages/SignIn'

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
        <Route path="/profile" element={<Profile />} />
        <Route path="/sign-in" element={<SignIn />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
