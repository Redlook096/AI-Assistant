import React, { useState } from 'react';
import { motion } from 'framer-motion';
import './CalculatorApp.css';

const CalculatorApp: React.FC = () => {
  const [input, setInput] = useState<string>('0');
  const [history, setHistory] = useState<string[]>([]);

  const operators = ['/', '*', '-', '+'];

  const appendValue = (value: string) => {
    if (operators.includes(value) && operators.includes(input[input.length - 1])) return;
    setInput((prev) => (prev === '0' ? value : prev + value));
  };

  const calculateResult = () => {
    try {
      const result = eval(input);
      setHistory([...history, `${input} = ${result}`]);
      setInput(result.toString());
    } catch {
      setInput('Error');
    }
  };

  const clearInput = () => setInput('0');
  const deleteLast = () => setInput((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-100 to-gray-300">
      <motion.div
        className="max-w-md p-6 bg-white/10 rounded-3xl shadow-lg backdrop-blur-xl"
        initial={{ opacity: 0.8, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      >
        <div className="mb-4 text-right text-2xl font-bold text-black">
          {input}
        </div>
        <div className="grid grid-cols-4 gap-4 mb-4">
          {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '=', '+'].map((char) => (
            <motion.button
              key={char}
              className="p-4 bg-white/10 rounded-2xl shadow-md hover:scale-105"
              whileTap={{ scale: 0.9 }}
              onClick={() => (char === '=' ? calculateResult() : appendValue(char))}
            >
              {char}
            </motion.button>
          ))}
          <motion.button
            className="col-span-2 p-4 bg-red-400/10 rounded-2xl shadow-md text-red-600 hover:scale-105"
            whileTap={{ scale: 0.9 }}
            onClick={clearInput}
          >
            Clear
          </motion.button>
          <motion.button
            className="p-4 col-span-2 bg-yellow-400/10 rounded-2xl shadow-md text-yellow-600 hover:scale-105"
            whileTap={{ scale: 0.9 }}
            onClick={deleteLast}
          >
            Delete
          </motion.button>
        </div>
        <div className="bg-white/10 p-4 rounded-3xl shadow-inner max-h-40 overflow-auto text-black">
          <ul className="text-sm opacity-80">
            {history.map((entry, index) => (
              <li key={index}>{entry}</li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
};

export default CalculatorApp;
