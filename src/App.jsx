import React, { useState, useRef, useEffect } from 'react';
import { create, all } from 'mathjs';
import Tesseract from 'tesseract.js';

import Screen from './components/Screen';
import ButtonPanel from './components/ButtonPanel';
import './App.css';

// Configurar math.js para cálculos precisos
const math = create(all);
math.config({ number: 'BigNumber', precision: 64 });

/**
 * Filtra y formatea una cadena de texto para que sea una expresión matemática válida.
 * @param {string} rawInput - El texto en bruto (ej. de voz o OCR).
 * @returns {string} - La expresión limpia y formateada.
 */
function cleanAndFormatExpression(rawInput) {
  let cleaned = rawInput.toLowerCase();

  // Reemplazos robustos que aceptan variaciones comunes de voz
  const replacements = {
    'abrir paréntesis': '(',
    'abre paréntesis': '(',
    'abreparéntesis': '(',
    'abreparntesis': '(', 
    'cerrar paréntesis': ')',
    'cierra paréntesis': ')',
    'cierraparentesis': ')', 
    'cerrarparéntesis': ')',
    
    'más': '+',
    'menos': '-',
    'por': '*',
    'dividido por': '/',
    'entre': '/',
    'elevado a': '^',
    'punto': '.',
  };

  for (const [word, symbol] of Object.entries(replacements)) {
    cleaned = cleaned.replace(new RegExp(word, 'g'), symbol);
  }

  // Elimina todos los caracteres basura restantes
  cleaned = cleaned.replace(/[^0-9\+\-\*\/\^\!\(\)\.a-z]/g, '');

  return cleaned;
}

function App() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [memory, setMemory] = useState(null);
  const [ocrStatus, setOcrStatus] = useState('');
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const isCalculating = useRef(false);

  // Lógica para manejar clics en los botones
  const handleButtonClick = (value) => {
    if (isCalculating.current) return;

    if (value === '=') {
      calculateResult();
    } else if (value === 'C') {
      setExpression('');
      setResult('');
    } else if (value === 'π') {
      setExpression((prev) => prev + 'pi');
    } else if (value === '√') {
      setExpression((prev) => prev + 'sqrt(');
    } else if (value === '!') {
      setExpression((prev) => prev + '!');
    } else if (value === 'M') {
      if (result) setMemory(result);
    } else if (value === 'MR') {
      if (memory !== null) setExpression((prev) => prev + memory);
    } else {
      setExpression((prev) => prev + value);
    }
  };

  // Función para calcular el resultado usando math.js
  const calculateResult = () => {
    if (!expression) return;
    try {
      let exprToEvaluate = expression
        .replace(/ln/g, 'log')
        .replace(/\^/g, '^');
      
      const evalResult = math.evaluate(exprToEvaluate);
      setResult(math.format(evalResult, { notation: 'fixed' }));
    } catch (error) {
      setResult('Error');
    }
  };

  // --- Funciones Avanzadas ---

  const handleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Tu navegador no soporta reconocimiento de voz.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'es-ES';
    recognition.start();

    setResult('Escuchando...');

    recognition.onresult = (event) => {
      const rawSpokenText = event.results[0][0].transcript;
      const cleanedExpression = cleanAndFormatExpression(rawSpokenText);
      setExpression(cleanedExpression);
      setResult('');
    };
    recognition.onerror = () => setResult('Error de voz');
  };

  const startCamera = async () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      return;
    }
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setStream(mediaStream);
    } catch (err) {
      console.error("Error de cámara:", err);
      setOcrStatus('Error de cámara');
    }
  };
  
  const handleOcrCapture = async () => {
    if (!videoRef.current || isCalculating.current) return;

    isCalculating.current = true;
    setOcrStatus('Reconociendo...');
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0);
    
    try {
      const { data: { text } } = await Tesseract.recognize(canvas, 'eng');
      const cleanedExpression = cleanAndFormatExpression(text);
      setExpression(cleanedExpression);
      setOcrStatus('');
    } catch (error) {
      setOcrStatus('Error de OCR');
    } finally {
      isCalculating.current = false;
    }
  };
  
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  return (
    <div className="app-container">
      <div className="calculator-wrapper">
        <Screen expression={expression} result={result} />
        <ButtonPanel onButtonClick={handleButtonClick} />
      </div>

      <div className="advanced-features">
        <h3>Funciones Avanzadas</h3>
        <button className="feature-button" onClick={handleVoiceInput}>🎤 Dictar por Voz</button>
       
        <video ref={videoRef} autoPlay playsInline muted style={{ display: stream ? 'block' : 'none' }} />
        <p className="ocr-status">{ocrStatus}</p>
      </div>
    </div>
  );
}

export default App;