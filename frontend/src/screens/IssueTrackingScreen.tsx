import React from 'react';
import { statusOrder, statusLabelMap } from '../data';
import { Complaint } from '../types';

interface IssueTrackingScreenProps {
  complaint?: Complaint;
  onBack: () => void;
}

const stageLabelMap = {
  pending: 'Complaint Submitted',
  assigned: 'Assigned to Staff',
  in_progress: 'In Progress',
  resolved: 'Resolved',
} as const;

export function IssueTrackingScreen({ complaint, onBack }: IssueTrackingScreenProps): React.JSX.Element {
  if (!complaint) {
    return (
      <div className="screen-content">
        <section className="card">
          <h1 className="title">Issue Tracking</h1>
          <p className="subtext">Select a complaint from My Complaints to view timeline.</p>
        </section>
      </div>
    );
  }

  const currentStage = statusOrder.indexOf(complaint.status);

  return (
    <div className="screen-content tracking-screen">
      <section className="card">
        <button type="button" className="link-btn" onClick={onBack}>
          ← Back
        </button>
        <h1 className="title">Track Complaint</h1>
        <p className="subtext">Issue ID: {complaint.id}</p>
        <p className="small-text">Location: {complaint.location}</p>
        <span className={`status-pill ${complaint.status}`}>{statusLabelMap[complaint.status]}</span>
      </section>

      <section className="card">
        <h2 className="section-title">Timeline</h2>
        <div className="timeline">
          {statusOrder.map((stage, index) => {
            const done = index <= currentStage;
            const current = index === currentStage;
            return (
              <div className="timeline-item" key={stage}>
                <div className={`timeline-dot ${done ? 'done' : ''} ${current ? 'current' : ''}`} />
                <div>
                  <p className="timeline-title">{stageLabelMap[stage]}</p>
                  <p className="small-text">{done ? 'Completed' : 'Upcoming'}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Staff Updates</h2>
        <div className="list-stack">
          {complaint.updates.map((update) => (
            <div key={update.id} className="list-item">
              <div>
                <p>{update.message}</p>
                <p className="small-text">{new Date(update.createdAt).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
