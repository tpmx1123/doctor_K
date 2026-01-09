import React, { useState } from 'react';

const Dashboard = ({ userData, reports, onUploadNew, onLogout, onEditProfile }) => {
  if (!reports || reports.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-teal-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Reports Yet</h2>
          <p className="text-gray-600 mb-6">Upload your first dialysis report to get started</p>
          <button
            onClick={onUploadNew}
            className="bg-gradient-to-r from-teal-500 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-teal-600 hover:to-blue-700 transition-all shadow-lg"
          >
            Upload First Report
          </button>
        </div>
      </div>
    );
  }

  const latestReport = reports[reports.length - 1];

  const getStatusColor = (field, value) => {
    const ranges = {
      creatinine: { good: [2, 4], warning: [4, 6], critical: 6 },
      hemoglobin: { good: [10, 12], warning: [8, 10], critical: 8 },
      potassium: { good: [3.5, 5], warning: [5, 5.5], critical: 5.5 },
      egfr: { good: [15, 30], warning: [10, 15], critical: 10 }
    };
    if (!ranges[field]) return 'gray';
    const range = ranges[field];
    if (value >= range.good[0] && value <= range.good[1]) return 'green';
    if (value >= range.warning[0] && value <= range.warning[1]) return 'yellow';
    return 'red';
  };

  const getStatusText = (field, value) => {
    const color = getStatusColor(field, value);
    if (color === 'green') return 'Stable';
    if (color === 'yellow') return 'Needs Attention';
    return 'Critical';
  };

  const getTrend = (field) => {
    if (reports.length < 2) return null;
    const current = latestReport[field];
    const previous = reports[reports.length - 2][field];
    const diff = current - previous;
    const percent = ((diff / previous) * 100).toFixed(1);
    return { diff, percent, direction: diff > 0 ? 'up' : diff < 0 ? 'down' : 'stable' };
  };

  const getAIInsights = () => {
    const insights = [];
    
    // Creatinine trend
    const creatTrend = getTrend('creatinine');
    if (creatTrend && creatTrend.direction === 'up' && Math.abs(creatTrend.percent) > 10) {
      insights.push({
        type: 'warning',
        message: `Creatinine increased by ${Math.abs(creatTrend.percent)}% from last report`
      });
    }

    // Hemoglobin check
    if (latestReport.hemoglobin < 10) {
      insights.push({
        type: 'critical',
        message: 'Hemoglobin below recommended range for dialysis patients'
      });
    }

    // Potassium check
    if (latestReport.potassium > 5) {
      insights.push({
        type: 'critical',
        message: 'Potassium level requires immediate attention'
      });
    }

    // eGFR trend
    const egfrTrend = getTrend('egfr');
    if (egfrTrend && egfrTrend.direction === 'down' && Math.abs(egfrTrend.percent) > 10) {
      insights.push({
        type: 'warning',
        message: `eGFR decreased by ${Math.abs(egfrTrend.percent)}% from last report`
      });
    }

    return insights.length > 0 ? insights : [{
      type: 'success',
      message: 'All values are within acceptable ranges'
    }];
  };

  const insights = getAIInsights();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">DK</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Doctor K</h1>
                <p className="text-xs text-gray-600">Dialysis Management</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={onUploadNew}
                className="bg-gradient-to-r from-teal-500 to-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-teal-600 hover:to-blue-700 transition-all shadow-md flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Upload Report
              </button>
              <button
                onClick={onLogout}
                className="text-gray-600 hover:text-gray-800 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Profile Card */}
        {userData && (
          <div className="mb-8 bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-500">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Profile Information</h2>
                <p className="text-gray-600 text-sm">Your personal details</p>
              </div>
              <button
                onClick={onEditProfile}
                className="text-teal-600 hover:text-teal-700 font-semibold text-sm flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
              </button>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-600 mb-1">Full Name</p>
                <p className="text-lg font-semibold text-gray-800">{userData.name || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Email</p>
                <p className="text-lg font-semibold text-gray-800">{userData.email || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Phone Number</p>
                <p className="text-lg font-semibold text-gray-800">+91 {userData.phone || userData.phoneNumber || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">City</p>
                <p className="text-lg font-semibold text-gray-800">{userData.city || 'Not provided'}</p>
              </div>
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600 mb-1">Address</p>
                <p className="text-lg font-semibold text-gray-800">{userData.address || 'Not provided'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Pincode</p>
                <p className="text-lg font-semibold text-gray-800">{userData.pincode || 'Not provided'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Current Health Status */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Current Health Status</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {['creatinine', 'hemoglobin', 'potassium', 'egfr'].map((field) => {
              const value = latestReport[field];
              const status = getStatusColor(field, value);
              const statusText = getStatusText(field, value);
              const trend = getTrend(field);
              
              return (
                <div key={field} className="bg-white rounded-xl shadow-md p-6 border-l-4 border-teal-500">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-gray-600 capitalize">{field === 'egfr' ? 'eGFR' : field}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      status === 'green' ? 'bg-green-100 text-green-700' :
                      status === 'yellow' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {statusText}
                    </span>
                  </div>
                  <p className="text-3xl font-bold text-gray-800 mb-2">{value}</p>
                  {trend && (
                    <div className={`flex items-center gap-1 text-sm ${
                      trend.direction === 'up' ? 'text-red-600' :
                      trend.direction === 'down' ? 'text-green-600' :
                      'text-gray-600'
                    }`}>
                      <span>{trend.direction === 'up' ? '↑' : trend.direction === 'down' ? '↓' : '→'}</span>
                      <span>{Math.abs(trend.percent)}%</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Insights */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">AI Insights</h2>
          <div className="space-y-3">
            {insights.map((insight, index) => (
              <div
                key={index}
                className={`bg-white rounded-xl shadow-md p-4 border-l-4 ${
                  insight.type === 'critical' ? 'border-red-500 bg-red-50' :
                  insight.type === 'warning' ? 'border-yellow-500 bg-yellow-50' :
                  'border-green-500 bg-green-50'
                }`}
              >
                <p className="text-gray-800 font-medium">{insight.message}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Trend Graphs */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Trends</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {['creatinine', 'hemoglobin'].map((field) => (
              <div key={field} className="bg-white rounded-xl shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 capitalize">
                  {field === 'egfr' ? 'eGFR' : field} Trend
                </h3>
                <div className="h-48 flex items-end justify-between gap-2">
                  {reports.slice(-6).map((report, index) => {
                    const maxValue = Math.max(...reports.map(r => r[field]));
                    const height = (report[field] / maxValue) * 100;
                    return (
                      <div key={index} className="flex-1 flex flex-col items-center">
                        <div
                          className="w-full bg-gradient-to-t from-teal-500 to-blue-500 rounded-t-lg transition-all hover:opacity-80"
                          style={{ height: `${height}%` }}
                          title={`${report[field]} - ${new Date(report.date).toLocaleDateString()}`}
                        ></div>
                        <span className="text-xs text-gray-500 mt-2">
                          {new Date(report.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <button
              onClick={onUploadNew}
              className="bg-white rounded-xl shadow-md p-6 text-left hover:shadow-lg transition-all border-2 border-transparent hover:border-teal-500"
            >
              <div className="text-3xl mb-3">📤</div>
              <h3 className="font-semibold text-gray-800 mb-1">Upload New Report</h3>
              <p className="text-sm text-gray-600">Add your latest test results</p>
            </button>
            <button className="bg-white rounded-xl shadow-md p-6 text-left hover:shadow-lg transition-all border-2 border-transparent hover:border-teal-500">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-semibold text-gray-800 mb-1">View History</h3>
              <p className="text-sm text-gray-600">See all past reports</p>
            </button>
            <button className="bg-white rounded-xl shadow-md p-6 text-left hover:shadow-lg transition-all border-2 border-transparent hover:border-teal-500">
              <div className="text-3xl mb-3">🔔</div>
              <h3 className="font-semibold text-gray-800 mb-1">Alerts & Reminders</h3>
              <p className="text-sm text-gray-600">Manage notifications</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

