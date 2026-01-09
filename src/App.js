import React, { useState } from 'react';
import './App.css';
import Landing from './components/Landing';
import UserProfile from './components/UserProfile';
import ReportUpload from './components/ReportUpload';
import AutoForm from './components/AutoForm';
import Dashboard from './components/Dashboard';

function App() {
  const [currentView, setCurrentView] = useState('landing'); // landing, profile, upload, form, dashboard
  const [reports, setReports] = useState([]);
  const [currentExtractedData, setCurrentExtractedData] = useState(null);
  const [userData, setUserData] = useState(null);

  const handleLoginSuccess = (phoneNumber) => {
    // Check if user profile exists, if not show profile form
    // For now, always show profile form after login
    setUserData(prev => prev ? prev : { phone: phoneNumber });
    setCurrentView('profile');
  };

  const handleProfileSave = (profileData) => {
    setUserData(profileData);
    // If coming from dashboard edit, go back to dashboard, else go to upload
    if (reports.length > 0) {
      setCurrentView('dashboard');
    } else {
      setCurrentView('upload');
    }
  };

  const handleProfileSkip = () => {
    // Allow skipping, but still go to upload
    setCurrentView('upload');
  };

  const handleUploadSuccess = (extractedData, file) => {
    setCurrentExtractedData(extractedData);
    setCurrentView('form');
  };

  const handleFormConfirm = (confirmedData) => {
    // Add report to history
    const newReport = {
      ...confirmedData,
      id: Date.now(),
      uploadedAt: new Date().toISOString()
    };
    setReports(prev => [...prev, newReport]);
    setCurrentView('dashboard');
  };

  const handleReupload = () => {
    setCurrentView('upload');
    setCurrentExtractedData(null);
  };

  const handleLogout = () => {
    setCurrentView('landing');
    setUserData(null);
    setReports([]);
    // In real app, you'd clear session/tokens here
  };

  return (
    <div className="App">
      {currentView === 'landing' && (
        <Landing onLoginSuccess={handleLoginSuccess} />
      )}
      
      {currentView === 'profile' && (
        <UserProfile
          userData={userData}
          onSave={handleProfileSave}
          onSkip={handleProfileSkip}
        />
      )}
      
      {currentView === 'upload' && (
        <ReportUpload 
          onUploadSuccess={handleUploadSuccess}
        />
      )}
      
      {currentView === 'form' && currentExtractedData && (
        <AutoForm
          extractedData={currentExtractedData}
          onConfirm={handleFormConfirm}
          onReupload={handleReupload}
        />
      )}
      
      {currentView === 'dashboard' && (
        <Dashboard
          userData={userData}
          reports={reports}
          onUploadNew={() => setCurrentView('upload')}
          onLogout={handleLogout}
          onEditProfile={() => setCurrentView('profile')}
        />
      )}
    </div>
  );
}

export default App;
