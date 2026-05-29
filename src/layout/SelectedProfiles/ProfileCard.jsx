/**
 * ProfileCard Sub-component
 * Individual profile card display
 */

import React from 'react';
import './ProfileCard.css';

const ProfileCard = ({ profileName = 'Profile' }) => {
  return (
    <div className="profile-card" role="region" aria-label={`Profile: ${profileName}`}>
      {profileName}
    </div>
  );
};

export default ProfileCard;
