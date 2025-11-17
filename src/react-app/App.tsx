import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@/react-app/contexts/MochaAuthContext";
import ProtectedRoute from "@/react-app/components/MochaProtectedRoute";
import LandingPage from "@/react-app/pages/LandingPage";
import Dashboard from "@/react-app/pages/Dashboard";
import AuthCallback from "@/react-app/pages/AuthCallback";
import Upload from "@/react-app/pages/Upload";
import Randomizer from "@/react-app/pages/Randomizer";
import AnalysisUpload from "@/react-app/pages/AnalysisUpload";
import AnalysisResults from "@/react-app/pages/AnalysisResults";
import QuizDashboard from "@/react-app/pages/QuizDashboard";
import QuizCreate from "@/react-app/pages/QuizCreate";
import QuizHost from "@/react-app/pages/QuizHost";
import QuizJoin from "@/react-app/pages/QuizJoin";
import QuizResults from "@/react-app/pages/QuizResults";
import AssessmentDashboard from "@/react-app/pages/AssessmentDashboard";
import AssessmentCreate from "@/react-app/pages/AssessmentCreate";
import AssessmentManage from "@/react-app/pages/AssessmentManage";
import AssessmentResultsPage from "@/react-app/pages/AssessmentResultsPage";
import AssessmentEvaluate from "@/react-app/pages/AssessmentEvaluate";
import AdminSetup from "@/react-app/pages/AdminSetup";
import AdminDashboard from "@/react-app/pages/AdminDashboard";
import SubscriptionPlans from "@/react-app/pages/SubscriptionPlans";
import PaymentCallback from "@/react-app/pages/PaymentCallback";
import ActivityHistory from "@/react-app/pages/ActivityHistory";
import TermsAndConditions from "@/react-app/pages/TermsAndConditions";
import ShortLinks from "@/react-app/pages/ShortLinks";
import ShortLinkDetails from "@/react-app/pages/ShortLinkDetails";


export default function App() {
  return (
    <AuthProvider>
      <Router>
        
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/auth/callback" element={<AuthCallback />} />
          
          <Route path="/randomizer/upload" element={
            <ProtectedRoute requiresSubscription={true}>
              <Upload />
            </ProtectedRoute>
          } />
          
          <Route path="/randomizer/tools" element={
            <ProtectedRoute requiresSubscription={true}>
              <Randomizer />
            </ProtectedRoute>
          } />
          
          <Route path="/analysis/upload" element={
            <ProtectedRoute requiresSubscription={true}>
              <AnalysisUpload />
            </ProtectedRoute>
          } />
          
          <Route path="/analysis/results" element={
            <ProtectedRoute requiresSubscription={true}>
              <AnalysisResults />
            </ProtectedRoute>
          } />
          
          <Route path="/quiz" element={
            <ProtectedRoute requiresSubscription={true}>
              <QuizDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/quiz/create" element={
            <ProtectedRoute requiresSubscription={true}>
              <QuizCreate />
            </ProtectedRoute>
          } />
          
          <Route path="/quiz/edit/:quizId" element={
            <ProtectedRoute requiresSubscription={true}>
              <QuizCreate />
            </ProtectedRoute>
          } />
          
          <Route path="/quiz/host/:quizId" element={
            <ProtectedRoute requiresSubscription={true}>
              <QuizHost />
            </ProtectedRoute>
          } />
          
          <Route path="/quiz/results/:sessionId" element={
            <ProtectedRoute requiresSubscription={true}>
              <QuizResults />
            </ProtectedRoute>
          } />
          
          <Route path="/join" element={<QuizJoin />} />
          
          <Route path="/assessment" element={
            <ProtectedRoute requiresSubscription={true}>
              <AssessmentDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/assessment/create" element={
            <ProtectedRoute requiresSubscription={true}>
              <AssessmentCreate />
            </ProtectedRoute>
          } />
          
          <Route path="/assessment/manage/:id" element={
            <ProtectedRoute requiresSubscription={true}>
              <AssessmentManage />
            </ProtectedRoute>
          } />
          
          <Route path="/assessment/results/:id" element={
            <ProtectedRoute requiresSubscription={true}>
              <AssessmentResultsPage />
            </ProtectedRoute>
          } />
          
          <Route path="/evaluate/:token" element={<AssessmentEvaluate />} />
          
          <Route path="/admin/setup" element={<AdminSetup />} />
          
          <Route path="/admin" element={
            <ProtectedRoute requiresAdmin={true}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          
          <Route path="/subscription" element={
            <ProtectedRoute>
              <SubscriptionPlans />
            </ProtectedRoute>
          } />
          
          <Route path="/payment/callback" element={<PaymentCallback />} />
          
          <Route path="/activity" element={
            <ProtectedRoute>
              <ActivityHistory />
            </ProtectedRoute>
          } />
          
          <Route path="/terms" element={<TermsAndConditions />} />
          
          <Route path="/short-links" element={
            <ProtectedRoute requiresSubscription={true}>
              <ShortLinks />
            </ProtectedRoute>
          } />
          
          <Route path="/short-links/:id" element={
            <ProtectedRoute requiresSubscription={true}>
              <ShortLinkDetails />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
