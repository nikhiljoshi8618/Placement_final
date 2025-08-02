import React from 'react';
import { useRecommendations } from './RecommendationContext';

function CourseSection() {
  const { recommendations } = useRecommendations();

  return (
    <div style={{ padding: '20px' }}>
      <h2>📺 Skill Improvement Videos</h2>
      {Object.keys(recommendations).length === 0 ? (
        <p>No recommended videos yet. Please use the Placement Prediction tool.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {Object.entries(recommendations).map(([skill, url]) => (
            <div key={skill} style={{ background: '#f9f9f9', padding: '12px', borderRadius: '8px' }}>
              <strong>{skill.toUpperCase()}</strong>
              <br />
              <a href={url} target="_blank" rel="noreferrer" style={{ color: '#2196f3' }}>
                ▶️ Watch Video
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CourseSection;
