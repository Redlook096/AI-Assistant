import React from 'react';
import { motion } from 'framer-motion';

const ErrorNotice = () => (
  <motion.div 
    className="max-w-lg mx-auto mt-20 p-6 bg-white/10 backdrop-blur-xl rounded-2xl shadow-md"
    initial={{ opacity: 0, translateY: -20 }}
    animate={{ opacity: 1, translateY: 0 }}
    transition={{ type: 'spring', stiffness: 260, damping: 20 }}
  >
    <h2 className="text-2xl font-semibold text-center mb-4">Connection Error</h2>
    <p className="text-center text-base text-gray-400">
      Unable to scan project structure. Please check your network connection and try again.
    </p>
    <button 
      className="mt-4 w-full py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-transform duration-200 transform hover:scale-105"
      onClick={() => window.location.reload()}
    >
      Retry
    </button>
  </motion.div>
);

export default ErrorNotice;
