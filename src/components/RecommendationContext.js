import React, { createContext, useState, useContext } from 'react';

const RecommendationContext = createContext();

export const RecommendationProvider = ({ children }) => {
  const [recommendations, setRecommendations] = useState({}); // { skill: url }

  return (
    <RecommendationContext.Provider value={{ recommendations, setRecommendations }}>
      {children}
    </RecommendationContext.Provider>
  );
};

export const useRecommendations = () => useContext(RecommendationContext);
