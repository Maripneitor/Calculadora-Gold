import React from 'react';

const Screen = ({ expression, result }) => {
  return (
    <div className="screen-wrapper">
      <div className="expression-display">{expression || '0'}</div>
      <div className="result-display">{result}</div>
    </div>
  );
};

export default Screen;