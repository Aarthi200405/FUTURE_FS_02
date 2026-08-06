import React from "react";

function LoadingScreen({ message = "Preparing secure access..." }) {
  return (
    <div className="loading-shell">
      <div className="loading-orb" />
      <div className="loading-panel">
        <div className="loading-spinner" />
        <p className="loading-text">{message}</p>
      </div>
    </div>
  );
}

export default LoadingScreen;
