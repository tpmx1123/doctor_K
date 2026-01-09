import React, { useState } from 'react';

const AutoForm = ({ extractedData, onConfirm, onReupload }) => {
  const [formData, setFormData] = useState(extractedData);
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.creatinine || formData.creatinine <= 0) newErrors.creatinine = 'Required';
    if (!formData.bloodUrea || formData.bloodUrea <= 0) newErrors.bloodUrea = 'Required';
    if (!formData.egfr || formData.egfr <= 0) newErrors.egfr = 'Required';
    if (!formData.hemoglobin || formData.hemoglobin <= 0) newErrors.hemoglobin = 'Required';
    if (!formData.potassium || formData.potassium <= 0) newErrors.potassium = 'Required';
    if (!formData.date) newErrors.date = 'Required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onConfirm(formData);
    }
  };

  const getStatusColor = (field, value) => {
    // Dialysis patient ranges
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

  const getStatusIcon = (color) => {
    if (color === 'green') return '✓';
    if (color === 'yellow') return '⚠';
    return '⚠';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white p-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-1">Review Extracted Data</h2>
              <p className="text-gray-600">Please confirm or edit the values below</p>
            </div>
            <button
              onClick={onReupload}
              className="text-gray-600 hover:text-teal-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Creatinine */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Creatinine (mg/dL)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formData.creatinine || ''}
                    onChange={(e) => handleChange('creatinine', parseFloat(e.target.value))}
                    className={`w-full px-4 py-3 rounded-lg border-2 ${
                      errors.creatinine ? 'border-red-500' : 'border-gray-200'
                    } focus:border-teal-500 focus:outline-none`}
                  />
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold ${
                    getStatusColor('creatinine', formData.creatinine) === 'green' ? 'text-green-600' :
                    getStatusColor('creatinine', formData.creatinine) === 'yellow' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {getStatusIcon(getStatusColor('creatinine', formData.creatinine))}
                  </span>
                </div>
                {errors.creatinine && <p className="text-red-500 text-sm mt-1">{errors.creatinine}</p>}
              </div>

              {/* eGFR */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  eGFR (mL/min/1.73m²)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formData.egfr || ''}
                    onChange={(e) => handleChange('egfr', parseFloat(e.target.value))}
                    className={`w-full px-4 py-3 rounded-lg border-2 ${
                      errors.egfr ? 'border-red-500' : 'border-gray-200'
                    } focus:border-teal-500 focus:outline-none`}
                  />
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold ${
                    getStatusColor('egfr', formData.egfr) === 'green' ? 'text-green-600' :
                    getStatusColor('egfr', formData.egfr) === 'yellow' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {getStatusIcon(getStatusColor('egfr', formData.egfr))}
                  </span>
                </div>
                {errors.egfr && <p className="text-red-500 text-sm mt-1">{errors.egfr}</p>}
              </div>

              {/* Blood Urea */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Blood Urea (mg/dL)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={formData.bloodUrea || ''}
                  onChange={(e) => handleChange('bloodUrea', parseFloat(e.target.value))}
                  className={`w-full px-4 py-3 rounded-lg border-2 ${
                    errors.bloodUrea ? 'border-red-500' : 'border-gray-200'
                  } focus:border-teal-500 focus:outline-none`}
                />
                {errors.bloodUrea && <p className="text-red-500 text-sm mt-1">{errors.bloodUrea}</p>}
              </div>

              {/* Hemoglobin */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Hemoglobin (g/dL)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formData.hemoglobin || ''}
                    onChange={(e) => handleChange('hemoglobin', parseFloat(e.target.value))}
                    className={`w-full px-4 py-3 rounded-lg border-2 ${
                      errors.hemoglobin ? 'border-red-500' : 'border-gray-200'
                    } focus:border-teal-500 focus:outline-none`}
                  />
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold ${
                    getStatusColor('hemoglobin', formData.hemoglobin) === 'green' ? 'text-green-600' :
                    getStatusColor('hemoglobin', formData.hemoglobin) === 'yellow' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {getStatusIcon(getStatusColor('hemoglobin', formData.hemoglobin))}
                  </span>
                </div>
                {errors.hemoglobin && <p className="text-red-500 text-sm mt-1">{errors.hemoglobin}</p>}
              </div>

              {/* Potassium */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Potassium (mEq/L)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={formData.potassium || ''}
                    onChange={(e) => handleChange('potassium', parseFloat(e.target.value))}
                    className={`w-full px-4 py-3 rounded-lg border-2 ${
                      errors.potassium ? 'border-red-500' : 'border-gray-200'
                    } focus:border-teal-500 focus:outline-none`}
                  />
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold ${
                    getStatusColor('potassium', formData.potassium) === 'green' ? 'text-green-600' :
                    getStatusColor('potassium', formData.potassium) === 'yellow' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {getStatusIcon(getStatusColor('potassium', formData.potassium))}
                  </span>
                </div>
                {errors.potassium && <p className="text-red-500 text-sm mt-1">{errors.potassium}</p>}
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Report Date
                </label>
                <input
                  type="date"
                  value={formData.date || ''}
                  onChange={(e) => handleChange('date', e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  className={`w-full px-4 py-3 rounded-lg border-2 ${
                    errors.date ? 'border-red-500' : 'border-gray-200'
                  } focus:border-teal-500 focus:outline-none`}
                />
                {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
              </div>
            </div>

            <div className="flex gap-4 pt-4 border-t">
              <button
                type="button"
                onClick={onReupload}
                className="flex-1 border-2 border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Re-upload Report
              </button>
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold py-3 rounded-lg hover:from-teal-600 hover:to-blue-700 transition-all shadow-lg"
              >
                Confirm & Analyze
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AutoForm;

