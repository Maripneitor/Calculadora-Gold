import React from 'react';
import Button from './Button';

const ButtonPanel = ({ onButtonClick }) => {
  // Definimos la disposición de los botones
  const buttons = [
    'sin', 'cos', 'tan', 'log', 'ln',
    '(', ')', '√', '^', '!',
    '7', '8', '9', '/', 'C',
    '4', '5', '6', '*', 'MR',
    '1', '2', '3', '-', 'M',
    '0', '.', 'π', '+', '=',
  ];

  // Función para asignar clases CSS especiales a algunos botones
  const getButtonClass = (btn) => {
    if (['/', '*', '-', '+', '='].includes(btn)) return 'operator';
    if (['C', 'M', 'MR'].includes(btn)) return 'memory';
    return '';
  };

  return (
    <div className="button-panel">
      {buttons.map((btnStr) => (
        <Button
          key={btnStr}
          value={btnStr}
          onClick={onButtonClick}
          className={getButtonClass(btnStr)}
        />
      ))}
    </div>
  );
};

export default ButtonPanel;