import React, { useState, useRef, useEffect } from 'react';

const ReportUpload = ({ onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file) => {
    setUploadedFile(file);
    setIsProcessing(true);
    
    // Simulate AI processing
    setTimeout(() => {
      setIsProcessing(false);
      // Simulate extracted data
      const extractedData = {
        creatinine: 2.5,
        bloodUrea: 85,
        egfr: 25,
        hemoglobin: 9.5,
        potassium: 4.2,
        date: new Date().toISOString().split('T')[0]
      };
      onUploadSuccess(extractedData, file);
    }, 2000);
  };

  const openCamera = async () => {
    try {
      setCameraError(null);
      setCameraLoading(true);
      setShowCamera(true);
      
      // Request camera access
      const constraints = {
        video: {
          facingMode: { ideal: 'environment' }, // Prefer back camera on mobile
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      streamRef.current = stream;
      
      // Wait a bit for modal to render, then attach stream
      setTimeout(() => {
        if (videoRef.current && stream) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(err => {
            console.error('Video play error:', err);
            setCameraError('Unable to start camera preview');
          });
        }
        setCameraLoading(false);
      }, 100);
    } catch (error) {
      console.error('Camera error:', error);
      setCameraLoading(false);
      let errorMessage = 'Unable to access camera. ';
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMessage += 'Please allow camera permissions and try again.';
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMessage += 'No camera found. Please use file upload instead.';
      } else {
        errorMessage += 'Please check permissions or use file upload instead.';
      }
      setCameraError(errorMessage);
      setShowCamera(false);
    }
  };

  const closeCamera = () => {
    // Stop all tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
    setCameraError(null);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !streamRef.current) {
      setCameraError('Camera not ready. Please wait...');
      return;
    }

    // Check if video is ready
    if (videoRef.current.readyState !== videoRef.current.HAVE_ENOUGH_DATA) {
      setCameraError('Camera is still loading. Please wait...');
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      const video = videoRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth || video.clientWidth;
      canvas.height = video.videoHeight || video.clientHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert canvas to blob (this creates a PHOTO, not video)
      canvas.toBlob((blob) => {
        if (blob) {
          // Create a file from blob - this is a PHOTO/IMAGE file
          const file = new File([blob], `report-photo-${Date.now()}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now()
          });
          
          // Close camera
          closeCamera();
          
          // Process the captured PHOTO
          handleFile(file);
        } else {
          setCameraError('Failed to capture photo. Please try again.');
        }
      }, 'image/jpeg', 0.95);
    } catch (error) {
      console.error('Capture error:', error);
      setCameraError('Failed to capture photo. Please try again.');
    }
  };

  // Handle video element when camera modal opens
  useEffect(() => {
    if (showCamera && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(err => {
        console.error('Video play error:', err);
      });
    }
  }, [showCamera]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-blue-50 to-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Upload Dialysis Report</h1>
          <p className="text-gray-600">Upload your report image or PDF. We'll extract all values automatically.</p>
        </div>

        {/* Camera Modal */}
        {showCamera && (
          <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-gray-800">Capture Report Photo</h3>
                <button
                  onClick={closeCamera}
                  className="text-gray-600 hover:text-gray-800 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="relative bg-black rounded-lg overflow-hidden mb-4" style={{ aspectRatio: '4/3', minHeight: '300px' }}>
                {cameraLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                    <div className="text-center">
                      <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                      <p className="text-white text-sm">Starting camera...</p>
                    </div>
                  </div>
                )}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  style={{ display: cameraLoading ? 'none' : 'block' }}
                  onLoadedMetadata={() => {
                    setCameraLoading(false);
                  }}
                  onError={(e) => {
                    console.error('Video error:', e);
                    setCameraError('Failed to load camera preview');
                    setCameraLoading(false);
                  }}
                />
                {cameraError && !cameraLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-red-50">
                    <div className="text-center px-4">
                      <p className="text-red-600 mb-4">{cameraError}</p>
                      <button
                        onClick={() => {
                          setCameraError(null);
                          fileInputRef.current?.click();
                        }}
                        className="px-4 py-2 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors"
                      >
                        Use File Upload Instead
                      </button>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex gap-4">
                <button
                  onClick={closeCamera}
                  className="flex-1 border-2 border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={capturePhoto}
                  disabled={cameraLoading || cameraError || !videoRef.current}
                  className="flex-1 bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold py-3 rounded-lg hover:from-teal-600 hover:to-blue-700 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {cameraLoading ? 'Loading Camera...' : 'Take Photo'}
                </button>
              </div>
              
              <p className="text-sm text-gray-600 text-center mt-4">
                Position the report clearly in the frame and ensure all text is readable
              </p>
            </div>
          </div>
        )}

        {/* Upload Area */}
        <div
          className={`bg-white rounded-2xl shadow-xl p-8 border-2 border-dashed transition-all ${
            dragActive ? 'border-teal-500 bg-teal-50' : 'border-gray-300'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {!uploadedFile ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-br from-teal-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Drag & Drop Your Report</h3>
              <p className="text-gray-600 mb-6">or choose a file from your device</p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 bg-gradient-to-r from-teal-500 to-blue-600 text-white font-semibold rounded-lg hover:from-teal-600 hover:to-blue-700 transition-all shadow-lg"
                >
                  Choose File
                </button>
                <button
                  onClick={openCamera}
                  className="px-6 py-3 bg-white border-2 border-teal-500 text-teal-600 font-semibold rounded-lg hover:bg-teal-50 transition-all"
                >
                  📷 Use Camera
                </button>
              </div>
              
              <p className="text-sm text-gray-500 mt-4">Supports: JPG, PNG, PDF (Max 10MB)</p>
              
              {/* Hidden Inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileInput}
                className="hidden"
              />
            </div>
          ) : (
            <div className="text-center py-8">
              {isProcessing ? (
                <>
                  <div className="w-16 h-16 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Processing Report...</h3>
                  <p className="text-gray-600">AI is extracting values from your report</p>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Report Uploaded!</h3>
                  <p className="text-gray-600 mb-4">{uploadedFile.name}</p>
                  <button
                    onClick={() => {
                      setUploadedFile(null);
                      setIsProcessing(false);
                    }}
                    className="text-teal-600 font-semibold hover:text-teal-700"
                  >
                    Upload Another
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Guidelines */}
        <div className="mt-6 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <span>💡</span> Tips for Best Results
          </h3>
          <ul className="space-y-2 text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-teal-600">✓</span>
              <span>Ensure the report is clear and well-lit</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-600">✓</span>
              <span>All lab values should be visible</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-teal-600">✓</span>
              <span>We'll auto-detect blur and ask to re-upload if needed</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ReportUpload;

