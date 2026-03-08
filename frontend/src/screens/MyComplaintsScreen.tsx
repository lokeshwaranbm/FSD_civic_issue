import React from 'react';
import { categoryOptions, statusLabelMap } from '../data';
import { IssueCategoryIcon } from '../components/IssueCategoryIcon';
import { Complaint, ComplaintStatus } from '../types';

interface MyComplaintsScreenProps {
  complaints: Complaint[];
  filter: ComplaintStatus | 'all';
  onFilterChange: (filter: ComplaintStatus | 'all') => void;
  onOpenTracking: (id: string) => void;
}

const filters: Array<ComplaintStatus | 'all'> = ['all', 'pending', 'in_progress', 'resolved'];

export function MyComplaintsScreen({
  complaints,
  filter,
  onFilterChange,
  onOpenTracking,
}: MyComplaintsScreenProps): React.JSX.Element {
  const list = complaints.filter((item) => {
    if (filter === 'all') return true;
    return item.status === filter;
  });

  return (
    <div className="screen-content complaints-screen">
      <section className="card">
        <h1 className="title">My Complaints</h1>
        <div className="chip-row">
          {filters.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip ${filter === item ? 'active' : ''}`}
              onClick={() => onFilterChange(item)}
            >
              {item === 'all' ? 'All' : statusLabelMap[item]}
            </button>
          ))}
        </div>
      </section>

      <section className="list-stack">
        {list.map((complaint) => {
          const category = categoryOptions.find((option) => option.value === complaint.category);
          return (
            <button
              key={complaint.id}
              type="button"
              className="card clickable"
              onClick={() => onOpenTracking(complaint.id)}
            >
              <div className="row-between">
                <p className="category-title">
                  <span className="icon-box" aria-hidden="true">
                    <IssueCategoryIcon category={complaint.category} size={16} />
                  </span>
                  <strong>{category?.label}</strong>
                </p>
                <span className={`status-pill ${complaint.status}`}>{statusLabelMap[complaint.status]}</span>
              </div>
              <p className="small-text">{complaint.location}</p>
              <div className="row-between">
                <p className="small-text">Issue ID: {complaint.id}</p>
                <p className="small-text">{new Date(complaint.createdAt).toLocaleDateString()}</p>
              </div>
            </button>
          );
        })}

        {list.length === 0 && (
          <div className="card">
            <p>No complaints in this filter.</p>
          </div>
        )}
      </section>
    </div>
  );
}
