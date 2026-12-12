import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/public-sans'
import '@fontsource-variable/space-grotesk'
import './styles.css'
import { WorkspaceProvider } from './app/workspace'
import { Profile, Protected, Shell } from './app/Shell'
import { Busy, Denied } from './components/ui'
import Login from './pages/Login'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Organization = lazy(() => import('./pages/Organization'))
const Access = lazy(() => import('./pages/Access'))
const Meetings = lazy(() => import('./pages/Meetings'))
const Review = lazy(() => import('./pages/Review'))
const Tasks = lazy(() => import('./pages/Tasks'))
const Departments = lazy(() => import('./pages/Departments'))
const Resources = lazy(() => import('./pages/Resources'))
const Reports = lazy(() => import('./pages/Reports'))

createRoot(document.getElementById('root')!).render(
  <StrictMode><BrowserRouter><WorkspaceProvider><Suspense fallback={<div className="center-state"><Busy /></div>}><Routes>
    <Route path="/login" element={<Login />} />
    <Route element={<Protected />}><Route element={<Shell />}>
      <Route index element={<Dashboard />} />
      <Route path="organization/:projectId?" element={<Organization />} />
      <Route path="access" element={<Access />} />
      <Route path="meetings/:meetingId?" element={<Meetings />} />
      <Route path="review/:meetingId?" element={<Review />} />
      <Route path="tasks/:taskId?" element={<Tasks />} />
      <Route path="departments/:projectId?/:departmentId?" element={<Departments />} />
      <Route path="materials" element={<Resources kind="materials" />} />
      <Route path="workers" element={<Resources kind="workers" />} />
      <Route path="budget" element={<Resources kind="budget" />} />
      <Route path="reports/:reportId?" element={<Reports />} />
      <Route path="profile" element={<Profile />} />
      <Route path="*" element={<Denied missing />} />
    </Route></Route>
  </Routes></Suspense></WorkspaceProvider></BrowserRouter></StrictMode>,
)
