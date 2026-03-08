import React, { useEffect, useMemo, useRef, useState } from 'react';
import { categoryOptions } from '../data';
import { IssueCategoryIcon } from '../components/IssueCategoryIcon';
import { IssueCategory } from '../types';
import { clearLocationCache, getCurrentLocation } from '../utils/location';

interface ReportIssueScreenProps {
  selectedCategory?: IssueCategory;
  onSubmit: (input: {
    category: IssueCategory;
    location: string;
    address?: string;
    description?: string;
    photoName?: string;
  }) => void;
}

export function ReportIssueScreen({ selectedCategory, onSubmit }: ReportIssueScreenProps): React.JSX.Element {
  const [category, setCategory] = useState<IssueCategory>(selectedCategory || 'garbage');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [description, setDescription] = useState('');
  const [photoName, setPhotoName] = useState('');
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [error, setError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const canSubmit = useMemo(
    () =>
      category.length > 0 &&
      location.trim().length > 0 &&
      address.trim().length > 0 &&
      photoName.trim().length > 0,
    [category, location, address, photoName]
  );

  const fetchAutoLocation = async (forceRefresh: boolean = false): Promise<void> => {
    setLocationError('');
    setIsFetchingLocation(true);

    if (forceRefresh) {
      clearLocationCache();
    }

    try {
      const result = await getCurrentLocation();
      const latLngText = `Lat ${result.coordinates.latitude.toFixed(5)}, Lng ${result.coordinates.longitude.toFixed(5)}`;
      setLocation(latLngText);
      setAddress(result.displayName);
    } catch (locationFetchError) {
      setLocation('');
      setAddress('');
      setLocationError(locationFetchError instanceof Error ? locationFetchError.message : 'Location unavailable');
    } finally {
      setIsFetchingLocation(false);
    }
  };

  const stopCamera = (): void => {
    const activeStream = streamRef.current;
    if (activeStream) {
      activeStream.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraReady(false);
    setIsCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  useEffect(() => {
    void fetchAutoLocation();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    const stream = streamRef.current;

    if (!isCameraOpen || !video || !stream) {
      return;
    }

    video.srcObject = stream;
    const handleLoadedMetadata = (): void => {
      setIsCameraReady(true);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    void video.play().catch(() => {
      setError('Unable to start camera preview. Please retry.');
      setIsCameraReady(false);
    });

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [isCameraOpen]);

  const openCamera = async (): Promise<void> => {
    setError('');
    setIsStartingCamera(true);
    setIsCameraReady(false);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('Camera is not supported on this browser/device.');
      setIsStartingCamera(false);
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });

      streamRef.current = mediaStream;
      setIsCameraOpen(true);
    } catch {
      setError('Unable to access camera. Please allow camera permission and try again.');
      stopCamera();
    } finally {
      setIsStartingCamera(false);
    }
  };

  const capturePhoto = (): void => {
    const video = videoRef.current;
    if (!isCameraReady || !video || video.videoWidth === 0 || video.videoHeight === 0) {
      setError('Camera is not ready. Please try again.');
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');
    if (!context) {
      setError('Unable to capture photo. Please try again.');
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const generatedName = `camera-capture-${Date.now()}.jpg`;

    setCapturedPhotoUrl(imageDataUrl);
    setPhotoName(generatedName);
    setError('');
    stopCamera();
  };

  const retakePhoto = (): void => {
    setCapturedPhotoUrl('');
    setPhotoName('');
    openCamera();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!canSubmit) {
      setError('Capture a live photo and wait for auto location (Lat/Lng + address), then select category.');
      return;
    }

    onSubmit({
      category,
      location: location.trim(),
      address:
        address.trim().length > 0
          ? `${address.trim()}${landmark.trim() ? ` (Landmark: ${landmark.trim()})` : ''}`
          : undefined,
      description: description.trim() || undefined,
      photoName: photoName.trim() || undefined,
    });

    setAddress('');
    setLandmark('');
    setDescription('');
    setPhotoName('');
    setCapturedPhotoUrl('');
    stopCamera();
    setError('');
  };

  return (
    <form className="screen-content report-screen" onSubmit={handleSubmit}>
      <section className="card">
        <h1 className="title">Report Issue</h1>
        <p className="subtext">Simple form designed for quick reporting.</p>
      </section>

      <section className="card">
        <h2 className="section-title">1. Capture Live Photo</h2>
        <div className="camera-actions">
          {!isCameraOpen && (
            <button type="button" className="btn btn-primary report-action-btn" onClick={openCamera} disabled={isStartingCamera}>
              {isStartingCamera ? 'Opening Camera...' : 'Open Camera'}
            </button>
          )}
          {isCameraOpen && (
            <>
              <button type="button" className="btn btn-primary report-action-btn" onClick={capturePhoto} disabled={!isCameraReady}>
                {isCameraReady ? 'Capture Photo' : 'Preparing Camera...'}
              </button>
              <button type="button" className="btn btn-primary report-action-btn" onClick={stopCamera}>
                Close Camera
              </button>
            </>
          )}
          {capturedPhotoUrl && !isCameraOpen && (
            <button type="button" className="btn btn-primary report-action-btn" onClick={retakePhoto}>
              Retake Photo
            </button>
          )}
        </div>

        {isCameraOpen && (
          <div className="camera-preview-wrap">
            <video ref={videoRef} className="camera-preview" autoPlay playsInline muted />
          </div>
        )}

        {capturedPhotoUrl && (
          <div className="camera-preview-wrap">
            <img src={capturedPhotoUrl} alt="Captured issue evidence" className="camera-preview" />
          </div>
        )}

        {photoName && <p className="small-text">Selected: {photoName}</p>}
      </section>

      <section className="card">
        <h2 className="section-title">2. Auto Fetch Location</h2>
        <div className="location-auto-head">
          <button
            type="button"
            className="btn btn-primary report-action-btn location-refresh-btn"
            onClick={() => {
              void fetchAutoLocation(true);
            }}
            disabled={isFetchingLocation}
          >
            {isFetchingLocation ? 'Fetching...' : 'Refresh Location'}
          </button>
        </div>

        <label className="label" htmlFor="location">Detected coordinates (Lat/Lng) *</label>
        <input
          id="location"
          className="input"
          value={location}
          readOnly
          placeholder={isFetchingLocation ? 'Fetching coordinates...' : 'Coordinates will appear automatically'}
        />

        <label className="label" htmlFor="address">Detected address (locality, city) *</label>
        <input
          id="address"
          className="input"
          value={address}
          readOnly
          placeholder={isFetchingLocation ? 'Resolving address...' : 'Address will appear automatically'}
        />

        <label className="label" htmlFor="landmark">Landmark (optional)</label>
        <input
          id="landmark"
          className="input"
          value={landmark}
          onChange={(e) => setLandmark(e.target.value)}
          placeholder="Nearby landmark (e.g., bus stand, school, temple)"
        />

        {locationError && <p className="error-text">{locationError}</p>}
      </section>

      <section className="card">
        <h2 className="section-title">3. Select Category</h2>
        <div className="category-grid report-category-grid">
          {categoryOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`category-item ${category === option.value ? 'selected' : ''}`}
              onClick={() => setCategory(option.value)}
            >
              <span className="icon-box" aria-hidden="true">
                <IssueCategoryIcon category={option.value} size={18} />
              </span>
              <span className="category-label">{option.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">4. Description</h2>
        <textarea
          className="input textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add short details (optional)"
          rows={4}
        />
        {error && <p className="error-text">{error}</p>}
      </section>

      <section className="sticky-submit">
        <button type="submit" className="btn btn-primary btn-lg" disabled={!canSubmit}>
          Submit Complaint
        </button>
      </section>
    </form>
  );
}
