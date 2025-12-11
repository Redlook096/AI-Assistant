import React, { useState } from 'react';
import { motion } from 'framer-motion';
import './Calculator.css'; // Customize styles with glassmorphism and typography

const keyVariants = {
  hover: { scale: 1.05, transition: { type: 'spring', stiffness: 260, damping: 20 } },
  tap: { scale: 0.9 }
};

const Calculator: React.FC = () => {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');

  const handleInput = (input: string) => {
    if (input === '=') {
      try {
        setResult(eval(expression).toString());
      } catch {
        setResult('Error');
      }
    } else if (input === 'C') {
      setExpression('');
      setResult('');
    } else {
      setExpression(prev => prev + input);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4">
      <motion.div 
        className="bg-white/10 rounded-3xl backdrop-blur-xl shadow-lg p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0, transition: { type: "spring", stiffness: 260, damping: 20 }}}
      >
        <div className="text-right mb-4">
          <div className="text-2xl font-light">{expression}</div>
          <div className="text-4xl font-medium">{result}</div>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {['1', '2', '3', '+', '4', '5', '6', '-', '7', '8', '9', '*', 'C', '0', '=', '/'].map((key, index) => (
            <motion.button
              key={index}
              className="bg-white/20 rounded-2xl p-4 font-medium hover:bg-white/30"
              variants={keyVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={() => handleInput(key)}
            >
              {key}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Calculator;
