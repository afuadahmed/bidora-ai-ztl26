import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/Layout'
import { Landing } from './pages/Landing'
import { Dashboard } from './pages/Dashboard'
import {
  AdminPage,
  BudgetPage,
  CompliancePage,
  ExportPage,
  IntakePage,
  ReadinessPage,
  ReviewPage,
  SubmissionsPage,
  TasksPage,
  WriterPage,
} from './pages/FeaturePages'
import { FeaturesPage } from './pages/Features'
import { AuditPage } from './pages/AuditPage'
import {
  ArchitecturePage,
  BuildPage,
  DataPage,
  DemoAdminPage,
  DemoUserPage,
  DocumentationPage,
  LaunchPage,
  PitchdeckPage,
  PresentationPage,
  PromptPage,
  SecurityPage,
} from './pages/StaticPages'
import { StoreProvider } from './store'

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/demo-user" element={<DemoUserPage />} />
          <Route path="/demo-admin" element={<DemoAdminPage />} />
          <Route element={<AppLayout />}>
            <Route path="/app" element={<Dashboard />} />
            <Route path="/app/intake" element={<IntakePage />} />
            <Route path="/app/compliance" element={<CompliancePage />} />
            <Route path="/app/writer" element={<WriterPage />} />
            <Route path="/app/readiness" element={<ReadinessPage />} />
            <Route path="/app/budget" element={<BudgetPage />} />
            <Route path="/app/tasks" element={<TasksPage />} />
            <Route path="/app/submissions" element={<SubmissionsPage />} />
            <Route path="/app/review" element={<ReviewPage />} />
            <Route path="/app/export" element={<ExportPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="/security" element={<SecurityPage />} />
            <Route path="/data" element={<DataPage />} />
            <Route path="/architecture" element={<ArchitecturePage />} />
            <Route path="/documentation" element={<DocumentationPage />} />
            <Route path="/presentation" element={<PresentationPage />} />
            <Route path="/pitchdeck" element={<PitchdeckPage />} />
            <Route path="/launch" element={<LaunchPage />} />
            <Route path="/prompt" element={<PromptPage />} />
            <Route path="/build" element={<BuildPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  )
}