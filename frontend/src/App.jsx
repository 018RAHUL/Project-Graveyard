import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import AppLayout from './layouts/AppLayout'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectForm from './pages/ProjectForm'
import ProjectDetail from './pages/ProjectDetail'
import EditProject from './pages/EditProject'
import { Activity, Connections, GitHubImport, Revival, Settings } from './pages/WorkspacePages'
import { Loading } from './components/UI'
import './App.css'
function Protected(){const {session,loading}=useAuth();if(loading)return <Loading label="Opening your workspace…"/>;return session?<AppLayout/>:<Navigate to="/auth" replace/>}
function AppRoutes(){const {session,loading}=useAuth();if(loading)return <Loading/>;return <Routes><Route path="/auth" element={session?<Navigate to="/" replace/>:<AuthPage/>}/><Route element={<Protected/>}><Route index element={<Dashboard/>}/><Route path="projects" element={<Projects/>}/><Route path="projects/new" element={<ProjectForm/>}/><Route path="projects/:id/edit" element={<EditProject/>}/><Route path="projects/:id" element={<ProjectDetail/>}/><Route path="github/import" element={<GitHubImport/>}/><Route path="connections" element={<Connections/>}/><Route path="revival" element={<Revival/>}/><Route path="activity" element={<Activity/>}/><Route path="settings" element={<Settings/>}/></Route><Route path="*" element={<Navigate to={session?'/':'/auth'} replace/>}/></Routes>}
export default function App(){return <AuthProvider><BrowserRouter><AppRoutes/></BrowserRouter></AuthProvider>}
