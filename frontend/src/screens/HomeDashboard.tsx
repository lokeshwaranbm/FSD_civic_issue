import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Clock3, List, Map, MapPin, MessageCircle, ThumbsUp, Users, Eye, RefreshCw, MapPinOff } from 'lucide-react';
import { statusLabelMap } from '../data';
import { CommunityIssuesMap } from '../components/CommunityIssuesMap';
import { IssueCategoryIcon } from '../components/IssueCategoryIcon';
import { CommunityIssue, Coordinates } from '../types';
import { calculateDistanceKm, formatDistance } from '../utils/geo';

type FeedFilter = 'nearby' | 'recent' | 'supported' | 'resolved';
type FeedViewMode = 'list' | 'map';

interface HomeDashboardProps {
  citizenName: string;
  currentLocation: string;
  userCoordinates: Coordinates | null;
  locationError: string | null;
  isLoadingLocation: boolean;
  communityIssues: CommunityIssue[];
  onOpenReport: () => void;
  onOpenNotifications: () => void;
  onOpenIssueDetails: (issueId: string) => void;
  onToggleSupport: (issueId: string) => void;
  onCommentIssue: (issueId: string) => void;
  onToggleFollowIssue: (issueId: string) => void;
  onEnableLocation: () => void;
}

export function HomeDashboard({
  citizenName,
  currentLocation,
  userCoordinates,
  locationError,
  isLoadingLocation,
  communityIssues,
  onOpenReport,
  onOpenNotifications,
  onOpenIssueDetails,
  onToggleSupport,
  onCommentIssue,
  onToggleFollowIssue,
  onEnableLocation,
}: HomeDashboardProps): React.JSX.Element {
  const [activeFilter, setActiveFilter] = useState<FeedFilter>('recent');
  const [viewMode, setViewMode] = useState<FeedViewMode>('list');
  const [selectedMapIssueId, setSelectedMapIssueId] = useState<string | null>(null);

  useEffect(() => {
    if (userCoordinates) {
      setActiveFilter('nearby');
    }
  }, [userCoordinates]);

  const feed = useMemo(() => {
    const source = [...communityIssues];

    if (activeFilter === 'resolved') {
      return source.filter((item) => item.status === 'resolved');
    }

    if (activeFilter === 'supported') {
      return source.sort((a, b) => b.supportCount - a.supportCount);
    }

    if (activeFilter === 'nearby') {
      if (!userCoordinates) {
        return source.sort(
          (a, b) => new Date(b.timeReported).getTime() - new Date(a.timeReported).getTime()
        );
      }

      const nearbyRadiusKm = 8;
      const nearby = source
        .map((issue) => ({
          issue,
          distanceKm: calculateDistanceKm(userCoordinates, issue.coordinates),
        }))
        .filter((entry) => entry.distanceKm <= nearbyRadiusKm)
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .map((entry) => entry.issue);

      return nearby;
    }

    return source.sort(
      (a, b) => new Date(b.timeReported).getTime() - new Date(a.timeReported).getTime()
    );
  }, [communityIssues, activeFilter, userCoordinates]);

  const selectedMapIssue = useMemo(
    () => feed.find((issue) => issue.id === selectedMapIssueId) || null,
    [feed, selectedMapIssueId]
  );

  return (
    <div className="screen-content home-screen">
      <section className="card home-top-card">
        <div className="row-between">
          <div>
            <h1 className="title">Hello, {citizenName}</h1>
            <p className="subtext">See what your community has reported today.</p>
          </div>
          <button type="button" className="icon-action-btn" onClick={onOpenNotifications} aria-label="Open notifications">
            <Bell size={18} strokeWidth={2.2} />
          </button>
        </div>

        {isLoadingLocation ? (
          <div className="location-chip loading">
            <RefreshCw size={15} strokeWidth={2.1} className="spinning" />
            <span>Detecting location...</span>
          </div>
        ) : locationError ? (
          <div className="location-error-container">
            <div className="location-chip error">
              <MapPinOff size={15} strokeWidth={2.1} />
              <span>{locationError}</span>
            </div>
            <button type="button" className="btn-enable-location" onClick={onEnableLocation}>
              <MapPin size={16} />
              Enable Location
            </button>
          </div>
        ) : (
          <div className="location-chip-container">
            <div className="location-chip success">
              <MapPin size={15} strokeWidth={2.1} />
              <span>📍 {currentLocation}</span>
            </div>
            <button 
              type="button" 
              className="btn-refresh-location" 
              onClick={onEnableLocation}
              aria-label="Refresh location"
              title="Refresh location"
            >
              <RefreshCw size={14} strokeWidth={2.1} />
            </button>
          </div>
        )}
      </section>

      <section className="card feed-controls-card">
        <div className="row-between">
          <h2 className="section-title">Community Issue Feed</h2>
          <div className="view-toggle" role="tablist" aria-label="View toggle">
            <button
              type="button"
              className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={15} /> List
            </button>
            <button
              type="button"
              className={`toggle-btn ${viewMode === 'map' ? 'active' : ''}`}
              onClick={() => setViewMode('map')}
            >
              <Map size={15} /> Map
            </button>
          </div>
        </div>

        <div className="chip-row">
          <button type="button" className={`chip ${activeFilter === 'nearby' ? 'active' : ''}`} onClick={() => setActiveFilter('nearby')}>
            Nearby issues
          </button>
          <button type="button" className={`chip ${activeFilter === 'recent' ? 'active' : ''}`} onClick={() => setActiveFilter('recent')}>
            Recent issues
          </button>
          <button type="button" className={`chip ${activeFilter === 'supported' ? 'active' : ''}`} onClick={() => setActiveFilter('supported')}>
            Most supported
          </button>
          <button type="button" className={`chip ${activeFilter === 'resolved' ? 'active' : ''}`} onClick={() => setActiveFilter('resolved')}>
            Resolved issues
          </button>
        </div>
      </section>

      {viewMode === 'map' ? (
        <section className="card map-card">
          {feed.length > 0 ? (
            <CommunityIssuesMap
              issues={feed}
              userCoordinates={userCoordinates}
              onSelectIssue={(issueId) => setSelectedMapIssueId(issueId)}
            />
          ) : (
            <p className="map-note">No issues found in this filter range.</p>
          )}
          {selectedMapIssue && (
            <article className="card community-card selected-map-issue">
              <img src={selectedMapIssue.imageUrl} alt={selectedMapIssue.title} className="community-image" />
              <div className="community-content">
                <div className="row-between">
                  <p className="category-title">
                    <span className="icon-box" aria-hidden="true">
                      <IssueCategoryIcon category={selectedMapIssue.category} size={16} />
                    </span>
                    <strong>{selectedMapIssue.title}</strong>
                  </p>
                  <span className={`status-pill ${selectedMapIssue.status}`}>{statusLabelMap[selectedMapIssue.status]}</span>
                </div>
                <p className="community-meta">
                  <MapPin size={14} /> {selectedMapIssue.location}
                </p>
                <div className="community-actions">
                  <button type="button" className="btn btn-outline action-btn" onClick={() => onOpenIssueDetails(selectedMapIssue.id)}>
                    <Eye size={15} /> Details
                  </button>
                  <button type="button" className="btn btn-outline action-btn" onClick={() => onToggleSupport(selectedMapIssue.id)}>
                    <ThumbsUp size={15} /> {selectedMapIssue.isSupported ? 'Supported' : 'Support'}
                  </button>
                </div>
              </div>
            </article>
          )}
          {!selectedMapIssue && feed.length > 0 && <p className="map-note">Click a map marker to open the issue card.</p>}
        </section>
      ) : (
        <section className="community-feed">
          {feed.map((issue) => (
            <article key={issue.id} className="card community-card">
              <img src={issue.imageUrl} alt={issue.title} className="community-image" />

              <div className="community-content">
                <div className="row-between">
                  <p className="category-title">
                    <span className="icon-box" aria-hidden="true">
                      <IssueCategoryIcon category={issue.category} size={16} />
                    </span>
                    <strong>{issue.title}</strong>
                  </p>
                  <span className={`status-pill ${issue.status}`}>{statusLabelMap[issue.status]}</span>
                </div>

                <p className="community-meta">
                  <MapPin size={14} /> {issue.location}
                </p>
                {userCoordinates && activeFilter === 'nearby' && (
                  <p className="community-meta">
                    <MapPin size={14} /> {formatDistance(calculateDistanceKm(userCoordinates, issue.coordinates))}
                  </p>
                )}
                <p className="community-meta">
                  <Clock3 size={14} /> {new Date(issue.timeReported).toLocaleString()}
                </p>

                <div className="community-impact">
                  <span><Users size={14} /> {issue.supportCount} supporting</span>
                  <span><MessageCircle size={14} /> {issue.commentCount} comments</span>
                </div>

                <div className="community-actions">
                  <button type="button" className="btn btn-outline action-btn" onClick={() => onOpenIssueDetails(issue.id)}>
                    <Eye size={15} /> Details
                  </button>
                  <button type="button" className="btn btn-outline action-btn" onClick={() => onToggleSupport(issue.id)}>
                    <ThumbsUp size={15} /> {issue.isSupported ? 'Supported' : 'Support'}
                  </button>
                  <button type="button" className="btn btn-outline action-btn" onClick={() => onCommentIssue(issue.id)}>
                    <MessageCircle size={15} /> Comment
                  </button>
                  <button type="button" className="btn btn-outline action-btn" onClick={() => onToggleFollowIssue(issue.id)}>
                    {issue.isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              </div>
            </article>
          ))}
          {feed.length === 0 && (
            <article className="card">
              <p className="subtext">No issues available for this filter right now.</p>
            </article>
          )}
        </section>
      )}

      <button type="button" className="floating-report-btn" onClick={onOpenReport}>
        Report Issue
      </button>
    </div>
  );
}
