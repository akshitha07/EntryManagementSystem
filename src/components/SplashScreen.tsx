import { motion } from 'motion/react';

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-[#7638e4] via-[#6322e0] to-[#5118c2]"
    >
      <div className="flex flex-col items-center text-center">
        {/* Step 1: Animated Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7, filter: 'blur(10px)' }}
          animate={{ 
            opacity: 1, 
            scale: 1, 
            filter: 'blur(0px)',
          }}
          transition={{ 
            duration: 1.5, 
            ease: [0.16, 1, 0.3, 1] 
          }}
          className="mb-10 h-32 w-auto"
        >
          <img 
            src="https://bhavnacorp.com/wp-content/uploads/2025/08/logo.png" 
            alt="Bhavna Corp" 
            className="h-full w-full object-contain brightness-0 invert"
          />
        </motion.div>

        {/* Step 2: Welcome Text appears after logo */}
        <div className="space-y-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              delay: 2, 
              duration: 1, 
              ease: "easeOut" 
            }}
          >
            <h1 className="text-xl font-normal tracking-[0.4em] text-white/80 uppercase">
              Welcome to
            </h1>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              delay: 2.5, 
              duration: 1, 
              ease: "easeOut" 
            }}
          >
            <h2 className="text-4xl font-bold tracking-[0.25em] text-white uppercase">
              Bhavna Corp
            </h2>
          </motion.div>
        </div>

        {/* Progress indicator that spans the 10 second duration */}
        <div className="mt-16 h-[2px] w-64 overflow-hidden rounded-full bg-white/10">
          <motion.div 
            className="h-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)]"
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ 
              duration: 7, 
              ease: "linear" 
            }}
            onAnimationComplete={onComplete}
          />
        </div>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 3 }}
          className="mt-6 text-[10px] font-bold tracking-[0.3em] text-white/40 uppercase"
        >
          Initializing Secure Access
        </motion.p>
      </div>
    </motion.div>
  );
}
