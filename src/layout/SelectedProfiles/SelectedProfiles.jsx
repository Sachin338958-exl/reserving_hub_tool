/**
 * SelectedProfiles Component
 * Displays selected user profiles section
 */

import React from 'react';
import ProfileCard from './ProfileCard';
import './SelectedProfiles.css';

const PROFILE_DATA = [
  'Profile 1',
  'Profile 2',
  'Profile 3',
  'Profile 4',
];

const SelectedProfiles = () => {
  return (
    <section className="selected-container" aria-label="Selected profiles group">
      <h2 className="main-title">Selected Profiles</h2>
      
      <div className="profiles-grid">
        {PROFILE_DATA.map((profileName, index) => (
          <ProfileCard 
            key={index} 
            profileName={profileName}
          />
        ))}
      </div>
    </section>
  );
};

export default SelectedProfiles;
