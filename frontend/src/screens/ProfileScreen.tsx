import React from 'react';
import { UserRound } from 'lucide-react';
import { Complaint } from '../types';

interface ProfileScreenProps {
  name: string;
  phone: string;
  complaints: Complaint[];
  onLogout: () => void;
}

export function ProfileScreen({ name, phone, complaints, onLogout }: ProfileScreenProps): React.JSX.Element {
  const resolved = complaints.filter((item) => item.status === 'resolved').length;
  const inProgress = complaints.filter((item) => item.status === 'in_progress' || item.status === 'assigned').length;

  return (
    <div className="screen-content profile-screen">
      <section className="card profile-head">
        <div className="avatar" aria-hidden="true">
          <UserRound size={26} strokeWidth={2} />
        </div>
        <h1 className="title">{name}</h1>
        <p className="subtext">Phone: {phone}</p>
      </section>

      <section className="card">
        <h2 className="section-title">Complaint History</h2>
        <div className="summary-strip">
          <span>Total: {complaints.length}</span>
          <span>In Progress: {inProgress}</span>
          <span>Resolved: {resolved}</span>
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Feedback</h2>
        <p className="small-text">Help us improve by sharing your experience.</p>
        <div className="row-2">
          <button type="button" className="btn btn-outline">Rate Experience</button>
          <button type="button" className="btn btn-outline">Send Suggestion</button>
        </div>
      </section>

      <section className="card">
        <button type="button" className="btn btn-danger btn-lg" onClick={onLogout}>
          Logout
        </button>
      </section>
    </div>
  );
}
