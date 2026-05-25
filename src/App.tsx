/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import BootScreen from './components/BootScreen';
import TerminalComponent from './components/Terminal';

export default function App() {
  const [isBooting, setIsBooting] = useState(true);

  return (
    <div className="min-h-screen bg-black text-white relative">
      {isBooting ? (
        <BootScreen 
          onComplete={() => setIsBooting(false)} 
          soundEnabled={true} 
        />
      ) : (
        <TerminalComponent />
      )}
    </div>
  );
}
