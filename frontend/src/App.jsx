import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Home/Dashboard';
import InterviewPrep from './pages/InterviewPrep/components/InterviewPrep';
import UserProvider from './context/UserContext';
import CodeEditorPage from './pages/CodeEditor/components/CodeEditorPage';
import { Box } from '@chakra-ui/react';
import ResumeAnalyzer from './pages/Resume/ResumeAnalyzer';

const App = () => {
  return (
    <UserProvider>
      <div>
        <Router>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/interview-prep/:sessionId" element={<InterviewPrep />} />
            <Route path="/code-editor" element={
                <Box>
                  <CodeEditorPage />
                </Box>
              }/>
            <Route path='/resume-analyzer' element={<Box>
              <ResumeAnalyzer />
            </Box>} />
          </Routes>
        </Router>

        <Toaster
          toastOptions={{
            className: '',
            style: {
              fontSize: '13px',
            },
          }}
        />
      </div>
    </UserProvider>
  );
};

export default App;
