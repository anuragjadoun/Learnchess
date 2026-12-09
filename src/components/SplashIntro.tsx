import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppLogo } from './AppLogo';

interface SplashIntroProps {
  onComplete: () => void;
}

export const SplashIntro: React.FC<SplashIntroProps> = ({ onComplete }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setVisible(false);
    }, 1700);
    const t2 = setTimeout(() => {
      onComplete();
    }, 2000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          onClick={() => {
            setVisible(false);
            setTimeout(onComplete, 180);
          }}
          className="fixed inset-0 z-50 bg-[#302E2B] flex flex-col items-center justify-center p-6 cursor-pointer select-none"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center"
          >
            <div className="mb-4 rounded-3xl border border-white/10 p-1 bg-[#262421]">
              <AppLogo size={96} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              WoodBoard Chess
            </h1>
            <p className="text-xs sm:text-sm text-[#BAB6B0] mt-1">
              64 Squares. Pure Strategy.
            </p>

            <div className="w-36 h-1.5 rounded-full bg-[#262421] overflow-hidden mt-5">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.6, ease: 'easeInOut' }}
                className="w-full h-full bg-[#81B64C]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
